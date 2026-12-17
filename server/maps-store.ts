import { z } from 'zod';
import { bindings } from '@/db';
import { DomainError } from '@/lib/domain';
import {
  mapsSearchSchema,
  parseMapsTerms,
  type MapsPlace,
  type MapsSearchInput,
} from '@/lib/maps';
import {
  filterMapsRadius,
  finishMapsQuery,
  recordMapsEmails,
  mapsCursor,
  mapsDeadline,
  mapsProgress,
  mergeMapsResults,
  nextMapsTerm,
  type MapsJob,
  type MapsJobSummary,
  type MapsOverview,
} from '@/lib/maps-jobs';
import { identity } from './access';
import { rateLimit } from './admin';
import { collectMapsPage, MapsCollectionError } from './maps-direct';
import { enrichMapsEmails } from './maps-emails';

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
const jobFrom = (row: Row): MapsJob => {
  const input = JSON.parse(row.input) as MapsSearchInput;
  const cursor = mapsCursor(input, row.search_path, row.pages);
  return {
    ...input,
    id: row.id,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    error: row.error,
    results: JSON.parse(row.results) as MapsPlace[],
    center: cursor.center,
    progress: mapsProgress(input, cursor, row.pages),
  };
};

async function expireJobs(owner: string) {
  const now = new Date();
  await bindings()
    .database.prepare(`UPDATE gobime_maps_jobs SET status='failed',error=?,updated_at=?,lease_token='',lease_until=0
    WHERE owner_id=? AND status IN ('queued','running','starting') AND created_at<?`)
    .bind(
      'Esta busca expirou. Os resultados já coletados foram preservados; inicie outra busca para continuar.',
      now.toISOString(),
      owner,
      new Date(+now - 60 * 60 * 1000).toISOString(),
    )
    .run();
  const rows = await bindings()
    .database.prepare(
      "SELECT * FROM gobime_maps_jobs WHERE owner_id=? AND status IN ('queued','running','starting') AND lease_until<=?",
    )
    .bind(owner, +now)
    .all<Row>();
  for (const row of rows.results) {
    const input = JSON.parse(row.input) as MapsSearchInput;
    if (!input.maxTime || mapsDeadline(input, row.created_at) > +now) continue;
    const cursor = mapsCursor(input, row.search_path, row.pages);
    cursor.reason = 'time-limit';
    await bindings()
      .database.prepare(
        "UPDATE gobime_maps_jobs SET status='completed',search_path=?,error='',updated_at=?,lease_token='',lease_until=0 WHERE id=? AND owner_id=? AND status IN ('queued','running','starting') AND lease_until<=?",
      )
      .bind(JSON.stringify(cursor), now.toISOString(), row.id, owner, +now)
      .run();
  }
}

export async function mapsOverview(request: Request): Promise<MapsOverview> {
  const user = await identity(request);
  await expireJobs(user.id);
  const rows = await bindings()
    .database.prepare(`SELECT id,input,status,error,result_count,created_at,updated_at,search_path,pages
    FROM gobime_maps_jobs WHERE owner_id=? ORDER BY created_at DESC,id DESC LIMIT 20`)
    .bind(user.id)
    .all<Row>();
  return {
    configured: true,
    jobs: rows.results.map(
      (row) =>
        ({
          ...(JSON.parse(row.input) as MapsSearchInput),
          id: row.id,
          status: row.status,
          error: row.error,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          resultCount: row.result_count,
          center: mapsCursor(
            JSON.parse(row.input) as MapsSearchInput,
            row.search_path,
            row.pages,
          ).center,
          progress: mapsProgress(
            JSON.parse(row.input) as MapsSearchInput,
            mapsCursor(
              JSON.parse(row.input) as MapsSearchInput,
              row.search_path,
              row.pages,
            ),
            row.pages,
          ),
        }) satisfies MapsJobSummary,
    ),
  };
}

