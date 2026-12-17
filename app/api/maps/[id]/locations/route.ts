import { z } from 'zod';
import { bindings } from '@/db';
import { DomainError } from '@/lib/domain';
import type { MapsPlace, MapsSearchInput } from '@/lib/maps';
import { mapsCursor, mapsProgress, type MapsJob } from '@/lib/maps-jobs';
import { guardRequest, identity } from '@/server/access';
import { rateLimit } from '@/server/admin';
import { errorResponse, jsonBody } from '@/server/http';
import { MapsCollectionError } from '@/server/maps-direct';
import {
  mapsLocationsSchema,
  recoverMapsLocationsPage,
  type MapsLocationsResponse,
} from '@/server/maps-locations';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store' };
interface Row {
  id: string;
  input: string;
  status: MapsJob['status'];
  results: string;
  search_path: string;
  pages: number;
  error: string;
  created_at: string;
  updated_at: string;
}
const jobFrom = (row: Row): MapsJob => {
  const input = JSON.parse(row.input) as MapsSearchInput;
  const cursor = mapsCursor(input, row.search_path, row.pages);
  return {
    ...input, id: row.id, status: row.status, error: row.error,
    createdAt: row.created_at, updatedAt: row.updated_at,
    results: JSON.parse(row.results) as MapsPlace[],
    center: cursor.center, progress: mapsProgress(input, cursor, row.pages),
  };
};

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    guardRequest(request, true);
    const user = await identity(request);
    const { id } = await params;
    // Validate before database access, following the other Maps routes.
    z.uuid().parse(id);
    const { page } = mapsLocationsSchema.parse(await jsonBody(request, 4096));
    const db = bindings().database;
    const row = await db.prepare('SELECT * FROM gobime_maps_jobs WHERE id=? AND owner_id=?')
      .bind(id, user.id).first<Row>();
    if (!row) throw new DomainError('Busca não encontrada.', 404);
    if (row.status !== 'completed' && row.status !== 'failed')
      throw new DomainError('Aguarde a conclusão da busca para recuperar as localizações.', 409);
    await rateLimit('maps-locations:' + user.id, 60, 3600000);
    const input = JSON.parse(row.input) as MapsSearchInput;
    const recovered = await recoverMapsLocationsPage(
      input, JSON.parse(row.results) as MapsPlace[],
      mapsCursor(input, row.search_path, row.pages), page, fetch,
    );
    let saved = row;
    if (recovered.collected) {
      const updatedAt = new Date(Math.max(Date.now(), (Date.parse(row.updated_at) || 0) + 1)).toISOString();
      const committed = await db.prepare(`UPDATE gobime_maps_jobs SET results=?,search_path=?,updated_at=?
        WHERE id=? AND owner_id=? AND status=? AND updated_at=? AND results=? AND search_path=? AND input=? AND pages=?
        RETURNING *`)
        .bind(
          recovered.matched ? JSON.stringify(recovered.results) : row.results,
          JSON.stringify(recovered.cursor), updatedAt, id, user.id, row.status,
          row.updated_at, row.results, row.search_path, row.input, row.pages,
        ).first<Row>();
      if (!committed)
        throw new DomainError('A busca foi atualizada durante a recuperação. Tente novamente nesta página.', 409);
      saved = committed;
    }
    return Response.json({
      job: jobFrom(saved), matched: recovered.matched,
      remaining: recovered.remaining, nextPage: recovered.nextPage,
    } satisfies MapsLocationsResponse, { headers });
  } catch (error) {
    if (error instanceof MapsCollectionError)
      return errorResponse(new DomainError(error.message, 502));
    if (error instanceof DomainError && error.message === 'Formato inválido.')
      return errorResponse(new DomainError('Envie um corpo JSON válido, por exemplo {"page":0}.', 400));
    return errorResponse(error);
  }
}
