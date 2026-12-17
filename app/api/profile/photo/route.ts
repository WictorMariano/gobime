import { bindings } from '@/db';
import { guardRequest, identity } from '@/server/access';
import { errorResponse } from '@/server/http';
import { getProfilePhoto, saveProfilePhoto } from '@/server/profile';
import { commitWorkspace, readWorkspace } from '@/server/store';

export async function POST(request: Request) {
  try {
    guardRequest(request, true);
    const user = await identity(request);
    const saved = await saveProfilePhoto(request, {
      ownerId: user.id,
      files: bindings().files,
      readWorkspace,
      commitWorkspace,
    });
    return Response.json(saved, {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET(request: Request) {
  try {
    guardRequest(request);
    const user = await identity(request);
    return await getProfilePhoto(request, {
      ownerId: user.id,
      files: bindings().files,
      readWorkspace,
      commitWorkspace,
    });
  } catch (error) {
    const response = errorResponse(error);
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  }
}
