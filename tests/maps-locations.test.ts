import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasMapsCoordinates, type MapsPlace, type MapsSearchInput } from '../lib/maps.ts';
import { mapsCursor } from '../lib/maps-jobs.ts';
import {
  mapsLocationsSchema,
  mergeMapsLocations,
  recoverMapsLocationsPage,
} from '../server/maps-locations.ts';

const input: MapsSearchInput = {
  niche: 'concessionárias', region: 'Mangabeira, João Pessoa, PB',
  depth: 3, radius: 10000, extractEmails: true, language: 'pt', maxTime: 600,
};
const center = { latitude: -7.18, longitude: -34.87 };
const coordinates = { latitude: -7.181, longitude: -34.872 };
const place = (id = 'ChIJFixture1'): MapsPlace => ({
  id, placeId: id, name: 'Empresa salva', phone: '+558332345678',
  emails: ['salvo@example.test'], website: 'https://salvo.example.test/',
  category: 'Categoria salva', address: 'Endereço salvo', rating: 4.5,
  reviews: 21, mapsUrl: 'https://www.google.com/maps/search/?api=1&query=salvo',
});

function googleResponse(count = 20, includeCenter = true) {
  const data: unknown[] = [];
  data[0] = ['Consulta sintética', null, null, count ? 1 : 0];
  if (includeCenter) data[1] = [[10000, center.longitude, center.latitude]];
  data[64] = Array.from({ length: count }, (_, i) => {
    const node: unknown[] = [];
    node[9] = [null, null, coordinates.latitude, coordinates.longitude];
    node[11] = 'Contato novo que não deve substituir o salvo';
    node[13] = ['Categoria nova'];
    node[39] = 'Endereço novo';
    node[78] = 'ChIJFixture' + (i + 1);
    return [null, node];
  });
  return ")]}'\n" + JSON.stringify(data);
}
function fixture(count = 20, includeCenter = true) {
  const urls: URL[] = [];
  const fetcher: typeof fetch = async (url, init) => {
    const target = new URL(url instanceof Request ? url.url : url);
    urls.push(target);
    assert.equal(target.origin, 'https://www.google.com');
    assert.equal(init?.redirect, 'manual');
    assert.equal(new Headers(init?.headers).has('cookie'), false);
    return target.pathname.startsWith('/maps/search/')
      ? new Response('<link href="/search?tbm=map&amp;pb=!1sQUERY!7i20!10b1">')
      : new Response(googleResponse(count, includeCenter));
  };
  return { fetcher, urls };
}

void test('contrato estrito: page inteiro 0..9, padrão 0, sem campos extras ou coerção', () => {
  assert.deepEqual(mapsLocationsSchema.parse({}), { page: 0 });
  for (const page of [0, 1, 9]) assert.deepEqual(mapsLocationsSchema.parse({ page }), { page });
  for (const raw of [undefined, null, [], 0, { page: -1 }, { page: 10 },
    { page: 0.5 }, { page: '0' }, { page: null }, { page: true },
    { page: Infinity }, { page: NaN }, { page: 0, region: 'outra' }])
    assert.equal(mapsLocationsSchema.safeParse(raw).success, false);
});

void test('preenche por placeId ou id e preserva contatos, ordem, importação e todos os demais campos', () => {
  const original = { ...place(), id: 'legacy-id', importedAt: '2026-12-09', companyId: 'saved-company' };
  const byId = { ...place('same-id'), placeId: '' };
  const previous = [original, byId, place('unmatched')];
  const before = structuredClone(previous);
  const fresh = { ...place(), ...coordinates, name: 'Outro nome', phone: '', emails: [], reviews: 999 };
  const recovered = mergeMapsLocations(previous, [fresh, { ...place('same-id'), ...coordinates }, { ...place('new'), ...center }]);
  assert.deepEqual(recovered.results, [{ ...original, ...coordinates }, { ...byId, ...coordinates }, previous[2]]);
  assert.deepEqual(previous, before);
  assert.equal(recovered.matched, 2);
  assert.equal(recovered.remaining, 1);
  assert.equal(recovered.results[2], previous[2]);
});

void test('não substitui coordenadas existentes, incluindo zero, nem usa nome/endereço como identidade', () => {
  const located = { ...place(), latitude: 0, longitude: 0 };
  const sameName = { ...place('unmatched'), placeId: 'different-place' };
  const result = mergeMapsLocations([located, sameName], [{ ...place(), ...coordinates }]);
  assert.equal(result.results[0], located);
  assert.equal(result.results[1], sameName);
  assert.equal(result.matched, 0);
  assert.equal(result.remaining, 1);
});

void test('prioriza placeId; rejeita identificadores vazios e correspondências ambíguas', () => {
  const previous = { ...place(), id: 'alternate-id' };
  const result = mergeMapsLocations([previous], [
    { ...place(), ...coordinates }, { ...place('alternate-id'), ...center },
  ]);
  assert.deepEqual(result.results, [{ ...previous, ...coordinates }]);
  const ambiguous = mergeMapsLocations([place()], [
    { ...place(), ...coordinates }, { ...place(), ...center },
  ]);
  assert.equal(ambiguous.matched, 0);
  const empty = { ...place(''), placeId: '' };
  assert.equal(mergeMapsLocations([empty], [{ ...empty, ...coordinates }]).matched, 0);
});

