import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  findMapsDuplicate,
  MAPS_CSV_MAX_BYTES,
  mapsCsv,
  mapsPlaceSchema,
  mapsSearchSchema,
  mapsWhatsAppUrl,
  normalizeMapsPhone,
  parseMapsCsv,
  safeHttpUrl,
} from '../lib/maps.ts';
import type { MapsPlace } from '../lib/maps.ts';
import type { Company } from '../lib/types.ts';

const place = (extra: Partial<MapsPlace> = {}): MapsPlace => ({
  id: 'ChIJBarbearia',
  placeId: 'ChIJBarbearia',
  name: 'Barbearia São José',
  phone: '+5515998765432',
  emails: ['contato@example.com'],
  website: 'https://example.com/',
  category: 'Barbearia',
  address: 'Rua das Flores, 123 - Centro, Sorocaba - SP',
  rating: 4.7,
  reviews: 123,
  mapsUrl: 'https://www.google.com/maps/place/Barbearia/',
  ...extra,
});

const company = (extra: Partial<Company> = {}): Company => ({
  id: 'company-1',
  name: 'Outra empresa',
  contact: '',
  role: '',
  niche: 'Outros',
  city: '',
  phone: '',
  email: '',
  instagram: '',
  website: '',
  source: 'Cadastro manual',
  notes: '',
  color: 'green',
  archived: false,
  optOut: false,
  createdAt: '2026-12-09',
  ...extra,
});

