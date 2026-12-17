import { CADENCE } from './types.ts';
import type { AppState, Company, Interaction, Opportunity } from './types.ts';

export const PROSPECTING_CONTROL_LIMIT = 500;
export type ProspectingControlMode =
  | 'remove'
  | 'restore'
  | 'conversations'
  | 'deals';
export type ProspectingControlScope = 'selected' | 'area';

// The optional field is persisted on the opportunity, never on the global lead.
export type ProspectingOpportunity = Opportunity & {
  prospectingArchivedAt?: string;
};

export function isProspectingArchived(opportunity: Opportunity): boolean {
  return !!(opportunity as ProspectingOpportunity).prospectingArchivedAt;
}

/** Maps capture and manual social prospecting keep separate opportunity queues. */
export function isNetworkProspectingOpportunity(
  opportunity: Opportunity,
  company: Company | undefined,
): boolean {
  return (
    !!company &&
    opportunity.origin !== 'direct' &&
    opportunity.origin !== 'maps' &&
    (opportunity.origin === 'prospecting' || company.source !== 'Google Maps')
  );
}

function fail(message: string): never {
  throw Object.assign(new Error(message), { status: 400 });
}

function canVoid(interaction: Interaction): boolean {
  return (
    !interaction.voided &&
    ['contact', 'response', 'warmup'].includes(interaction.kind)
  );
}

function confirmationFor(
  mode: ProspectingControlMode,
  scope: ProspectingControlScope,
): string {
  if (mode === 'remove') return 'REMOVER DA PROSPECÇÃO';
  if (mode === 'restore') return 'RESTAURAR PROSPECÇÃO';
  const subject = mode === 'conversations' ? 'CONVERSAS' : 'NEGÓCIOS';
  return `REINICIAR ${subject}${scope === 'area' ? ' DA ÁREA' : ''}`;
}

function candidates(state: AppState, mode: ProspectingControlMode) {
  const companies = new Map(state.companies.map((c) => [c.id, c]));
  const clientCompanies = new Set([
    ...state.sales.map((sale) => sale.companyId),
    ...state.projects.map((project) => project.companyId),
  ]);
  const soldOpportunities = new Set(
    state.sales.map((sale) => sale.opportunityId),
  );
  const pool = state.opportunities.filter((o) =>
    isNetworkProspectingOpportunity(o, companies.get(o.companyId)),
  );
  const eligible = pool.filter((o) => {
    const company = companies.get(o.companyId)!;
    if (company.deletedAt || company.archived) return false;
    if (mode === 'restore') return isProspectingArchived(o);
    if (isProspectingArchived(o)) return false;
    // Removing only hides the queue entry; even a closed/opted-out entry can
    // be hidden and recovered without changing its stage or contact consent.
    if (mode === 'remove') return true;
    return (
      !company.optOut &&
      !['Ganho', 'Perdido'].includes(o.stage) &&
      o.conversationStatus !== 'Cliente fechou' &&
      !clientCompanies.has(company.id) &&
      !soldOpportunities.has(o.id)
    );
  });
  return { pool, eligible };
}

export interface ProspectingControlPreview {
  opportunityIds: string[];
  opportunityCount: number;
  companyCount: number;
  interactionCount: number;
  preservedCount: number;
  confirmation: string;
}

/** Pure preview shared by the UI and command validation. No clock, IDs or I/O. */
export function previewProspectingControl(
  state: AppState,
  mode: ProspectingControlMode,
  scope: ProspectingControlScope,
  opportunityIds: readonly string[] = [],
): ProspectingControlPreview {
  const requested = new Set(opportunityIds);
  const { pool, eligible } = candidates(state, mode);
  const affected = eligible.filter(
    (o) => scope === 'area' || requested.has(o.id),
  );
  const ids = new Set(affected.map((o) => o.id));
  const relevantPool = pool.filter(
    (o) => scope === 'area' || requested.has(o.id),
  );
  return {
    opportunityIds: [...ids],
    opportunityCount: ids.size,
    companyCount: new Set(affected.map((o) => o.companyId)).size,
    interactionCount:
      mode === 'conversations'
        ? state.interactions.filter(
            (i) => ids.has(i.opportunityId) && canVoid(i),
          ).length
        : 0,
    preservedCount: relevantPool.filter((o) => !ids.has(o.id)).length,
    confirmation: confirmationFor(mode, scope),
  };
}

function readDate(raw: unknown): string {
  if (typeof raw !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw))
    return fail('Informe uma data válida para a operação.');
  const parsed = new Date(raw + 'T12:00:00Z');
  if (!Number.isFinite(+parsed) || parsed.toISOString().slice(0, 10) !== raw)
    return fail('Informe uma data válida para a operação.');
  return raw;
}

/**
 * Applies a validated change to the command's draft state. All validation is
 * completed before the first write, including the full scope of area commands.
 * Audit and persistence belong to applyCommand; this handler never deletes data.
 */
