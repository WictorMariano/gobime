import { guardRequest, identity } from '@/server/access';
import { errorResponse, jsonBody } from '@/server/http';
import { createMapsJob, mapsOverview } from '@/server/maps-store';
export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store' };
export async function GET(request: Request) {
  try { return Response.json(await mapsOverview(request), { headers }); }
  catch (error) { return errorResponse(error); }
}
export async function POST(request: Request) {
  try {
    guardRequest(request, true);
    await identity(request);
    return Response.json({ job: await createMapsJob(request, await jsonBody(request, 4096)) }, { status: 201, headers });
  } catch (error) { return errorResponse(error); }
}
