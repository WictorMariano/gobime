import { z } from 'zod';
import { env } from 'cloudflare:workers';
import { bindings } from '@/db';
import { guardRequest, identity } from '@/server/access';
import { errorResponse, jsonBody } from '@/server/http';
import {
  canSetup,
  digest,
  equal,
  getAdmin,
  isLocalDev,
  newSession,
  passwordHash,
  rateLimit,
  registerAdmin,
  sessionCookie,
  sessionToken,
} from '@/server/admin';
import { DomainError } from '@/lib/domain';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  try {
    let user = null;
    try {
      user = await identity(request);
    } catch (error) {
      if (!(error instanceof DomainError) || error.status !== 401) throw error;
    }
    return Response.json(
      {
        email: user?.email,
        authenticated: Boolean(user),
        setupRequired: !(await getAdmin()) && canSetup(request),
        local: isLocalDev(request),
        chatgpt: !import.meta.env.DEV && env.GOBIME_TRUST_SITES_AUTH === 'true',
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
export async function POST(request: Request) {
  try {
    guardRequest(request, true);
    const body = z
      .object({
        action: z.enum(['login', 'setup', 'logout']),
        email: z.string().optional(),
        password: z.string().max(200).optional(),
        setupToken: z.string().max(256).optional(),
      })
      .parse(await jsonBody(request, 4096));
    if (body.action === 'logout') {
      const token = sessionToken(request);
      await bindings()
        .database.prepare('DELETE FROM gobime_sessions WHERE token_hash=?')
        .bind(await digest(token))
        .run();
      return Response.json(
        {
          ok: true,
          signout:
            token || isLocalDev(request)
              ? '/login'
              : '/signout-with-chatgpt?return_to=/login',
        },
        {
          headers: {
            'Set-Cookie': sessionCookie(request, ''),
            'Cache-Control': 'no-store',
          },
        },
      );
    }
    const email = z.email().max(254).parse(body.email?.trim().toLowerCase());
    const password = z
      .string()
      .min(body.action === 'setup' ? 10 : 1)
      .max(200)
      .parse(body.password);
    await rateLimit('admin-login', 30, 15 * 60000);
    await rateLimit('admin-email:' + (await digest(email)), 5, 15 * 60000);
    if (body.action === 'setup')
      await registerAdmin(request, email, password, body.setupToken || '');
    else {
      const admin = await getAdmin();
      const actual = await passwordHash(
        password,
        admin?.salt || 'invalid-salt',
      );
      if (
        !admin ||
        !equal(actual, admin.password_hash) ||
        email !== admin.email
      )
        throw new DomainError('E-mail ou senha incorretos.', 401);
    }
    const token = await newSession();
    await bindings()
      .database.prepare('DELETE FROM gobime_limits WHERE key=?')
      .bind('admin-email:' + (await digest(email)))
      .run();
    return Response.json(
      { ok: true },
      {
        headers: {
          'Set-Cookie': sessionCookie(request, token),
          'Cache-Control': 'no-store',
        },
      },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
