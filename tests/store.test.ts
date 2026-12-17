import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { today } from '../lib/helpers.ts';
import { after, test } from 'node:test';
import {
  commitLocal,
  db,
  hasOwner,
  login,
  logout,
  readLocal,
  sessionUser,
  setupOwner,
} from '../server/local.ts';
const directory = mkdtempSync(join(tmpdir(), 'gobime-tests-'));
process.env.GOBIME_DATA_DIR = directory;
after(() => {
  db().close();
  rmSync(directory, { recursive: true, force: true });
});
void test('SQLite persiste transações, deduplica reenvio e rejeita edição desatualizada', () => {
  const current = readLocal();
  const command = {
    id: randomUUID(),
    revision: current.revision,
    type: 'lead.save',
    payload: { name: 'Persistido', email: 'persist@example.test' },
  };
  const next = commitLocal(command, 'Teste');
  assert.equal(next.revision, current.revision + 1);
  const again = commitLocal(command, 'Teste');
  assert.equal(again.revision, next.revision);
  assert.equal(
    readLocal().state.companies.filter((c) => c.name === 'Persistido').length,
    1,
  );
  assert.throws(
    () => commitLocal({ ...command, id: randomUUID() }, 'Teste'),
    /atualizados/,
  );
  const invalid = {
    id: randomUUID(),
    revision: next.revision,
    type: 'leads.import',
    payload: {
      rows: [
        { name: 'A', email: 'x@example.test' },
        { name: 'B', email: 'x@example.test' },
      ],
    },
  };
  assert.throws(() => commitLocal(invalid, 'Teste'));
  assert.equal(readLocal().revision, next.revision);
  assert.equal(
    readLocal().state.companies.some((c) => c.name === 'A'),
    false,
  );
});
void test('acesso local usa senha validada e sessão revogável', () => {
  assert.equal(hasOwner(), false);
  const token = setupOwner('gestor@example.test', 'SenhaTeste1234!');
  assert.equal(hasOwner(), true);
  assert.equal(sessionUser(token), 'gestor@example.test');
  assert.throws(() => login('gestor@example.test', 'senha incorreta'));
  const logged = login('gestor@example.test', 'SenhaTeste1234!');
  assert.equal(sessionUser(logged), 'gestor@example.test');
  logout(logged);
  assert.equal(sessionUser(logged), null);
});

void test('venda direta persiste ao recarregar e reenvio não duplica receita', () => {
  const before = readLocal();
  const command = {
    id: randomUUID(),
    revision: before.revision,
    type: 'sale.create',
    payload: {
      customer: {
        name: 'Venda persistida',
        email: 'vendapersistida@example.test',
      },
      title: 'Site',
      value: 250000,
      closedAt: today(),
      contract: 'Pendente',
      scope: 'Site vendido',
      installments: [{ amount: 250000, dueDate: today() }],
      paymentMethod: 'Pix',
      firstReceived: true,
      receivedAt: today(),
    },
  };
  const saved = commitLocal(command, 'Teste');
  assert.equal(readLocal().state.sales.length, before.state.sales.length + 1);
  const again = commitLocal(command, 'Teste');
  assert.equal(again.revision, saved.revision);
  assert.equal(again.state.payments.length, before.state.payments.length + 1);
  assert.equal(again.state.sales.length, saved.state.sales.length);
});
