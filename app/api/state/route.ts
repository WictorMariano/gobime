import { guardRequest } from '@/server/access';
import { errorResponse, jsonBody } from '@/server/http';
import { commitWorkspace, readWorkspace } from '@/server/store';
import { z } from 'zod';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  try {
    return Response.json(await readWorkspace(request), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
export async function POST(request: Request) {
  try {
    guardRequest(request, true);
    const command = z
      .object({
        id: z.uuid(),
        type: z.string().max(100),
        revision: z.number().int().min(0),
        payload: z.record(z.string(), z.unknown()),
      })
      .parse(await jsonBody(request));
    return Response.json(await commitWorkspace(request, command), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
