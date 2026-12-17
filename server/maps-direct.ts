import {
  hasMapsCoordinates,
  normalizeMapsPhone,
  safeHttpUrl,
  type MapsCoordinates,
  type MapsPlace,
  type MapsSearchInput,
} from '../lib/maps.ts';

// Google Maps' public search document links its structured map-search response.
// No browser process, API key, external scraper service, or client-provided URL.
const GOOGLE = 'https://www.google.com';
const MAX_BODY = 4 * 1024 * 1024;
export class MapsCollectionError extends Error {}
const at = (value: unknown, ...path: number[]): unknown =>
  path.reduce<unknown>(
    (current, key) => (Array.isArray(current) ? current[key] : undefined),
    value,
  );
const string = (value: unknown, max = 200) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

async function googleDocument(
  url: URL,
  fetcher: typeof fetch,
  language = 'pt-BR',
  signal?: AbortSignal,
) {
  if (
    url.origin !== GOOGLE ||
    !['/search', '/maps/search/'].some((path) => url.pathname.startsWith(path))
  )
    throw new MapsCollectionError('Endereço de pesquisa inválido.');
  let response: Response;
  try {
    response = await fetcher(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept-Language': language,
        Accept: '*/*',
      },
      redirect: 'manual',
      signal: signal
        ? AbortSignal.any([signal, AbortSignal.timeout(15000)])
        : AbortSignal.timeout(15000),
    });
  } catch (error) {
    console.error(
      '[Gobime Maps] HTTP request failed:',
      error instanceof Error ? error.name : 'unknown',
    );
    throw new MapsCollectionError(
      'O Google Maps não respondeu. Aguarde e tente atualizar a busca.',
    );
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => {});
    throw new MapsCollectionError(
      response.status === 429 || response.status === 403
        ? 'O Google limitou temporariamente as consultas. Aguarde antes de iniciar outra busca.'
        : 'O Google Maps está indisponível para esta consulta. Tente novamente mais tarde.',
    );
  }
  const reader = response.body?.getReader();
  if (!reader)
    throw new MapsCollectionError('O Google retornou uma resposta vazia.');
  const decoder = new TextDecoder();
  let size = 0,
    text = '';
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > MAX_BODY) {
        await reader.cancel();
        throw new MapsCollectionError(
          'A resposta do Google excedeu o limite. Refine a região e tente novamente.',
        );
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    text += decoder.decode();
  } catch (error) {
    if (error instanceof MapsCollectionError) throw error;
    await reader.cancel().catch(() => {});
    throw new MapsCollectionError(
      'A conexão com o Google foi interrompida. Tente uma nova busca mais tarde.',
    );
  } finally {
    reader.releaseLock();
  }
  if (
    !text.trimStart().startsWith(")]}'") &&
    /<(?:title|h1)[^>]*>[^<]*(?:captcha|unusual traffic)|our systems have detected unusual traffic|<form[^>]*action=["'][^"']*(?:\/sorry\/|consent\.google\.com)|(?:id|class)=["'][^"']*(?:g-recaptcha|captcha-form)/i.test(
      text,
    )
  )
    throw new MapsCollectionError(
      'O Google solicitou uma verificação e interrompeu a coleta. Aguarde antes de tentar novamente.',
    );
  return text;
}

function website(value: unknown) {
  let candidate = string(value, 2048);
  if (candidate.startsWith('/url?'))
    candidate = new URL(candidate, GOOGLE).searchParams.get('q') || '';
  return safeHttpUrl(candidate);
}

