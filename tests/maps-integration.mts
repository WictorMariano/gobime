import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Miniflare, Response as FixtureResponse, type MiniflareOptions } from 'miniflare';
import type { Request as FixtureRequest } from 'miniflare';
import type { MapsJob, MapsOverview } from '../lib/maps-jobs.ts';
import type { MapsSearchInput } from '../lib/maps.ts';
import type { Command, Snapshot } from '../lib/types.ts';

// Run after the production build: node --import tsx tests/maps-integration.mts
// D1/R2 are ephemeral. Every outbound fetch is intercepted; there is no network fallback.
const base = 'https://gobime.test';
const setupToken = 'maps-integration-only-setup-token-32-characters';
const email = 'maps-owner@example.test';
const password = 'SyntheticMaps123!';
const search: MapsSearchInput = {
  niche: 'Estabelecimentos sintéticos', region: 'Cidade Fixture, ZZ',
  depth: 1, radius: 10000, extractEmails: false,
};

function deferred() {
  let release!: () => void;
  const promise = new Promise<void>((resolvePromise) => { release = resolvePromise; });
  return { promise, release };
}

async function bounded<T>(promise: Promise<T>, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Timeout: ' + label)), 10000);
      }),
    ]);
  } finally { clearTimeout(timer); }
}

// Entirely synthetic businesses, .example websites and fictional 202-555-01xx numbers.
function googleResults(count: number, options: { radiusCases?: boolean; emailWebsites?: boolean } = {}) {
  const data: unknown[] = [];
  data[0] = ['Consulta sintética', null, null, count ? 1 : 0];
  data[1] = [[10000, -45.678, -12.345]];
  data[64] = Array.from({ length: count }, (_, index) => {
    const number = index + 1;
    const place: unknown[] = [];
    place[4] = [null, null, null, null, null, null, null, 4.5, number + 10];
    place[7] = ['https://empresa-' + number + '.maps-fixture.' + (options.emailWebsites ? 'example.com' : 'example') + '/'];
    place[9] = options.radiusCases && index === 2 ? []
      : [null, null, options.radiusCases && index === 1 ? -13.345 : -12.345, -45.678];
    place[10] = '0xabc:0x' + number.toString(16);
    place[11] = 'Empresa sintética ' + number;
    place[13] = ['Categoria sintética'];
    place[39] = 'Rua Sintética, ' + number + ', Cidade Fixture, ZZ';
    place[78] = 'ChIJMapsFixture' + number;
    const phone = '+1 (202) 555-01' + String(number).padStart(2, '0');
    place[178] = [[null, [null, [phone]]]];
    return [null, place];
  });
  return ")]}'\n" + JSON.stringify(data);
}

type Fixture = {
  count: number;
  radiusCases?: boolean;
  emailWebsites?: boolean;
  firstPageRedirect?: boolean;
  secondPage?: 'captcha' | 'http-error' | 'format';
  gate?: { entered: ReturnType<typeof deferred>; resume: ReturnType<typeof deferred> };
};
let fixture: Fixture = { count: 2 };
const emailWebsiteHost = /^empresa-[1-3]\.maps-fixture\.example\.com$/;
const outbound: URL[] = [];
const outboundViolations: string[] = [];
const modulePaths = readdirSync('dist/server', { recursive: true })
  .filter((path) => String(path).endsWith('.js'))
  .map((path) => resolve('dist/server', String(path)));
