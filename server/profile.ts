import { DomainError } from '../lib/domain.ts';
import type { Command, Snapshot } from '../lib/types.ts';

export const MAX_PROFILE_PHOTO_BYTES = 2 * 1024 * 1024;
export const MAX_PROFILE_MULTIPART_BYTES = MAX_PROFILE_PHOTO_BYTES + 16 * 1024;
const MAX_DIMENSION = 4096;
const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export interface ProfileDependencies {
  ownerId: string;
  files: {
    put(
      key: string,
      bytes: Uint8Array,
      options: {
        httpMetadata: { contentType: string };
        customMetadata?: Record<string, string>;
      },
    ): Promise<unknown>;
    get(key: string): Promise<{
      body: ReadableStream<Uint8Array>;
      size: number;
      httpMetadata?: { contentType?: string };
      customMetadata?: Record<string, string>;
    } | null>;
    delete(key: string): Promise<unknown>;
  };
  readWorkspace(request: Request): Promise<Snapshot>;
  commitWorkspace(request: Request, command: Command): Promise<Snapshot>;
}

export async function profilePhotoKeyPrefix(ownerId: string) {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(ownerId),
  );
  const hash = Array.from(new Uint8Array(digest), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('');
  return `photo:${hash}:`;
}

/** Empty removes the reference. Nonempty keys must belong to the authenticated workspace. */
export async function assertOwnedProfilePhotoKey(ownerId: string, key: string) {
  if (key === '') return;
  const prefix = await profilePhotoKeyPrefix(ownerId);
  if (!key.startsWith(prefix) || !UUID.test(key.slice(prefix.length)))
    throw new DomainError('Foto não encontrada.', 404);
}

function objectKey(key: string) {
  const [, hash, id] = key.split(':');
  return `profiles/${hash}/${id}`;
}

function invalidImage(): never {
  throw new DomainError(
    'Selecione uma imagem PNG, JPEG ou WebP válida de até 2 MB. SVG não é permitido.',
  );
}

function dimensions(type: string, width: number, height: number) {
  if (!width || !height || width > MAX_DIMENSION || height > MAX_DIMENSION)
    throw new DomainError(
      'A foto deve ter entre 1 e 4096 pixels de largura e altura.',
    );
  return { type, width, height };
}

