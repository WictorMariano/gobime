import { z } from 'zod';
import { bindings } from '@/db';
import { DomainError } from '@/lib/domain';
import { mapsSearchSchema, type MapsPlace, type MapsSearchInput } from '@/lib/maps';
import type { MapsJob, MapsJobSummary, MapsOverview } from '@/lib/maps-jobs';
import { identity } from './access';
import { rateLimit } from './admin';
import { collectMapsPage, MapsCollectionError } from './maps-direct';

interface Row {
  id: string;
  input: string;
  status: MapsJob['status'];
  results: string;
  result_count: number;
  search_path: string;
  pages: number;
  error: string;
  created_at: string;
  updated_at: string;
}
const active = ['starting', 'queued', 'running'];
const jobFrom = (row: Row): MapsJob => ({
  ...JSON.parse(row.input) as MapsSearchInput,
  id: row.id, status: row.status, createdAt: row.created_at, updatedAt: row.updated_at,
  error: row.error, results: JSON.parse(row.results) as MapsPlace[],
});

async function expireJobs(owner: string) {
  const now = new Date();
  await bindings().database.prepare(`UPDATE gobime_maps_jobs SET status='failed',error=?,updated_at=?,lease_token='',lease_until=0
    WHERE owner_id=? AND status IN ('queued','running','starting') AND created_at<?`)
    .bind('Esta busca expirou. Os resultados já coletados foram preservados; inicie outra busca para continuar.', now.toISOString(), owner,
      new Date(+now - 60 * 60 * 1000).toISOString()).run();
}

export async function mapsOverview(request: Request): Promise<MapsOverview> {
  const user = await identity(request);
  await expireJobs(user.id);
  const rows = await bindings().database.prepare(`SELECT id,input,status,error,result_count,created_at,updated_at
    FROM gobime_maps_jobs WHERE owner_id=? ORDER BY created_at DESC,id DESC LIMIT 20`).bind(user.id).all<Row>();
  return { configured: true, jobs: rows.results.map(row => ({
    ...JSON.parse(row.input) as MapsSearchInput,
    id: row.id, status: row.status, error: row.error, createdAt: row.created_at, updatedAt: row.updated_at,
    resultCount: row.result_count,
  } satisfies MapsJobSummary)) };
}

export async function createMapsJob(request: Request, raw: unknown): Promise<MapsJob> {
  const user = await identity(request);
  const key = z.object({ id: z.uuid() }).parse(raw).id;
  const input = mapsSearchSchema.parse(Object.fromEntries(Object.entries(raw as Record<string, unknown>).filter(([key]) => key !== 'id')));
  // Native HTTP collection searches the named region. It does not perform website crawling.
  if (input.extractEmails || input.radius !== 10000 || input.latitude !== undefined || input.longitude !== undefined)
    throw new DomainError('A coleta integrada usa o nicho e a região informados. Raio, coordenadas e extração de e-mails não estão disponíveis neste modo.');
  if (input.depth > 5) throw new DomainError('Selecione no máximo 100 empresas por busca.');
  const db = bindings().database;
  const existing = await db.prepare('SELECT * FROM gobime_maps_jobs WHERE id=? AND owner_id=?').bind(key, user.id).first<Row>();
  if (existing) {
    if (existing.input !== JSON.stringify(input)) throw new DomainError('Este identificador já pertence a outra busca.', 409);
    return jobFrom(existing);
  }
  await expireJobs(user.id);
  await rateLimit('maps-search:' + user.id, 30, 3600000);
  const now = new Date().toISOString();
  const inserted = await db.prepare(`INSERT OR IGNORE INTO gobime_maps_jobs(id,owner_id,input,created_at,updated_at)
    VALUES(?,?,?,?,?)`).bind(key, user.id, JSON.stringify(input), now, now).run();
  if (!inserted.meta.changes) {
    const saved = await db.prepare('SELECT * FROM gobime_maps_jobs WHERE id=? AND owner_id=?').bind(key, user.id).first<Row>();
    if (saved && saved.input === JSON.stringify(input)) return jobFrom(saved);
    throw new DomainError('Já há uma busca em andamento. Abra o histórico e aguarde a conclusão.', 409);
  }
  return { ...input, id: key, status: 'queued', createdAt: now, updatedAt: now, error: '', results: [] };
}

export async function readMapsJob(request: Request, id: string, advance = false): Promise<MapsJob> {
  const user = await identity(request);
  z.uuid().parse(id);
  const db = bindings().database;
  await expireJobs(user.id);
  const load = () => db.prepare('SELECT * FROM gobime_maps_jobs WHERE id=? AND owner_id=?').bind(id, user.id).first<Row>();
  let row = await load();
  if (!row) throw new DomainError('Busca não encontrada.', 404);
  if (!advance || !active.includes(row.status)) return jobFrom(row);

  const now = Date.now(), token = crypto.randomUUID();
  const leased = await db.prepare(`UPDATE gobime_maps_jobs SET lease_token=?,lease_until=?,next_poll_at=?,status='running'
    WHERE id=? AND owner_id=? AND status IN ('queued','running') AND lease_until<=? AND next_poll_at<=? RETURNING *`)
    .bind(token, now + 45000, now + 8000, id, user.id, now, now).first<Row>();
  if (!leased) return jobFrom((await load()) || row);
  row = leased;

  try {
    const input = JSON.parse(row.input) as MapsSearchInput;
    const page = await collectMapsPage(input, row.pages * 20, row.search_path);
    const previous = JSON.parse(row.results) as MapsPlace[];
    const combined = new Map(previous.map(place => [place.id, place]));
    for (const place of page.results) combined.set(place.id, place);
    const results = [...combined.values()].slice(0, input.depth * 20);
    const completed = row.pages + 1 >= input.depth || !page.hasMore || results.length === previous.length;
    await db.prepare(`UPDATE gobime_maps_jobs SET results=?,result_count=?,search_path=?,pages=?,status=?,error='',
      updated_at=?,lease_until=0,lease_token='' WHERE id=? AND owner_id=? AND lease_token=? AND status='running'`)
      .bind(JSON.stringify(results), results.length, page.searchPath, row.pages + 1, completed ? 'completed' : 'running',
        new Date().toISOString(), id, user.id, token).run();
  } catch (error) {
    const message = error instanceof MapsCollectionError ? error.message : 'Não foi possível coletar os resultados. Tente outra busca mais tarde.';
    await db.prepare(`UPDATE gobime_maps_jobs SET status='failed',error=?,updated_at=?,lease_until=0,lease_token=''
      WHERE id=? AND owner_id=? AND lease_token=? AND status='running'`)
      .bind(message, new Date().toISOString(), id, user.id, token).run();
  }
  row = await load();
  if (!row) throw new DomainError('Busca não encontrada.', 404);
  return jobFrom(row);
}

export async function checkMapsConnection(request: Request) {
  const user = await identity(request);
  await rateLimit('maps-check:' + user.id, 6, 3600000);
  await collectMapsPage({ niche: 'barbearias', region: 'São Paulo, SP' });
}