export async function createMapsJob(
  request: Request,
  raw: unknown,
): Promise<MapsJob> {
  const user = await identity(request);
  const key = z.object({ id: z.uuid() }).parse(raw).id;
  const input = mapsSearchSchema.parse(
    Object.fromEntries(
      Object.entries(raw as Record<string, unknown>).filter(
        ([key]) => key !== 'id',
      ),
    ),
  );
  const db = bindings().database;
  const existing = await db
    .prepare('SELECT * FROM gobime_maps_jobs WHERE id=? AND owner_id=?')
    .bind(key, user.id)
    .first<Row>();
  if (existing) {
    if (existing.input !== JSON.stringify(input))
      throw new DomainError(
        'Este identificador já pertence a outra busca.',
        409,
      );
    return jobFrom(existing);
  }
  await expireJobs(user.id);
  await rateLimit('maps-search:' + user.id, 30, 3600000);
  const now = new Date().toISOString();
  const inserted = await db
    .prepare(`INSERT OR IGNORE INTO gobime_maps_jobs(id,owner_id,input,created_at,updated_at)
    VALUES(?,?,?,?,?)`)
    .bind(key, user.id, JSON.stringify(input), now, now)
    .run();
  if (!inserted.meta.changes) {
    const saved = await db
      .prepare('SELECT * FROM gobime_maps_jobs WHERE id=? AND owner_id=?')
      .bind(key, user.id)
      .first<Row>();
    if (saved && saved.input === JSON.stringify(input)) return jobFrom(saved);
    throw new DomainError(
      'Já há uma busca em andamento. Abra o histórico e aguarde a conclusão.',
      409,
    );
  }
  return {
    ...input,
    id: key,
    status: 'queued',
    createdAt: now,
    updatedAt: now,
    error: '',
    results: [],
    center: mapsCursor(input).center,
    progress: mapsProgress(input, mapsCursor(input), 0),
  };
}

