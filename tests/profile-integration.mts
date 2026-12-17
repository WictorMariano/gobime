import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { Miniflare } from 'miniflare';
import type { Snapshot } from '../lib/types.ts';
import { profilePhotoKeyPrefix } from '../server/profile.ts';
import { profileBytes } from './profile-fixtures.ts';

// Build just the real API routes in memory. D1/R2 are ephemeral; no deploy, shared build or external network.
const result = await build({
  stdin: {
    contents: `
      import * as auth from './app/api/auth/route.ts';
      import * as state from './app/api/state/route.ts';
      import * as photo from './app/api/profile/photo/route.ts';
      export default { fetch(request) {
        const path = new URL(request.url).pathname;
        const route = path === '/api/auth' ? auth : path === '/api/state' ? state : path === '/api/profile/photo' ? photo : null;
        const handler = route?.[request.method];
        return handler ? handler(request) : new Response(null, {status:404});
      }};
    `,
    resolveDir: process.cwd(),
    sourcefile: 'profile-integration-worker.ts',
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  external: ['cloudflare:workers'],
  define: { 'import.meta.env.DEV': 'false' },
  tsconfig: resolve('tsconfig.json'),
});
const mf = new Miniflare({
  script: result.outputFiles[0].text,
  modules: true,
  compatibilityDate: '2026-05-15',
  compatibilityFlags: ['nodejs_compat'],
  d1Databases: ['DB'],
  r2Buckets: ['FILES'],
  bindings: {
    GOBIME_ADMIN_SETUP_TOKEN: 'profile-integration-only-secret-32-characters',
  },
  outboundService: () => {
    throw new Error('Network is disabled in profile integration tests.');
  },
});

let checks = 0;
try {
  const db = await mf.getD1Database('DB');
  const bucket = await mf.getR2Bucket('FILES');
  for (const file of readdirSync('drizzle')
    .filter((name) => name.endsWith('.sql'))
    .sort()) {
    for (const statement of readFileSync('drizzle/' + file, 'utf8').split(
      '--> statement-breakpoint',
    )) {
      if (statement.trim()) await db.prepare(statement.trim()).run();
    }
  }
  const base = 'https://gobime.test';
  let cookie = '';
  const send = async (
    path: string,
    init: {
      method?: string;
      body?: FormData | string;
      headers?: Record<string, string>;
    } = {},
    authenticated = true,
  ) => {
    const headers = new Headers({
      origin: base,
      ...(authenticated ? { cookie } : {}),
      ...init.headers,
    });
    let body: string | Uint8Array | undefined;
    if (init.body instanceof FormData) {
      // Encode with Node's native Request before crossing Miniflare's separate undici implementation.
      const encoded = new Request(base + path, {
        method: 'POST',
        body: init.body,
      });
      body = new Uint8Array(await encoded.arrayBuffer());
      headers.set('content-type', encoded.headers.get('content-type')!);
      headers.set('content-length', String(body.byteLength));
    } else body = init.body;
    return mf.dispatchFetch(base + path, {
      method: init.method,
      body: body as NonNullable<Parameters<typeof mf.dispatchFetch>[1]>['body'],
      headers: Object.fromEntries(headers),
    });
  };
  const json = (path: string, value: unknown) =>
    send(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(value),
    });
  const form = (
    revision: number,
    type = 'image/png',
    bytes = profileBytes(),
  ) => {
    const body = new FormData();
    body.set(
      'file',
      new File([new Uint8Array(bytes)], 'profile-photo', { type }),
    );
    body.set('revision', String(revision));
    body.set('commandId', crypto.randomUUID());
    return body;
  };
  const current = async () => {
    const response = await send('/api/state');
    assert.equal(response.status, 200);
    return (await response.json()) as Snapshot;
  };

  assert.equal(
    (await send('/api/profile/photo?key=anything', {}, false)).status,
    401,
  );
  assert.equal(
    (await send('/api/profile/photo', { method: 'POST', body: form(0) }, false))
      .status,
    401,
  );
  assert.equal(
    (
      await send(
        '/api/profile/photo?key=anything',
        {
          headers: {
            'oai-authenticated-user-id': 'forged-workspace',
            'oai-authenticated-user-email': 'admin@example.test',
          },
        },
        false,
      )
    ).status,
    401,
  );
  checks++;

  const setup = await json('/api/auth', {
    action: 'setup',
    email: 'profile-admin@example.test',
    password: 'ProfileIntegration123!',
    setupToken: 'profile-integration-only-secret-32-characters',
  });
  assert.equal(setup.status, 200, await setup.text());
  cookie = setup.headers.get('set-cookie')!.split(';')[0];
  let snapshot = await current();
  const savedContact = await json('/api/state', {
    id: crypto.randomUUID(),
    revision: snapshot.revision,
    type: 'settings.save',
    payload: {
      ...snapshot.state.settings,
      profileEmail: 'contact-only@example.test',
      calendarId: 'agenda@example.test',
    },
  });
  assert.equal(savedContact.status, 200, await savedContact.clone().text());
  snapshot = (await savedContact.json()) as Snapshot;
  const auth = (await (await send('/api/auth')).json()) as { email: string };
  assert.equal(auth.email, 'profile-admin@example.test');
  const admin = await db
    .prepare('SELECT email FROM gobime_admin WHERE id=1')
    .first<{ email: string }>();
  assert.equal(admin!.email, 'profile-admin@example.test');
  checks++;

  const crossed = await send('/api/profile/photo', {
    method: 'POST',
    body: form(snapshot.revision),
    headers: { origin: 'https://evil.test' },
  });
  assert.equal(crossed.status, 403);
  const initialCount = (await bucket.list()).objects.length;
  const firstResponse = await send('/api/profile/photo', {
    method: 'POST',
    body: form(snapshot.revision),
  });
  assert.equal(firstResponse.status, 200, await firstResponse.clone().text());
  const first = (await firstResponse.json()) as Snapshot;
  assert.equal(first.revision, snapshot.revision + 1);
  assert.equal(first.state.settings.profileEmail, 'contact-only@example.test');
  assert.equal(first.state.settings.calendarId, 'agenda@example.test');
  const key = first.state.settings.profilePhotoKey!;
  assert.match(key, /^photo:[a-f0-9]{64}:[a-f0-9-]{36}$/);
  assert.equal((await current()).state.settings.profilePhotoKey, key);
  assert.equal((await bucket.list()).objects.length, initialCount + 1);
  const image = await send('/api/profile/photo?key=' + encodeURIComponent(key));
  assert.equal(image.status, 200);
  assert.equal(image.headers.get('content-type'), 'image/png');
  assert.equal(image.headers.get('x-content-type-options'), 'nosniff');
  assert.match(image.headers.get('cache-control')!, /^private,/);
  assert.deepEqual(new Uint8Array(await image.arrayBuffer()), profileBytes());
  checks++;

  const foreignKey =
    (await profilePhotoKeyPrefix('another-workspace')) + crypto.randomUUID();
  const foreignObject = foreignKey.replace(
    /^photo:([a-f0-9]+):/,
    'profiles/$1/',
  );
  await bucket.put(foreignObject, profileBytes(), {
    httpMetadata: { contentType: 'image/png' },
    customMetadata: { purpose: 'profile-photo' },
  });
  for (const blockedKey of [
    foreignKey,
    foreignObject,
    key + '/../other',
    'https://untrusted.test/p.png',
  ]) {
    const response = await send(
      '/api/profile/photo?key=' + encodeURIComponent(blockedKey),
    );
    assert.equal(response.status, 404, blockedKey);
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
  }
  checks++;

  const countBeforeConflict = (await bucket.list()).objects.length;
  const stale = await send('/api/profile/photo', {
    method: 'POST',
    body: form(snapshot.revision),
  });
  assert.equal(stale.status, 409);
  assert.equal((await bucket.list()).objects.length, countBeforeConflict);
  const race = await Promise.all([
    send('/api/profile/photo', { method: 'POST', body: form(first.revision) }),
    send('/api/profile/photo', { method: 'POST', body: form(first.revision) }),
  ]);
  assert.deepEqual(
    race.map((response) => response.status).sort((a, b) => a - b),
    [200, 409],
  );
  assert.equal((await bucket.list()).objects.length, countBeforeConflict + 1);
  assert.ok(
    await bucket.head(key.replace(/^photo:([a-f0-9]+):/, 'profiles/$1/')),
  );
  checks++;

  snapshot = await current();
  const beforeInvalid = (await bucket.list()).objects.length;
  for (const [type, bytes] of [
    [
      'image/svg+xml',
      new TextEncoder().encode('<svg><script>bad</script></svg>'),
    ],
    ['image/jpeg', profileBytes()],
    ['image/png', new Uint8Array(2 * 1024 * 1024 + 1)],
  ] as const) {
    const response = await send('/api/profile/photo', {
      method: 'POST',
      body: form(snapshot.revision, type, new Uint8Array(bytes)),
    });
    assert.ok(
      response.status === 400 || response.status === 413,
      await response.text(),
    );
  }
  assert.equal((await bucket.list()).objects.length, beforeInvalid);
  checks++;

  const removed = await json('/api/state', {
    type: 'settings.save',
    id: crypto.randomUUID(),
    revision: snapshot.revision,
    payload: { ...snapshot.state.settings, profilePhotoKey: '' },
  });
  assert.equal(removed.status, 200, await removed.clone().text());
  assert.equal((await current()).state.settings.profilePhotoKey, '');
  assert.equal((await bucket.list()).objects.length, beforeInvalid);
  assert.equal(
    (await send('/api/profile/photo?key=' + encodeURIComponent(key))).status,
    200,
  );
  checks++;
  console.log(
    `Profile API: ${checks} integration groups passed in a real Worker with ephemeral D1/R2 and no external network.`,
  );
} finally {
  await mf.dispose();
}
