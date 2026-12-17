import { z } from 'zod';
import type { Company } from './types.ts';

export type MapsLanguage = 'pt' | 'en' | 'es';
export interface MapsCoordinates {
  latitude: number;
  longitude: number;
}
export interface MapsSearchInput {
  niche: string;
  region: string;
  depth: number;
  radius: number;
  extractEmails: boolean;
  latitude?: number;
  longitude?: number;
  language?: MapsLanguage;
  maxTime?: number;
}

export interface MapsPlace {
  id: string;
  placeId: string;
  name: string;
  phone: string;
  emails: string[];
  website: string;
  category: string;
  address: string;
  rating: number | null;
  reviews: number;
  mapsUrl: string;
  latitude?: number;
  longitude?: number;
}

export function hasMapsCoordinates(value: unknown): value is MapsCoordinates {
  if (!value || typeof value !== 'object') return false;
  const point = value as Partial<MapsCoordinates>;
  return (
    typeof point.latitude === 'number' &&
    Number.isFinite(point.latitude) &&
    Math.abs(point.latitude) <= 90 &&
    typeof point.longitude === 'number' &&
    Number.isFinite(point.longitude) &&
    Math.abs(point.longitude) <= 180
  );
}

export function mapsDistanceMeters(
  a: MapsCoordinates,
  b: MapsCoordinates,
): number {
  if (!hasMapsCoordinates(a) || !hasMapsCoordinates(b)) return Infinity;
  const radians = Math.PI / 180;
  const latitude = (b.latitude - a.latitude) * radians;
  const longitude = (b.longitude - a.longitude) * radians;
  const h =
    Math.sin(latitude / 2) ** 2 +
    Math.cos(a.latitude * radians) *
      Math.cos(b.latitude * radians) *
      Math.sin(longitude / 2) ** 2;
  return 6371008.8 * 2 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function parseMapsTerms(niche: string): string[] {
  return [
    ...new Set(
      niche
        .split(',')
        .map((term) => term.trim())
        .filter(Boolean),
    ),
  ];
}

export function mapsDirectionsUrl(place: MapsPlace): string {
  const url = new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api', '1');
  url.searchParams.set(
    'destination',
    hasMapsCoordinates(place)
      ? `${place.latitude},${place.longitude}`
      : [place.name, place.address].filter(Boolean).join(' '),
  );
  if (/^ChI[\w-]+$/.test(place.placeId))
    url.searchParams.set('destination_place_id', place.placeId);
  return safeHttpUrl(url.href);
}

export const MAPS_CSV_MAX_BYTES = 4 * 1024 * 1024;
export const MAPS_CSV_MAX_ROWS = 1000;
const MAX_EMAILS = 10;
const MAX_URL = 2048;
const MAX_REVIEWS = 1_000_000_000;
function hasControls(value: string): boolean {
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    if (code < 32 || (code >= 127 && code <= 159)) return true;
  }
  return false;
}
const field = (max: number) =>
  z
    .string()
    .max(max)
    .trim()
    .refine((value) => !hasControls(value), 'Texto inválido.');

export const mapsSearchSchema = z
  .strictObject({
    niche: field(508)
      .min(2)
      .refine((value) => {
        const terms = value.split(',').map((term) => term.trim());
        return (
          terms.length <= 5 &&
          terms.every((term) => term.length >= 2 && term.length <= 100)
        );
      }, 'Informe até 5 termos separados por vírgulas, com 2 a 100 caracteres cada.'),
    region: field(160).min(2),
    depth: z.number().int().min(1).max(10).default(5),
    radius: z.number().int().min(100).max(50_000).default(10_000),
    extractEmails: z.boolean().default(false),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    language: z.enum(['pt', 'en', 'es']).optional(),
    maxTime: z.number().int().min(30).max(600).optional(),
  })
  .refine(
    (input) =>
      (input.latitude === undefined) === (input.longitude === undefined),
    { message: 'Informe latitude e longitude juntas.', path: ['latitude'] },
  );

