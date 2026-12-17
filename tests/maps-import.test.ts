import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyCommand, assertIntegrity } from '../lib/domain.ts';
import { emptyState } from '../lib/seed.ts';
import type { MapsPlace } from '../lib/maps.ts';
import { prospectingQueues } from '../lib/operations.ts';
const place = (overrides: Partial<MapsPlace> = {}): MapsPlace => ({
  id: 'ChIJExample', placeId: 'ChIJExample', name: 'Negócio Exemplo', phone: '(15) 99999-0000',
  emails: [], website: 'https://exemplo.test/', category: 'Barbearia', address: 'Rua Exemplo, 10, Sorocaba - SP',
  rating: 4.9, reviews: 10, mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Exemplo', ...overrides,
});
const payload = (places: MapsPlace[]) => ({ places, niche: 'Barbearias', region: 'Sorocaba, SP' });

void test('importação cria cadastro e oportunidade juntos, rastreia origem e ignora repetições', () => {
  const original = emptyState();
  const imported = applyCommand(original, { type: 'maps.import', payload: payload([place(), place()]) });
  assert.equal(original.companies.length, 0);
  assert.equal(imported.companies.length, 1);
  assert.equal(imported.opportunities.length, 1);
  assert.equal(imported.opportunities[0].stage, 'Novo');
  assert.equal(imported.opportunities[0].origin, 'maps');
  assert.equal(prospectingQueues(imported).open.length, 0);
  assert.equal(imported.companies[0].source, 'Google Maps');
  assert.equal(imported.companies[0].phone, '+5515999990000');
  assert.match(imported.companies[0].notes, /Google Maps ID: ChIJExample/);
  assert.match(imported.audit[0].detail, /1 cadastros adicionados; 1 já existentes/);
  const again = applyCommand(imported, { type: 'maps.import', payload: payload([place({ phone: '', name: 'Nome atualizado' })]) });
  assert.equal(again.companies.length, 1);
  assert.equal(again.companies[0].name, 'Negócio Exemplo');
  assertIntegrity(again);
});

void test('telefone canônico respeita lixeira e opt-out, sem reativar contatos', () => {
  const state = applyCommand(emptyState(), { type: 'maps.import', payload: payload([place()]) });
  const existing = state.companies[0];
  existing.optOut = true;
  existing.archived = true;
  existing.deletedAt = new Date().toISOString();
  const imported = applyCommand(state, { type: 'maps.import', payload: payload([place({ id: 'outro', placeId: 'outro', name: 'Outro nome', phone: '+55 15 99999-0000' })]) });
  assert.equal(imported.companies.length, 1);
  assert.deepEqual(imported.companies[0], existing);
});

void test('mesmo website não combina empresas diferentes; e-mail duplicado é preservado', () => {
  const state = applyCommand(emptyState(), { type: 'maps.import', payload: payload([
    place({ phone: '', emails: ['contato@exemplo.test'] }),
    place({ id: 'ChIJOther', placeId: 'ChIJOther', phone: '', name: 'Outro Negócio', address: 'Rua Outra, 20', emails: [] }),
    place({ id: 'ChIJEmail', placeId: 'ChIJEmail', phone: '', name: 'E-mail duplicado', emails: ['CONTATO@EXEMPLO.TEST'] }),
  ]) });
  assert.equal(state.companies.length, 2);
  assertIntegrity(state);
});

void test('nome e endereço deduplicam sem telefone; lote201 e dados inválidos são atômicos', () => {
  const first = place({ phone: '', placeId: '', id: 'csv-1' });
  let state = applyCommand(emptyState(), { type: 'maps.import', payload: payload([first]) });
  state = applyCommand(state, { type: 'maps.import', payload: payload([{ ...first, id: 'csv-2', name: 'NEGÓCIO EXEMPLO' }]) });
  assert.equal(state.companies.length, 1);
  const before = structuredClone(state);
  assert.throws(() => applyCommand(state, { type: 'maps.import', payload: payload(Array.from({ length: 201 }, () => place())) }));
  assert.throws(() => applyCommand(state, { type: 'maps.import', payload: payload([place({ name: '' })]) }));
  assert.deepEqual(state, before);
});
