import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initialOverlay, overlayReducer } from '../lib/overlay.ts';
await test('troca aguarda saída e mantém conteúdo anterior durante fechamento', () => {
  let s = overlayReducer(initialOverlay, {
    type: 'show',
    target: { type: 'detail', kind: 'company', id: 'c1' },
  });
  s = overlayReducer(s, {
    type: 'show',
    target: { type: 'form', target: { kind: 'lead', id: 'c1' } },
  });
  assert.equal(s.open, false);
  assert.equal(s.current?.type, 'detail');
  assert.equal(s.pending?.type, 'form');
  s = overlayReducer(s, { type: 'closed' });
  assert.equal(s.current?.type, 'form');
  assert.equal(s.open, true);
  assert.equal(s.pending, null);
});
await test('conclusão de formulário antigo não fecha outra janela', () => {
  let s = overlayReducer(initialOverlay, {
    type: 'show',
    target: { type: 'form', target: { kind: 'lead' } },
  });
  const first = s.sequence;
  s = overlayReducer(s, {
    type: 'show',
    target: { type: 'detail', kind: 'company', id: 'c1' },
  });
  s = overlayReducer(s, { type: 'closed' });
  s = overlayReducer(s, { type: 'close', sequence: first });
  assert.equal(s.open, true);
  assert.equal(s.current?.type, 'detail');
});