export function parseGoogleMapsPayload(text: string): {
  results: MapsPlace[];
  rawCount: number;
  center?: MapsCoordinates;
} {
  let data: unknown;
  try {
    if (!text.trimStart().startsWith(")]}'")) throw new Error();
    data = JSON.parse(text.trimStart().slice(4).trim());
    if (!Array.isArray(data)) throw new Error();
  } catch {
    throw new MapsCollectionError(
      'O formato da resposta do Google mudou ou a consulta foi bloqueada. Tente novamente mais tarde.',
    );
  }
  const results = new Map<string, MapsPlace>();
  let visited = 0;
  const walk = (node: unknown, depth: number) => {
    if (!Array.isArray(node) || depth > 24 || ++visited > 100000) return;
    const name = string(node[11]);
    const placeId = string(node[78], 200) || string(node[10]);
    if (
      name &&
      /^ChI[\w-]+$|^0x[\da-f]+:0x[\da-f]+$/i.test(placeId) &&
      Array.isArray(node[9]) &&
      Array.isArray(node[13]) &&
      node[13].length
    ) {
      const phone =
        string(at(node, 178, 0, 1, 1, 0)) || string(at(node, 178, 0, 0));
      const coordinates = {
        latitude: at(node, 9, 2),
        longitude: at(node, 9, 3),
      };
      const rating = at(node, 4, 7),
        reviews = at(node, 4, 8);
      const address =
        string(node[39], 800) ||
        (Array.isArray(node[2])
          ? node[2]
              .filter((v) => typeof v === 'string')
              .join(', ')
              .slice(0, 800)
          : '');
      const mapsUrl = placeId.startsWith('ChI')
        ? 'https://www.google.com/maps/search/?api=1&query=' +
          encodeURIComponent(name) +
          '&query_place_id=' +
          encodeURIComponent(placeId)
        : 'https://www.google.com/maps/search/?api=1&query=' +
          encodeURIComponent(name + ' ' + address);
      results.set(placeId, {
        id: placeId,
        placeId,
        name,
        phone: normalizeMapsPhone(phone),
        emails: [],
        website: website(at(node, 7, 0)),
        category: string(at(node, 13, 0)),
        address,
        rating:
          typeof rating === 'number' && rating >= 0 && rating <= 5
            ? rating
            : null,
        reviews:
          typeof reviews === 'number' && Number.isFinite(reviews)
            ? Math.min(1000000000, Math.max(0, Math.floor(reviews)))
            : 0,
        mapsUrl,
        ...(hasMapsCoordinates(coordinates) ? coordinates : {}),
      });
      return;
    }
    for (const child of node) walk(child, depth + 1);
  };
  walk(data, 0);
  // An empty structured result list is distinct from an unsupported response.
  const emptyList =
    Array.isArray(data) && Array.isArray(data[64]) && data[64].length === 0;
  const noBusinessMatch = at(data, 0, 3) === 0 && Array.isArray(at(data, 64));
  if (!results.size && !emptyList && !noBusinessMatch)
    throw new MapsCollectionError(
      'Não foi possível interpretar os resultados desta consulta.',
    );
  const center = { latitude: at(data, 1, 0, 2), longitude: at(data, 1, 0, 1) };
  return {
    results: [...results.values()].slice(0, 200),
    rawCount:
      Array.isArray(data) && Array.isArray(data[64])
        ? data[64].length
        : results.size,
    ...(hasMapsCoordinates(center) ? { center } : {}),
  };
}

export function parseGoogleMapsResponse(text: string): MapsPlace[] {
  return parseGoogleMapsPayload(text).results;
}

export async function collectMapsPage(
  input: Pick<MapsSearchInput, 'niche' | 'region'> &
    Partial<
      Pick<MapsSearchInput, 'language' | 'latitude' | 'longitude' | 'radius'>
    >,
  offset = 0,
  searchPath = '',
  fetcher: typeof fetch = fetch,
  signal?: AbortSignal,
): Promise<{
  results: MapsPlace[];
  searchPath: string;
  hasMore: boolean;
  center?: MapsCoordinates;
}> {
  const language =
    input.language === 'en' ? 'en' : input.language === 'es' ? 'es' : 'pt-BR';
  if (!Number.isInteger(offset) || offset < 0 || offset > 180)
    throw new MapsCollectionError('Página de pesquisa inválida.');
  if (!searchPath) {
    const connector =
      input.language === 'en'
        ? ' in '
        : input.language === 'es'
          ? ' en '
          : ' em ';
    const url = new URL(
      '/maps/search/' +
        encodeURIComponent(input.niche + connector + input.region) +
        '/',
      GOOGLE,
    );
    url.searchParams.set('hl', language);
    url.searchParams.set('gl', 'br');
    const html = await googleDocument(url, fetcher, language, signal);
    const link = html.match(
      /<link\b[^>]*href="(\/search\?tbm=map[^"<>]+)"/i,
    )?.[1];
    if (!link)
      throw new MapsCollectionError(
        'O Google não disponibilizou os dados desta busca. Refine o nicho e a região e tente novamente.',
      );
    searchPath = link
      .replace(/&amp;/g, '&')
      .replace(/&#(?:0*38|x0*26);/gi, '&');
  }
  const search = new URL(searchPath, GOOGLE);
  if (
    search.origin !== GOOGLE ||
    search.pathname !== '/search' ||
    search.searchParams.get('tbm') !== 'map'
  )
    throw new MapsCollectionError('Endereço de pesquisa inválido.');
  if (search.username || search.password)
    throw new MapsCollectionError('Endereço de pesquisa inválido.');
  search.searchParams.set('hl', language);
  const pb = search.searchParams.get('pb') || '';
  if (!pb.includes('!7i20'))
    throw new MapsCollectionError(
      'O Google alterou a paginação desta consulta.',
    );
  let parameters = pb.replace(/!7i20(?:!8i\d+)?/, '!7i20!8i' + offset);
  if (hasMapsCoordinates(input)) {
    parameters = parameters.replace(
      /!1d[-\d.e+]+!2d[-\d.e+]+!3d[-\d.e+]+/i,
      '!1d' +
        (input.radius || 10000) * 2 +
        '!2d' +
        input.longitude +
        '!3d' +
        input.latitude,
    );
  }
  search.searchParams.set('pb', parameters);
  const { results, rawCount, center } = parseGoogleMapsPayload(
    await googleDocument(search, fetcher, language, signal),
  );
  return {
    results,
    searchPath,
    hasMore: rawCount >= 20,
    ...(center ? { center } : {}),
  };
}
