import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyCommand, DomainError } from '../lib/domain.ts';
import { emptyState } from '../lib/seed.ts';
import type { Command, Snapshot } from '../lib/types.ts';
import {
  assertOwnedProfilePhotoKey,
  getProfilePhoto,
  inspectProfileImage,
  MAX_PROFILE_MULTIPART_BYTES,
  MAX_PROFILE_PHOTO_BYTES,
  profilePhotoKeyPrefix,
  readProfilePhotoForm,
  saveProfilePhoto,
} from '../server/profile.ts';
import type { ProfileDependencies } from '../server/profile.ts';
import {
  profileBytes,
  profileImages,
  profileUpload,
} from './profile-fixtures.ts';

type Stored = {
  bytes: Uint8Array;
  httpMetadata: { contentType: string };
  customMetadata?: Record<string, string>;
};
function fixture() {
  let current: Snapshot = {
    state: emptyState(),
    revision: 7,
    mode: 'hosted',
    protected: true,
  };
  Object.assign(current.state.settings, {
    profileEmail: 'contact@example.test',
    profilePhone: '11999999999',
    calendarId: 'calendar@example.test',
    expenseFlags: { includeFixed: false },
  });
  const objects = new Map<string, Stored>();
  const deleted: string[] = [];
  const commands: Command[] = [];
  const gets: string[] = [];
  const receipts = new Set<string>();
  let commitError: Error | undefined;
  let dropPhoto = false;
  let afterPut: (() => void) | undefined;
  const deps: ProfileDependencies = {
    ownerId: 'private-workspace-owner',
    files: {
      async put(key, bytes, options) {
        objects.set(key, { bytes: new Uint8Array(bytes), ...options });
        afterPut?.();
      },
      async get(key) {
        gets.push(key);
        const stored = objects.get(key);
        return stored
          ? {
              ...stored,
              size: stored.bytes.length,
              body: new Response(new Uint8Array(stored.bytes)).body!,
            }
          : null;
      },
      async delete(key) {
        deleted.push(key);
        objects.delete(key);
      },
    },
    async readWorkspace() {
      return structuredClone(current);
    },
    async commitWorkspace(_request, command) {
      commands.push(command);
      if (commitError) throw commitError;
      if (receipts.has(command.id)) return structuredClone(current);
      if (command.revision !== current.revision)
        throw new DomainError('Conflito.', 409);
      const state = applyCommand(current.state, command, 'admin@example.test');
      if (dropPhoto) delete state.settings.profilePhotoKey;
      current = { ...current, state, revision: current.revision + 1 };
      receipts.add(command.id);
      return structuredClone(current);
    },
  };
  return {
    deps,
    objects,
    deleted,
    commands,
    gets,
    current: () => current,
    setCommitError: (error: Error) => {
      commitError = error;
    },
    stripPhoto: () => {
      dropPhoto = true;
    },
    race: () => {
      afterPut = () => {
        current = { ...current, revision: current.revision + 1 };
      };
    },
  };
}

void test('PNG, JPEG e WebP reais passam por MIME, assinatura e dimensões; SVG e arquivos malformados falham', () => {
  for (const type of Object.keys(
    profileImages,
  ) as (keyof typeof profileImages)[]) {
    assert.deepEqual(inspectProfileImage(profileBytes(type), type), {
      type,
      width: 2,
      height: 2,
    });
    assert.throws(
      () => inspectProfileImage(profileBytes(type).slice(0, 20), type),
      DomainError,
    );
  }
  assert.throws(
    () =>
      inspectProfileImage(
        new TextEncoder().encode('<svg><script>alert(1)</script></svg>'),
        'image/svg+xml',
      ),
    /SVG/,
  );
  assert.throws(
    () => inspectProfileImage(profileBytes(), 'image/jpeg'),
    DomainError,
  );
  assert.throws(
    () => inspectProfileImage(profileBytes(), 'text/html'),
    DomainError,
  );
  assert.throws(
    () =>
      inspectProfileImage(
        new Uint8Array(MAX_PROFILE_PHOTO_BYTES + 1),
        'image/png',
      ),
    DomainError,
  );
  const huge = profileBytes();
  new DataView(huge.buffer).setUint32(16, 4097);
  assert.throws(() => inspectProfileImage(huge, 'image/png'), /4096/);
  const empty = profileBytes();
  new DataView(empty.buffer).setUint32(20, 0);
  assert.throws(() => inspectProfileImage(empty, 'image/png'), /4096/);
});

