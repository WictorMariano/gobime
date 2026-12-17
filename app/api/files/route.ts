import { bindings } from '@/db';
import { DomainError } from '@/lib/domain';
import { guardRequest, identity } from '@/server/access';
import { errorResponse } from '@/server/http';
import { commitWorkspace, readWorkspace } from '@/server/store';

function mime(bytes: Uint8Array) {
  if (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46
  )
    return 'application/pdf';
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  )
    return 'image/png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return 'image/jpeg';
  return '';
}

export async function POST(request: Request) {
  let storedKey = '';
  try {
    guardRequest(request, true);
    const user = await identity(request);
    const form = await request.formData();
    const file = form.get('file');
    const entityEntry = form.get('entityId');
    const entityId = typeof entityEntry === 'string' ? entityEntry : '';
    if (
      !(file instanceof File) ||
      file.size === 0 ||
      file.size > 10 * 1024 * 1024
    )
      throw new DomainError('Selecione um PDF, PNG ou JPEG de até 10 MB.');
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = mime(bytes);
    if (!type)
      throw new DomainError(
        'O conteúdo do arquivo precisa ser PDF, PNG ou JPEG.',
      );
    const current = await readWorkspace(request);
    const exists = [
      ...current.state.companies,
      ...current.state.projects,
      ...current.state.sales,
      ...current.state.invoices,
      ...current.state.expenses,
    ].some((item) => item.id === entityId);
    if (!exists) throw new DomainError('Registro não encontrado.');
    const fileId = crypto.randomUUID();
    const name = file.name.replace(/[\r\n\\/]/g, '_').slice(0, 160);
    storedKey = `${user.id}/${fileId}`;
    await bindings().files.put(storedKey, bytes, {
      httpMetadata: { contentType: type },
    });
    const snapshot = await commitWorkspace(request, {
      id: crypto.randomUUID(),
      type: 'attachment.add',
      revision: current.revision,
      payload: { id: fileId, entityId, name, type, size: file.size },
    });
    return Response.json(snapshot);
  } catch (error) {
    if (storedKey) await bindings().files.delete(storedKey);
    return errorResponse(error);
  }
}

export async function GET(request: Request) {
  try {
    const user = await identity(request);
    const fileId = new URL(request.url).searchParams.get('id') || '';
    const current = await readWorkspace(request);
    const meta = current.state.attachments.find((item) => item.id === fileId);
    if (!meta) throw new DomainError('Arquivo não encontrado.', 404);
    const object = await bindings().files.get(`${user.id}/${fileId}`);
    if (!object) throw new DomainError('Arquivo indisponível.', 404);
    return new Response(object.body, {
      headers: {
        'Content-Type': meta.type,
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(meta.name)}`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
