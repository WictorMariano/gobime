import { env } from 'cloudflare:workers';
import { bindings } from '@/db';
import { DomainError } from '@/lib/domain';
type Admin = {
  email: string;
  salt: string;
  password_hash: string;
  workspace_id: string;
};
const encoder = new TextEncoder();
const hex = (bytes: ArrayBuffer) =>
  Array.from(new Uint8Array(bytes), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
export const digest = async (text: string) =>
  hex(await crypto.subtle.digest('SHA-256', encoder.encode(text)));
export const sessionToken = (request: Request) =>
  request.headers
    .get('cookie')
    ?.split(';')
    .map((v) => v.trim())
    .find((v) => v.startsWith('gobime_session='))
    ?.slice(15) || '';
export function isLocalDev(request: Request) {
  return (
    import.meta.env.DEV &&
    ['localhost', '127.0.0.1'].includes(new URL(request.url).hostname)
  );
}
export const getAdmin = () =>
  bindings()
    .database.prepare(
      'SELECT email,salt,password_hash,workspace_id FROM gobime_admin WHERE id=1',
    )
    .first<Admin>();
export function canSetup(request: Request) {
  return (
    isLocalDev(request) ||
    Boolean(
      env.GOBIME_ADMIN_SETUP_TOKEN && env.GOBIME_ADMIN_SETUP_TOKEN.length >= 32,
    )
  );
}
export async function passwordHash(password: string, salt: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  return hex(
    await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        hash: 'SHA-256',
        salt: encoder.encode(salt),
        iterations: 100000,
      },
      key,
      256,
    ),
  );
}
export function equal(a: string, b: string) {
  let result = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++)
    result |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return result === 0;
}
export async function rateLimit(
  key: string,
  maximum: number,
  duration: number,
) {
  const db = bindings().database,
    now = Date.now();
  const row = await db
    .prepare(`INSERT INTO gobime_limits(key,attempts,reset_at) VALUES(?,1,?)
    ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN reset_at<=? THEN 1 ELSE attempts+1 END,
    reset_at=CASE WHEN reset_at<=? THEN excluded.reset_at ELSE reset_at END RETURNING attempts`)
    .bind(key, now + duration, now, now)
    .first<{ attempts: number }>();
  if (!row || row.attempts > maximum)
    throw new DomainError(
      'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
      429,
    );
  await db
    .prepare('DELETE FROM gobime_limits WHERE reset_at<?')
    .bind(now)
    .run();
}
export async function cookieUser(request: Request) {
  const token = sessionToken(request);
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const row = await bindings()
    .database.prepare(
      'SELECT token_hash FROM gobime_sessions WHERE token_hash=? AND expires>?',
    )
    .bind(await digest(token), Date.now())
    .first();
  return row ? getAdmin() : null;
}
export async function newSession() {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
  const db = bindings().database;
  await db.batch([
    db.prepare('DELETE FROM gobime_sessions WHERE expires<?').bind(Date.now()),
    db
      .prepare('INSERT INTO gobime_sessions(token_hash,expires) VALUES(?,?)')
      .bind(await digest(token), Date.now() + 7 * 86400000),
  ]);
  return token;
}
export function sessionCookie(request: Request, token: string) {
  return `gobime_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${token ? 604800 : 0}${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`;
}
export async function registerAdmin(
  request: Request,
  email: string,
  password: string,
  setupToken: string,
) {
  if (
    !canSetup(request) ||
    (!isLocalDev(request) &&
      !equal(setupToken, env.GOBIME_ADMIN_SETUP_TOKEN || ''))
  )
    throw new DomainError('Configuração administrativa não autorizada.', 403);
  if (await getAdmin())
    throw new DomainError('O administrador já está configurado.', 409);
  const db = bindings().database;
  const rows = await db
    .prepare('SELECT owner_id FROM gobime_workspaces LIMIT 2')
    .all<{ owner_id: string }>();
  if (rows.results.length > 1 && !env.GOBIME_ADMIN_WORKSPACE_ID)
    throw new DomainError(
      'Configure GOBIME_ADMIN_WORKSPACE_ID para preservar o workspace correto.',
      503,
    );
  const workspaceId =
    env.GOBIME_ADMIN_WORKSPACE_ID ||
    rows.results[0]?.owner_id ||
    (isLocalDev(request) ? 'local-preview-owner' : 'gobime-owner');
  const salt = crypto.randomUUID();
  const result = await db
    .prepare(
      'INSERT OR IGNORE INTO gobime_admin(id,email,salt,password_hash,workspace_id) VALUES(1,?,?,?,?)',
    )
    .bind(email, salt, await passwordHash(password, salt), workspaceId)
    .run();
  if (!result.meta.changes)
    throw new DomainError('O administrador já está configurado.', 409);
}
