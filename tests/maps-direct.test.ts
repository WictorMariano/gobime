import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  collectMapsPage,
  parseGoogleMapsPayload,
  parseGoogleMapsResponse,
} from '../server/maps-direct.ts';

function responseWithPlaces(count = 1) {
  const data: unknown[] = [];
  data[0] = ['barbearias em Cidade Exemplo', null, null, 1];
  data[1] = [[10000, -47, -23]];
  data[64] = Array.from({ length: count }, (_, i) => {
    const place: unknown[] = [];
    place[4] = [null, null, null, null, null, null, null, 4.8, 32];
    place[7] = ['/url?q=https%3A%2F%2Fempresa.example%2F&other=1'];
    place[9] = [null, null, -23, -47];
    place[10] = '0x123:0x456';
    place[11] = 'Barbearia Exemplo ' + i;
    place[13] = ['Barbearia'];
    place[39] = 'Rua de Teste, 10, Cidade Exemplo';
    place[78] = 'ChIJExample' + i;
    place[178] = [
      [
        '(15) 99999-0000',
        [
          ['(15) 99999-0000', 1],
          ['+55 15 99999-0000', 2],
        ],
      ],
    ];
    return [null, place];
  });
  return ")]}'\n" + JSON.stringify(data);
}

void test('interpreta apenas empresas e normaliza contato, avaliações, link e site', () => {
  const [place] = parseGoogleMapsResponse(responseWithPlaces());
  assert.equal(place.name, 'Barbearia Exemplo 0');
  assert.equal(place.phone, '+5515999990000');
  assert.equal(place.website, 'https://empresa.example/');
  assert.equal(place.rating, 4.8);
  assert.equal(place.reviews, 32);
  assert.match(place.mapsUrl, /query_place_id=ChIJExample0/);
  assert.deepEqual(place.emails, []);
});

void test('extrai coordenadas reais dos negócios e centro Google na ordem lon/lat, sem inventar valores', () => {
  const payload = parseGoogleMapsPayload(responseWithPlaces());
  assert.deepEqual(payload.center, { latitude: -23, longitude: -47 });
  assert.equal(payload.results[0].latitude, -23);
  assert.equal(payload.results[0].longitude, -47);
  const data = JSON.parse(responseWithPlaces().slice(4));
  data[64][0][1][9] = [null, null, null, 999];
  data[1][0] = [10000, 'wrong', null];
  const invalid = parseGoogleMapsPayload(")]}'\n" + JSON.stringify(data));
  assert.equal(invalid.center, undefined);
  assert.equal(invalid.results[0].latitude, undefined);
  data[64][0][1][9] = [null, null, 0, 0];
  assert.equal(
    parseGoogleMapsResponse(")]}'\n" + JSON.stringify(data))[0].latitude,
    0,
  );
});

void test('idioma real vai para URL Google e Accept-Language; centro selecionado substitui viewport', async () => {
  for (const language of ['pt', 'en', 'es'] as const) {
    const urls: URL[] = [];
    const fetcher: typeof fetch = async (url, init) => {
      const target = new URL(url instanceof Request ? url.url : url);
      urls.push(target);
      const code = language === 'pt' ? 'pt-BR' : language;
      assert.equal(target.searchParams.get('hl'), code);
      assert.equal(new Headers(init?.headers).get('Accept-Language'), code);
      assert.ok(init?.signal);
      return target.pathname.startsWith('/maps')
        ? new Response(
            '<link href="/search?tbm=map&amp;pb=!1d10000!2d1!3d2!7i20">',
          )
        : new Response(responseWithPlaces());
    };
    await collectMapsPage(
      {
        niche: 'salons',
        region: 'Sorocaba',
        language,
        latitude: -23.5,
        longitude: -47.4,
        radius: 5000,
      },
      0,
      '',
      fetcher,
    );
    assert.equal(urls.length, 2);
    assert.match(urls[1].searchParams.get('pb')!, /!1d10000!2d-47.4!3d-23.5/);
  }
});

void test('recusa offset e credenciais antes de enviar qualquer requisição', async () => {
  let calls = 0;
  const fetcher: typeof fetch = async () => {
    calls++;
    return new Response(responseWithPlaces());
  };
  await assert.rejects(
    collectMapsPage({ niche: 'aa', region: 'bb' }, -1, '', fetcher),
    /Página/,
  );
  await assert.rejects(
    collectMapsPage(
      { niche: 'aa', region: 'bb' },
      0,
      'https://u:p@www.google.com/search?tbm=map&pb=!7i20',
      fetcher,
    ),
    /inválido/,
  );
  assert.equal(calls, 0);
});