/** Only absolute HTTP(S) links; never infer a scheme from untrusted content. */
export function safeHttpUrl(value: string): string {
  if (typeof value !== 'string' || value.length > MAX_URL) return '';
  const text = value.trim();
  if (!/^https?:\/\//i.test(text) || hasControls(text) || text.includes('\\'))
    return '';
  try {
    const url = new URL(text);
    if (!url.hostname || url.username || url.password) return '';
    return url.href.length <= MAX_URL ? url.href : '';
  } catch {
    return '';
  }
}

function safeMapsUrl(value: string): string {
  const safe = safeHttpUrl(value);
  if (!safe) return '';
  const url = new URL(safe);
  if (url.port) return '';
  const host = url.hostname.toLowerCase();
  if (host === 'maps.app.goo.gl') return safe;
  if (host === 'goo.gl' && /^\/maps(?:\/|$)/.test(url.pathname)) return safe;
  if (
    (host === 'maps.google.com' || host === 'maps.google.com.br') &&
    (url.pathname === '/' ||
      /^\/(?:maps|search|place)(?:\/|$)/.test(url.pathname))
  )
    return safe;
  if (
    [
      'google.com',
      'www.google.com',
      'google.com.br',
      'www.google.com.br',
    ].includes(host) &&
    /^\/maps(?:\/|$)/.test(url.pathname)
  )
    return safe;
  return '';
}

const brazilAreaCodes = new Set(
  (
    '11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 ' +
    '41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 ' +
    '71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'
  ).split(' '),
);
const callingCodes = new Set(
  (
    '1 7 20 27 30 31 32 33 34 36 39 40 41 43 44 45 46 47 48 49 ' +
    '51 52 53 54 55 56 57 58 60 61 62 63 64 65 66 81 82 84 86 90 91 92 93 94 95 98 ' +
    '211 212 213 216 218 220 221 222 223 224 225 226 227 228 229 230 231 232 233 234 235 236 237 238 239 ' +
    '240 241 242 243 244 245 246 247 248 249 250 251 252 253 254 255 256 257 258 260 261 262 263 264 265 266 267 268 269 ' +
    '290 291 297 298 299 350 351 352 353 354 355 356 357 358 359 370 371 372 373 374 375 376 377 378 380 381 382 383 385 386 387 389 ' +
    '420 421 423 500 501 502 503 504 505 506 507 508 509 590 591 592 593 594 595 596 597 598 599 ' +
    '670 672 673 674 675 676 677 678 679 680 681 682 683 685 686 687 688 689 690 691 692 ' +
    '800 808 850 852 853 855 856 870 878 880 881 882 883 886 888 ' +
    '960 961 962 963 964 965 966 967 968 970 971 972 973 974 975 976 977 979 992 993 994 995 996 998'
  ).split(' '),
);

function brazilPhone(national: string): string {
  if (!brazilAreaCodes.has(national.slice(0, 2))) return '';
  const subscriber = national.slice(2);
  return /^(?:[2-5]\d{7}|9\d{8})$/.test(subscriber) ? '+55' + national : '';
}

/** Canonical +E.164. International input uses + or 00 to disambiguate Brazilian DDDs.
 * Validates structure, not ownership or the existence of a WhatsApp account. */
export function normalizeMapsPhone(phone: string): string {
  if (typeof phone !== 'string' || phone.length > 80) return '';
  const value = phone
    .trim()
    .replace(/\s*(?:ramal|ext\.?|x|#)\s*\d{1,6}$/i, '')
    .trim();
  if (!value || !/^\+?[\d\s().-]+$/.test(value)) return '';
  const international = value.startsWith('+') || value.startsWith('00');
  let digits = value.replace(/\D/g, '');
  if (value.startsWith('00')) digits = digits.slice(2);
  if (!international) {
    // Brazilian trunk 0, with or without a two-digit carrier selection code.
    if (digits.startsWith('0')) {
      if (digits.length === 11 || digits.length === 12)
        digits = digits.slice(1);
      else if (digits.length === 13 || digits.length === 14)
        digits = digits.slice(3);
    }
    // DDD 55 is a real area code: a 10/11-digit national number takes precedence.
    if (digits.length === 10 || digits.length === 11) {
      return brazilPhone(digits);
    }
  }
  if (digits.startsWith('55')) return brazilPhone(digits.slice(2));
  if (!international) return '';
  if (!/^[1-9]\d{7,14}$/.test(digits)) return '';
  const code = [1, 2, 3]
    .map((size) => digits.slice(0, size))
    .find((part) => callingCodes.has(part));
  if (
    !code ||
    digits.length - code.length < 6 ||
    /^(\d)\1+$/.test(digits.slice(code.length))
  )
    return '';
  if ((code === '1' || code === '7') && digits.length !== 11) return '';
  if (code === '1' && !/^1[2-9]\d{2}[2-9]\d{6}$/.test(digits)) return '';
  return '+' + digits;
}

/** Opens a contact link; it does not confirm that the number has WhatsApp. */
export function mapsWhatsAppUrl(phone: string): string {
  const number = normalizeMapsPhone(phone);
  return number ? 'https://wa.me/' + number.slice(1) : '';
}

export const mapsPlaceSchema = z
  .strictObject({
    id: field(320).min(1),
    placeId: field(256),
    name: field(200).min(1),
    phone: field(80).transform(normalizeMapsPhone),
    emails: z
      .array(
        z
          .string()
          .max(200)
          .trim()
          .pipe(z.email())
          .transform((email) => email.toLowerCase()),
      )
      .max(MAX_EMAILS)
      .transform((emails) => [...new Set(emails)]),
    website: z.string().max(MAX_URL).transform(safeHttpUrl),
    category: field(200),
    address: field(1000),
    rating: z.number().min(0).max(5).nullable(),
    reviews: z.number().int().min(0).max(MAX_REVIEWS),
    mapsUrl: z.string().max(MAX_URL).transform(safeMapsUrl),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
  })
  .refine(
    (place) =>
      (place.latitude === undefined) === (place.longitude === undefined),
    { message: 'Informe latitude e longitude juntas.', path: ['latitude'] },
  );

function clean(value: string, max: number): string {
  return Array.from(value, (char) => (hasControls(char) ? ' ' : char))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

const nonLettersOrNumbers = new RegExp('[^\\p{L}\\p{N}]+', 'gu');

function normalized(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(nonLettersOrNumbers, ' ')
    .trim();
}

function stableId(value: string): string {
  // Two deterministic 32-bit hashes work in browsers, Workers and Node alike.
  let first = 0x811c9dc5;
  let second = 0x9e3779b9;
  for (let index = 0; index < value.length; index++) {
    first = Math.imul(first ^ value.charCodeAt(index), 0x01000193);
    second = Math.imul(second ^ value.charCodeAt(index), 0x85ebca6b);
  }
  return (
    'maps-' +
    (first >>> 0).toString(16).padStart(8, '0') +
    (second >>> 0).toString(16).padStart(8, '0')
  );
}

function mapsLink(name: string, address: string, placeId: string): string {
  const url = new URL('https://www.google.com/maps/search/');
  url.searchParams.set('api', '1');
  url.searchParams.set('query', [name, address].filter(Boolean).join(' '));
  if (placeId) url.searchParams.set('query_place_id', placeId);
  return url.href.length <= MAX_URL
    ? url.href
    : 'https://www.google.com/maps/search/?api=1&query=' +
        encodeURIComponent(name);
}

function csvDelimiter(csv: string): string {
  let quoted = false;
  let commas = 0;
  let semicolons = 0;
  for (let index = 0; index < csv.length; index++) {
    const char = csv[index];
    if (char === '"') {
      if (quoted && csv[index + 1] === '"') index++;
      else quoted = !quoted;
    } else if (!quoted) {
      if (char === '\n' || char === '\r') break;
      if (char === ',') commas++;
      if (char === ';') semicolons++;
    }
  }
  return semicolons > commas ? ';' : ',';
}

function csvRows(csv: string): string[][] {
  const delimiter = csvDelimiter(csv);
  const rows: string[][] = [];
  let row: string[] = [];
  let value = '';
  let quoted = false;
  let closed = false;
  const invalid = () => new Error('CSV do Maps inválido.');
  const endField = () => {
    row.push(value);
    if (row.length > 128) throw invalid();
    value = '';
    closed = false;
  };
  const endRow = () => {
    endField();
    if (row.some((cell) => cell.trim())) rows.push(row);
    if (rows.length > MAPS_CSV_MAX_ROWS + 1)
      throw new Error('O CSV do Maps aceita até 1000 registros.');
    row = [];
  };
  for (let index = 0; index < csv.length; index++) {
    const char = csv[index];
    if (quoted) {
      if (char === '"') {
        if (csv[index + 1] === '"') {
          value += '"';
          index++;
        } else {
          quoted = false;
          closed = true;
        }
      } else value += char;
    } else if (char === delimiter) endField();
    else if (char === '\r' || char === '\n') {
      endRow();
      if (char === '\r' && csv[index + 1] === '\n') index++;
    } else if (closed) {
      if (char !== ' ' && char !== '\t') throw invalid();
    } else if (char === '"') {
      if (value) throw invalid();
      quoted = true;
    } else value += char;
    if (value.length > 16_384)
      throw new Error('Campo do CSV do Maps excede o limite.');
  }
  if (quoted) throw invalid();
  if (value || row.length || closed) endRow();
  return rows;
}

function csvText(value: string): string {
  // Undo only the formula protection produced by mapsCsv, preserving ordinary apostrophes.
  return /^'(?:[\s\uFEFF]*[=+\-@]|[\t\r\n])/.test(value)
    ? value.slice(1)
    : value;
}

function parseEmails(value: string): string[] {
  const matches =
    value.match(
      /[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,63}/gi,
    ) || [];
  return [
    ...new Set(
      matches
        .map((email) => email.toLowerCase())
        .filter(
          (email) => email.length <= 200 && z.email().safeParse(email).success,
        ),
    ),
  ].slice(0, MAX_EMAILS);
}

/** Accepts upstream CSV and the semicolon-separated Excel export below. */
export function parseMapsCsv(csv: string): MapsPlace[] {
  if (
    csv.length > MAPS_CSV_MAX_BYTES ||
    new TextEncoder().encode(csv).byteLength > MAPS_CSV_MAX_BYTES
  )
    throw new Error('O CSV do Maps aceita até 4 MB.');
  const rows = csvRows(csv.replace(/^\uFEFF/, ''));
  if (!rows.length) return [];
  const headers = rows[0].map((header) =>
    normalized(header).replace(/ /g, '_'),
  );
  if (new Set(headers).size !== headers.length)
    throw new Error('Cabeçalho do CSV do Maps inválido.');
  if (
    !headers.some((header) =>
      ['title', 'name', 'nome', 'empresa'].includes(header),
    )
  )
    throw new Error('CSV do Maps sem coluna de nome.');
  return rows.slice(1).flatMap((row) => {
    if (row.length !== headers.length) throw new Error('CSV do Maps inválido.');
    const read = (...names: string[]) => {
      const index = headers.findIndex((header) => names.includes(header));
      return index < 0 ? '' : csvText(row[index]);
    };
    const name = clean(read('title', 'name', 'nome', 'empresa'), 200);
    if (!name) return [];
    const address = clean(read('address', 'endereco'), 1000);
    const placeId = clean(read('place_id', 'placeid'), 256);
    const latitude = read('latitude', 'lat').trim();
    const longitude = read('longitude', 'lon', 'lng', 'longtitude').trim();
    const coordinates = {
      latitude: Number(latitude),
      longitude: Number(longitude),
    };
    const ratingText = read('review_rating', 'rating', 'nota')
      .trim()
      .replace(',', '.');
    const rating = /^\d(?:\.\d+)?$/.test(ratingText) ? Number(ratingText) : NaN;
    const reviewsText = read('review_count', 'reviews', 'avaliacoes').trim();
    const reviews = /^(?:\d+|\d{1,3}(?:[., ]\d{3})+)$/.test(reviewsText)
      ? Number(reviewsText.replace(/[., ]/g, ''))
      : 0;
    return [
      mapsPlaceSchema.parse({
        id:
          placeId ||
          clean(read('id'), 320) ||
          stableId(normalized(name) + '\n' + normalized(address)),
        placeId,
        name,
        phone: normalizeMapsPhone(read('phone', 'telefone')),
        emails: parseEmails(read('emails', 'email', 'e_mail', 'e_mails')),
        website: safeHttpUrl(read('website', 'web_site', 'site')),
        category: clean(read('category', 'categories', 'categoria'), 200),
        address,
        rating:
          Number.isFinite(rating) && rating >= 0 && rating <= 5 ? rating : null,
        reviews:
          Number.isSafeInteger(reviews) && reviews <= MAX_REVIEWS ? reviews : 0,
        mapsUrl:
          safeMapsUrl(read('link', 'maps_url', 'mapsurl')) ||
          mapsLink(name, address, placeId),
        ...(latitude && longitude && hasMapsCoordinates(coordinates)
          ? coordinates
          : {}),
      }),
    ];
  });
}

function csvCell(value: string | number): string {
  let text = String(value).replaceAll('\u0000', '');
  if (/^(?:[\s\uFEFF]*[=+\-@]|[\t\r\n])/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

/** BOM + CRLF + semicolons for Excel pt-BR; all text cells are formula-safe. */
export function mapsCsv(places: MapsPlace[]): string {
  if (places.length > MAPS_CSV_MAX_ROWS)
    throw new Error('O CSV do Maps aceita até 1000 registros.');
  const headers = [
    'id',
    'place_id',
    'title',
    'phone',
    'emails',
    'website',
    'category',
    'address',
    'review_rating',
    'review_count',
    'link',
    'latitude',
    'longitude',
  ];
  const lines = [headers.map(csvCell).join(';')];
  for (const raw of places) {
    const place = mapsPlaceSchema.parse(raw);
    lines.push(
      [
        place.id,
        place.placeId,
        place.name,
        place.phone,
        JSON.stringify(place.emails),
        place.website,
        place.category,
        place.address,
        place.rating ?? '',
        place.reviews,
        place.mapsUrl,
        place.latitude ?? '',
        place.longitude ?? '',
      ]
        .map(csvCell)
        .join(';'),
    );
  }
  const csv = '\uFEFF' + lines.join('\r\n') + '\r\n';
  if (new TextEncoder().encode(csv).byteLength > MAPS_CSV_MAX_BYTES)
    throw new Error('O CSV do Maps aceita até 4 MB.');
  return csv;
}

/** Never matches on website: franchises and unrelated branches often share one. */
export function findMapsDuplicate(
  place: MapsPlace,
  companies: Company[],
): Company | undefined {
  const ids = new Set([place.placeId, place.id].filter(Boolean));
  const byId = companies.find((company) => {
    const notes = company.notes.split(/\r?\n/);
    const source = company.source.match(
      /^Google Maps(?: ID)?:\s*(\S+)\s*$/i,
    )?.[1];
    return (
      (source && ids.has(source)) ||
      notes.some((line) => {
        const noteId = line.match(/^\s*Google Maps ID:\s*(\S+)\s*$/i)?.[1];
        return !!noteId && ids.has(noteId);
      })
    );
  });
  if (byId) return byId;
  const phone = normalizeMapsPhone(place.phone);
  if (phone) {
    const byPhone = companies.find(
      (company) => normalizeMapsPhone(company.phone) === phone,
    );
    if (byPhone) return byPhone;
  }
  const emails = new Set(
    place.emails.map((email) => email.trim().toLowerCase()).filter(Boolean),
  );
  const byEmail = companies.find((company) =>
    emails.has(company.email.trim().toLowerCase()),
  );
  if (byEmail) return byEmail;
  const name = normalized(place.name);
  const address = normalized(place.address);
  if (!name || !address) return undefined;
  return companies.find((company) => {
    if (normalized(company.name) !== name) return false;
    const notedAddress = company.notes
      .split(/\r?\n/)
      .find((line) => /^\s*Endere[çc]o:\s*/i.test(line));
    if (notedAddress)
      return (
        normalized(notedAddress.replace(/^\s*Endere[çc]o:\s*/i, '')) === address
      );
    const city = normalized(company.city);
    return city.length >= 2 && (' ' + address + ' ').includes(' ' + city + ' ');
  });
}
