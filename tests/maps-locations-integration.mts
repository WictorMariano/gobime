import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { Miniflare, Response as FixtureResponse, type Request as FixtureRequest } from 'miniflare';
import type { MapsPlace, MapsSearchInput } from '../lib/maps.ts';
import type { MapsLocationsResponse } from '../server/maps-locations.ts';

// Run: node --import tsx tests/maps-locations-integration.mts
// Like profile-integration: compile only test routes in memory, never the app/dist.
// D1/R2 are ephemeral and every outbound request is intercepted without a network fallback.
const fixtureWorker = await build({
  stdin: {
    contents: `
      import * as auth from './app/api/auth/route.ts';
      import * as locations from './app/api/maps/[id]/locations/route.ts';
      export default { fetch(request) {
        const path = new URL(request.url).pathname;
        if (path === '/api/auth') return auth.POST(request);
        const match = path.match(/^\\/api\\/maps\\/([^/]+)\\/locations$/);
        if (match && request.method === 'POST')
          return locations.POST(request, { params: Promise.resolve({id:match[1]}) });
        return new Response(null, {status:405});
      }};
    `,
    resolveDir: process.cwd(), sourcefile: 'maps-locations-fixture.ts', loader: 'ts',
  },
  bundle: true, write: false, format: 'esm', platform: 'browser', target: 'es2022',
  external: ['cloudflare:workers'], define: { 'import.meta.env.DEV': 'false' },
  tsconfig: resolve('tsconfig.json'),
});
const center = { latitude: -7.18, longitude: -34.87 };
const point = { latitude: -7.181, longitude: -34.872 };
let upstreamFailure = false;
let beforeResponse: (() => Promise<void>) | undefined;
const outbound: URL[] = [];
const mf = new Miniflare({
  script: fixtureWorker.outputFiles[0].text, modules: true,
  compatibilityDate: '2026-05-15', compatibilityFlags: ['nodejs_compat'],
  d1Databases: ['DB'], r2Buckets: ['FILES'], d1Persist: false, r2Persist: false,
  bindings: { GOBIME_ADMIN_SETUP_TOKEN: 'maps-locations-test-only-token-32-characters', GOBIME_TRUST_SITES_AUTH: 'false' },
  outboundService: async (request: FixtureRequest) => {
    const url = new URL(request.url);
    outbound.push(url);
    assert.equal(url.origin, 'https://www.google.com');
    assert.equal(request.method, 'GET');
    assert.equal(request.headers.has('cookie'), false);
    assert.equal(request.headers.has('authorization'), false);
    if (upstreamFailure) return new FixtureResponse('Synthetic failure', { status: 503 });
    if (url.pathname.startsWith('/maps/search/'))
      return new FixtureResponse('<link href="/search?tbm=map&amp;pb=!1sQUERY!7i20!10b1">');
    assert.equal(url.pathname, '/search');
    const offset = Number((url.searchParams.get('pb') || '').match(/!7i20!8i(\d+)/)?.[1]);
    assert.ok(Number.isInteger(offset) && offset >= 0 && offset <= 180);
    const concurrentWrite = beforeResponse;
    beforeResponse = undefined;
    await concurrentWrite?.();
    const data: unknown[] = [];
    data[0] = ['Consulta sintética', null, null, 1];
    data[1] = [[10000, center.longitude, center.latitude]];
    data[64] = Array.from({ length: 20 }, (_, index) => {
      const place: unknown[] = [];
      place[9] = [null, null, point.latitude, point.longitude];
      place[11] = 'Contato novo'; place[13] = ['Categoria nova'];
      place[39] = 'Endereço novo'; place[78] = 'ChIJFixture' + (offset + index + 1);
      return [null, place];
    });
    return new FixtureResponse(")]}'\n" + JSON.stringify(data));
  },
});
const base = 'https://gobime.test';
let cookie = '';
type Options = { raw?: string; body?: unknown; cookie?: string; headers?: Record<string, string | null> };
async function send(path: string, status: number, options: Options = {}) {
  const headers = new Headers({ origin: base, 'content-type': 'application/json', cookie: options.cookie ?? cookie });
  for (const [key, value] of Object.entries(options.headers || {})) {
    if (value === null) headers.delete(key); else headers.set(key, value);
  }
  const response = await mf.dispatchFetch(base + path, {
    method: 'POST', headers: Object.fromEntries(headers),
    body: options.raw ?? (options.body === undefined ? undefined : JSON.stringify(options.body)),
  });
  const data = await response.json() as MapsLocationsResponse & { error?: string };
  assert.equal(response.status, status, JSON.stringify(data));
  return { data, response };
}
const path = (id: string) => '/api/maps/' + id + '/locations';
const input: MapsSearchInput = { niche: 'Concessionárias', region: 'Mangabeira, João Pessoa, PB', depth: 3, radius: 10000, extractEmails: true };
const place = (number: number): MapsPlace & { importedAt: string } => ({
  id: 'ChIJFixture' + number, placeId: 'ChIJFixture' + number,
  name: 'Contato salvo ' + number, phone: '+558332345678', emails: ['salvo@example.test'],
  website: 'https://salvo.example.test/', category: 'Categoria salva', address: 'Endereço salvo',
  rating: 4.5, reviews: 99, mapsUrl: 'https://www.google.com/maps/search/?api=1&query=salvo',
  importedAt: '2026-12-09T12:00:00.000Z',
});
try {
  const db = await mf.getD1Database('DB');
  for (const file of readdirSync('drizzle').filter((name) => name.endsWith('.sql')).sort())
    for (const statement of readFileSync('drizzle/' + file, 'utf8').split('--> statement-breakpoint'))
      if (statement.trim()) await db.prepare(statement.trim()).run();
  const anonymous = randomUUID();
  await send(path(anonymous), 401, { body: {}, cookie: '' });
  await send(path(anonymous), 401, { raw: '', cookie: '', headers: {
    'oai-authenticated-user-id': 'forged-workspace', 'oai-authenticated-user-email': 'owner@example.test',
  } });
  const setup = await send('/api/auth', 200, { body: {
    action: 'setup', email: 'owner@example.test', password: 'LocationsFixture123!',
    setupToken: 'maps-locations-test-only-token-32-characters',
  } });
  cookie = setup.response.headers.get('set-cookie')!.split(';')[0];
  const owner = (await db.prepare('SELECT workspace_id FROM gobime_admin WHERE id=1').first<{ workspace_id: string }>())!.workspace_id;
  const seed = async (places = [place(1)], status = 'completed', workspace = owner) => {
    const id = randomUUID();
    await db.prepare(`INSERT INTO gobime_maps_jobs
      (id,owner_id,input,status,results,result_count,search_path,pages,error,created_at,updated_at)
      VALUES(?,?,?,?,?,?,?,2,?,?,?)`).bind(id, workspace, JSON.stringify(input), status,
      JSON.stringify(places), places.length, '/search?tbm=map&pb=legacy',
      status === 'failed' ? 'Erro anterior preservado' : '', '2026-12-09T12:00:00.000Z', '2026-12-09T12:10:00.000Z').run();
    return id;
  };
  const row = (id: string) => db.prepare('SELECT * FROM gobime_maps_jobs WHERE id=?').bind(id).first<Record<string, unknown>>();
  await db.prepare('INSERT INTO gobime_workspaces(owner_id,revision,state,updated_at) VALUES(?,7,?,?)')
    .bind(owner, '{"companies":[{"id":"imported-company"}]}', '2026-12-09').run();
  const crmBefore = await db.prepare('SELECT * FROM gobime_workspaces').all();
  const commandsBefore = await db.prepare('SELECT * FROM gobime_commands').all();

  const csrfHeaders: Record<string, string | null>[] = [
    { origin: 'https://evil.example' }, { origin: 'http://gobime.test' },
    { origin: 'https://gobime.test:444' }, { origin: 'null' }, { origin: null, 'sec-fetch-site': 'cross-site' },
  ];
  for (const headers of csrfHeaders)
    await send(path(anonymous), 403, { body: {}, headers });
  for (const raw of ['', '{']) {
    const response = await send(path(anonymous), 400, { raw });
    assert.match(response.data.error || '', /corpo JSON.*page/);
  }
  await send(path(anonymous), 400);
  for (const body of [null, [], { page: '0' }, { page: -1 }, { page: 10 }, { page: 0.5 }, { page: 0, region: 'Outra' }])
    await send(path(anonymous), 400, { body });
  await send(path(anonymous), 413, { raw: 'x'.repeat(4097) });
  await send(path('not-a-uuid'), 400, { body: {} });
  await send(path(anonymous), 404, { body: {} });
  const foreign = await seed([place(1)], 'completed', 'foreign-workspace');
  const foreignBefore = await row(foreign);
  await send(path(foreign), 404, { body: {} });
  assert.deepEqual(await row(foreign), foreignBefore);
  for (const status of ['queued', 'starting', 'running']) {
    const active = await seed([place(1)], status);
    const before = await row(active);
    await send(path(active), 409, { body: {} });
    assert.deepEqual(await row(active), before);
    await db.prepare("UPDATE gobime_maps_jobs SET status='failed' WHERE id=?").bind(active).run();
  }
  assert.equal(outbound.length, 0, 'Auth, CSRF, validation, cross-workspace and active jobs must not collect.');

  const legacyPlaces = Array.from({ length: 20 }, (_, index) => place(index + 1));
  const legacy = await seed(legacyPlaces);
  const legacyBefore = (await row(legacy))!;
  const repaired = await send(path(legacy), 200, { body: {} });
  assert.equal(repaired.data.matched, 20);
  assert.equal(repaired.data.remaining, 0);
  assert.equal(repaired.data.nextPage, null);
  assert.deepEqual(repaired.data.job.results, legacyPlaces.map((saved) => ({ ...saved, ...point })));
  assert.deepEqual(repaired.data.job.center, center);
  assert.equal(repaired.data.job.status, 'completed');
  assert.match(repaired.response.headers.get('cache-control') || '', /private, no-store/);
  const legacyAfter = (await row(legacy))!;
  for (const key of Object.keys(legacyBefore).filter((key) => !['results', 'search_path', 'updated_at'].includes(key)))
    assert.deepEqual(legacyAfter[key], legacyBefore[key], key);
  const cursor = JSON.parse(legacyAfter.search_path as string);
  assert.equal(cursor.version, 2);
  assert.deepEqual(cursor.center, center);
  assert.deepEqual(cursor.offsets, [40]);
  const afterEgress = outbound.length;
  await send(path(legacy), 200, { body: {} });
  assert.equal(outbound.length, afterEgress, 'A repaired job is a no-op.');
  assert.deepEqual(await row(legacy), legacyAfter);

  const partial = await seed([place(21)]);
  const page0 = (await send(path(partial), 200, { body: { page: 0 } })).data;
  assert.equal(page0.matched, 0);
  assert.equal(page0.remaining, 1);
  assert.equal(page0.nextPage, 1);
  const partialBeforeError = await row(partial);
  upstreamFailure = true;
  await send(path(partial), 502, { body: { page: 1 } });
  assert.deepEqual(await row(partial), partialBeforeError);
  upstreamFailure = false;
  const page1 = (await send(path(partial), 200, { body: { page: 1 } })).data;
  assert.equal(page1.matched, 1);
  assert.equal(page1.remaining, 0);
  assert.equal(page1.nextPage, null);
  assert.deepEqual(page1.job.results, [{ ...place(21), ...point }]);
  await send(path(partial), 400, { body: { page: 3 } });
  const failed = await seed([place(1)], 'failed');
  const failedRecovery = (await send(path(failed), 200, { body: {} })).data;
  assert.equal(failedRecovery.job.status, 'failed');
  assert.equal(failedRecovery.job.error, 'Erro anterior preservado');

  for (const field of ['results', 'updated_at', 'status', 'search_path']) {
    const conflict = await seed();
    const value = field === 'results' ? JSON.stringify([{ ...place(1), phone: '+5583987654321' }])
      : field === 'status' ? 'failed' : field === 'search_path' ? '{"version":3}' : '2026-12-10T00:00:00.000Z';
    beforeResponse = async () => { await db.prepare(`UPDATE gobime_maps_jobs SET ${field}=? WHERE id=?`).bind(value, conflict).run(); };
    await send(path(conflict), 409, { body: {} });
    const saved = (await row(conflict))!;
    assert.equal(saved[field], value);
    if (field !== 'results') assert.deepEqual(JSON.parse(saved.results as string), [place(1)]);
  }

  assert.deepEqual((await db.prepare('SELECT * FROM gobime_workspaces').all()).results, crmBefore.results);
  assert.deepEqual((await db.prepare('SELECT * FROM gobime_commands').all()).results, commandsBefore.results);
  await db.prepare('UPDATE gobime_limits SET attempts=60 WHERE key=?').bind('maps-locations:' + owner).run();
  const rateBefore = outbound.length;
  await send(path(await seed()), 429, { body: {} });
  assert.equal(outbound.length, rateBefore);
  assert.equal((await db.prepare('SELECT count(*) AS total FROM gobime_limits WHERE key=?').bind('maps-locations:' + owner).first<{ total: number }>())?.total, 1);
  console.log('Maps locations integration passed: auth/CSRF, strict body, owner isolation, active 409, 20/20 coordinates, raw fields, cursor v2, pagination/retry, failed status, CAS conflicts, CRM unchanged, shared rate limit.');
} finally {
  await mf.dispose();
}