const csvCell = (value: string) => '"' + value.replace(/"/g, '""') + '"';
const csv = (headers: string[], rows: string[][]) =>
  [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');

void test('busca Maps aplica defaults e aceita coordenadas apenas em par, incluindo zero', () => {
  assert.deepEqual(
    mapsSearchSchema.parse({ niche: ' Barbearia ', region: ' Sorocaba ' }),
    {
      niche: 'Barbearia',
      region: 'Sorocaba',
      depth: 5,
      radius: 10_000,
      extractEmails: false,
    },
  );
  assert.equal(
    mapsSearchSchema.parse({
      niche: 'ab',
      region: 'cd',
      latitude: 0,
      longitude: 0,
    }).latitude,
    0,
  );
  for (const invalid of [
    { niche: 'a' },
    { niche: 'a'.repeat(101) },
    { region: 'x' },
    { region: 'x'.repeat(161) },
    { latitude: 1 },
    { longitude: 1 },
    { latitude: 91, longitude: 0 },
    { latitude: 0, longitude: -181 },
    { latitude: NaN, longitude: 0 },
    { depth: 0 },
    { depth: 1.2 },
    { depth: Infinity },
    { depth: 51 },
    { radius: 0 },
    { radius: 50_001 },
    { extractEmails: 'false' },
    { apiKey: 'not-an-input' },
  ]) {
    assert.equal(
      mapsSearchSchema.safeParse({
        niche: 'Barbearia',
        region: 'Sorocaba',
        ...invalid,
      }).success,
      false,
    );
  }
});

void test('mapsPlaceSchema exige todos os campos, tipos, limites e chaves conhecidas', () => {
  assert.deepEqual(mapsPlaceSchema.parse(place()), place());
  for (const key of Object.keys(place())) {
    const incomplete: Record<string, unknown> = { ...place() };
    delete incomplete[key];
    assert.equal(mapsPlaceSchema.safeParse(incomplete).success, false, key);
  }
  for (const extra of [
    { id: '' },
    { name: '' },
    { name: 'x'.repeat(201) },
    { placeId: 'x'.repeat(257) },
    { address: 'x'.repeat(1001) },
    { category: 'x'.repeat(201) },
    { id: 'bad\nID' },
    { phone: 5515998765432 },
    { emails: 'contato@example.com' },
    { emails: ['not-an-email'] },
    {
      emails: Array.from({ length: 11 }, (_, index) => `a${index}@example.com`),
    },
    { rating: '4.7' },
    { rating: NaN },
    { rating: Infinity },
    { rating: 5.1 },
    { rating: -1 },
    { reviews: -1 },
    { reviews: 1.5 },
    { reviews: 1_000_000_001 },
    { reviews: '1' },
    { website: 'x'.repeat(2049) },
    { mapsUrl: null },
    { sourceId: 'not-a-field' },
  ])
    assert.equal(
      mapsPlaceSchema.safeParse({ ...place(), ...extra }).success,
      false,
      JSON.stringify(extra),
    );
});

void test('mapsPlaceSchema normaliza telefone, e-mail e links ou os deixa vazios', () => {
  const parsed = mapsPlaceSchema.parse(
    place({
      phone: '(15) 99876-5432',
      emails: ['CONTATO@example.com', 'contato@example.com'],
      website: 'javascript:alert(1)',
      mapsUrl: 'https://www.google.com.evil.test/maps/',
    }),
  );
  assert.equal(parsed.phone, '+5515998765432');
  assert.deepEqual(parsed.emails, ['contato@example.com']);
  assert.equal(parsed.website, '');
  assert.equal(parsed.mapsUrl, '');
  assert.equal(
    mapsPlaceSchema.parse(place({ rating: null, phone: 'sem telefone' })).phone,
    '',
  );
});

void test('telefones BR fixos e celulares convergem com DDI, DDD 55, tronco e ramal', () => {
  const cases = [
    ['(15) 99876-5432', '5515998765432'],
    ['+55 (15) 99876-5432', '5515998765432'],
    ['5515998765432', '5515998765432'],
    ['0055 15 99876 5432', '5515998765432'],
    ['(11) 3456-7890', '551134567890'],
    ['+55 11 3456 7890', '551134567890'],
    ['(55) 3222-1234', '555532221234'],
    ['(55) 99912-3456', '5555999123456'],
    ['015 99876-5432', '5515998765432'],
    ['021 15 99876-5432', '5515998765432'],
    ['(11) 3456-7890 ramal 123', '551134567890'],
  ];
  for (const [input, expected] of cases) {
    assert.equal(normalizeMapsPhone(input), '+' + expected, input);
    assert.equal(
      normalizeMapsPhone('+' + expected),
      '+' + expected,
      'idempotência: ' + input,
    );
    assert.equal(mapsWhatsAppUrl(input), 'https://wa.me/' + expected, input);
  }
});

void test('telefone internacional preserva DDI e gera link de contato sem assumir conta WhatsApp', () => {
  for (const [input, expected] of [
    ['+1 (212) 555-0123', '12125550123'],
    ['001 212 555 0123', '12125550123'],
    ['+44 20 7946 0018', '442079460018'],
    ['+351 912 345 678', '351912345678'],
    ['+33 1 23 45 67 89', '33123456789'],
    ['+7 495 123 45 67', '74951234567'],
  ]) {
    assert.equal(normalizeMapsPhone(input), '+' + expected, input);
    assert.equal(
      normalizeMapsPhone('+' + expected),
      '+' + expected,
      'idempotência: ' + input,
    );
    assert.equal(
      mapsWhatsAppUrl('+' + expected),
      'https://wa.me/' + expected,
      input,
    );
  }
});

void test('telefones vazios, curtos, inválidos e conteúdo não telefônico não geram links', () => {
  for (const invalid of [
    '',
    '123',
    '00000000000',
    '+55 00 99876-5432',
    '+55 11 1234-5678',
    '+55 11 81234-5678',
    '(20) 99876-5432',
    '(99) 8765-4321',
    '442079460018',
    '+999 123456789',
    '+1 111 111 1111',
    '+1234567890123456',
    '11 99876-5432 / 11 3344-5566',
    'javascript:11998765432',
    '=5511998765432',
    '++5511998765432',
    'x'.repeat(81),
  ]) {
    assert.equal(normalizeMapsPhone(invalid), '', invalid);
    assert.equal(mapsWhatsAppUrl(invalid), '', invalid);
  }
});

void test('safeHttpUrl recusa esquemas executáveis, credenciais, controles, barras invertidas e URLs relativas', () => {
  assert.equal(
    safeHttpUrl(' HTTPS://Example.COM/path?q=1 '),
    'https://example.com/path?q=1',
  );
  assert.equal(safeHttpUrl('http://example.com'), 'http://example.com/');
  for (const invalid of [
    '',
    'example.com',
    '//evil.test',
    '/relative',
    'javascript:alert(1)',
    'data:text/html,test',
    'ftp://example.com',
    'https://user:secret@example.com',
    'https://example.com\n.evil.test',
    'https://example.com\\@evil.test',
    'https://',
    'https://' + 'a'.repeat(2048),
  ])
    assert.equal(safeHttpUrl(invalid), '', invalid);
});

void test('CSV upstream interpreta BOM, aspas escapadas, vírgulas e quebras de linha dentro de campos', () => {
  const input =
    '\uFEFF' +
    csv(
      [
        'title',
        'phone',
        'emails',
        'website',
        'category',
        'address',
        'review_rating',
        'review_count',
        'place_id',
        'link',
      ],
      [
        [
          'Barbearia "São José", Centro',
          '+55 (15) 99876-5432',
          '["CONTATO@example.com", "outro@example.com", "contato@example.com"]',
          'https://example.com',
          'Barbearia',
          'Rua A, 12\r\nSorocaba - SP',
          '4,7',
          '1.234',
          'ChIJ123',
          'https://www.google.com/maps/place/Teste/',
        ],
      ],
    );
  const [parsed] = parseMapsCsv(input);
  assert.equal(parsed.id, 'ChIJ123');
  assert.equal(parsed.placeId, 'ChIJ123');
  assert.equal(parsed.name, 'Barbearia "São José", Centro');
  assert.equal(parsed.address, 'Rua A, 12 Sorocaba - SP');
  assert.equal(parsed.phone, '+5515998765432');
  assert.deepEqual(parsed.emails, ['contato@example.com', 'outro@example.com']);
  assert.equal(parsed.website, 'https://example.com/');
  assert.equal(parsed.rating, 4.7);
  assert.equal(parsed.reviews, 1234);
});

void test('CSV aceita arrays de e-mails Go, delimitadores, aliases e última linha sem newline', () => {
  const [parsed] = parseMapsCsv(
    'nome;telefone;e-mails;web_site;endereço;rating;reviews\nTeste;(11) 3456-7890;[a@example.com b@example.com];https://example.com;São Paulo - SP;5;7',
  );
  assert.deepEqual(parsed.emails, ['a@example.com', 'b@example.com']);
  assert.equal(parsed.phone, '+551134567890');
  assert.equal(parsed.address, 'São Paulo - SP');
  assert.equal(parsed.reviews, 7);
  assert.deepEqual(parseMapsCsv('\uFEFF\r\n'), []);
  assert.deepEqual(parseMapsCsv('title\n'), []);
  assert.deepEqual(parseMapsCsv('title,address\n,\n'), []);
});

void test('CSV limita dados por campo e normaliza valores inválidos de avaliações e URLs', () => {
  const [parsed] = parseMapsCsv(
    csv(
      [
        'title',
        'address',
        'category',
        'emails',
        'website',
        'review_rating',
        'review_count',
        'link',
      ],
      [
        [
          'x'.repeat(300),
          'a'.repeat(1500),
          'c'.repeat(500),
          Array.from(
            { length: 20 },
            (_, index) => `a${index}@example.com`,
          ).join(';'),
          'javascript:alert(1)',
          'Infinity',
          '1.5',
          'https://evil.test/maps/',
        ],
      ],
    ),
  );
  assert.equal(parsed.name.length, 200);
  assert.equal(parsed.address.length, 1000);
  assert.equal(parsed.category.length, 200);
  assert.equal(parsed.emails.length, 10);
  assert.equal(parsed.website, '');
  assert.equal(parsed.rating, null);
  assert.equal(parsed.reviews, 0);
  assert.equal(new URL(parsed.mapsUrl).hostname, 'www.google.com');
});

void test('CSV gera IDs determinísticos sem depender de telefone, website, ordem ou crypto Node', () => {
  const input =
    'title,address,phone,website\nTeste,Sorocaba - SP,(15) 99876-5432,https://example.com';
  const [first] = parseMapsCsv(input);
  const [second] = parseMapsCsv(
    input.replace('(15) 99876-5432', '').replace('https://example.com', ''),
  );
  assert.match(first.id, /^maps-[a-f0-9]{16}$/);
  assert.equal(second.id, first.id);
  assert.notEqual(
    parseMapsCsv(input.replace('Sorocaba', 'Campinas'))[0].id,
    first.id,
  );
  const nonLatin = parseMapsCsv('title,address\n東京,中央区\n京都,中央区');
  assert.notEqual(nonLatin[0].id, nonLatin[1].id);
});

void test('links Maps precisam de domínio e caminho Google Maps; o fallback codifica nome e placeId', () => {
  for (const bad of [
    'javascript:alert(1)',
    'https://google.com.evil.test/maps/',
    'https://evilgoogle.com/maps/',
    'https://www.google.com/url?q=https://evil.test',
    'https://maps.google.com/url?q=https://evil.test',
    'https://www.google.com:8443/maps/',
    'https://user:password@www.google.com/maps/',
  ]) {
    const [parsed] = parseMapsCsv(
      csv(
        ['title', 'address', 'place_id', 'link'],
        [['A & B', 'São Paulo', 'ChIJ&?x', bad]],
      ),
    );
    const fallback = new URL(parsed.mapsUrl);
    assert.equal(fallback.hostname, 'www.google.com', bad);
    assert.equal(fallback.searchParams.get('query_place_id'), 'ChIJ&?x');
    assert.equal(fallback.searchParams.get('query'), 'A & B São Paulo');
  }
  for (const good of [
    'https://www.google.com/maps/place/Example/',
    'https://maps.google.com/?cid=123',
    'https://www.google.com.br/maps/search/test',
    'https://maps.app.goo.gl/abc',
    'https://goo.gl/maps/abc',
  ]) {
    assert.equal(mapsPlaceSchema.parse(place({ mapsUrl: good })).mapsUrl, good);
  }
});

void test('CSV rejeita aspas malformadas, colunas inconsistentes, cabeçalho errado e excesso de colunas', () => {
  for (const invalid of [
    'title,address\n"Unclosed,Address',
    'title\nTest"e',
    'title\n"Teste"junk',
    'title,address\nTeste',
    'title\nTeste,extra',
    'title,title\nA,B',
    'website\nhttps://example.com',
    Array.from({ length: 129 }, (_, index) =>
      index ? 'a' + index : 'title',
    ).join(','),
  ])
    assert.throws(() => parseMapsCsv(invalid), /CSV|Cabeçalho/, invalid);
});

void test('CSV aplica limites reais de bytes UTF-8, campos e 1000 linhas, sem truncar silenciosamente', () => {
  assert.equal(parseMapsCsv('title\n' + 'Teste\n'.repeat(1000)).length, 1000);
  assert.throws(() => parseMapsCsv('title\n' + 'Teste\n'.repeat(1001)), /1000/);
  assert.throws(() => parseMapsCsv('title\n' + 'x'.repeat(16_385)), /Campo/);
  assert.throws(() => parseMapsCsv('x'.repeat(MAPS_CSV_MAX_BYTES + 1)), /4 MB/);
  assert.throws(
    () => parseMapsCsv('é'.repeat(MAPS_CSV_MAX_BYTES / 2 + 1)),
    /4 MB/,
  );
  assert.throws(
    () => mapsCsv(Array.from({ length: 1001 }, () => place())),
    /1000/,
  );
});

void test('export Excel inclui BOM, CRLF, aspas e proteção contra fórmulas em todas as células textuais', () => {
  for (const formula of [
    '=HYPERLINK("https://evil.test")',
    '+SUM(1,2)',
    '-1+2',
    '@SUM(1)',
    '  =SUM(1)',
  ]) {
    const output = mapsCsv([
      place({
        name: formula,
        category: formula,
        address: formula,
        id: formula,
        placeId: formula,
      }),
    ]);
    assert.ok(output.startsWith('\uFEFF'));
    assert.ok(output.endsWith('\r\n'));
    const protectedText = "'" + formula.trim();
    assert.ok(output.includes(csvCell(protectedText)), formula);
    assert.equal(parseMapsCsv(output)[0].name, formula.trim());
  }
});

void test('CSV exportado pode ser reimportado preservando lugar, emails, avaliação nula e apóstrofos', () => {
  const original = place({
    name: "D'Ávila, Barba & Cabelo",
    rating: null,
    reviews: 0,
  });
  assert.deepEqual(parseMapsCsv(mapsCsv([original])), [original]);
  assert.deepEqual(parseMapsCsv(mapsCsv([])), []);
});

void test('deduplicação reconhece nota estável, fallback id e source explícito, priorizando o ID', () => {
  const stable = company({
    id: 'stable',
    notes: 'Observação\nGoogle Maps ID: ChIJBarbearia\nEndereço: Rua A',
  });
  const samePhone = company({ id: 'same-phone', phone: '(15) 99876-5432' });
  assert.equal(findMapsDuplicate(place(), [samePhone, stable]), stable);
  const fallback = place({ id: 'maps-123', placeId: '' });
  const noted = company({ notes: 'Google Maps ID: maps-123' });
  assert.equal(findMapsDuplicate(fallback, [noted]), noted);
  const sourced = company({ source: 'Google Maps: ChIJBarbearia' });
  assert.equal(findMapsDuplicate(place(), [sourced]), sourced);
  assert.equal(
    findMapsDuplicate(place(), [
      company({ notes: 'Google Maps ID: ChIJBarbeariaXYZ' }),
    ]),
    undefined,
  );
  assert.equal(
    findMapsDuplicate(place(), [company({ source: 'Google Maps' })]),
    undefined,
  );
});

void test('deduplicação compara telefone BR com e sem 55, fixo, celular e e-mail sem caixa', () => {
  const mobile = company({ phone: '+55 (15) 99876-5432' });
  assert.equal(
    findMapsDuplicate(place({ phone: '(15) 99876-5432' }), [mobile]),
    mobile,
  );
  const landline = company({ phone: '(11) 3456-7890' });
  assert.equal(
    findMapsDuplicate(place({ phone: '551134567890' }), [landline]),
    landline,
  );
  const email = company({ email: ' CONTATO@EXAMPLE.COM ' });
  assert.equal(findMapsDuplicate(place({ phone: '' }), [email]), email);
  assert.equal(
    findMapsDuplicate(place({ phone: '', emails: [] }), [company()]),
    undefined,
  );
});

void test('deduplicação exige nome e região/endereço, normalizando acentos, caixa e pontuação', () => {
  const regional = company({
    name: ' BARBEARIA SÃO JOSÉ ',
    city: 'Sorocaba / SP',
  });
  assert.equal(
    findMapsDuplicate(place({ phone: '', emails: [] }), [regional]),
    regional,
  );
  const address = company({
    name: 'Barbearia Sao Jose',
    notes: 'Endereço: Rua das Flores, 123 - Centro, Sorocaba - SP',
  });
  assert.equal(
    findMapsDuplicate(place({ phone: '', emails: [] }), [address]),
    address,
  );
  assert.equal(
    findMapsDuplicate(place(), [
      company({ name: place().name, city: 'Campinas - SP' }),
    ]),
    undefined,
  );
  assert.equal(
    findMapsDuplicate(place(), [company({ name: place().name })]),
    undefined,
  );
  assert.equal(
    findMapsDuplicate(place(), [
      company({
        name: place().name,
        city: 'Sorocaba - SP',
        notes: 'Endereço: Outra rua, 999',
      }),
    ]),
    undefined,
  );
  assert.equal(
    findMapsDuplicate(
      place({ address: 'Rua A, Sorocabana - SP', phone: '', emails: [] }),
      [company({ name: place().name, city: 'Sorocaba' })],
    ),
    undefined,
  );
});

void test('site compartilhado por franquias ou redes nunca basta para deduplicar', () => {
  const franchise = company({
    name: 'Outra filial',
    website: place().website,
    city: 'Sorocaba - SP',
  });
  assert.equal(findMapsDuplicate(place(), [franchise]), undefined);
  const branch = company({
    name: place().name,
    city: 'Campinas - SP',
    website: place().website,
  });
  assert.equal(findMapsDuplicate(place(), [branch]), undefined);
});
