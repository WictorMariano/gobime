import { guardRequest } from '@/server/access';
import { DomainError } from '@/lib/domain';
import { errorResponse } from '@/server/http';
import { checkMapsConnection } from '@/server/maps-store';
import { MapsCollectionError } from '@/server/maps-direct';
export const dynamic = 'force-dynamic';
export async function POST(request: Request) {
  try {
    guardRequest(request, true);
    await checkMapsConnection(request);
    return Response.json({ ok: true }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    return errorResponse(error instanceof MapsCollectionError ? new DomainError(error.message, 502) : error);
  }
}