void test('limita o corpo antes do parser multipart, mesmo sem Content-Length ou com valor falso', async () => {
  const request = profileUpload();
  request.headers.set(
    'content-length',
    String(MAX_PROFILE_MULTIPART_BYTES + 1),
  );
  await assert.rejects(
    readProfilePhotoForm(request),
    (error: unknown) => error instanceof DomainError && error.status === 413,
  );
  for (const declared of [undefined, '1']) {
    let cancelled = false;
    const body = new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          controller.enqueue(new Uint8Array(65536));
        },
        cancel() {
          cancelled = true;
        },
      },
      { highWaterMark: 0 },
    );
    const oversized = new Request('https://gobime.test/api/profile/photo', {
      method: 'POST',
      body,
      duplex: 'half',
      headers: {
        'content-type': 'multipart/form-data; boundary=profile',
        ...(declared ? { 'content-length': declared } : {}),
      },
    } as RequestInit & { duplex: string });
    await assert.rejects(
      readProfilePhotoForm(oversized),
      (error: unknown) => error instanceof DomainError && error.status === 413,
    );
    assert.equal(cancelled, true);
  }
});

void test('multipart requer revisão inteira, commandId UUID e um único arquivo até 2 MB', async () => {
  const valid = await readProfilePhotoForm(profileUpload());
  assert.equal(valid.revision, 7);
  assert.equal(valid.file.size, profileBytes().length);
  for (const revision of ['-1', '1.5', '01', '9007199254740992']) {
    const body = new FormData();
    body.set('revision', revision);
    body.set('commandId', crypto.randomUUID());
    body.set(
      'file',
      new File([profileBytes()], 'p.png', { type: 'image/png' }),
    );
    await assert.rejects(
      readProfilePhotoForm(
        new Request('https://gobime.test', { method: 'POST', body }),
      ),
      /Revisão/,
    );
  }
  await assert.rejects(
    readProfilePhotoForm(profileUpload(7, 'untrusted-key')),
    /Identificador/,
  );
  const duplicate = await profileUpload().formData();
  duplicate.append('revision', '7');
  await assert.rejects(
    readProfilePhotoForm(
      new Request('https://gobime.test', { method: 'POST', body: duplicate }),
    ),
    /revisão/,
  );
  const tooLarge = await profileUpload().formData();
  tooLarge.set(
    'file',
    new File([new Uint8Array(MAX_PROFILE_PHOTO_BYTES + 1)], 'p.png', {
      type: 'image/png',
    }),
  );
  await assert.rejects(
    readProfilePhotoForm(
      new Request('https://gobime.test', { method: 'POST', body: tooLarge }),
    ),
    /2 MB/,
  );
});

