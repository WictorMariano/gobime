import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Miniflare, Response as FixtureResponse, type MiniflareOptions } from 'miniflare';
import type { Request as FixtureRequest } from 'miniflare';
import { cash, monthDate, today } from '../lib/helpers.ts';
import type { AppState, Command, Snapshot } from '../lib/types.ts';
import { profileBytes, profileUpload } from './profile-fixtures.ts';

// After building this checkout: node --import tsx tests/crm-expansion-integration.mts
// Production Worker code, synthetic fixtures, ephemeral D1/R2. Never uses a deployed database.
const base = 'https://gobime.test';
const email = 'crm-expansion-owner@example.test';
const password = 'SyntheticExpansion123!';
const setupToken = 'crm-expansion-fixture-only-setup-token-32-characters';
const date = today();
const month = date.slice(0, 7);
const paths = readdirSync('dist/server', { recursive: true })
  .filter((path) => String(path).endsWith('.js'))
  .map((path) => resolve('dist/server', String(path)));
const entry = resolve('dist/server/index.js');
assert.ok(paths.includes(entry), 'Build the expanded production Worker before running this integration.');
paths.sort((a, b) => a === entry ? -1 : b === entry ? 1 : a.localeCompare(b));
const outbound: string[] = [];
const options: MiniflareOptions = {
  modules: paths.map((path) => ({ type: 'ESModule' as const, path })),
  modulesRoot: resolve('dist/server'), compatibilityDate: '2026-05-15',
  compatibilityFlags: ['nodejs_compat'],
  d1Databases: ['DB'], r2Buckets: ['FILES'], d1Persist: false, r2Persist: false,
  bindings: {
    GOBIME_ADMIN_SETUP_TOKEN: setupToken,
    GOBIME_ADMIN_EMAIL: email,
    GOBIME_ADMIN_WORKSPACE_ID: 'crm-expansion-fixture-owner',
    GOBIME_TRUST_SITES_AUTH: 'false',
  },
  outboundService: (request: FixtureRequest) => {
    outbound.push(request.method + ' ' + request.url);
    return new FixtureResponse('External network disabled in CRM integration.', { status: 502 });
  },
};
const mf = new Miniflare(options);
let cookie = '';
type RequestOptions = {
  method?: string; body?: unknown; raw?: Uint8Array<ArrayBuffer>; cookie?: string;
  headers?: Record<string, string>;
};
async function request<T = { error?: string }>(path: string, opts: RequestOptions = {}) {
  const response = await mf.dispatchFetch(base + path, {
    method: opts.method || 'GET',
    headers: { origin: base, 'content-type': 'application/json', cookie: opts.cookie ?? cookie, ...opts.headers },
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
const snapshot = async () => (await expect<Snapshot>('/api/state', 200)).data;
async function mutate(type: string, payload: Record<string, unknown>) {
  const current = await snapshot();
  const command: Command = { id: randomUUID(), revision: current.revision, type, payload };
  return { command, saved: (await expect<Snapshot>('/api/state', 200, { method: 'POST', body: command })).data };
}
async function uploadOptions(revision: number, commandId = randomUUID()): Promise<RequestOptions> {
  const upload = profileUpload(revision, commandId);
  return {
    method: 'POST', raw: new Uint8Array(await upload.arrayBuffer()),
    headers: { 'content-type': upload.headers.get('content-type')! },
  };
}
async function image(key: string) {
  const response = await mf.dispatchFetch(base + '/api/profile/photo?key=' + encodeURIComponent(key), {
    headers: { cookie },
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'image/png');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.match(response.headers.get('cache-control') || '', /^private,/);
  assert.match(response.headers.get('vary') || '', /Cookie/);
  assert.equal(response.headers.get('cross-origin-resource-policy'), 'same-origin');
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), profileBytes());
}

try {
  let db = await mf.getD1Database('DB');
  let bucket = await mf.getR2Bucket('FILES');
  for (const file of readdirSync('drizzle').filter((file) => file.endsWith('.sql')).sort()) {
    for (const statement of readFileSync('drizzle/' + file, 'utf8').split('--> statement-breakpoint')) {
      if (statement.trim()) await db.prepare(statement.trim()).run();
    }
  }
  const denied: Command = { id: randomUUID(), revision: 0, type: 'cash.reconcile-withdrawals', payload: {} };
  await expect('/api/state', 401);
  await expect('/api/state', 401, { method: 'POST', body: denied });
  await expect('/api/profile/photo?key=fixture', 401);
  await expect('/api/profile/photo', 401, await uploadOptions(0));
  await expect('/api/profile/photo?key=fixture', 401, { headers: {
    'oai-authenticated-user-id': 'forged-fixture', 'oai-authenticated-user-email': email,
  } });
  const setup = await expect('/api/auth', 200, { method: 'POST', body: { action: 'setup', email, password, setupToken } });
  assert.match(setup.response.headers.get('set-cookie') || '', /HttpOnly/);
  assert.match(setup.response.headers.get('set-cookie') || '', /Secure/);
  const login = await expect('/api/auth', 200, { method: 'POST', body: { action: 'login', email, password } });
  cookie = login.response.headers.get('set-cookie')!.split(';')[0];
  const admin = await db.prepare('SELECT workspace_id FROM gobime_admin WHERE id=1').first<{ workspace_id: string }>();
  assert.ok(admin);
  const owner = admin.workspace_id;
  if ((await snapshot()).state.demo) await mutate('demo.clear', { confirmation: 'COMEÇAR DO ZERO' });
  assert.equal(cash((await snapshot()).state), 0, 'The fixture must start with an empty synthetic cash ledger.');
  await expect('/api/state', 403, { method: 'POST', body: denied, headers: { origin: 'https://evil.example' } });
  await expect('/api/profile/photo', 403, { ...await uploadOptions((await snapshot()).revision), headers: { origin: 'http://gobime.test' } });
  console.log('Auth and mutation origin checks passed; all state belongs to the ephemeral fixture.');

  const opening = (await mutate('cash.add', {
    kind: 'opening', amount: 1_000_000, date, account: 'Principal', note: 'Saldo exclusivamente sintético de integração',
  })).saved;
  const reconcile = {
    toolsAmount: 100_000, expectedCash: 1_000_000, date, account: 'Principal', confirmation: 'REGISTRAR RETIRADAS',
  };
  const wrongBalance: Command = { id: randomUUID(), type: 'cash.reconcile-withdrawals', revision: opening.revision, payload: { ...reconcile, expectedCash: 999_999 } };
  await expect('/api/state', 409, { method: 'POST', body: wrongBalance });
  const stale: Command = { ...wrongBalance, id: randomUUID(), revision: opening.revision - 1, payload: reconcile };
  await expect('/api/state', 409, { method: 'POST', body: stale });
  for (const command of [wrongBalance, stale]) {
    assert.equal(await db.prepare('SELECT command_id FROM gobime_commands WHERE owner_id=? AND command_id=?').bind(owner, command.id).first(), null);
  }
  assert.deepEqual((await snapshot()).state.payments, opening.state.payments);
  const competing: Command[] = [0, 1].map(() => ({ id: randomUUID(), type: 'cash.reconcile-withdrawals', revision: opening.revision, payload: reconcile }));
  const race = await Promise.all(competing.map((body) => request<Snapshot>('/api/state', { method: 'POST', body })));
  assert.deepEqual(race.map((result) => result.response.status).sort(), [200, 409]);
  const winner = competing[race.findIndex((result) => result.response.status === 200)];
  const loser = competing[race.findIndex((result) => result.response.status === 409)];
  const reconciled = await snapshot();
  assert.equal(cash(reconciled.state), 0);
  assert.equal(reconciled.state.expenses.length, opening.state.expenses.length + 1);
  assert.equal(reconciled.state.payments.length, opening.state.payments.length + 2);
  assert.equal(reconciled.state.payments.find((payment) => payment.kind === 'withdrawal')?.amount, 900_000);
  const toolsPayment = reconciled.state.payments.find((payment) => payment.kind === 'expense');
  assert.ok(toolsPayment);
  assert.equal(toolsPayment.amount, 100_000);
  assert.equal(reconciled.state.expenses.find((expense) => expense.id === toolsPayment.targetId)?.amount, 100_000);
  assert.equal(reconciled.state.audit.length, opening.state.audit.length + 1);
  assert.equal(await db.prepare('SELECT command_id FROM gobime_commands WHERE owner_id=? AND command_id=?').bind(owner, loser.id).first(), null);
  const replay = (await expect<Snapshot>('/api/state', 200, { method: 'POST', body: winner })).data;
  assert.equal(replay.revision, reconciled.revision);
  assert.deepEqual(replay.state.payments, reconciled.state.payments);
  await expect('/api/state', 400, { method: 'POST', body: { ...loser, revision: reconciled.revision } });
  assert.deepEqual((await snapshot()).state.payments, reconciled.state.payments);
  console.log('Cash reconciliation CAS, server balance check, false-receipt rejection and same-UUID replay passed.');

  const fixed = (await mutate('fixedExpense.save', {
    title: 'Assinatura sintética de integração', category: 'Ferramentas', amountCentavos: 15_000,
    dueDay: 31, startMonth: month, endMonth: '', notes: 'Fixture; não representa cobrança real.',
  })).saved;
  const model = fixed.state.fixedExpenses.find((item) => item.title === 'Assinatura sintética de integração');
  assert.ok(model);
  const expenseId = `fixed-expense:${model.id}:${month}`;
  assert.equal(fixed.state.expenses.filter((expense) => expense.id === expenseId).length, 1);
  assert.equal(fixed.state.expenses.find((expense) => expense.id === expenseId)?.amount, 15_000);
  assert.deepEqual(fixed.state.payments, reconciled.state.payments);
  assert.equal(cash(fixed.state), 0, 'Creating a monthly model must never pay it automatically.');
  for (let index = 0; index < 2; index++) {
    const loaded = await snapshot();
    assert.equal(loaded.revision, fixed.revision);
    assert.equal(loaded.state.expenses.filter((expense) => expense.id === expenseId).length, 1);
  }
  // Simulate an older persisted snapshot whose current month has not been issued yet.
  // Both the account and issued-month mark are removed only from this ephemeral fixture.
  const legacy = structuredClone(fixed.state);
  legacy.expenses = legacy.expenses.filter((expense) => expense.id !== expenseId);
  const legacyModel = legacy.fixedExpenses.find((item) => item.id === model.id)!;
  legacyModel.issuedMonths = (legacyModel.issuedMonths || []).filter((issued) => issued !== month);
  await db.prepare('UPDATE gobime_workspaces SET state=?,revision=? WHERE owner_id=?').bind(JSON.stringify(legacy), fixed.revision + 1, owner).run();
  const normalized = await snapshot();
  assert.equal(normalized.state.expenses.filter((expense) => expense.id === expenseId).length, 1);
  assert.deepEqual(normalized.state.payments, reconciled.state.payments);
  const persisted = (await mutate('settings.save', normalized.state.settings as unknown as Record<string, unknown>)).saved;
  const row = await db.prepare('SELECT state FROM gobime_workspaces WHERE owner_id=?').bind(owner).first<{ state: string }>();
  assert.ok(row);
  const stored = JSON.parse(row.state) as AppState;
  assert.equal(stored.expenses.filter((expense) => expense.id === expenseId).length, 1);
  assert.ok(stored.fixedExpenses.find((item) => item.id === model.id)?.issuedMonths?.includes(month));
  assert.deepEqual(stored.payments, reconciled.state.payments);
  console.log('Fixed-expense model, deterministic monthly issuance, normalization and persistence passed without automatic payments.');

  const uploaded = (await expect<Snapshot>('/api/profile/photo', 200, await uploadOptions(persisted.revision))).data;
  const photoKey = uploaded.state.settings.profilePhotoKey;
  assert.ok(photoKey);
  const ownerHash = createHash('sha256').update(owner).digest('hex');
  assert.ok(photoKey.startsWith('photo:' + ownerHash + ':'));
  assert.equal(uploaded.revision, persisted.revision + 1);
  await image(photoKey);
  await expect('/api/profile/photo', 409, await uploadOptions(persisted.revision));
  assert.equal((await snapshot()).state.settings.profilePhotoKey, photoKey);
  const foreignHash = createHash('sha256').update('other-crm-fixture-workspace').digest('hex');
  const foreignId = randomUUID();
  const foreignPhoto = 'photo:' + foreignHash + ':' + foreignId;
  await bucket.put(`profiles/${foreignHash}/${foreignId}`, profileBytes(), {
    httpMetadata: { contentType: 'image/png' },
    customMetadata: { purpose: 'profile-photo', width: '2', height: '2' },
  });
  assert.ok(await bucket.get(`profiles/${foreignHash}/${foreignId}`), 'The foreign object must exist for the ownership test.');
  await expect('/api/profile/photo?key=' + encodeURIComponent(foreignPhoto), 404);
  const foreignReference: Command = {
    id: randomUUID(), revision: uploaded.revision, type: 'settings.save',
    payload: { ...uploaded.state.settings, profilePhotoKey: foreignPhoto },
  };
  await expect('/api/state', 404, { method: 'POST', body: foreignReference });
  const afterDeniedReference = await snapshot();
  assert.equal(afterDeniedReference.revision, uploaded.revision);
  assert.equal(afterDeniedReference.state.settings.profilePhotoKey, photoKey);
  assert.equal(await db.prepare('SELECT command_id FROM gobime_commands WHERE owner_id=? AND command_id=?')
    .bind(owner, foreignReference.id).first(), null, 'A foreign profile reference must not receive a success receipt.');
  await expect('/api/profile/photo?key=' + encodeURIComponent(photoKey), 401, { cookie: '' });
  await expect('/api/profile/photo?key=' + encodeURIComponent(`profiles/${foreignHash}/${foreignId}`), 404);
  console.log('Real multipart PNG upload, private image GET, stale-upload rejection and cross-workspace R2 denial passed.');

  const beforeReload = await snapshot();
  await mf.setOptions({ ...options, bindings: { ...options.bindings, CRM_EXPANSION_RELOAD: '1' } });
  db = await mf.getD1Database('DB');
  bucket = await mf.getR2Bucket('FILES');
  const afterReload = await snapshot();
  assert.deepEqual(afterReload.state.payments, beforeReload.state.payments);
  assert.deepEqual(afterReload.state.fixedExpenses, beforeReload.state.fixedExpenses);
  assert.deepEqual(afterReload.state.expenses, beforeReload.state.expenses);
  assert.equal(afterReload.state.settings.profilePhotoKey, photoKey);
  await image(photoKey);
  console.log('Worker reload retained D1 ledger/models and the R2 profile image.');

  // Regression: stopping recurrence must preserve an earlier unpaid bill even after editing the sale title.
  const start = monthDate(month + '-01', -2);
  const stoppedAt = Number(date.slice(8)) > 1 ? date : monthDate(month + '-20', -1);
  const stoppedMonth = stoppedAt.slice(0, 7);
  const created = (await mutate('sale.create', {
    customer: { name: 'Contrato exclusivamente sintético' }, title: 'Serviço sintético', scope: 'Manutenção fixture',
    value: 20_000, closedAt: start, contract: 'Assinado', paymentMethod: 'Pix',
    installments: [{ amount: 20_000, dueDate: start }],
    recurring: true, recurringAmount: 20_000, recurringStart: start, initialCoversRecurring: true,
  })).saved;
  const sale = created.state.sales.find((item) => item.title === 'Serviço sintético')!;
  const debt = created.state.invoices.find((invoice) => invoice.saleId === sale.id && invoice.kind === 'recurrence' && invoice.recurringMonth === stoppedMonth);
  assert.ok(debt);
  assert.ok(debt.dueDate < stoppedAt);
  const stopped = (await mutate('sale.recurrence.stop', { id: sale.id, date: stoppedAt, reason: 'Encerramento sintético de integração' })).saved;
  assert.equal(stopped.state.sales.find((item) => item.id === sale.id)?.recurring, false);
  assert.equal(stopped.state.invoices.find((invoice) => invoice.id === debt.id)?.cancelled, false);
  assert.deepEqual(stopped.state.payments, created.state.payments);
  const edited = (await mutate('sale.update', {
    id: sale.id, title: 'Título sintético corrigido', scope: sale.scope, value: sale.value,
    closedAt: sale.closedAt, paymentMethod: sale.paymentMethod || 'Pix',
    recurring: false, recurringAmount: 0, recurringStart: '', initialCoversRecurring: true,
    recurringApplyFrom: stoppedMonth + '-01',
    invoices: stopped.state.invoices.filter((invoice) => invoice.saleId === sale.id && invoice.kind !== 'recurrence')
      .map(({ id, amount, dueDate }) => ({ id, amount, dueDate })),
  })).saved;
  assert.equal(edited.state.invoices.find((invoice) => invoice.id === debt.id)?.cancelled, false,
    'Editing a stopped sale must not cancel an earlier debt preserved by sale.recurrence.stop.');
  assert.deepEqual(edited.state.payments, stopped.state.payments);
  assert.equal(edited.state.sales.find((item) => item.id === sale.id)?.recurringEndedAt, stoppedAt);
  assert.deepEqual(outbound, [], 'CRM financial/profile operations must never access external services.');
  console.log('CRM expansion integration passed: isolated auth, cash CAS/replay, fixed expenses, profile ownership and stopped-debt preservation.');
} catch (error) {
  console.error(error);
  throw error;
} finally {
  await mf.dispose();
}
