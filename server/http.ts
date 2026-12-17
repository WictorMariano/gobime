import { DomainError } from '@/lib/domain';
import { ZodError } from 'zod';
export function errorResponse(error: unknown) {
  if (error instanceof ZodError)
    return Response.json(
      { error: error.issues.map((x) => x.message).join(' ') },
      { status: 400 },
    );
  if (error instanceof DomainError)
    return Response.json({ error: error.message }, { status: error.status });
  console.error(
    '[Gobime]',
    error instanceof Error ? error.message : 'Erro inesperado',
  );
  return Response.json(
    { error: 'Não foi possível concluir a operação. Tente novamente.' },
    { status: 500 },
  );
}
export async function jsonBody(request: Request, max = 1048576) {
  if (Number(request.headers.get('content-length')) > max)
    throw new DomainError('Requisição grande demais.', 413);
  const reader = request.body?.getReader();
  if (!reader) throw new DomainError('Formato inválido.');
  const decoder = new TextDecoder();
  let t = '',
    size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) {
        await reader.cancel();
        throw new DomainError('Requisição grande demais.', 413);
      }
      t += decoder.decode(value, { stream: true });
    }
    t += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(t);
  } catch {
    throw new DomainError('Formato inválido.');
  }
}