void test('upload persiste Settings via CAS e retorna Snapshot; preserva calendário, flags e foto anterior', async () => {
  const f = fixture();
  const oldKey =
    (await profilePhotoKeyPrefix(f.deps.ownerId)) + crypto.randomUUID();
  f.current().state.settings.profilePhotoKey = oldKey;
  const oldObject = oldKey.replace(/^photo:([a-f0-9]+):/, 'profiles/$1/');
  f.objects.set(oldObject, {
    bytes: profileBytes(),
    httpMetadata: { contentType: 'image/png' },
    customMetadata: { purpose: 'profile-photo' },
  });
  const commandId = crypto.randomUUID();
  const saved = await saveProfilePhoto(profileUpload(7, commandId), f.deps);
  assert.equal(saved.revision, 8);
  assert.equal(f.commands[0].type, 'settings.save');
  assert.equal(f.commands[0].id, commandId);
  assert.equal(f.commands[0].revision, 7);
  assert.equal(f.commands[0].payload.calendarId, 'calendar@example.test');
  assert.deepEqual(f.commands[0].payload.expenseFlags, { includeFixed: false });
  assert.equal(saved.state.settings.profileEmail, 'contact@example.test');
  assert.ok(
    saved.state.settings.profilePhotoKey?.startsWith(
      await profilePhotoKeyPrefix(f.deps.ownerId),
    ),
  );
  assert.equal(saved.state.settings.profilePhotoKey!.length, 107);
  assert.equal(
    saved.state.settings.profilePhotoKey!.includes(f.deps.ownerId),
    false,
  );
  assert.notEqual(saved.state.settings.profilePhotoKey, oldKey);
  assert.equal(f.objects.size, 2);
  assert.deepEqual(f.deleted, []);
  // Recoverable removal only clears Settings; an authenticated owner can still read the prior photo.
  f.current().state = applyCommand(f.current().state, {
    type: 'settings.save',
    payload: { ...saved.state.settings, profilePhotoKey: '' },
  });
  const response = await getProfilePhoto(
    new Request(
      'https://gobime.test/api/profile/photo?key=' + encodeURIComponent(oldKey),
    ),
    f.deps,
  );
  assert.equal(response.status, 200);
  assert.equal(f.objects.has(oldObject), true);
});

void test('revisão obsoleta não faz upload; corrida no commit limpa apenas o objeto novo', async () => {
  const f = fixture();
  await assert.rejects(
    saveProfilePhoto(profileUpload(6), f.deps),
    (error: unknown) => error instanceof DomainError && error.status === 409,
  );
  assert.equal(f.objects.size, 0);
  f.objects.set('old-photo', {
    bytes: profileBytes(),
    httpMetadata: { contentType: 'image/png' },
  });
  f.race();
  await assert.rejects(saveProfilePhoto(profileUpload(), f.deps), /Conflito/);
  assert.equal(f.objects.size, 1);
  assert.equal(f.objects.has('old-photo'), true);
  assert.equal(f.deleted.length, 1);
  assert.notEqual(f.deleted[0], 'old-photo');
});

void test('erro no commit, schema que descarta a foto e recibo repetido nunca retornam falso sucesso', async () => {
  const failing = fixture();
  failing.setCommitError(new Error('D1 unavailable'));
  await assert.rejects(
    saveProfilePhoto(profileUpload(), failing.deps),
    /D1 unavailable/,
  );
  assert.equal(failing.objects.size, 0);
  const stripped = fixture();
  stripped.stripPhoto();
  await assert.rejects(
    saveProfilePhoto(profileUpload(), stripped.deps),
    /não foi associada/,
  );
  assert.equal(stripped.objects.size, 0);
  const replay = fixture();
  const id = crypto.randomUUID();
  const first = await saveProfilePhoto(profileUpload(7, id), replay.deps);
  await assert.rejects(
    saveProfilePhoto(profileUpload(8, id), replay.deps),
    /não foi associada/,
  );
  assert.equal(replay.objects.size, 1);
  assert.equal(
    replay.current().state.settings.profilePhotoKey,
    first.state.settings.profilePhotoKey,
  );
});

void test('falha de transporte após commit preserva o objeto já associado sem responder sucesso', async () => {
  const f = fixture();
  const originalCommit = f.deps.commitWorkspace.bind(f.deps);
  f.deps.commitWorkspace = async (request, command) => {
    await originalCommit(request, command);
    throw new Error('Transport interrupted');
  };
  await assert.rejects(
    saveProfilePhoto(profileUpload(), f.deps),
    /Transport interrupted/,
  );
  assert.equal(f.objects.size, 1);
  assert.deepEqual(f.deleted, []);
  assert.ok(f.current().state.settings.profilePhotoKey);
});