export function applyProspectingControl(
  state: AppState,
  type: string,
  raw: Record<string, unknown>,
): { detail: string; entityId?: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw))
    return fail('Informe os dados da operação de prospecção.');
  let mode: ProspectingControlMode;
  if (type === 'prospecting.remove') {
    if (raw.operation !== 'remove' && raw.operation !== 'restore')
      return fail('Escolha remover da prospecção ou restaurar.');
    mode = raw.operation;
  } else if (type === 'prospecting.reset') {
    if (raw.target !== 'conversations' && raw.target !== 'deals')
      return fail('Escolha reiniciar conversas ou negócios.');
    mode = raw.target;
  } else {
    return fail('Controle de prospecção desconhecido.');
  }
  if (raw.scope !== 'selected' && raw.scope !== 'area')
    return fail('Escolha os negócios selecionados ou toda a área.');
  const scope = raw.scope;
  if (
    !Array.isArray(raw.opportunityIds) ||
    !raw.opportunityIds.length ||
    raw.opportunityIds.length > PROSPECTING_CONTROL_LIMIT
  )
    return fail(
      `Selecione entre 1 e ${PROSPECTING_CONTROL_LIMIT} negócios por operação.`,
    );
  if (
    raw.opportunityIds.some(
      (id) =>
        typeof id !== 'string' || !id || id.length > 200 || id !== id.trim(),
    )
  )
    return fail('A seleção contém um identificador inválido.');
  const ids = raw.opportunityIds as string[];
  const requested = new Set(ids);
  if (requested.size !== ids.length)
    return fail('A seleção contém negócios duplicados.');
  const date = readDate(raw.date);
  const preview = previewProspectingControl(state, mode, scope, ids);
  if (
    typeof raw.confirmation !== 'string' ||
    raw.confirmation.trim() !== preview.confirmation
  )
    return fail(`Confirme a operação digitando ${preview.confirmation}.`);
  if (preview.opportunityCount > PROSPECTING_CONTROL_LIMIT)
    return fail(
      `O limite é ${PROSPECTING_CONTROL_LIMIT} negócios. Use uma seleção menor.`,
    );

  const eligible = new Set(candidates(state, mode).eligible.map((o) => o.id));
  const affected = ids.map((id) => {
    const matches = state.opportunities.filter((o) => o.id === id);
    if (matches.length !== 1)
      return fail(
        'Um negócio da seleção não foi encontrado ou tem identificador duplicado.',
      );
    if (!eligible.has(id))
      return fail(
        'A seleção contém um negócio protegido ou fora desta operação. Atualize a prévia.',
      );
    const opportunity = matches[0];
    if (
      state.companies.filter((c) => c.id === opportunity.companyId).length !== 1
    )
      return fail('Um cadastro relacionado à seleção é inválido.');
    return opportunity as ProspectingOpportunity;
  });
  if (
    scope === 'area' &&
    (preview.opportunityCount !== requested.size ||
      preview.opportunityIds.some((id) => !requested.has(id)))
  )
    return fail(
      'A área mudou desde a prévia. Confira e confirme novamente todos os negócios.',
    );

  const companiesByOpportunity = new Map(
    affected.map((o) => [o.id, o.companyId]),
  );
  const interactions =
    mode === 'conversations'
      ? state.interactions.filter(
          (i) => requested.has(i.opportunityId) && canVoid(i),
        )
      : [];
  if (
    interactions.some(
      (i) => i.companyId !== companiesByOpportunity.get(i.opportunityId),
    )
  )
    return fail('Há uma interação incompatível com o cadastro selecionado.');

  // No potentially failing work below this point: commit the complete change.
  for (const opportunity of affected) {
    if (mode === 'restore') delete opportunity.prospectingArchivedAt;
    else if (mode === 'remove' || mode === 'deals')
      opportunity.prospectingArchivedAt = date;
    else {
      opportunity.attempts = 0;
      opportunity.cadenceStep = 0;
      opportunity.conversationStatus = '';
      opportunity.stage = 'Novo';
      opportunity.cadenceStatus = 'inactive';
      opportunity.nextDate = '';
      opportunity.nextAction = CADENCE[0].action;
    }
  }
  for (const interaction of interactions) interaction.voided = true;

  const count = affected.length;
  const summary =
    mode === 'remove' || mode === 'deals'
      ? `${count} negócio(s) removido(s) da prospecção; cadastros e histórico preservados; restauração disponível.`
      : mode === 'restore'
        ? `${count} negócio(s) restaurado(s) na prospecção, sem recriar cadastros ou alterar consentimento e situação.`
        : `${count} conversa(s) reiniciada(s); ${interactions.length} interação(ões) desfeita(s); notas e histórico preservados, sem agendar novos contatos.`;
  return {
    detail: summary,
    entityId: affected.length === 1 ? affected[0].id : 'prospecting',
  };
}
