import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { Miniflare } from 'miniflare';
import { briefingConfigs } from '../lib/briefings.ts';

// Isolated, ephemeral D1/R2. Never uses the owner's local or deployed database.
const modulePaths = readdirSync('dist/server', { recursive: true })
  .filter((path) => String(path).endsWith('.js'))
  .map((path) => resolve('dist/server', String(path)));
modulePaths.sort((a, b) =>
  a === resolve('dist/server/index.js')
    ? -1
    : b === resolve('dist/server/index.js')
      ? 1
      : a.localeCompare(b),
);
const mf = new Miniflare({
  modules: modulePaths.map((path) => ({ type: 'ESModule' as const, path })),
  modulesRoot: resolve('dist/server'),
  compatibilityDate: '2026-05-15',
  compatibilityFlags: ['nodejs_compat'],
  ...(process.argv.includes('--preview')
    ? {
        port: 3310,
        assets: {
          directory: resolve('dist/client'),
          binding: 'ASSETS',
          routerConfig: { has_user_worker: true },
        },
      }
    : {}),
  d1Databases: ['DB'],
  r2Buckets: ['FILES'],
  bindings: {
    GOBIME_ADMIN_SETUP_TOKEN: 'integration-only-setup-token-32-characters',
  },
});
const checks: string[] = [];
try {
  const db = await mf.getD1Database('DB');
  for (const file of readdirSync('drizzle')
    .filter((file) => file.endsWith('.sql'))
    .sort()) {
    for (const statement of readFileSync('drizzle/' + file, 'utf8').split(
      '--> statement-breakpoint',
    )) {
      if (statement.trim()) await db.prepare(statement.trim()).run();
    }
  }
  const publicRoutes = [
    '/', '/websiteseprecos', '/sistemas', '/portfolio', '/portfolio-de-videos',
    '/consultoria-ia', '/briefing', '/briefing-sites', '/briefing-sistem',
    '/briefing-idvisual', '/briefing-videos', '/idealizador', '/apresentacao',
    '/paraparceiros', '/pacotesparceiros', '/pacotesatomicos',
    '/gemini-pro-18-meses', '/politica-de-privacidade', '/termos-de-uso',
    '/login', '/crm', '/crm/produtos', '/crm/scripts-venda', '/crm/financeiro', '/crm/vendas', '/crm/captacao', '/crm/captacao-mapa',
  ];
  for (const route of publicRoutes) {
    const response = await mf.dispatchFetch('https://gobime.test' + route);
    const html = await response.text();
    assert.equal(response.status, 200, `${route}: ${html.slice(0, 300)}`);
    assert.match(html, /<html[\s>]/, route);
  }
  checks.push(`${publicRoutes.length} public and CRM routes rendered successfully from the production build.`);
  const request = async (
    path: string,
    method = 'GET',
    body?: unknown,
    cookie = '',
    extra: Record<string, string> = {},
  ) => {
    const response = await mf.dispatchFetch('https://gobime.test' + path, {
      method,
      headers: {
        origin: 'https://gobime.test',
        'Content-Type': 'application/json',
        cookie,
        ...extra,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();
    let data: {
      total?: number;
      answers: Record<string, string>;
      notes?: string;
      status?: string;
    };
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`${path}: ${response.status} ${text.slice(0, 400)}`);
    }
    return { response, data };
  };
  for (const path of [
    '/api/state',
    '/api/briefings',
    '/api/files?id=' + crypto.randomUUID(),
  ]) {
    assert.equal((await request(path)).response.status, 401);
    assert.equal(
      (
        await request(path, 'GET', undefined, '', {
          'oai-authenticated-user-id': 'forged',
          'oai-authenticated-user-email': 'admin@example.test',
        })
      ).response.status,
      401,
    );
  }
  assert.equal(
    (
      await request('/api/auth', 'POST', {
        action: 'setup',
        email: 'qa@example.test',
        password: 'Integration123!',
      })
    ).response.status,
    403,
  );
  checks.push(
    'Anonymous and forged-header access rejected; production setup requires its secret.',
  );
  const submitted: string[] = [];
  for (const [kind, config] of Object.entries(briefingConfigs)) {
    const answers: Record<string, string> = {};
    for (const field of config.steps.flatMap((step) => [...step.fields])) {
      if (field.required)
        answers[field.id] =
          field.type === 'select'
            ? field.options![0].value
            : field.type === 'email'
              ? `qa-${kind}@example.test`
              : field.type === 'tel'
                ? '81999998888'
                : `Teste de integração ${field.label}`;
    }
    const id = crypto.randomUUID(),
      body = { id, kind, answers, consent: true };
    assert.equal(
      (await request('/api/briefings', 'POST', { ...body, consent: false }))
        .response.status,
      400,
    );
    assert.equal(
      (
        await request('/api/briefings', 'POST', {
          ...body,
          answers: { ...answers, email: 'invalid' },
        })
      ).response.status,
      400,
    );
    assert.equal(
      (await request('/api/briefings', 'POST', { ...body, answers: {} }))
        .response.status,
      400,
    );
    assert.equal(
      (
        await request('/api/briefings', 'POST', body, '', {
          origin: 'https://evil.test',
        })
      ).response.status,
      403,
    );
    assert.equal(
      (await request('/api/briefings', 'POST', { ...body, website: 'spam' }))
        .response.status,
      400,
    );
    assert.equal(
      (await request('/api/briefings', 'POST', body)).response.status,
      201,
    );
    assert.equal(
      (await request('/api/briefings', 'POST', body)).response.status,
      200,
    );
    assert.equal(
      (
        await request('/api/briefings', 'POST', {
          ...body,
          answers: { ...answers, nome: 'Alterado' },
        })
      ).response.status,
      409,
    );
    submitted.push(id);
  }
  checks.push(
    'All configured briefing types persisted; validation, consent, origin and idempotency checked.',
  );
  const setup = await request('/api/auth', 'POST', {
    action: 'setup',
    email: 'qa@example.test',
    password: 'Integration123!',
    setupToken: 'integration-only-setup-token-32-characters',
  });
  assert.equal(setup.response.status, 200);
  const cookie = setup.response.headers.get('set-cookie')!.split(';')[0];
  assert.match(setup.response.headers.get('set-cookie')!, /HttpOnly/);
  assert.match(setup.response.headers.get('set-cookie')!, /Secure/);
  const inbox = await request('/api/briefings', 'GET', undefined, cookie);
  assert.equal(inbox.data.total, Object.keys(briefingConfigs).length);
  assert.equal(
    (await request('/api/briefings?kind=sites', 'GET', undefined, cookie)).data
      .total,
    1,
  );
  const detail = await request(
    '/api/briefings?id=' + submitted[0],
    'GET',
    undefined,
    cookie,
  );
  assert.equal(detail.data.answers.email, 'qa-sites@example.test');
  const update = {
    id: submitted[0],
    revision: 0,
    status: 'Em análise',
    notes: 'Revisar escopo com cliente.',
  };
  assert.equal(
    (await request('/api/briefings', 'PATCH', update)).response.status,
    401,
  );
  assert.equal(
    (await request('/api/briefings', 'PATCH', update, cookie)).response.status,
    200,
  );
  assert.equal(
    (await request('/api/briefings', 'PATCH', update, cookie)).response.status,
    409,
  );
  const saved = await request(
    '/api/briefings?id=' + submitted[0],
    'GET',
    undefined,
    cookie,
  );
  assert.equal(saved.data.notes, update.notes);
  assert.equal(saved.data.status, 'Em análise');
  assert.equal(
    (await request('/api/state', 'GET', undefined, cookie)).response.status,
    200,
  );
  assert.equal(
    (
      await request('/api/auth', 'POST', {
        action: 'setup',
        email: 'other@example.test',
        password: 'Integration123!',
        setupToken: 'integration-only-setup-token-32-characters',
      })
    ).response.status,
    409,
  );
  assert.equal(
    (await request('/api/auth', 'POST', { action: 'logout' }, cookie)).response
      .status,
    200,
  );
  assert.equal(
    (await request('/api/briefings', 'GET', undefined, cookie)).response.status,
    401,
  );
  assert.equal(
    (
      await request('/api/auth', 'POST', {
        action: 'login',
        email: 'qa@example.test',
        password: 'bad',
      })
    ).response.status,
    401,
  );
  assert.equal(
    (
      await request('/api/auth', 'POST', {
        action: 'login',
        email: 'qa@example.test',
        password: 'Integration123!',
      })
    ).response.status,
    200,
  );
  checks.push(
    'Admin login, secure cookie, CRM access, inbox filters, detail, notes, edit conflicts and session revocation checked.',
  );
  const raceId = crypto.randomUUID();
  const raceAnswers = {
    ...detail.data.answers,
    email: 'concurrent@example.test',
  };
  const concurrent = await Promise.all([
    request('/api/briefings', 'POST', {
      id: raceId,
      kind: 'sites',
      answers: { ...raceAnswers, nome: 'Primeira resposta' },
      consent: true,
    }),
    request('/api/briefings', 'POST', {
      id: raceId,
      kind: 'sites',
      answers: { ...raceAnswers, nome: 'Outra resposta' },
      consent: true,
    }),
  ]);
  assert.deepEqual(
    concurrent.map((r) => r.response.status).sort((a, b) => a - b),
    [201, 409],
  );
  assert.equal(
    (
      await db
        .prepare('SELECT count(*) AS total FROM gobime_briefings WHERE id=?')
        .bind(raceId)
        .first<{ total: number }>()
    )?.total,
    1,
  );
  checks.push(
    'Concurrent submissions with conflicting answers never report two successes.',
  );
  const large = await mf.dispatchFetch('https://gobime.test/api/briefings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: 'x'.repeat(128001),
  });
  assert.equal(large.status, 413);
  checks.push('Oversized public requests rejected.');
  console.log(checks.join('\n'));
  if (process.argv.includes('--preview')) {
    const owner = await db.prepare('SELECT workspace_id FROM gobime_admin WHERE id=1').first<{workspace_id: string}>();
    if (!owner) throw new Error('Synthetic preview owner missing');
    const input = { niche: 'Estabelecimentos QA', region: 'Curitiba, PR', depth: 1, radius: 3000, extractEmails: false };
    const center = { latitude: -25.44, longitude: -49.28 };
    const results = Array.from({length: 5}, (_, index) => ({
      id: 'ChIJFixturePreview' + index, placeId: 'ChIJFixturePreview' + index,
      name: 'Empresa fictícia QA ' + (index + 1), category: 'Estabelecimento de teste',
      address: 'Endereço exclusivamente sintético · Curitiba, PR', phone: '+12025550101',
      emails: [], website: '', rating: 4.5, reviews: 10,
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=fixture',
      latitude: center.latitude + index * 0.002, longitude: center.longitude + index * 0.003,
    }));
    const cursor = {version: 2, paths: [''], offsets: [20], exhausted: [true], nextTerm: 0, center, outsideRadius: 0, missingCoordinates: 0};
    const now = new Date().toISOString();
    await db.prepare('INSERT INTO gobime_maps_jobs(id,owner_id,input,status,results,result_count,search_path,pages,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)')
      .bind(crypto.randomUUID(), owner.workspace_id, JSON.stringify(input), 'completed', JSON.stringify(results), results.length, JSON.stringify(cursor), 1, now, now).run();
    console.log('Isolated QA preview: ' + (await mf.ready));
    console.log('Synthetic QA login: qa@example.test / Integration123!');
    await new Promise<void>((done) => process.once('SIGINT', () => done()));
  }
} finally {
  await mf.dispose();
}
