import { z } from 'zod';
import { DomainError } from './domain.ts';
import { safeUrl, today } from './helpers.ts';
import {
  PERSONAL_STAGES,
  type AppState,
  type PersonalProject,
} from './types.ts';

export const INTERNAL_COLORS = [
  'gray',
  'green',
  'blue',
  'purple',
  'amber',
  'red',
] as const;
const name = z.string().trim().min(1, 'Informe um nome.').max(200);
const key = z.string().min(1);
export function internalColumn(s: AppState, card: PersonalProject) {
  return (
    s.internalColumns.find((c) => c.id === card.columnId) ||
    s.internalColumns.find((c) => c.name === card.stage) ||
    (card.stage === 'Concluído'
      ? s.internalColumns.find((c) => c.completed)
      : undefined) ||
    s.internalColumns[0]
  );
}
function find<T extends { id: string }>(items: T[], id: string): T {
  const item = items.find((c) => c.id === id);
  if (!item)
    throw new DomainError('Registro não encontrado. Atualize o quadro.');
  return item;
}
function move(s: AppState, card: PersonalProject, columnId: string) {
  const column = find(s.internalColumns, columnId);
  card.columnId = column.id;
  card.stage = column.completed
    ? 'Concluído'
    : column.name === 'Ideias'
      ? 'Ideias'
      : column.name === 'Planejado'
        ? 'Planejado'
        : 'Em andamento';
  card.completedAt = column.completed ? card.completedAt || today() : '';
}
export function manageInternal(
  s: AppState,
  type: string,
  raw: Record<string, unknown>,
): string {
  // Resolve legacy cards before column names change so their placement stays stable.
  for (const card of s.personalProjects)
    card.columnId = internalColumn(s, card).id;
  if (type === 'internal.card.save') {
    const p = z
      .object({
        id: key.optional(),
        title: name,
        description: z.string().trim().max(4000),
        columnId: key,
        tags: z.array(key).max(30),
        color: z.enum(INTERNAL_COLORS),
        priority: z.enum(['Baixa', 'Normal', 'Alta']),
        dueDate: z
          .string()
          .refine(
            (v) =>
              !v || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v))),
            'Data inválida.',
          ),
        url: z.string().trim().max(200),
      })
      .parse(raw);
    if (p.url && !safeUrl(p.url))
      throw new DomainError('Informe um link válido.');
    p.tags = [...new Set(p.tags)];
    p.tags.forEach((id) => find(s.internalTags, id));
    const card: PersonalProject = p.id
      ? find(s.personalProjects, p.id)
      : {
          ...p,
          id: crypto.randomUUID(),
          stage: PERSONAL_STAGES[0],
          createdAt: today(),
          completedAt: '',
        };
    if (card.deletedAt)
      throw new DomainError('Restaure o card antes de editar.');
    Object.assign(card, p, { id: card.id, url: safeUrl(p.url) });
    move(s, card, p.columnId);
    if (!p.id) s.personalProjects.push(card);
    return card.title;
  }
  if (type === 'internal.card.move') {
    const p = z
      .object({ id: key, columnId: key, beforeId: key.optional() })
      .parse(raw);
    const card = find(s.personalProjects, p.id);
    if (card.deletedAt)
      throw new DomainError('Restaure o card antes de mover.');
    move(s, card, p.columnId);
    if (p.beforeId !== p.id) {
      s.personalProjects = s.personalProjects.filter((c) => c.id !== p.id);
      const at = p.beforeId
        ? s.personalProjects.findIndex(
            (c) => c.id === p.beforeId && c.columnId === p.columnId,
          )
        : -1;
      s.personalProjects.splice(
        at < 0 ? s.personalProjects.length : at,
        0,
        card,
      );
    }
    return card.title;
  }
  if (type === 'internal.card.delete' || type === 'internal.card.restore') {
    const card = find(s.personalProjects, key.parse(raw.id));
    card.deletedAt = type.endsWith('delete')
      ? new Date().toISOString()
      : undefined;
    return card.title;
  }
  if (type === 'internal.column.save') {
    const p = z
      .object({ id: key.optional(), name, completed: z.boolean() })
      .parse(raw);
    if (
      s.internalColumns.some(
        (c) => c.id !== p.id && c.name.toLowerCase() === p.name.toLowerCase(),
      )
    )
      throw new DomainError('Já existe uma coluna com este nome.');
    if (p.id) {
      Object.assign(find(s.internalColumns, p.id), p);
      s.personalProjects
        .filter((c) => c.columnId === p.id)
        .forEach((c) => move(s, c, p.id!));
    } else s.internalColumns.push({ ...p, id: crypto.randomUUID() });
    return p.name;
  }
  if (type === 'internal.column.delete') {
    const p = z.object({ id: key, destinationId: key }).parse(raw);
    find(s.internalColumns, p.id);
    find(s.internalColumns, p.destinationId);
    if (p.id === p.destinationId || s.internalColumns.length < 2)
      throw new DomainError(
        'Mantenha ao menos uma coluna e escolha outro destino para os cards.',
      );
    s.personalProjects
      .filter((c) => c.columnId === p.id)
      .forEach((c) => move(s, c, p.destinationId));
    s.internalColumns = s.internalColumns.filter((c) => c.id !== p.id);
    return 'Coluna excluída; cards movidos para o destino escolhido.';
  }
  if (type === 'internal.column.move') {
    const p = z
      .object({ id: key, direction: z.enum(['left', 'right']) })
      .parse(raw);
    find(s.internalColumns, p.id);
    const index = s.internalColumns.findIndex((c) => c.id === p.id);
    const to = Math.max(
      0,
      Math.min(
        s.internalColumns.length - 1,
        index + (p.direction === 'left' ? -1 : 1),
      ),
    );
    [s.internalColumns[index], s.internalColumns[to]] = [
      s.internalColumns[to],
      s.internalColumns[index],
    ];
    return 'Ordem das colunas atualizada.';
  }
  if (type === 'internal.tag.save') {
    const p = z
      .object({ id: key.optional(), name, color: z.enum(INTERNAL_COLORS) })
      .parse(raw);
    if (
      s.internalTags.some(
        (t) => t.id !== p.id && t.name.toLowerCase() === p.name.toLowerCase(),
      )
    )
      throw new DomainError('Já existe uma tag com este nome.');
    if (p.id) Object.assign(find(s.internalTags, p.id), p);
    else s.internalTags.push({ ...p, id: crypto.randomUUID() });
    return p.name;
  }
  const id = key.parse(raw.id);
  find(s.internalTags, id);
  s.internalTags = s.internalTags.filter((t) => t.id !== id);
  s.personalProjects.forEach((c) => {
    c.tags = (c.tags || []).filter((t) => t !== id);
  });
  return 'Tag removida dos cards.';
}
