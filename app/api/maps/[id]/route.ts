import { errorResponse } from '@/server/http';
import { readMapsJob } from '@/server/maps-store';
import { guardRequest } from '@/server/access';
export const dynamic = 'force-dynamic';
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    return Response.json({ job: await readMapsJob(request, id) }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) { return errorResponse(error); }
}
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    guardRequest(request, true);
    const { id } = await params;
    return Response.json({ job: await readMapsJob(request, id, true) }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) { return errorResponse(error); }
}
