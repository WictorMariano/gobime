import {
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { applyCommand, DomainError } from '../lib/domain.ts';
import { normalizeState, seedState } from '../lib/seed.ts';
import type { AppState, Command } from '../lib/types.ts';
let database: DatabaseSync | undefined;
export function db() {
  if (database) return database;
  const dir = resolve(
    /* turbopackIgnore: true */ process.env.GOBIME_DATA_DIR ||
      resolve(process.cwd(), 'data'),
  );
  mkdirSync(dir, { recursive: true });
  database = new DatabaseSync(resolve(dir, 'gobime.sqlite'));
  database.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS workspace(id INTEGER PRIMARY KEY CHECK(id=1),revision INTEGER NOT NULL DEFAULT 0,data TEXT NOT NULL CHECK(json_valid(data)));
 CREATE TABLE IF NOT EXISTS commands(id TEXT PRIMARY KEY,revision INTEGER NOT NULL,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS owner(id INTEGER PRIMARY KEY CHECK(id=1),email TEXT NOT NULL,salt TEXT NOT NULL,password_hash TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,email TEXT NOT NULL,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS files(id TEXT PRIMARY KEY,name TEXT NOT NULL,mime TEXT NOT NULL,bytes BLOB NOT NULL);
 CREATE TABLE IF NOT EXISTS login_limits(email TEXT PRIMARY KEY,attempts INTEGER NOT NULL,reset_at INTEGER NOT NULL);
 PRAGMA user_version=1;`);
  if (!database.prepare('SELECT id FROM workspace WHERE id=1').get())
    database
      .prepare('INSERT INTO workspace(id,data) VALUES(1,?)')
      .run(JSON.stringify(seedState()));
  return database;
}
export function readLocal() {
  const row = db()
    .prepare('SELECT revision,data FROM workspace WHERE id=1')
    .get() as { revision: number; data: string };
  return {
    state: normalizeState(JSON.parse(row.data) as AppState),
    revision: row.revision,
  };
}
export function commitLocal(command: Command, actor: string) {
  const d = db();
  d.exec('BEGIN IMMEDIATE');
  try {
    if (d.prepare('SELECT id FROM commands WHERE id=?').get(command.id)) {
      const current = readLocal();
      d.exec('COMMIT');
      return current;
    }
    const current = readLocal();
    if (current.revision !== command.revision)
      throw new DomainError(
        'Os dados foram atualizados. Recarregamos a versão atual; revise e tente novamente.',
        409,
      );
    const state = applyCommand(current.state, command, actor),
      revision = current.revision + 1;
    d.prepare('UPDATE workspace SET data=?,revision=? WHERE id=1').run(
      JSON.stringify(state),
      revision,
    );
    d.prepare('INSERT INTO commands(id,revision,created_at) VALUES(?,?,?)').run(
      command.id,
      revision,
      new Date().toISOString(),
    );
    d.exec('COMMIT');
    return { state, revision };
  } catch (e) {
    d.exec('ROLLBACK');
    throw e;
  }
}
export const hasOwner = () =>
  Boolean(db().prepare('SELECT id FROM owner WHERE id=1').get());
const hash = (v: string) => createHash('sha256').update(v).digest('hex');
export function sessionUser(token: string) {
  if (!token) return null;
  const row = db()
    .prepare('SELECT email FROM sessions WHERE token_hash=? AND expires>?')
    .get(hash(token), Date.now()) as { email: string } | undefined;
  return row?.email || null;
}
export function createSession(email: string) {
  const token = randomBytes(32).toString('hex');
  db().prepare('DELETE FROM sessions WHERE expires<?').run(Date.now());
  db()
    .prepare('INSERT INTO sessions VALUES(?,?,?)')
    .run(hash(token), email, Date.now() + 7 * 86400000);
  return token;
}
export function logout(token: string) {
  db().prepare('DELETE FROM sessions WHERE token_hash=?').run(hash(token));
}
export function setupOwner(email: string, password: string) {
  if (password.length < 10)
    throw new DomainError('Use uma senha com pelo menos 10 caracteres.');
  const salt = randomBytes(16).toString('hex'),
    passwordHash = scryptSync(password, salt, 64).toString('hex');
  try {
    db()
      .prepare('INSERT INTO owner(id,email,salt,password_hash) VALUES(1,?,?,?)')
      .run(email.toLowerCase(), salt, passwordHash);
  } catch {
    throw new DomainError('O administrador já foi configurado.', 409);
  }
  return createSession(email.toLowerCase());
}
export function login(email: string, password: string) {
  const key = email.toLowerCase(),
    d = db();
  const limit = d
    .prepare('SELECT attempts,reset_at FROM login_limits WHERE email=?')
    .get(key) as { attempts: number; reset_at: number } | undefined;
  if (limit && limit.reset_at > Date.now() && limit.attempts >= 5)
    throw new DomainError(
      'Muitas tentativas. Tente novamente em 15 minutos.',
      429,
    );
  const owner = d
    .prepare('SELECT email,salt,password_hash FROM owner WHERE id=1')
    .get() as
    | { email: string; salt: string; password_hash: string }
    | undefined;
  const actual = scryptSync(password, owner?.salt || 'invalid-salt', 64),
    expected = owner
      ? Buffer.from(owner.password_hash, 'hex')
      : Buffer.alloc(64);
  if (!owner || owner.email !== key || !timingSafeEqual(actual, expected)) {
    const reset =
      limit && limit.reset_at > Date.now()
        ? limit.reset_at
        : Date.now() + 15 * 60000;
    const attempts =
      limit && limit.reset_at > Date.now() ? limit.attempts + 1 : 1;
    d.prepare(
      'INSERT INTO login_limits VALUES(?,?,?) ON CONFLICT(email) DO UPDATE SET attempts=excluded.attempts,reset_at=excluded.reset_at',
    ).run(key, attempts, reset);
    throw new DomainError('E-mail ou senha incorretos.', 401);
  }
  d.prepare('DELETE FROM login_limits WHERE email=?').run(key);
  return createSession(key);
}
export function putLocalFile(
  id: string,
  name: string,
  mime: string,
  bytes: Uint8Array,
) {
  db()
    .prepare('INSERT INTO files(id,name,mime,bytes) VALUES(?,?,?,?)')
    .run(id, name, mime, bytes);
}
export function getLocalFile(id: string) {
  return db()
    .prepare('SELECT name,mime,bytes FROM files WHERE id=?')
    .get(id) as { name: string; mime: string; bytes: Uint8Array } | undefined;
}
export function deleteLocalFile(id: string) {
  db().prepare('DELETE FROM files WHERE id=?').run(id);
}
