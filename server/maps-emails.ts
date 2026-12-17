import { z } from 'zod';
import { safeHttpUrl, type MapsPlace } from '../lib/maps.ts';

const BODY_LIMIT = 512 * 1024;
function publicAddress(address: string) {
  if (address.includes(':')) return /^[23][0-9a-f]{0,3}:/i.test(address) && !/^2001:0?db8:/i.test(address);
  const parts = address.split('.');
  if (parts.length !== 4 || parts.some(value => !/^\d{1,3}$/.test(value) || Number(value) > 255)) return false;
  const [a, b, c] = parts.map(Number);
  return a > 0 && a < 224 && a !== 10 && a !== 127 && !(a === 100 && b >= 64 && b <= 127)
    && !(a === 169 && b === 254) && !(a === 172 && b >= 16 && b <= 31)
    && !(a === 192 && (b === 168 || (b === 0 && (c === 0 || c === 2)) || (b === 88 && c === 99)))
    && !(a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100)))
    && !(a === 203 && b === 0 && c === 113);
}
export function publicWebsiteUrl(value: string): URL | undefined {
  const safe = safeHttpUrl(value);
  if (!safe) return;
  const url = new URL(safe);
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  if (url.port || !host.includes('.') || host.includes(':') || /^[\d.]+$/.test(host)
    || /(?:^|\.)(?:localhost|local|internal|invalid|test|example|onion)$/.test(host)
    || /(?:^|\.)(?:metadata\.google\.internal|localhost\.localdomain)$/.test(host)) return;
  url.hostname = host;
  url.hash = '';
  return url;
}
async function limitedText(response: Response, limit: number): Promise<string> {
  if (Number(response.headers.get('content-length')) > limit) { await response.body?.cancel(); throw new Error('body-limit'); }
  const reader = response.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let size = 0, text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) { await reader.cancel(); throw new Error('body-limit'); }
      text += decoder.decode(value, { stream: true });
    }
    return text + decoder.decode();
  } finally { reader.releaseLock(); }
}
async function publiclyResolved(host: string, fetcher: typeof fetch) {
  const results = await Promise.all(['A', 'AAAA'].map(async type => {
    const url = new URL('https://cloudflare-dns.com/dns-query');
    url.search = new URLSearchParams({ name: host, type }).toString();
    const response = await fetcher(url, { headers: { Accept: 'application/dns-json' }, redirect: 'manual', signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error('dns-unavailable');
    const data = JSON.parse(await limitedText(response, 16384)) as { Status?: number; Answer?: { type: number; data: string }[] };
    if (data.Status !== 0 && data.Status !== 3) throw new Error('dns-unavailable');
    return (data.Answer || []).filter(answer => answer.type === 1 || answer.type === 28).map(answer => answer.data);
  }));
  const addresses = results.flat();
  return addresses.length > 0 && addresses.every(publicAddress);
}
export function extractWebsiteEmails(html: string): string[] {
  const visible = html.replace(/&#(?:0*64|x0*40);/gi, '@').replace(/&#(?:0*46|x0*2e);/gi, '.');
  const matches = visible.match(/[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,63}/gi) || [];
  return [...new Set(matches.map(value => value.toLowerCase()).filter(value => value.length <= 200
    && z.email().safeParse(value).success && !/@(?:example\.(?:com|org)|sentry\.io|wixpress\.com)$/.test(value)
    && !/\.(?:png|jpe?g|webp|svg|gif|woff2?)$/i.test(value)))].slice(0, 10);
}
async function websiteEmails(value: string, deadline: number, fetcher: typeof fetch) {
  let target = publicWebsiteUrl(value);
  if (!target) throw new Error('website-not-public');
  // Every redirect is revalidated. No cookie, authentication or user headers are forwarded.
  for (let hop = 0; hop <= 2; hop++) {
    if (Date.now() + 500 >= deadline || !await publiclyResolved(target.hostname, fetcher)) throw new Error('website-not-public');
    const response: Response = await fetcher(target, { headers: { Accept: 'text/html,application/xhtml+xml', 'User-Agent': 'Gobime/1.0 (+https://gobime.com)' },
      redirect: 'manual', signal: AbortSignal.timeout(Math.max(1, Math.min(4000, deadline - Date.now()))) });
    if (response.status >= 300 && response.status < 400) {
      const location: string | null = response.headers.get('location');
      await response.body?.cancel();
      target = location ? publicWebsiteUrl(new URL(location, target).href) : undefined;
      if (!target || hop === 2) throw new Error('redirect-not-public');
      continue;
    }
    if (!response.ok || !/^text\/html\b|^application\/xhtml\+xml\b/i.test(response.headers.get('content-type') || '')) {
      await response.body?.cancel(); throw new Error('website-unavailable');
    }
    return extractWebsiteEmails(await limitedText(response, BODY_LIMIT));
  }
  return [];
}

/** Best-effort public website reading, two businesses per invocation. Never sends outreach. */
export async function enrichMapsEmails(places: MapsPlace[], startIndex: number, deadline: number, fetcher: typeof fetch = fetch) {
  if (!Number.isInteger(startIndex) || startIndex < 0 || startIndex > places.length || !Number.isFinite(deadline)) throw new Error('Invalid enrichment cursor');
  const results = places.map(place => ({ ...place, emails: [...place.emails] }));
  let nextIndex = startIndex, visited = 0, failed = 0;
  const invocationDeadline = Math.min(deadline, Date.now() + 20000);
  while (nextIndex < results.length && visited < 2 && Date.now() + 500 < invocationDeadline) {
    const place = results[nextIndex++];
    if (!place.website || place.emails.length) continue;
    visited++;
    try {
      place.emails = await websiteEmails(place.website, invocationDeadline, fetcher);
    } catch { failed++; }
  }
  return { results, nextIndex, visited, failed };
}