/** Reads raster headers without Node APIs or a native decoder, so it also runs in Workers. */
export function inspectProfileImage(bytes: Uint8Array, declaredType: string) {
  if (
    !bytes.length ||
    bytes.length > MAX_PROFILE_PHOTO_BYTES ||
    !TYPES.has(declaredType)
  )
    invalidImage();
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const ascii = (offset: number, length: number) =>
    String.fromCharCode(...bytes.subarray(offset, offset + length));

  if (declaredType === 'image/png') {
    const signature = [137, 80, 78, 71, 13, 10, 26, 10];
    if (
      bytes.length < 45 ||
      !signature.every((n, i) => bytes[i] === n) ||
      view.getUint32(8) !== 13 ||
      ascii(12, 4) !== 'IHDR'
    )
      invalidImage();
    const result = dimensions(
      declaredType,
      view.getUint32(16),
      view.getUint32(20),
    );
    if (
      ![0, 2, 3, 4, 6].includes(bytes[25]) ||
      ![1, 2, 4, 8, 16].includes(bytes[24]) ||
      bytes[26] !== 0 ||
      bytes[27] !== 0 ||
      bytes[28] > 1
    )
      invalidImage();
    let data = false;
    let end = false;
    for (let offset = 8; offset + 12 <= bytes.length;) {
      const length = view.getUint32(offset);
      const kind = ascii(offset + 4, 4);
      const next = offset + 12 + length;
      if (next > bytes.length || kind === 'acTL') invalidImage();
      if (kind === 'IDAT' && length) data = true;
      if (kind === 'IEND') {
        if (length || next !== bytes.length) invalidImage();
        end = true;
        break;
      }
      offset = next;
    }
    if (!data || !end) invalidImage();
    return result;
  }

  if (declaredType === 'image/jpeg') {
    if (
      bytes.length < 12 ||
      bytes[0] !== 0xff ||
      bytes[1] !== 0xd8 ||
      bytes[bytes.length - 2] !== 0xff ||
      bytes[bytes.length - 1] !== 0xd9
    )
      invalidImage();
    let result: ReturnType<typeof dimensions> | undefined;
    let scan = false;
    for (let offset = 2; offset + 1 < bytes.length;) {
      if (bytes[offset++] !== 0xff) invalidImage();
      while (bytes[offset] === 0xff) offset++;
      const marker = bytes[offset++];
      if (marker === 0xd9) break;
      if (marker === 0x00 || marker === 0xd8 || marker === undefined)
        invalidImage();
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if (offset + 2 > bytes.length) invalidImage();
      const length = view.getUint16(offset);
      if (length < 2 || offset + length > bytes.length) invalidImage();
      if ([0xc0, 0xc1, 0xc2].includes(marker)) {
        if (length < 8) invalidImage();
        result = dimensions(
          declaredType,
          view.getUint16(offset + 5),
          view.getUint16(offset + 3),
        );
      }
      if (marker === 0xda) {
        scan = true;
        break;
      }
      offset += length;
    }
    if (!result || !scan) invalidImage();
    return result;
  }

  if (
    bytes.length < 26 ||
    ascii(0, 4) !== 'RIFF' ||
    ascii(8, 4) !== 'WEBP' ||
    view.getUint32(4, true) + 8 !== bytes.length
  )
    invalidImage();
  let result: ReturnType<typeof dimensions> | undefined;
  let canvas: ReturnType<typeof dimensions> | undefined;
  const uint24 = (offset: number) =>
    bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16);
  for (let offset = 12; offset + 8 <= bytes.length;) {
    const kind = ascii(offset, 4);
    const length = view.getUint32(offset + 4, true);
    const data = offset + 8;
    const next = data + length + (length % 2);
    if (next > bytes.length || kind === 'ANIM' || kind === 'ANMF')
      invalidImage();
    if (kind === 'VP8X') {
      if (length !== 10 || bytes[data] & 0x02) invalidImage();
      canvas = dimensions(
        declaredType,
        uint24(data + 4) + 1,
        uint24(data + 7) + 1,
      );
    } else if (kind === 'VP8 ') {
      if (
        length < 10 ||
        bytes[data] & 1 ||
        bytes[data + 3] !== 0x9d ||
        bytes[data + 4] !== 0x01 ||
        bytes[data + 5] !== 0x2a
      )
        invalidImage();
      result = dimensions(
        declaredType,
        view.getUint16(data + 6, true) & 0x3fff,
        view.getUint16(data + 8, true) & 0x3fff,
      );
    } else if (kind === 'VP8L') {
      if (length < 5 || bytes[data] !== 0x2f || bytes[data + 4] >> 5 !== 0)
        invalidImage();
      const bits = view.getUint32(data + 1, true);
      result = dimensions(
        declaredType,
        (bits & 0x3fff) + 1,
        ((bits >>> 14) & 0x3fff) + 1,
      );
    }
    if (next === bytes.length) break;
    if (next + 8 > bytes.length) invalidImage();
    offset = next;
  }
  if (
    !result ||
    (canvas &&
      (canvas.width !== result.width || canvas.height !== result.height))
  )
    invalidImage();
  return result;
}