const entry = resolve('dist/server/index.js');
assert.ok(modulePaths.includes(entry), 'Build the production Worker before running Maps integration.');
modulePaths.sort((a, b) => a === entry ? -1 : b === entry ? 1 : a.localeCompare(b));
const options: MiniflareOptions = {
  modules: modulePaths.map((path) => ({ type: 'ESModule' as const, path })),
  modulesRoot: resolve('dist/server'),
  compatibilityDate: '2026-05-15', compatibilityFlags: ['nodejs_compat'],
  d1Databases: ['DB'], r2Buckets: ['FILES'], d1Persist: false, r2Persist: false,
  bindings: {
    GOBIME_ADMIN_SETUP_TOKEN: setupToken,
    GOBIME_ADMIN_EMAIL: email, GOBIME_TRUST_SITES_AUTH: 'false',
  },
  outboundService: async (request: FixtureRequest) => {
    const url = new URL(request.url);
    outbound.push(url);
    if (request.method !== 'GET' || request.headers.has('cookie') || request.headers.has('authorization')) {
      outboundViolations.push(request.method + ' ' + url.href);
      return new FixtureResponse('Unexpected outbound request; real network is disabled.', { status: 502 });
    }
    const current = fixture;
    // Reserved example.com hosts and DNS replies are synthetic; this handler never forwards fetches.
    if (current.emailWebsites && url.origin === 'https://cloudflare-dns.com'
      && url.pathname === '/dns-query' && emailWebsiteHost.test(url.searchParams.get('name') || '')
      && ['A', 'AAAA'].includes(url.searchParams.get('type') || '')) {
      return new FixtureResponse(JSON.stringify({ Status: 0, Answer: url.searchParams.get('type') === 'A'
        ? [{ type: 1, data: '93.184.216.34' }] : [] }), { headers: { 'Content-Type': 'application/dns-json' } });
    }
    if (current.emailWebsites && url.protocol === 'https:' && !url.port
      && emailWebsiteHost.test(url.hostname) && url.pathname === '/' && !url.search) {
      return new FixtureResponse('<html><a href="mailto:contato@' + url.hostname + '">Contato sintético</a></html>', {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }
    if (url.origin !== 'https://www.google.com'
      || !(url.pathname.startsWith('/maps/search/') || url.pathname === '/search')) {
      outboundViolations.push(request.method + ' ' + url.href);
      return new FixtureResponse('Unexpected outbound request; real network is disabled.', { status: 502 });
    }
    if (url.pathname.startsWith('/maps/search/')) {
      if (current.firstPageRedirect) return new FixtureResponse(null, {
        status: 307, headers: { Location: 'https://redirect.maps-fixture.invalid/private-fixture' },
      });
      return new FixtureResponse('<html><head><link href="/search?tbm=map&amp;pb=!1sQUERY!7i20!10b1"></head></html>', {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }
    const pb = url.searchParams.get('pb') || '';
    if (url.searchParams.get('tbm') !== 'map' || !/!7i20!8i\d+/.test(pb)) {
      outboundViolations.push('Unexpected pagination: ' + url.href);
      return new FixtureResponse('Invalid pagination fixture.', { status: 502 });
    }
    const offset = Number(pb.match(/!8i(\d+)/)?.[1]);
    if (current.gate) {
      current.gate.entered.release();
      await current.gate.resume.promise;
    }
    if (offset >= 20 && current.secondPage) {
      if (current.secondPage === 'captcha') return new FixtureResponse('<html>Our systems have detected unusual traffic. CAPTCHA fixture.</html>');
      if (current.secondPage === 'http-error') return new FixtureResponse('Synthetic upstream failure.', { status: 503 });
      return new FixtureResponse(")]}'\n[[]]");
    }
    return new FixtureResponse(googleResults(current.count, current), { headers: { 'Content-Type': 'application/json' } });
  },
};
const mf = new Miniflare(options);
let cookie = '';
type RequestOptions = {
  method?: string; body?: unknown; raw?: string; cookie?: string;
  headers?: Record<string, string | null>;
};
async function request<T = { error?: string }>(path: string, opts: RequestOptions = {}) {
  const headers: Record<string, string> = { origin: base, 'content-type': 'application/json', cookie: opts.cookie ?? cookie };
  for (const [key, value] of Object.entries(opts.headers || {})) {
    if (value === null) delete headers[key];
    else headers[key] = value;
  }
  const response = await mf.dispatchFetch(base + path, {
    method: opts.method || 'GET', headers,
    body: opts.raw ?? (opts.body === undefined ? undefined : JSON.stringify(opts.body)),
  });
  const text = await response.text();
  let data: T & { error?: string };
  try { data = JSON.parse(text) as T & { error?: string }; }
  catch { throw new Error(`${opts.method || 'GET'} ${path}: ${response.status} ${text.slice(0, 400)}`); }
  return { response, data };
}
async function expect<T = { error?: string }>(path: string, status: number, opts: RequestOptions = {}) {
  const result = await request<T>(path, opts);
  assert.equal(result.response.status, status, `${opts.method || 'GET'} ${path}: ${JSON.stringify(result.data)}`);
  return result;
}
type JobResponse = { job: MapsJob };
const checks: string[] = [];
const checked = (message: string) => { checks.push(message); console.log(message); };

try {
  let db = await mf.getD1Database('DB');
  for (const file of readdirSync('drizzle').filter((file) => file.endsWith('.sql')).sort()) {
    for (const statement of readFileSync('drizzle/' + file, 'utf8').split('--> statement-breakpoint')) {
      if (statement.trim()) await db.prepare(statement.trim()).run();
    }
  }
  const anonymousId = randomUUID();
  const anonymousCommand: Command = { id: randomUUID(), revision: 0, type: 'maps.import', payload: { places: [] } };
  const protectedRequests = [
    { path: '/api/maps' },
    { path: '/api/maps', method: 'POST', body: { ...search, id: anonymousId } },
    { path: '/api/maps/' + anonymousId },
    { path: '/api/maps/' + anonymousId, method: 'POST' },
    { path: '/api/maps/check', method: 'POST' },
    { path: '/api/state' },
    { path: '/api/state', method: 'POST', body: anonymousCommand },
  ];
  for (const { path, ...opts } of protectedRequests) {
    await expect(path, 401, { ...opts, cookie: '' });
    await expect(path, 401, { ...opts, cookie: '', headers: {
      'oai-authenticated-user-id': 'forged-fixture-owner', 'oai-authenticated-user-email': email,
    } });
  }
  assert.equal(outbound.length, 0);
  await expect('/api/auth', 403, { method: 'POST', body: { action: 'setup', email, password } });
  const setup = await expect('/api/auth', 200, { method: 'POST', body: { action: 'setup', email, password, setupToken } });
  assert.match(setup.response.headers.get('set-cookie') || '', /HttpOnly/);
  assert.match(setup.response.headers.get('set-cookie') || '', /Secure/);
  assert.match(setup.response.headers.get('set-cookie') || '', /SameSite=Lax/);
  const login = await expect('/api/auth', 200, { method: 'POST', body: { action: 'login', email, password } });
  cookie = login.response.headers.get('set-cookie')!.split(';')[0];
  assert.ok(cookie.startsWith('gobime_session='));
  const admin = await db.prepare('SELECT workspace_id FROM gobime_admin WHERE id=1').first<{ workspace_id: string }>();
  assert.ok(admin);
  const owner = admin.workspace_id;
  checked('Maps routes and state reject anonymous/forged-header access; setup/login issue a secure session.');

  const jobId = randomUUID();
  const input = { ...search, id: jobId };
  const csrfHeaders: Record<string, string | null>[] = [
    { origin: 'https://evil.example' }, { origin: 'http://gobime.test' },
    { origin: 'https://gobime.test:444' }, { origin: 'null' },
    { origin: null, 'sec-fetch-site': 'cross-site' },
  ];
  for (const headers of csrfHeaders) {
    await expect('/api/maps', 403, { method: 'POST', body: input, headers });
    await expect('/api/maps/' + jobId, 403, { method: 'POST', headers });
    await expect('/api/maps/check', 403, { method: 'POST', headers });
  }
  assert.equal(outbound.length, 0);
  const created = (await expect<JobResponse>('/api/maps', 201, { method: 'POST', body: input })).data.job;
  assert.equal(created.status, 'queued');
  assert.deepEqual(created.results, []);
  assert.deepEqual((await expect<JobResponse>('/api/maps', 201, { method: 'POST', body: input })).data.job, created);
  await expect('/api/maps', 409, { method: 'POST', body: { ...input, niche: 'Outra consulta sintética' } });
  await expect('/api/maps', 409, { method: 'POST', body: { ...search, id: randomUUID() } });
  assert.equal((await db.prepare('SELECT count(*) AS total FROM gobime_maps_jobs WHERE owner_id=?').bind(owner).first<{ total: number }>())?.total, 1);
  assert.equal(outbound.length, 0, 'Creating or repeating a job must not collect pages.');
  const overview = await expect<MapsOverview>('/api/maps', 200);
  assert.equal(overview.data.configured, true);
  assert.equal(overview.data.jobs[0].resultCount, 0);
  assert.match(overview.response.headers.get('cache-control') || '', /no-store/);
  assert.deepEqual((await expect<JobResponse>('/api/maps/' + jobId, 200)).data.job, created);
  assert.equal(outbound.length, 0, 'GET must never advance collection.');
  checked('CSRF rejects origin/scheme/port mismatches; creation is idempotent and one active search is enforced.');

  const collected = (await expect<JobResponse>('/api/maps/' + jobId, 200, { method: 'POST' })).data.job;
  assert.equal(collected.status, 'completed', JSON.stringify({
    error: collected.error, outbound: outbound.map((url) => url.href), outboundViolations,
  }));
  assert.equal(collected.results.length, 2);
  assert.equal(collected.results[0].name, 'Empresa sintética 1');
  assert.equal(collected.results[0].phone, '+12025550101');
  assert.equal(collected.results[0].website, 'https://empresa-1.maps-fixture.example/');
  assert.equal(collected.results[0].rating, 4.5);
  assert.equal(collected.results[0].reviews, 11);
  assert.deepEqual(collected.results[0].emails, []);
  assert.deepEqual(collected.center, { latitude: -12.345, longitude: -45.678 });
  assert.match(collected.results[0].mapsUrl, /query_place_id=ChIJMapsFixture1/);
  assert.equal(outbound.length, 2, 'First page uses one Maps HTML request and one structured search request.');
  assert.deepEqual((await expect<JobResponse>('/api/maps/' + jobId, 200)).data.job, collected);
  await expect('/api/maps/' + jobId, 200, { method: 'POST' });
  assert.equal(outbound.length, 2, 'Completed jobs and GET reloads must not fetch again.');

  const foreignId = randomUUID();
  const now = new Date().toISOString();
  await db.prepare('INSERT INTO gobime_maps_jobs(id,owner_id,input,created_at,updated_at) VALUES(?,?,?,?,?)')
    .bind(foreignId, 'other-fixture-workspace', JSON.stringify(search), now, now).run();
  await expect('/api/maps/' + foreignId, 404);
  await expect('/api/maps/' + foreignId, 404, { method: 'POST' });
  assert.ok(!(await expect<MapsOverview>('/api/maps', 200)).data.jobs.some((job) => job.id === foreignId));
  assert.equal(outbound.length, 2);
  checked('POST collects a depth-1 job; GET reloads persist results and foreign workspaces cannot read or advance jobs.');

  const before = (await expect<Snapshot>('/api/state', 200)).data;
  const command: Command = {
    id: randomUUID(), revision: before.revision, type: 'maps.import',
    payload: { places: collected.results, niche: search.niche, region: search.region },
  };
  const imported = (await expect<Snapshot>('/api/state', 200, { method: 'POST', body: command })).data;
  assert.equal(imported.state.companies.length, before.state.companies.length + 2);
  assert.equal(imported.state.opportunities.length, before.state.opportunities.length + 2);
  const newCompanies = imported.state.companies.filter((company) => !before.state.companies.some((old) => old.id === company.id));
  for (const company of newCompanies) {
    assert.equal(company.source, 'Google Maps');
    assert.equal(imported.state.opportunities.filter((opportunity) => opportunity.companyId === company.id).length, 1);
  }
  const replay = (await expect<Snapshot>('/api/state', 200, { method: 'POST', body: command })).data;
  assert.equal(replay.revision, imported.revision);
  assert.deepEqual(replay.state.companies, imported.state.companies);
  const reimported = (await expect<Snapshot>('/api/state', 200, { method: 'POST', body: { ...command, id: randomUUID(), revision: replay.revision } })).data;
  assert.deepEqual(reimported.state.companies, imported.state.companies);
  assert.deepEqual(reimported.state.opportunities, imported.state.opportunities);
  await mf.setOptions({ ...options, bindings: { ...options.bindings, MAPS_FIXTURE_RELOAD: '1' } });
  db = await mf.getD1Database('DB');
  assert.deepEqual((await expect<JobResponse>('/api/maps/' + jobId, 200)).data.job, collected);
  assert.deepEqual((await expect<Snapshot>('/api/state', 200)).data.state.companies, imported.state.companies);
  assert.equal(outbound.length, 2, 'Reloading the Worker must not restart the collection.');
  checked('maps.import creates two companies/opportunities, deduplicates new commands, and survives a Worker reload.');

  const raceBefore = (await expect<Snapshot>('/api/state', 200)).data;
  const commands: Command[] = ['A', 'B'].map((suffix) => ({
    id: randomUUID(), revision: raceBefore.revision, type: 'lead.save',
    payload: { name: 'Concorrência sintética ' + suffix + ' ' + randomUUID() },
  }));
  const race = await Promise.all(commands.map((body) => request<Snapshot>('/api/state', { method: 'POST', body })));
  assert.deepEqual(race.map(({ response }) => response.status).sort(), [200, 409]);
  const loser = commands[race.findIndex(({ response }) => response.status === 409)];
  const winner = commands[race.findIndex(({ response }) => response.status === 200)];
  assert.equal(await db.prepare('SELECT command_id FROM gobime_commands WHERE owner_id=? AND command_id=?').bind(owner, loser.id).first(), null,
    'The losing command must not receive a receipt for an unapplied update.');
  assert.ok(await db.prepare('SELECT command_id FROM gobime_commands WHERE owner_id=? AND command_id=?').bind(owner, winner.id).first());
  const afterRace = (await expect<Snapshot>('/api/state', 200)).data;
  assert.equal(afterRace.state.companies.length, raceBefore.state.companies.length + 1);
  const retried = (await expect<Snapshot>('/api/state', 200, { method: 'POST', body: { ...loser, revision: afterRace.revision } })).data;
  assert.equal(retried.revision, afterRace.revision + 1);
  assert.equal(retried.state.companies.length, raceBefore.state.companies.length + 2);
  for (const item of commands) assert.equal(retried.state.companies.filter((company) => company.name === item.payload.name).length, 1);
  assert.ok(await db.prepare('SELECT command_id FROM gobime_commands WHERE owner_id=? AND command_id=?').bind(owner, loser.id).first());
  checked('Concurrent state commands have one winner, no false receipt, and the loser really applies on retry.');

  const invalidInputs = [
    { ...search, id: 'not-a-uuid' }, { ...search, depth: 0 }, { ...search, depth: 11 },
    { ...search, depth: 1.5 }, { ...search, depth: '1' },
    { ...search, niche: '' }, { ...search, niche: 'aa,bb,cc,dd,ee,ff' },
    { ...search, region: '' }, { ...search, extractEmails: 'true' },
    { ...search, radius: 99 }, { ...search, radius: 50001 },
    { ...search, radius: 100.5 }, { ...search, radius: '2000' },
    { ...search, latitude: 0 }, { ...search, longitude: 0 },
    { ...search, latitude: 91, longitude: 0 }, { ...search, latitude: 0, longitude: -181 },
    { ...search, language: 'fr' }, { ...search, maxTime: 29 }, { ...search, maxTime: 601 },
    { ...search, maxTime: 30.5 }, { ...search, maxTime: '30' },
    { ...search, endpoint: 'http://127.0.0.1/private-fixture' },
  ];
  const beforeInvalid = outbound.length;
  for (const invalid of invalidInputs) await expect('/api/maps', 400, { method: 'POST', body: { id: randomUUID(), ...invalid } });
  await expect('/api/maps', 400, { method: 'POST', raw: '{' });
  await expect('/api/maps', 413, { method: 'POST', raw: 'x'.repeat(4097) });
  await expect('/api/maps/not-a-uuid', 400);
  await expect('/api/maps/' + randomUUID(), 404);
  assert.equal(outbound.length, beforeInvalid);
  checked('Out-of-range depth/radius/time, invalid email/language/coordinates, unknown fields and malformed bodies fail before egress.');

  for (const advanced of [
    { depth: 6, radius: 2000, language: 'es', maxTime: 30, latitude: -12.345, longitude: -45.678 },
    { depth: 10, radius: 50000, language: 'en', maxTime: 600 },
    { depth: 1, radius: 100, language: 'pt', maxTime: 30 },
  ] as const) {
    fixture = { count: 2 };
    const advancedId = randomUUID();
    const body = { ...search, ...advanced, id: advancedId };
    const beforeAdvanced: number = outbound.length;
    const saved = (await expect<JobResponse>('/api/maps', 201, { method: 'POST', body })).data.job;
    for (const [key, value] of Object.entries(advanced)) assert.equal(saved[key as keyof MapsJob], value);
    assert.equal(outbound.length, beforeAdvanced);
    const completed = (await expect<JobResponse>('/api/maps/' + advancedId, 200, { method: 'POST' })).data.job;
    assert.equal(completed.status, 'completed');
    assert.equal(completed.results.length, 2);
    assert.equal(outbound.length, beforeAdvanced + 2);
    for (const url of outbound.slice(beforeAdvanced)) assert.equal(url.searchParams.get('hl'), advanced.language === 'pt' ? 'pt-BR' : advanced.language);
  }
  checked('Depth 6/10, radius 100/2000/50000, paired coordinates, all languages and maxTime 30/600 are accepted and persisted.');

  fixture = { count: 3, radiusCases: true };
  const radiusId = randomUUID();
  await expect('/api/maps', 201, { method: 'POST', body: { ...search, radius: 2000, id: radiusId } });
  const withinRadius = (await expect<JobResponse>('/api/maps/' + radiusId, 200, { method: 'POST' })).data.job;
  assert.equal(withinRadius.status, 'completed');
  assert.deepEqual(withinRadius.center, { latitude: -12.345, longitude: -45.678 });
  assert.deepEqual(withinRadius.results.map((place) => place.placeId), ['ChIJMapsFixture1']);
  assert.equal(withinRadius.progress?.outsideRadius, 1);
  assert.equal(withinRadius.progress?.missingCoordinates, 1);
  checked('The Google viewport supplies the center; radius filtering excludes distant and unlocated businesses.');

  fixture = { count: 3, emailWebsites: true };
  const emailId = randomUUID();
  const beforeEmails = outbound.length;
  await expect('/api/maps', 201, { method: 'POST', body: { ...search, extractEmails: true, maxTime: 600, id: emailId } });
  const queryDone = (await expect<JobResponse>('/api/maps/' + emailId, 200, { method: 'POST' })).data.job;
  assert.equal(queryDone.status, 'running');
  assert.equal(queryDone.results.length, 3);
  assert.equal(queryDone.progress?.phase, 'emails');
  assert.equal(queryDone.progress?.emailIndex, 0);
  assert.ok(queryDone.results.every((place) => place.emails.length === 0));
  await expect('/api/maps/' + emailId, 200, { method: 'POST' });
  assert.equal(outbound.length, beforeEmails + 2, 'Email enrichment respects the persisted polling delay.');
  await db.prepare('UPDATE gobime_maps_jobs SET next_poll_at=0 WHERE id=? AND owner_id=?').bind(emailId, owner).run();
  const emailBatch = (await expect<JobResponse>('/api/maps/' + emailId, 200, { method: 'POST' })).data.job;
  assert.equal(emailBatch.status, 'running');
  assert.equal(emailBatch.progress?.emailIndex, 2);
  assert.equal(emailBatch.progress?.emailVisited, 2);
  assert.equal(emailBatch.progress?.emailFailed, 0);
  assert.deepEqual(emailBatch.results[0].emails, ['contato@empresa-1.maps-fixture.example.com']);
  assert.deepEqual(emailBatch.results[1].emails, ['contato@empresa-2.maps-fixture.example.com']);
  assert.deepEqual(emailBatch.results[2].emails, []);
  const beforeEmailReload = outbound.length;
  await mf.setOptions({ ...options, bindings: { ...options.bindings, MAPS_FIXTURE_RELOAD: '2' } });
  db = await mf.getD1Database('DB');
  assert.deepEqual((await expect<JobResponse>('/api/maps/' + emailId, 200)).data.job, emailBatch);
  assert.equal(outbound.length, beforeEmailReload, 'Reloading the saved email cursor must not collect again.');
  await db.prepare('UPDATE gobime_maps_jobs SET next_poll_at=0 WHERE id=? AND owner_id=?').bind(emailId, owner).run();
  const emailsDone = (await expect<JobResponse>('/api/maps/' + emailId, 200, { method: 'POST' })).data.job;
  assert.equal(emailsDone.status, 'completed');
  assert.equal(emailsDone.progress?.emailIndex, 3);
  assert.equal(emailsDone.progress?.emailVisited, 3);
  assert.equal(emailsDone.progress?.emailFailed, 0);
  assert.deepEqual(emailsDone.results.slice(0, 2), emailBatch.results.slice(0, 2));
  assert.deepEqual(emailsDone.results[2].emails, ['contato@empresa-3.maps-fixture.example.com']);
  const emailRequests = outbound.slice(beforeEmails);
  assert.equal(emailRequests.filter((url) => url.hostname === 'www.google.com').length, 2);
  assert.equal(emailRequests.filter((url) => url.hostname === 'cloudflare-dns.com').length, 6);
  assert.equal(emailRequests.filter((url) => emailWebsiteHost.test(url.hostname)).length, 3);
  const afterEmails = outbound.length;
  await expect('/api/maps/' + emailId, 200, { method: 'POST' });
  assert.equal(outbound.length, afterEmails);
  checked('Offline DNS/website fixtures enrich two sites per POST and resume the saved email cursor after Worker reload without refetching.');

  const gate = { entered: deferred(), resume: deferred() };
  fixture = { count: 20, gate };
  const leaseId = randomUUID();
  await expect('/api/maps', 201, { method: 'POST', body: { ...search, id: leaseId } });
  const beforeLease = outbound.length;
  const firstPoll = expect<JobResponse>('/api/maps/' + leaseId, 200, { method: 'POST' });
  // Awaited below; attach immediately so an early HTTP failure cannot be unhandled while the gate waits.
  void firstPoll.catch(() => {});
  try {
    await bounded(gate.entered.promise, 'first polling must reach its synthetic page');
    const secondPoll = await bounded(expect<JobResponse>('/api/maps/' + leaseId, 200, { method: 'POST' }), 'competing lease must return');
    assert.equal(secondPoll.data.job.status, 'running');
    assert.equal(outbound.length, beforeLease + 2, 'The competing polling must not fetch another page.');
  } finally {
    gate.resume.release();
    await firstPoll;
  }
  assert.equal((await firstPoll).data.job.status, 'completed');
  assert.equal((await firstPoll).data.job.results.length, 20);
  assert.equal((await db.prepare('SELECT pages FROM gobime_maps_jobs WHERE id=?').bind(leaseId).first<{ pages: number }>())?.pages, 1);
  assert.equal(outbound.length, beforeLease + 2);
  checked('Overlapping POST polling is fenced by one lease and commits exactly one page.');

  for (const failure of ['captcha', 'http-error', 'format'] as const) {
    fixture = { count: 20, secondPage: failure };
    const partialId = randomUUID();
    await expect('/api/maps', 201, { method: 'POST', body: { ...search, depth: 2, id: partialId } });
    const partial = (await expect<JobResponse>('/api/maps/' + partialId, 200, { method: 'POST' })).data.job;
    assert.equal(partial.status, 'running');
    assert.equal(partial.results.length, 20);
    const beforeDelay: number = outbound.length;
    await expect('/api/maps/' + partialId, 200, { method: 'POST' });
    assert.equal(outbound.length, beforeDelay, 'Polling inside the persisted delay must not fetch again.');
    // Only bypass the poll delay in this ephemeral database; never wait or reset a live lease.
    await db.prepare('UPDATE gobime_maps_jobs SET next_poll_at=0 WHERE id=? AND owner_id=?').bind(partialId, owner).run();
    const failed = (await expect<JobResponse>('/api/maps/' + partialId, 200, { method: 'POST' })).data.job;
    assert.equal(failed.status, 'failed', failure);
    assert.ok(failed.error, 'Upstream failures must be visible, not completed with zero results.');
    assert.deepEqual(failed.results, partial.results);
    assert.equal(outbound.length, beforeDelay + 1, 'Page two must reuse the saved search path.');
    assert.match(outbound.at(-1)!.searchParams.get('pb') || '', /!7i20!8i20/);
    const afterFailure: number = outbound.length;
    assert.deepEqual((await expect<JobResponse>('/api/maps/' + partialId, 200)).data.job, failed);
    await expect('/api/maps/' + partialId, 200, { method: 'POST' });
    assert.equal(outbound.length, afterFailure, 'Failed jobs must not silently restart collection.');
  }
  checked('CAPTCHA, HTTP errors and changed response shapes preserve committed partial results and pagination.');

  fixture = { count: 2, firstPageRedirect: true };
  const redirectId = randomUUID();
  await expect('/api/maps', 201, { method: 'POST', body: { ...search, id: redirectId } });
  const beforeRedirect: number = outbound.length;
  const redirected = (await expect<JobResponse>('/api/maps/' + redirectId, 200, { method: 'POST' })).data.job;
  assert.equal(redirected.status, 'failed');
  assert.ok(redirected.error);
  assert.deepEqual(redirected.results, []);
  assert.equal(outbound.length, beforeRedirect + 1, 'A 3xx must reach the Google fixture once and never follow its Location.');
  checked('Worker fetch handles redirects explicitly and never follows an upstream Location.');

  fixture = { count: 2 };
  const beforeCheck = outbound.length;
  assert.equal((await expect<{ ok: boolean }>('/api/maps/check', 200, { method: 'POST' })).data.ok, true);
  assert.equal(outbound.length, beforeCheck + 2);
  await expect('/api/auth', 200, { method: 'POST', body: { action: 'logout' } });
  await expect('/api/maps', 401);
  await expect('/api/maps/' + jobId, 401);
  assert.deepEqual(outboundViolations, [], 'No unexpected host, path, pagination or forwarded credential may reach egress.');
  checked('Connection checks use synthetic upstream only; revoked sessions lose Maps access.');
  console.log(`Maps integration: ${checks.length} groups passed; production Worker, ephemeral D1/R2, no real network.`);
} catch (error) {
  // Print before disposing workerd so assertion diagnostics cannot be lost during teardown.
  console.error(error);
  throw error;
} finally {
  fixture.gate?.resume.release();
  await mf.dispose();
}
