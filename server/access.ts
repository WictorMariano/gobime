import { DomainError } from '@/lib/domain';
import { env } from 'cloudflare:workers';
import { cookieUser, isLocalDev } from './admin';

export function guardRequest(request: Request, mutation = false) {
  if (!mutation) return;
  const origin = request.headers.get('origin');
  if (origin) {
    const target = new URL(request.url);
    let valid = false;
    try {
      valid = new URL(origin).origin === target.origin;
    } catch {}
    if (!valid) throw new DomainError('Origem não autorizada.', 403);
  } else if (request.headers.get('sec-fetch-site') === 'cross-site') {
    throw new DomainError('Origem não autorizada.', 403);
  }
}

export async function identity(request: Request) {
  const admin = await cookieUser(request);
  if (admin)
    return {
      id: admin.workspace_id,
      email: admin.email,
      mode: isLocalDev(request) ? ('local' as const) : ('hosted' as const),
      protected: true,
    };
  const userId = request.headers.get('oai-authenticated-user-id');
  const email = request.headers.get('oai-authenticated-user-email');
  // Sites dispatch authenticates these headers. Public visitors still need an admin allowlist match.
  if (
    !import.meta.env.DEV &&
    env.GOBIME_TRUST_SITES_AUTH === 'true' &&
    userId &&
    email &&
    email.toLowerCase() === env.GOBIME_ADMIN_EMAIL?.toLowerCase()
  )
    return { id: userId, email, mode: 'hosted' as const, protected: true };

  throw new DomainError('Entre com sua conta para acessar a Gobime.', 401);
}
