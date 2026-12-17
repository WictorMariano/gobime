import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  hasMapsCoordinates,
  mapsCsv,
  mapsDirectionsUrl,
  mapsDistanceMeters,
  mapsPlaceSchema,
  mapsSearchSchema,
  parseMapsCsv,
  parseMapsTerms,
} from '../lib/maps.ts';
import type { MapsPlace, MapsSearchInput } from '../lib/maps.ts';
import {
  filterMapsRadius,
  finishMapsQuery,
  recordMapsEmails,
  mapsCursor,
  mapsDeadline,
  mapsProgress,
  mergeMapsResults,
  nextMapsTerm,
} from '../lib/maps-jobs.ts';

const input: MapsSearchInput = {
  niche: 'barbearias, clínicas',
  region: 'Sorocaba, SP',
  depth: 10,
  radius: 10000,
  extractEmails: false,
};
const place = (
  id: string,
  latitude?: number,
  longitude?: number,
): MapsPlace => ({
  id,
  placeId: id,
  name: 'Negócio ' + id,
  phone: '',
  emails: [],
  website: '',
  category: 'Barbearia',
  address: 'Rua A, Sorocaba',
  rating: null,
  reviews: 0,
  mapsUrl: '',
  ...(latitude !== undefined && longitude !== undefined
    ? { latitude, longitude }
    : {}),
});

void test('contrato aceita até cinco termos e 200 resultados, idiomas e deadline; rejeita controles inválidos', () => {
  assert.equal(
    mapsSearchSchema.parse({ ...input, language: 'en', maxTime: 30 }).depth,
    10,
  );
  assert.deepEqual(parseMapsTerms(input.niche), ['barbearias', 'clínicas']);
  for (const extra of [
    { niche: 'aa,bb,cc,dd,ee,ff' },
    { niche: 'aa,,bb' },
    { niche: 'x' },
    { niche: 'x'.repeat(101) },
    { depth: 11 },
    { language: 'fr' },
    { maxTime: 29 },
    { maxTime: 601 },
  ])
    assert.equal(
      mapsSearchSchema.safeParse({ ...input, ...extra }).success,
      false,
    );
});

void test('coordenadas são opcionais para jobs antigos; par válido, inclusive zero, sobrevive CSV', () => {
  const legacy = mapsPlaceSchema.parse(place('legacy'));
  assert.equal(legacy.latitude, undefined);
  const located = mapsPlaceSchema.parse(place('located', 0, 0));
  assert.deepEqual(parseMapsCsv(mapsCsv([legacy, located])), [
    { ...legacy, mapsUrl: parseMapsCsv(mapsCsv([legacy]))[0].mapsUrl },
    { ...located, mapsUrl: parseMapsCsv(mapsCsv([located]))[0].mapsUrl },
  ]);
  assert.equal(hasMapsCoordinates(located), true);
  for (const coordinates of [
    { latitude: 0 },
    { latitude: 91, longitude: 0 },
    { latitude: 0, longitude: Infinity },
    { latitude: NaN, longitude: 0 },
  ]) {
    assert.equal(hasMapsCoordinates(coordinates), false);
    assert.equal(
      mapsPlaceSchema.safeParse({ ...place('invalid'), ...coordinates })
        .success,
      false,
    );
  }
  assert.match(mapsDirectionsUrl(located), /destination=0%2C0/);
});

void test('Haversine aplica distância real e exclui dados ausentes, não inventando pontos', () => {
  const center = { latitude: 0, longitude: 0 };
  assert.equal(mapsDistanceMeters(center, center), 0);
  assert.ok(
    Math.abs(
      mapsDistanceMeters(center, { latitude: 0, longitude: 1 }) - 111195,
    ) < 5,
  );
  const result = filterMapsRadius(
    [place('near', 0, 0.01), place('far', 0, 1), place('old')],
    center,
    10000,
  );
  assert.deepEqual(
    result.results.map((item) => item.id),
    ['near'],
  );
  assert.equal(result.outsideRadius, 1);
  assert.equal(result.missingCoordinates, 1);
});