export async function readProfilePhotoForm(request: Request) {
  const type = request.headers.get('content-type') || '';
  if (!/^multipart\/form-data\s*;/i.test(type) || !/\bboundary\s*=/i.test(type))
    throw new DomainError('Envie a foto como formulário multipart.');
  const declared = request.headers.get('content-length');
  if (
    declared !== null &&
    (!/^\d+$/.test(declared) || !Number.isSafeInteger(Number(declared)))
  )
    throw new DomainError('Tamanho da requisição inválido.');
  if (declared !== null && Number(declared) > MAX_PROFILE_MULTIPART_BYTES)
    throw new DomainError('A foto deve ter até 2 MB.', 413);
  const reader = request.body?.getReader();
  if (!reader) throw new DomainError('Selecione uma foto.');
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_PROFILE_MULTIPART_BYTES) {
        await reader.cancel();
        throw new DomainError('A foto deve ter até 2 MB.', 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let form: FormData;
  try {
    form = await new Response(body, {
      headers: { 'Content-Type': type },
    }).formData();
  } catch {
    throw new DomainError(
      'Formulário de foto inválido. Selecione a imagem novamente.',
    );
  }
  const keys = [...form.keys()];
  if (
    keys.length !== 3 ||
    !['file', 'revision', 'commandId'].every(
      (key) => form.getAll(key).length === 1,
    )
  )
    throw new DomainError(
      'Envie uma foto, a revisão e um identificador da operação.',
    );
  const file = form.get('file');
  const revisionEntry = form.get('revision');
  const commandId = form.get('commandId');
  if (
    !(file instanceof File) ||
    !file.size ||
    file.size > MAX_PROFILE_PHOTO_BYTES
  )
    throw new DomainError(
      'Selecione uma foto de até 2 MB.',
      file instanceof File && file.size > MAX_PROFILE_PHOTO_BYTES ? 413 : 400,
    );
  if (
    typeof revisionEntry !== 'string' ||
    !/^(0|[1-9]\d*)$/.test(revisionEntry) ||
    !Number.isSafeInteger(Number(revisionEntry))
  )
    throw new DomainError('Revisão inválida. Recarregue e tente novamente.');
  if (typeof commandId !== 'string' || !UUID.test(commandId))
    throw new DomainError(
      'Identificador da operação inválido. Tente novamente.',
    );
  return { file, revision: Number(revisionEntry), commandId };
}

export async function saveProfilePhoto(
  request: Request,
  deps: ProfileDependencies,
) {
  const { file, revision, commandId } = await readProfilePhotoForm(request);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = inspectProfileImage(bytes, file.type);
  const current = await deps.readWorkspace(request);
  if (current.revision !== revision)
    throw new DomainError(
      'Os dados mudaram em outra sessão. Recarregue, revise e tente novamente.',
      409,
    );
  const key = (await profilePhotoKeyPrefix(deps.ownerId)) + crypto.randomUUID();
  const storedKey = objectKey(key);
  let commitStarted = false;
  try {
    // The server chooses the key. Never overwrite or delete an earlier photo.
    await deps.files.put(storedKey, bytes, {
      httpMetadata: { contentType: image.type },
      customMetadata: {
        purpose: 'profile-photo',
        width: String(image.width),
        height: String(image.height),
      },
    });
    commitStarted = true;
    const saved = await deps.commitWorkspace(request, {
      id: commandId,
      type: 'settings.save',
      revision,
      payload: { ...current.state.settings, profilePhotoKey: key },
    });
    if (saved.state.settings.profilePhotoKey !== key)
      throw new DomainError(
        'A foto não foi associada ao perfil. Recarregue e tente novamente.',
        409,
      );
    return saved;
  } catch (error) {
    try {
      if (!commitStarted) {
        // A failed R2 response can still have stored the object. This UUID has never been referenced.
        await deps.files.delete(storedKey);
      } else {
        // An uncertain transport outcome can include a successful commit followed by another writer.
        // Delete only a provably uncommitted new object; older photos remain recoverable in races.
        const latest = await deps.readWorkspace(request);
        if (
          latest.state.settings.profilePhotoKey !== key &&
          (latest.revision <= revision ||
            (error instanceof DomainError && error.status === 409))
        )
          await deps.files.delete(storedKey);
      }
    } catch {
      // If storage or the commit outcome cannot be confirmed, do not erase a potentially saved photo.
      console.error(
        '[Gobime] Não foi possível confirmar a limpeza da nova foto.',
      );
    }
    throw error;
  }
}

export async function getProfilePhoto(
  request: Request,
  deps: ProfileDependencies,
) {
  const key = new URL(request.url).searchParams.get('key') || '';
  if (!key) throw new DomainError('Foto não encontrada.', 404);
  await assertOwnedProfilePhotoKey(deps.ownerId, key);
  const object = await deps.files.get(objectKey(key));
  const type = object?.httpMetadata?.contentType;
  if (
    !object ||
    !type ||
    !TYPES.has(type) ||
    !object.size ||
    object.size > MAX_PROFILE_PHOTO_BYTES ||
    object.customMetadata?.purpose !== 'profile-photo'
  )
    throw new DomainError('Foto não encontrada.', 404);
  return new Response(object.body, {
    headers: {
      'Content-Type': type,
      'Content-Length': String(object.size),
      'Content-Disposition': 'inline',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, max-age=300',
      Vary: 'Cookie, oai-authenticated-user-id, oai-authenticated-user-email',
      'Cross-Origin-Resource-Policy': 'same-origin',
    },
  });
}
