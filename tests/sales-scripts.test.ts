import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyCommand } from '../lib/domain.ts';
import { emptyState, normalizeState } from '../lib/seed.ts';
import type { AppState } from '../lib/types.ts';

test('scripts são adicionados ao estado antigo sem alterar cadastros ou duplicar catálogo', () => {
  const legacy = emptyState();
  Reflect.deleteProperty(legacy, 'salesScripts');
  const before = JSON.stringify(legacy);
  const loaded = normalizeState(legacy);
  assert.ok(loaded.salesScripts.length > 0);
  assert.equal(JSON.stringify(legacy), before);
  assert.deepEqual(loaded.companies, legacy.companies);
  assert.equal(normalizeState(loaded).salesScripts.length, loaded.salesScripts.length);
});

test('scripts personalizados persistem edições e variáveis e podem ser excluídos', () => {
  const act = (state: AppState, type: string, payload: Record<string, unknown>) => applyCommand(state, { type, payload });
  const created = act(normalizeState(emptyState()), 'salesScript.save', {
    method: 'Consultivo', phase: 'Abordagem', stage: 1, title: 'Teste',
    body: 'Olá [nome], vamos conversar sobre [Empresa]? [nome]', color: 'green',
  });
  const custom = created.salesScripts.find(item => item.source === 'custom')!;
  assert.deepEqual(custom.variables, ['[nome]', '[Empresa]']);
  const updated = act(created, 'salesScript.save', { ...custom, title: 'Revisado', body: 'Bom dia [cliente]!', variables: [] });
  const restored = normalizeState(JSON.parse(JSON.stringify(updated)));
  assert.equal(restored.salesScripts.find(item => item.id === custom.id)?.title, 'Revisado');
  assert.deepEqual(restored.salesScripts.find(item => item.id === custom.id)?.variables, ['[cliente]']);
  const deleted = normalizeState(act(restored, 'salesScript.delete', { id: custom.id }));
  assert.equal(deleted.salesScripts.some(item => item.id === custom.id), false);
});

test('excluir um script do catálogo mantém a exclusão depois de recarregar', () => {
  const state = normalizeState(emptyState());
  const script = state.salesScripts.find(item => item.source === 'catalog')!;
  const deleted = applyCommand(state, { type: 'salesScript.delete', payload: { id: script.id } });
  const loaded = normalizeState(JSON.parse(JSON.stringify(deleted)));
  assert.ok(loaded.salesScripts.find(item => item.id === script.id)?.deletedAt);
  assert.equal(loaded.salesScripts.filter(item => item.id === script.id).length, 1);
});
