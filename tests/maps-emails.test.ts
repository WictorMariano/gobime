import assert from 'node:assert/strict';
import { test } from 'node:test';
import { enrichMapsEmails, extractWebsiteEmails, publicWebsiteUrl } from '../server/maps-emails.ts';
import type { MapsPlace } from '../lib/maps.ts';
const place = (website: string): MapsPlace => ({ id: website, placeId: '', name: 'Empresa sintética', phone: '', emails: [], website, category: '', address: '', rating: null, reviews: 0, mapsUrl: '' });
const dns = (url: URL, address = '93.184.216.34') => Response.json({ Status: 0, Answer: url.searchParams.get('type') === 'A' ? [{ type: 1, data: address }] : [] });

void test('extrai contatos públicos sem duplicar e ignora arquivos e telemetria', () => {
  const result = extractWebsiteEmails('<a href="mailto:CONTATO@negocio.com.br">Email</a> contato@negocio.com.br; vendas&#64;negocio.com.br; image@2x.png; abc@sentry.io');
  assert.deepEqual(result, ['contato@negocio.com.br', 'vendas@negocio.com.br']);
});
void test('recusa hosts locais, IPs e credenciais antes de acessar rede', async () => {
  for (const url of ['http://127.0.0.1', 'http://[::1]', 'http://169.254.169.254/', 'http://metadata.google.internal/', 'https://user:secret@site.com/', 'file:///etc/passwd', 'https://host.local/', 'https://host.com:8443/']) assert.equal(publicWebsiteUrl(url), undefined);
  let calls = 0;
  const result = await enrichMapsEmails([place('http://127.0.0.1')], 0, Date.now() + 10000, async () => { calls++; return new Response(); });
  assert.equal(calls, 0);
  assert.equal(result.failed, 1);
});
void test('valida DNS, não encaminha sessão e limita a dois estabelecimentos por lote', async () => {
  const calls: URL[] = [];
  const fetcher: typeof fetch = async (input, init) => {
    const url = new URL(String(input)); calls.push(url);
    assert.equal(init?.redirect, 'manual');
    assert.equal(new Headers(init?.headers).has('cookie'), false);
    assert.equal(new Headers(init?.headers).has('authorization'), false);
    return url.hostname === 'cloudflare-dns.com' ? dns(url) : new Response('<a href="mailto:contato@empresa.com.br">Contato</a>', { headers: { 'content-type': 'text/html; charset=utf-8' } });
  };
  const input = [place('https://empresa-a.com.br/'), place('https://empresa-b.com.br/'), place('https://empresa-c.com.br/')];
  const result = await enrichMapsEmails(input, 0, Date.now() + 10000, fetcher);
  assert.equal(result.nextIndex, 2);
  assert.equal(result.visited, 2);
  assert.equal(result.failed, 0);
  assert.equal(calls.length, 6);
  assert.deepEqual(result.results[0].emails, ['contato@empresa.com.br']);
  assert.deepEqual(input[0].emails, []);
});
void test('DNS privado ou redirect para host privado não viram requisição ao destino', async () => {
  for (const privateIp of ['127.0.0.1', '10.0.0.1', '169.254.169.254', '172.16.0.1', '192.168.1.1']) {
    const calls: string[] = [];
    const result = await enrichMapsEmails([place('https://empresa.com.br')], 0, Date.now() + 10000, async input => {
      const url = new URL(String(input)); calls.push(url.hostname);
      return dns(url, privateIp);
    });
    assert.equal(result.failed, 1);
    assert.ok(calls.every(host => host === 'cloudflare-dns.com'));
  }
  const calls: string[] = [];
  const result = await enrichMapsEmails([place('https://empresa.com.br')], 0, Date.now() + 10000, async input => {
    const url = new URL(String(input)); calls.push(url.hostname);
    return url.hostname === 'cloudflare-dns.com' ? dns(url) : new Response('', { status: 302, headers: { location: 'http://127.0.0.1/private' } });
  });
  assert.equal(result.failed, 1);
  assert.equal(calls.length, 3);
});
void test('resposta excessiva e falhas não apagam resultados existentes; prazo interrompe sem novas chamadas', async () => {
  const item = place('https://empresa.com.br');
  const result = await enrichMapsEmails([item], 0, Date.now() + 10000, async input => {
    const url = new URL(String(input));
    return url.hostname === 'cloudflare-dns.com' ? dns(url) : new Response('x'.repeat(512 * 1024 + 1), { headers: { 'content-type': 'text/html' } });
  });
  assert.equal(result.results[0].name, item.name);
  assert.equal(result.failed, 1);
  const expired = await enrichMapsEmails([item], 0, Date.now() - 1, async () => { throw new Error('Must not call'); });
  assert.equal(expired.nextIndex, 0);
  assert.equal(expired.visited, 0);
});