void test('vazio explícito é sucesso; bloqueio e formato desconhecido não viram zero resultados', () => {
  assert.deepEqual(parseGoogleMapsResponse(responseWithPlaces(0)), []);
  assert.throws(
    () => parseGoogleMapsResponse('<html>CAPTCHA</html>'),
    /formato|bloqueada/,
  );
  assert.throws(() => parseGoogleMapsResponse(")]}'\n[[]]"), /interpretar/);
  const data = JSON.parse(responseWithPlaces().slice(4));
  data[0][3] = 0;
  data[64][0][1][13] = null; // Google's fallback city is not a business.
  assert.deepEqual(
    parseGoogleMapsResponse(")]}'\n" + JSON.stringify(data)),
    [],
  );
});

void test('coleta só no host Google, pagina com offset e não encaminha sessão', async () => {
  const requests: URL[] = [];
  const fetcher: typeof fetch = async (url, init) => {
    const target = new URL(url instanceof Request ? url.url : url);
    requests.push(target);
    assert.equal(target.origin, 'https://www.google.com');
    assert.equal(init?.redirect, 'manual');
    assert.equal(new Headers(init?.headers).has('cookie'), false);
    return target.pathname.startsWith('/maps/search/')
      ? new Response(
          '<link href="/search?tbm=map&amp;q=exemplo&amp;pb=!1sexemplo!7i20!10b1">',
        )
      : new Response(responseWithPlaces(20));
  };
  const first = await collectMapsPage(
    { niche: 'Barbearias', region: 'Cidade Exemplo' },
    0,
    '',
    fetcher,
  );
  assert.equal(first.results.length, 20);
  assert.equal(first.hasMore, true);
  assert.equal(requests.length, 2);
  await collectMapsPage(
    { niche: 'Barbearias', region: 'Cidade Exemplo' },
    20,
    first.searchPath,
    fetcher,
  );
  assert.equal(requests.length, 3);
  assert.match(requests[2].searchParams.get('pb')!, /!7i20!8i20/);
  await assert.rejects(
    collectMapsPage(
      { niche: 'X', region: 'Y' },
      0,
      'https://internal.example/search?tbm=map',
      fetcher,
    ),
    /inválido/,
  );
  assert.equal(requests.length, 3);
});

void test('interrompe CAPTCHA, respostas grandes, indisponibilidade e timeouts com erro utilizável', async () => {
  const input = { niche: 'Barbearias', region: 'Cidade Exemplo' };
  for (const text of [
    '<html><title>unusual traffic</title></html>',
    'x'.repeat(4 * 1024 * 1024 + 1),
  ]) {
    await assert.rejects(
      collectMapsPage(input, 0, '', async () => new Response(text)),
      /verificação|limite/,
    );
  }
  await assert.rejects(
    collectMapsPage(
      input,
      0,
      '',
      async () => new Response('', { status: 429 }),
    ),
    /temporariamente/,
  );
  await assert.rejects(
    collectMapsPage(
      input,
      0,
      '',
      async () =>
        new Response('', {
          status: 302,
          headers: { location: 'https://internal.example/' },
        }),
    ),
    /indisponível/,
  );
  await assert.rejects(
    collectMapsPage(input, 0, '', async () => {
      throw new Error('private-secret-upstream-error');
    }),
    (error) => {
      assert.match((error as Error).message, /não respondeu/);
      assert.doesNotMatch((error as Error).message, /secret/);
      return true;
    },
  );
});

void test('continua uma página cheia mesmo com duplicados filtrados e aceita palavras legítimas nos nomes', async () => {
  const data = JSON.parse(responseWithPlaces(20).slice(4));
  data[64][1][1][78] = data[64][0][1][78];
  data[64][2][1][11] = 'CAPTCHA Barbearia';
  const result = await collectMapsPage(
    { niche: 'Barbearias', region: 'Fixture' },
    0,
    '/search?tbm=map&pb=!7i20',
    async () => new Response(")]}'\n" + JSON.stringify(data)),
  );
  assert.equal(result.results.length, 19);
  assert.equal(result.hasMore, true);
  assert.ok(result.results.some((place) => place.name === 'CAPTCHA Barbearia'));
});

void test('erros de leitura do corpo são tratados sem revelar a mensagem do transporte', async () => {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.error(new Error('sensitive-transport-detail'));
    },
  });
  await assert.rejects(
    collectMapsPage(
      { niche: 'Barbearias', region: 'Fixture' },
      0,
      '',
      async () => new Response(stream),
    ),
    (error) => {
      assert.match((error as Error).message, /interrompida/);
      assert.doesNotMatch((error as Error).message, /sensitive/);
      return true;
    },
  );
});