void test('resposta perdida do R2 limpa objeto sem referência; resposta perdida do D1 durante outra edição preserva fotos anteriores', async () => {
  const r2 = fixture();
  const originalPut = r2.deps.files.put.bind(r2.deps.files);
  r2.deps.files.put = async (key, bytes, options) => {
    await originalPut(key, bytes, options);
    throw new Error('R2 interrupted');
  };
  await assert.rejects(
    saveProfilePhoto(profileUpload(), r2.deps),
    /R2 interrupted/,
  );
  assert.equal(r2.objects.size, 0);
  assert.equal(r2.deleted.length, 1);

  const d1 = fixture();
  const originalCommit = d1.deps.commitWorkspace.bind(d1.deps);
  d1.deps.commitWorkspace = async (request, command) => {
    await originalCommit(request, command);
    // A subsequent writer can replace the just-committed photo before a transport failure is observed.
    d1.current().state.settings.profilePhotoKey = '';
    d1.current().revision++;
    throw new Error('D1 response lost after a concurrent write');
  };
  await assert.rejects(
    saveProfilePhoto(profileUpload(), d1.deps),
    /response lost/,
  );
  assert.equal(d1.objects.size, 1);
  assert.deepEqual(d1.deleted, []);
});

void test('GET só consulta prefixo próprio; bloqueia outros workspaces, caminhos e chaves arbitrárias', async () => {
  const f = fixture();
  const foreign =
    (await profilePhotoKeyPrefix('another-workspace')) + crypto.randomUUID();
  const own =
    (await profilePhotoKeyPrefix(f.deps.ownerId)) + crypto.randomUUID();
  for (const key of [
    foreign,
    'profiles/owner/id',
    own + '/../../other',
    'https://evil.test/p.png',
    '',
  ]) {
    await assert.rejects(
      getProfilePhoto(
        new Request(
          'https://gobime.test/api/profile/photo?key=' +
            encodeURIComponent(key),
        ),
        f.deps,
      ),
      (error: unknown) => error instanceof DomainError && error.status === 404,
    );
  }
  assert.deepEqual(f.gets, []);
  await assertOwnedProfilePhotoKey(f.deps.ownerId, own);
  await assertOwnedProfilePhotoKey(f.deps.ownerId, '');
  await assert.rejects(
    assertOwnedProfilePhotoKey(f.deps.ownerId, foreign),
    /não encontrada/,
  );
});

void test('GET devolve só raster privado marcado como foto, com nosniff e proteção contra cache compartilhado', async () => {
  const f = fixture();
  const saved = await saveProfilePhoto(profileUpload(), f.deps);
  const key = saved.state.settings.profilePhotoKey!;
  const request = new Request(
    'https://gobime.test/api/profile/photo?key=' + encodeURIComponent(key),
  );
  const response = await getProfilePhoto(request, f.deps);
  assert.equal(response.headers.get('content-type'), 'image/png');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.match(response.headers.get('cache-control')!, /^private,/);
  assert.match(response.headers.get('vary')!, /Cookie/);
  assert.equal(
    response.headers.get('cross-origin-resource-policy'),
    'same-origin',
  );
  assert.deepEqual(
    new Uint8Array(await response.arrayBuffer()),
    profileBytes(),
  );
  const stored = [...f.objects.values()][0];
  stored.httpMetadata.contentType = 'image/svg+xml';
  await assert.rejects(getProfilePhoto(request, f.deps), /não encontrada/);
  stored.httpMetadata.contentType = 'image/png';
  stored.customMetadata = {};
  await assert.rejects(getProfilePhoto(request, f.deps), /não encontrada/);
});