export async function readMapsJob(
  request: Request,
  id: string,
  advance = false,
): Promise<MapsJob> {
  const user = await identity(request);
  z.uuid().parse(id);
  const db = bindings().database;
  await expireJobs(user.id);
  const load = () =>
    db
      .prepare('SELECT * FROM gobime_maps_jobs WHERE id=? AND owner_id=?')
      .bind(id, user.id)
      .first<Row>();
  let row = await load();
  if (!row) throw new DomainError('Busca não encontrada.', 404);
  if (!advance || !active.includes(row.status)) return jobFrom(row);

  const now = Date.now(),
    token = crypto.randomUUID();
  const leased = await db
    .prepare(`UPDATE gobime_maps_jobs SET lease_token=?,lease_until=?,next_poll_at=?,status='running'
    WHERE id=? AND owner_id=? AND status IN ('queued','running') AND lease_until<=? AND next_poll_at<=? RETURNING *`)
    .bind(token, now + 45000, now + 8000, id, user.id, now, now)
    .first<Row>();
  if (!leased) return jobFrom((await load()) || row);
  row = leased;

  try {
    const input = JSON.parse(row.input) as MapsSearchInput;
    const cursor = mapsCursor(input, row.search_path, row.pages);
    const term = nextMapsTerm(cursor);
    const pageLimit = Math.max(input.depth, cursor.paths.length);
    const deadline = mapsDeadline(input, row.created_at);
    if (
      cursor.phase === 'emails' &&
      input.extractEmails &&
      Date.now() < deadline
    ) {
      const previous = JSON.parse(row.results) as MapsPlace[];
      const email = await enrichMapsEmails(
        previous,
        cursor.emailIndex || 0,
        Math.min(deadline, Date.now() + 32000),
      );
      const completed = recordMapsEmails(
        cursor,
        { ...email, resultCount: email.results.length },
        Date.now() >= deadline,
      );
      await db
        .prepare(`UPDATE gobime_maps_jobs SET results=?,result_count=?,search_path=?,status=?,error='',
        updated_at=?,lease_until=0,lease_token='' WHERE id=? AND owner_id=? AND lease_token=? AND status='running'`)
        .bind(
          JSON.stringify(email.results),
          email.results.length,
          JSON.stringify(cursor),
          completed ? 'completed' : 'running',
          new Date().toISOString(),
          id,
          user.id,
          token,
        )
        .run();
      return jobFrom((await load()) || row);
    }
    if (term < 0 || row.pages >= pageLimit || Date.now() >= deadline) {
      cursor.reason =
        Date.now() >= deadline
          ? 'time-limit'
          : term < 0
            ? 'exhausted'
            : 'page-limit';
      await db
        .prepare(
          "UPDATE gobime_maps_jobs SET status='completed',search_path=?,updated_at=?,lease_until=0,lease_token='' WHERE id=? AND owner_id=? AND lease_token=? AND status='running'",
        )
        .bind(
          JSON.stringify(cursor),
          new Date().toISOString(),
          id,
          user.id,
          token,
        )
        .run();
      return jobFrom((await load()) || row);
    }
    const page = await collectMapsPage(
      { ...input, niche: parseMapsTerms(input.niche)[term], ...cursor.center },
      cursor.offsets[term],
      cursor.paths[term],
      fetch,
      AbortSignal.timeout(Math.max(1, deadline - Date.now())),
    );
    cursor.center ||= page.center;
    if (!cursor.center && page.results.length)
      throw new MapsCollectionError(
        'O Google não informou o centro desta região. Escolha o centro no mapa ou informe latitude e longitude para aplicar o raio.',
      );
    const filtered = cursor.center
      ? filterMapsRadius(page.results, cursor.center, input.radius)
      : { results: [] as MapsPlace[], outsideRadius: 0, missingCoordinates: 0 };
    cursor.outsideRadius += filtered.outsideRadius;
    cursor.missingCoordinates += filtered.missingCoordinates;
    cursor.paths[term] = page.searchPath;
    cursor.offsets[term] += 20;
    cursor.exhausted[term] = !page.hasMore;
    cursor.nextTerm = (term + 1) % cursor.paths.length;
    const previous = JSON.parse(row.results) as MapsPlace[];
    const results = mergeMapsResults(
      previous,
      filtered.results,
      cursor,
      term,
      input.depth * 20,
    );
    const queryDone =
      row.pages + 1 >= pageLimit ||
      nextMapsTerm(cursor) < 0 ||
      Date.now() >= deadline;
    if (queryDone)
      cursor.reason =
        Date.now() >= deadline
          ? 'time-limit'
          : nextMapsTerm(cursor) < 0
            ? 'exhausted'
            : 'page-limit';
    const completed =
      queryDone && finishMapsQuery(input, cursor, results.length);
    await db
      .prepare(`UPDATE gobime_maps_jobs SET results=?,result_count=?,search_path=?,pages=?,status=?,error='',
      updated_at=?,lease_until=0,lease_token='' WHERE id=? AND owner_id=? AND lease_token=? AND status='running'`)
      .bind(
        JSON.stringify(results),
        results.length,
        JSON.stringify(cursor),
        row.pages + 1,
        completed ? 'completed' : 'running',
        new Date().toISOString(),
        id,
        user.id,
        token,
      )
      .run();
  } catch (error) {
    const input = JSON.parse(row.input) as MapsSearchInput;
    if (Date.now() >= mapsDeadline(input, row.created_at)) {
      const cursor = mapsCursor(input, row.search_path, row.pages);
      cursor.reason = 'time-limit';
      await db
        .prepare(
          "UPDATE gobime_maps_jobs SET status='completed',search_path=?,error='',updated_at=?,lease_until=0,lease_token='' WHERE id=? AND owner_id=? AND lease_token=? AND status='running'",
        )
        .bind(
          JSON.stringify(cursor),
          new Date().toISOString(),
          id,
          user.id,
          token,
        )
        .run();
      return jobFrom((await load()) || row);
    }
    const message =
      error instanceof MapsCollectionError
        ? error.message
        : 'Não foi possível coletar os resultados. Tente outra busca mais tarde.';
    await db
      .prepare(`UPDATE gobime_maps_jobs SET status='failed',error=?,updated_at=?,lease_until=0,lease_token=''
      WHERE id=? AND owner_id=? AND lease_token=? AND status='running'`)
      .bind(message, new Date().toISOString(), id, user.id, token)
      .run();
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
