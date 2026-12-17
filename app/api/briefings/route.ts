import { z } from 'zod';
import { bindings } from '@/db';
import { DomainError } from '@/lib/domain';
import { briefingStatuses, submissionSchema } from '@/lib/briefings';
import { guardRequest, identity } from '@/server/access';
import { digest, rateLimit } from '@/server/admin';
import { errorResponse, jsonBody } from '@/server/http';
export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store' };
export async function POST(request: Request) {
  try {
    guardRequest(request, true);
    const data = submissionSchema.parse(await jsonBody(request, 128000));
    if (data.website)
      throw new DomainError('Não foi possível enviar. Tente novamente.');
    const db = bindings().database;
    const answers = Object.fromEntries(
      Object.entries(data.answers).map(([key, value]) => [key, value.trim()]),
    );
    const previous = await db
      .prepare('SELECT kind,answers FROM gobime_briefings WHERE id=?')
      .bind(data.id)
      .first<{ kind: string; answers: string }>();
    if (previous) {
      const oldAnswers = JSON.parse(previous.answers) as Record<string, string>;
      if (
        previous.kind !== data.kind ||
        Object.keys({ ...oldAnswers, ...answers }).some(
          (key) => oldAnswers[key] !== answers[key],
        )
      )
        throw new DomainError(
          'Este envio já foi recebido com outras respostas. Inicie um novo briefing.',
          409,
        );
      return Response.json({ id: data.id, received: true }, { headers });
    }
    await rateLimit(
      'briefing-email:' + (await digest(answers.email.toLowerCase())),
      5,
      3600000,
    );
    const ip = request.headers.get('cf-connecting-ip');
    if (ip) await rateLimit('briefing-ip:' + (await digest(ip)), 20, 3600000);
    const now = new Date().toISOString();
    const inserted = await db
      .prepare(`INSERT INTO gobime_briefings(id,kind,name,email,phone,business,answers,source,created_at,updated_at)
      VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING`)
      .bind(
        data.id,
        data.kind,
        answers.nome,
        answers.email.toLowerCase(),
        answers.whatsapp,
        answers.negocio || answers.marca,
        JSON.stringify(answers),
        '/briefing-' + data.kind,
        now,
        now,
      )
      .run();
    if (!inserted.meta.changes) {
      const saved = await db
        .prepare('SELECT kind,answers FROM gobime_briefings WHERE id=?')
        .bind(data.id)
        .first<{ kind: string; answers: string }>();
      const savedAnswers = saved
        ? (JSON.parse(saved.answers) as Record<string, string>)
        : {};
      if (
        !saved ||
        saved.kind !== data.kind ||
        Object.keys({ ...savedAnswers, ...answers }).some(
          (key) => savedAnswers[key] !== answers[key],
        )
      )
        throw new DomainError(
          'Este envio já foi recebido com outras respostas. Inicie um novo briefing.',
          409,
        );
    }
    return Response.json(
      { id: data.id, received: true },
      { status: inserted.meta.changes ? 201 : 200, headers },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
export async function GET(request: Request) {
  try {
    await identity(request);
    const params = new URL(request.url).searchParams;
    const id = params.get('id');
    if (id) {
      z.uuid().parse(id);
      const row = await bindings()
        .database.prepare('SELECT * FROM gobime_briefings WHERE id=?')
        .bind(id)
        .first<{ answers: string }>();
      if (!row) throw new DomainError('Briefing não encontrado.', 404);
      return Response.json(
        { ...row, answers: JSON.parse(row.answers) },
        { headers },
      );
    }
    const search = (params.get('q') || '').slice(0, 200),
      status = params.get('status') || '',
      kind = params.get('kind') || '';
    const page = Math.max(0, Math.min(10000, Number(params.get('page')) || 0));
    const where = `WHERE (?='' OR status=?) AND (?='' OR kind=?) AND (?='' OR instr(lower(name || ' ' || business || ' ' || email),lower(?))>0)`;
    const values = [status, status, kind, kind, search, search];
    const db = bindings().database;
    const [rows, count, counts] = await Promise.all([
      db
        .prepare(
          `SELECT id,kind,name,email,phone,business,status,revision,created_at,updated_at FROM gobime_briefings ${where} ORDER BY created_at DESC,id DESC LIMIT 30 OFFSET ?`,
        )
        .bind(...values, Math.floor(page) * 30)
        .all(),
      db
        .prepare(`SELECT count(*) AS total FROM gobime_briefings ${where}`)
        .bind(...values)
        .first(),
      db
        .prepare(
          'SELECT status,count(*) AS total FROM gobime_briefings GROUP BY status',
        )
        .all(),
    ]);
    return Response.json(
      { items: rows.results, ...count, counts: counts.results },
      { headers },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
export async function PATCH(request: Request) {
  try {
    guardRequest(request, true);
    await identity(request);
    const data = z
      .object({
        id: z.uuid(),
        revision: z.number().int().min(0),
        status: z.enum(briefingStatuses),
        notes: z.string().max(20000),
      })
      .strict()
      .parse(await jsonBody(request, 100000));
    const result = await bindings()
      .database.prepare(
        'UPDATE gobime_briefings SET status=?,notes=?,revision=revision+1,updated_at=? WHERE id=? AND revision=?',
      )
      .bind(
        data.status,
        data.notes,
        new Date().toISOString(),
        data.id,
        data.revision,
      )
      .run();
    if (!result.meta.changes)
      throw new DomainError(
        'O briefing mudou em outra sessão. Reabra para conferir a versão atual antes de salvar.',
        409,
      );
    return Response.json(
      { ok: true, revision: data.revision + 1 },
      { headers },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