void test('só aceita pares reais válidos e não mistura uma coordenada parcial conflitante', () => {
  for (const invalid of [{ latitude: NaN, longitude: 0 }, { latitude: 91, longitude: 0 },
    { latitude: 0, longitude: 181 }, { latitude: -7.18 }]) {
    const result = mergeMapsLocations([place()], [{ ...place(), ...invalid }]);
    assert.equal(result.matched, 0);
    assert.equal(result.remaining, 1);
    assert.equal(hasMapsCoordinates(result.results[0]), false);
  }
  const partial = { ...place(), latitude: coordinates.latitude };
  assert.deepEqual(mergeMapsLocations([partial], [{ ...place(), ...coordinates }]).results, [{ ...partial, ...coordinates }]);
  const conflict = { ...place(), latitude: -8 };
  assert.equal(mergeMapsLocations([conflict], [{ ...place(), ...coordinates }]).results[0], conflict);
});

void test('recuperação usa consulta original e offset page*20 com caminho novo; preserva cursor de coleta', async () => {
  const cursor = { ...mapsCursor(input, '/search?tbm=map&pb=legacy', 2), phase: 'emails' as const,
    reason: 'time-limit' as const, emailIndex: 17, owners: { ChIJFixture1: 0 } };
  const before = structuredClone(cursor);
  const { fetcher, urls } = fixture();
  const recovered = await recoverMapsLocationsPage(input, [place(), place('remaining')], cursor, 1, fetcher);
  assert.equal(urls.length, 2, 'Cada página começa pela consulta original.');
  assert.ok(decodeURIComponent(urls[0].pathname).includes(input.niche + ' em ' + input.region));
  assert.match(urls[1].searchParams.get('pb') || '', /!7i20!8i20/);
  assert.equal(recovered.matched, 1);
  assert.equal(recovered.remaining, 1);
  assert.equal(recovered.nextPage, 2);
  assert.deepEqual(recovered.cursor, { ...cursor, center });
  assert.deepEqual(cursor, before);
  assert.deepEqual(recovered.results[0], { ...place(), ...coordinates });
});

void test('loop termina ao localizar todos, esgotar hasMore, atingir depth ou a décima página', async () => {
  const run = (depth: number, page: number, count = 20, saved = [place('unmatched')]) =>
    recoverMapsLocationsPage({ ...input, depth }, saved, mapsCursor(input), page, fixture(count).fetcher);
  assert.equal((await run(3, 0, 20, [place()])).nextPage, null);
  assert.equal((await run(3, 0, 1)).nextPage, null);
  assert.equal((await run(3, 0, 0)).nextPage, null);
  assert.equal((await run(1, 0)).nextPage, null);
  assert.equal((await run(3, 1)).nextPage, 2);
  assert.equal((await run(10, 9)).nextPage, null);
  assert.equal((await run(40, 9)).nextPage, null);
});

void test('centro é somente viewport, nunca coordenadas de empresas; pares não encontrados ficam ausentes', async () => {
  const recovered = await recoverMapsLocationsPage(input, [place('unmatched')], mapsCursor(input), 0, fixture(20).fetcher);
  assert.deepEqual(recovered.cursor.center, center);
  assert.equal(hasMapsCoordinates(recovered.results[0]), false);
  assert.equal(recovered.remaining, 1);
  const noCenter = await recoverMapsLocationsPage(input, [place()], mapsCursor(input), 0, fixture(20, false).fetcher);
  assert.equal(noCenter.remaining, 0);
  assert.equal(noCenter.cursor.center, undefined);
  assert.equal(noCenter.nextPage, 1, 'A ausência de centro também pode exigir a próxima página.');
});

void test('recupera somente centro quando necessário e preserva centro válido já persistido', async () => {
  const previous = [{ ...place(), ...coordinates }];
  const recovered = await recoverMapsLocationsPage(input, previous, mapsCursor(input), 0, fixture(1).fetcher);
  assert.equal(recovered.matched, 0);
  assert.deepEqual(recovered.results, previous);
  assert.deepEqual(recovered.cursor.center, center);
  const existing = { ...mapsCursor(input), center: { latitude: 0, longitude: 0 } };
  const result = await recoverMapsLocationsPage(input, [place()], existing, 0, fixture(1).fetcher);
  assert.deepEqual(result.cursor.center, existing.center);
});

void test('snapshot completo é no-op sem rede; páginas inválidas falham antes da coleta', async () => {
  const fetcher: typeof fetch = async () => { throw new Error('Não deve consultar.'); };
  const previous = [{ ...place(), ...coordinates }];
  const cursor = { ...mapsCursor(input), center };
  const recovered = await recoverMapsLocationsPage(input, previous, cursor, 0, fetcher);
  assert.equal(recovered.results, previous);
  assert.equal(recovered.collected, false);
  assert.equal(recovered.nextPage, null);
  for (const page of [-1, 3, 10, 0.5])
    await assert.rejects(recoverMapsLocationsPage(input, [place()], cursor, page, fetcher));
});

void test('erro upstream é recuperável e preserva os resultados e o cursor recebidos', async () => {
  const previous = [place()];
  const cursor = mapsCursor(input);
  const before = structuredClone({ previous, cursor });
  const fetcher: typeof fetch = async () => new Response('Indisponível', { status: 503 });
  await assert.rejects(recoverMapsLocationsPage(input, previous, cursor, 0, fetcher), /indisponível/);
  assert.deepEqual({ previous, cursor }, before);
});