void test('cursor retoma jobs antigos e preserva entrada original imutável', () => {
  const frozen = Object.freeze({
    ...input,
    niche: 'barbearias',
    latitude: -23,
    longitude: -47,
  });
  const cursor = mapsCursor(frozen, '/search?tbm=map&pb=!7i20', 2);
  assert.equal(cursor.offsets[0], 40);
  assert.match(cursor.paths[0], /^\/search/);
  assert.deepEqual(cursor.center, { latitude: -23, longitude: -47 });
  cursor.offsets[0] = 60;
  assert.equal(mapsCursor(frozen, JSON.stringify(cursor), 3).offsets[0], 60);
  assert.equal(frozen.niche, 'barbearias');
  assert.equal(frozen.region, 'Sorocaba, SP');
  assert.equal(frozen.latitude, -23);
});

void test('páginas percorrem termos em rodízio e encerram só após esgotar todos', () => {
  const cursor = mapsCursor(input);
  assert.equal(nextMapsTerm(cursor), 0);
  cursor.nextTerm = 1;
  assert.equal(nextMapsTerm(cursor), 1);
  cursor.exhausted[1] = true;
  assert.equal(nextMapsTerm(cursor), 0);
  cursor.exhausted[0] = true;
  assert.equal(nextMapsTerm(cursor), -1);
  const progress = mapsProgress(
    { ...input, depth: 1 },
    mapsCursor({ ...input, depth: 1 }),
    0,
  );
  assert.equal(progress.pageLimit, 2);
  assert.equal(progress.terms, 2);
});

void test('merge limita 200, deduplica e distribui resultados entre múltiplos termos', () => {
  const cursor = mapsCursor(input);
  const a = Array.from({ length: 20 }, (_, i) => place('a' + i));
  const b = Array.from({ length: 20 }, (_, i) => place('b' + i));
  const first = mergeMapsResults([], a, cursor, 0, 20);
  const combined = mergeMapsResults(first, b, cursor, 1, 20);
  assert.equal(combined.length, 20);
  assert.equal(combined.filter((item) => item.id.startsWith('a')).length, 10);
  assert.equal(combined.filter((item) => item.id.startsWith('b')).length, 10);
  assert.equal(mergeMapsResults(combined, combined, cursor, 1, 20).length, 20);
  assert.equal(Object.keys(cursor.owners || {}).length, 20);
});

void test('deadline é calculado da criação, sem reiniciar ao retomar e sem mutar parciais', () => {
  const createdAt = '2026-12-09T12:00:00.000Z';
  const limited = { ...input, maxTime: 30 };
  assert.equal(
    mapsDeadline(limited, createdAt),
    Date.parse('2026-12-09T12:00:30Z'),
  );
  assert.equal(
    mapsDeadline(input, createdAt),
    Date.parse('2026-12-09T13:00:00Z'),
  );
  const cursor = mapsCursor(limited);
  cursor.reason = 'time-limit';
  assert.equal(mapsProgress(limited, cursor, 2).reason, 'time-limit');
});

void test('fase de e-mails retoma cursor, acumula cobertura e conclui só ao terminar ou expirar', () => {
  const enabled = { ...input, extractEmails: true };
  const cursor = mapsCursor(enabled);
  cursor.reason = 'page-limit';
  assert.equal(finishMapsQuery(enabled, cursor, 4), false);
  assert.equal(cursor.phase, 'emails');
  assert.equal(
    recordMapsEmails(
      cursor,
      { nextIndex: 2, visited: 2, failed: 1, resultCount: 4 },
      false,
    ),
    false,
  );
  const resumed = mapsCursor(enabled, JSON.stringify(cursor), 10);
  assert.equal(resumed.emailIndex, 2);
  assert.equal(
    recordMapsEmails(
      resumed,
      { nextIndex: 4, visited: 1, failed: 0, resultCount: 4 },
      false,
    ),
    true,
  );
  const progress = mapsProgress(enabled, resumed, 10);
  assert.equal(progress.phase, 'emails');
  assert.equal(progress.emailVisited, 3);
  assert.equal(progress.emailFailed, 1);
  assert.equal(finishMapsQuery(input, mapsCursor(input), 4), true);
  assert.equal(finishMapsQuery(enabled, mapsCursor(enabled), 0), true);
  const expired = mapsCursor(enabled);
  expired.reason = 'time-limit';
  assert.equal(finishMapsQuery(enabled, expired, 4), true);
  assert.equal(expired.phase, undefined);
  assert.equal(
    recordMapsEmails(
      cursor,
      { nextIndex: 2, visited: 0, failed: 0, resultCount: 4 },
      true,
    ),
    true,
  );
  assert.equal(cursor.reason, 'time-limit');
});
