import { bindings } from '@/db';
import { applyCommand, DomainError } from '@/lib/domain';
import { normalizeState, seedState } from '@/lib/seed';
import type { AppState, Command } from '@/lib/types';
import { identity } from './access';
import { assertOwnedProfilePhotoKey } from './profile';

type WorkspaceRow = { revision: number; state: string };

async function ensureWorkspace(ownerId: string) {
  const { database } = bindings();
  await database
    .prepare(
      'INSERT OR IGNORE INTO gobime_workspaces(owner_id,revision,state,updated_at) VALUES(?,0,?,?)',
    )
    .bind(ownerId, JSON.stringify(seedState()), new Date().toISOString())
    .run();
}

export async function readWorkspace(request: Request) {
  const user = await identity(request);
  await ensureWorkspace(user.id);
  const row = await bindings()
    .database.prepare(
      'SELECT revision,state FROM gobime_workspaces WHERE owner_id=? LIMIT 1',
    )
    .bind(user.id)
    .first<WorkspaceRow>();
  if (!row) throw new DomainError('Não foi possível abrir o workspace.', 503);
  return {
    state: normalizeState(JSON.parse(row.state) as AppState),
    revision: row.revision,
    mode: user.mode,
    protected: true,
  };
}

export async function commitWorkspace(request: Request, command: Command) {
  const user = await identity(request);
  const database = bindings().database;
  const receipt = await database
    .prepare(
      'SELECT command_id FROM gobime_commands WHERE owner_id=? AND command_id=? LIMIT 1',
    )
    .bind(user.id, command.id)
    .first();
  if (receipt) return readWorkspace(request);

  const current = await readWorkspace(request);
  if (current.revision !== command.revision)
    throw new DomainError(
      'Os dados mudaram em outra sessão. Recarregamos a versão atual; revise e tente novamente.',
      409,
    );
  if (command.type === 'settings.save' && typeof command.payload.profilePhotoKey === 'string')
    await assertOwnedProfilePhotoKey(user.id, command.payload.profilePhotoKey);
  const state = applyCommand(current.state, command, user.email);
  const revision = current.revision + 1;
  const results = await database.batch([
    database
      .prepare(
        'UPDATE gobime_workspaces SET state=?,revision=?,updated_at=? WHERE owner_id=? AND revision=?',
      )
      .bind(
        JSON.stringify(state),
        revision,
        new Date().toISOString(),
        user.id,
        current.revision,
      ),
    database
      .prepare(
        'INSERT OR IGNORE INTO gobime_commands(owner_id,command_id,revision,created_at) SELECT ?,?,?,? WHERE changes()=1',
      )
      .bind(user.id, command.id, revision, new Date().toISOString()),
  ]);
  if (!results[0].meta.changes)
    throw new DomainError(
      'Os dados mudaram em outra sessão. Recarregue e tente novamente.',
      409,
    );
  return { state, revision, mode: user.mode, protected: true };
}
