import { projectForProduct, DEFAULT_WORKFLOW, pipelines, pipelineOf, workflowOf, stageLabel } from './products.ts';
import { z } from 'zod';
import { materializeRecurringInvoices, reviseRecurringInvoices } from './finance-ledger.ts';
import {
  addDays,
  balance,
  cash,
  businessDays,
  monthDate,
  netPayments,
  safeUrl,
  today,
} from './helpers.ts';
import { emptyState, seedState } from './seed.ts';
import { calculateEstimate, estimateSchema } from './studio.ts';
import { manageInternal } from './internal.ts';
import { findMapsDuplicate, mapsPlaceSchema, normalizeMapsPhone } from './maps.ts';
import { applyProspectingControl } from './prospecting-controls.ts';
import { applyFixedExpenseCommand, FixedExpenseCommandError, materializeFixedExpenses } from './recurring-expenses.ts';
import type { AppState, Command, Company, Opportunity, Payment, Sale } from './types.ts';
import {
  CADENCE,
  CONVERSATION_STATUSES,
  FOLLOW_UPS,
  PROJECT_STAGE_OPTIONS,
  WORKFLOWS,
  PERSONAL_STAGES,
  SALES_SCRIPT_COLORS,
  STAGES,
} from './types.ts';

export class DomainError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}
const id = () => crypto.randomUUID();
const text = z.string().trim().max(4000);
const short = z.string().trim().max(200);
const required = short.min(1, 'Preencha os campos obrigatórios.');
const amount = z.number().int().min(1).max(1000000000);
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida.')
  .refine((v) => {
    const d = new Date(v + 'T12:00:00Z');
    return !isNaN(+d) && d.toISOString().slice(0, 10) === v;
  }, 'Data inválida.');
const optionalDate = z.union([date, z.literal('')]).default('');
const pastDate = date.refine(
  (v) => v <= today(),
  'A data efetiva não pode estar no futuro.',
);
const companySchema = z.object({
  name: required,
  contact: short.default(''),
  role: short.default('Dono / decisor'),
  niche: short.default('Outros'),
  city: short.default(''),
  phone: short.default(''),
  email: short
    .default('')
    .refine((v) => !v || z.email().safeParse(v).success, 'E-mail inválido.'),
  instagram: short.default(''),
  website: short.default(''),
  source: short.default('Cadastro manual'),
  notes: text.default(''),
  optOut: z.boolean().default(false),
});
function get<T extends { id: string }>(array: T[], key: string) {
  const result = array.find((x) => x.id === key);
  if (!result) throw new DomainError('Este registro não foi encontrado.', 404);
  return result;
}
function checkDuplicate(s: AppState, c: Partial<Company>, except = '') {
  const email = c.email?.toLowerCase(),
    phone = c.phone?.replace(/\D/g, '');
  if (
    s.companies.some(
      (x) =>
        x.id !== except &&
        ((email && x.email.toLowerCase() === email) ||
          (phone && x.phone.replace(/\D/g, '') === phone)),
    )
  )
    throw new DomainError(
      'Já existe um cadastro com este e-mail ou telefone. Revise o cliente existente.',
    );
}
function changeSaleProduct(s: AppState, sale: Sale, productId:string | undefined, actor:string) {
  if (!productId || productId === sale.productId) return;
  if (sale.status !== 'active') throw new DomainError('A venda está cancelada.');
  const product = get(s.products, productId);
  if (product.archived) throw new DomainError('Escolha um produto ativo.');
  const project = s.projects.find(p=>p.saleId===sale.id);
  if (project) {
    const plan = projectForProduct(project, s.tasks, sale, product);
    const previous = sale.productName || workflowOf(project);
    Object.assign(project,plan.project);
    s.tasks = plan.tasks;
    record(s,'Produto do projeto alterado', previous + ' → ' + product.name + ' · ' + product.workflow,project.id,actor);
  }
  Object.assign(sale, {productId:product.id, productName:product.name, workflow:product.workflow});
  record(s,'Produto da venda alterado',product.name,sale.id,actor);
}

function record(
  s: AppState,
  action: string,
  detail: string,
  entityId: string,
  actor: string,
) {
  s.audit.unshift({
    id: id(),
    date: new Date().toISOString(),
    action,
    detail,
    entityId,
    actor,
  });
}
function createLead(s: AppState, p: z.infer<typeof companySchema>) {
  checkDuplicate(s, p);
  const company = {
    ...p,
    id: id(),
    color: ['green', 'blue', 'purple', 'amber'][s.companies.length % 4],
    archived: false,
    createdAt: today(),
  };
  s.companies.push(company);
  const opportunity: Opportunity = {
    id: id(),
    companyId: company.id,
    title: 'Site institucional',
    value: 0,
    stage: 'Novo',
    nextAction: 'Conhecer o negócio',
    nextDate: today(),
    cadenceStep: 0,
    cadenceStatus: 'inactive',
    attempts: 0,
    conversationStatus: '',
    createdAt: today(),
  };
  s.opportunities.push(opportunity);
  return company;
}

function refreshCancellationAdjustment(s: AppState, payment: Payment) {
  const invoice = s.invoices.find(i => i.id === payment.targetId);
  const sale = s.sales.find(x => x.id === (invoice?.saleId || payment.targetId));
  if (!sale || sale.status !== 'cancelled') return;
  const received = s.invoices.filter(i => i.saleId === sale.id).reduce((n, i) => n + netPayments(s, i.id), 0);
  const refunds = s.payments.filter(p => !p.deletedAt && p.kind === 'refund' && p.targetId === sale.id).reduce((n, p) => n + p.amount, 0);
  if (refunds > received) throw new DomainError('Há devoluções vinculadas a este recebimento. Ajuste a devolução antes de reduzir ou excluir a entrada.');
  sale.cancelAdjustment = Math.max(0, sale.value - (received - refunds));
}

export function applyCommand(
  original: AppState,
  command: Pick<Command, 'type' | 'payload'>,
  actor = 'Gestor Gobime',
): AppState {
  let s = structuredClone(original);
  const raw = command.payload;
  let detail = '',
    entityId = 'workspace',
    action = command.type;
  switch (command.type) {
    case 'product.save': {
      const p = z.object({
        id: required.optional(),
        name: required.max(80).transform(name => name.replace(/\s+/g, ' ')),
        workflow: z.enum(WORKFLOWS), price: amount.or(z.literal(0)).default(0),
      }).parse(raw);
      if (s.products.some(x => x.id !== p.id && x.name.localeCompare(p.name, 'pt-BR', {sensitivity: 'base'}) === 0))
        throw new DomainError('Este nome já existe. Confira também os produtos arquivados.');
      const product = p.id ? get(s.products, p.id) : { ...p, id: id(), archived: false };
      if (p.id) Object.assign(product, p);
      else s.products.push(product);
      entityId = product.id;
      detail = product.name + ' · ' + product.workflow;
      action = p.id ? 'Produto atualizado' : 'Produto cadastrado';
      break;
    }
    case 'product.archive': {
      const p = z.object({ id: required, archived: z.boolean() }).parse(raw);
      const product = get(s.products, p.id);
      product.archived = p.archived;
      entityId = product.id;
      action = p.archived ? 'Produto arquivado' : 'Produto reativado';
      detail = product.name;
      break;
    }
    case 'prospecting.remove':
    case 'prospecting.reset': {
      try {
        const result = applyProspectingControl(s, command.type, raw);
        detail = result.detail;
        entityId = result.entityId || 'prospecting';
        action = 'Prospecção nas redes atualizada';
      } catch (error) {
        if (error instanceof Error && 'status' in error) throw new DomainError(error.message, Number(error.status) || 400);
        throw error;
      }
      break;
    }
    case 'fixedExpense.save':
    case 'fixedExpense.pause':
    case 'fixedExpense.resume': {
      try {
        const result = applyFixedExpenseCommand(s, command.type, raw);
        detail = result.detail;
        entityId = result.entityId || 'fixed-expenses';
        action = 'Despesa fixa atualizada';
      } catch (error) {
        if (error instanceof FixedExpenseCommandError) throw new DomainError(error.message, error.status);
        throw error;
      }
      break;
    }
    case 'internal.card.save':
    case 'internal.card.move':
    case 'internal.card.delete':
    case 'internal.card.restore':
    case 'internal.column.save':
    case 'internal.column.delete':
    case 'internal.column.move':
    case 'internal.tag.save':
    case 'internal.tag.delete': {
      detail = manageInternal(s, command.type, raw);
      entityId = typeof raw.id === 'string' ? raw.id : 'internal';
      break;
    }
    case 'lead.delete':
    case 'lead.restore': {
      const p = z.object({ id: required }).parse(raw);
      const company = get(s.companies, p.id);
      if (command.type === 'lead.delete') {
        if (
          s.sales.some(
            (sale) => sale.companyId === p.id && sale.status === 'active',
          )
        )
          throw new DomainError(
            'Este cadastro tem vendas ativas. Cancele as vendas em Vendas antes de excluir o cadastro.',
          );
        company.deletedAt = new Date().toISOString();
        company.archived = true;
      } else {
        company.deletedAt = undefined;
        company.archived = false;
      }
      entityId = p.id;
      detail = company.name;
      break;
    }
    case 'sale.delete': {
      const p = z.object({ id: required, reason: required, financialImpact: z.enum(['preserve', 'cancel']).default(raw.decision ? 'cancel' : 'preserve') }).parse(raw);
      const originalSale = get(s.sales, p.id);
      if (originalSale.deletedAt)
        throw new DomainError('Esta venda já está na lixeira.');
      if (p.financialImpact === 'cancel' && originalSale.status === 'active')
        s = applyCommand(s, { type: 'sale.cancel', payload: raw }, actor);
      get(s.sales, p.id).deletedAt = new Date().toISOString();
      entityId = p.id;
      detail = p.reason + (p.financialImpact === 'preserve' ? ' · financeiro e projeto preservados' : ' · negócio cancelado');
      break;
    }
    case 'sale.restore': {
      const p = z.object({ id: required }).parse(raw);
      get(s.sales, p.id).deletedAt = undefined;
      entityId = p.id;
      detail =
        'Venda restaurada na lista; situação financeira preservada.';
      break;
    }
    case 'sale.update': {
      const p = z
        .object({
          productId: required.optional(),
          id: required,
          title: required,
          scope: text,
          value: amount,
          closedAt: pastDate,
          paymentMethod: required,
          recurring: z.boolean().optional(),
          recurringAmount: z.number().int().min(0).max(1000000000).optional(),
          recurringStart: optionalDate.optional(),
          initialCoversRecurring: z.boolean().optional(),
          recurringApplyFrom: pastDate.optional(),
          invoices: z
            .array(z.object({ id: required, amount, dueDate: date }))
            .min(1),
        })
        .parse(raw);
      const sale = get(s.sales, p.id);
      if (sale.status !== 'active')
        throw new DomainError('Somente vendas ativas podem ser editadas.');
      changeSaleProduct(s, sale, p.productId, actor);
      const invoices = s.invoices.filter((i) => i.saleId === sale.id && i.kind !== 'recurrence');
      if (
        p.invoices.length !== invoices.length ||
        new Set(p.invoices.map((i) => i.id)).size !== invoices.length ||
        p.invoices.some(
          (i) => !invoices.some((existing) => existing.id === i.id),
        )
      )
        throw new DomainError('Revise as parcelas desta venda.');
      if (p.invoices.reduce((n, i) => n + i.amount, 0) !== p.value)
        throw new DomainError(
          'A soma das parcelas deve ser igual ao valor da venda.',
        );
      const extras = (sale.additionalItems || []).reduce(
        (n, i) => n + i.amount,
        0,
      );
      if (p.value < extras)
        throw new DomainError(
          'O valor total não pode ser menor que os adicionais.',
        );
      for (const invoice of p.invoices) {
        if (invoice.amount < netPayments(s, invoice.id))
          throw new DomainError(
            'Uma parcela não pode ficar abaixo do valor já recebido.',
          );
        Object.assign(get(invoices, invoice.id), invoice);
      }
      Object.assign(sale, {
        title: p.title,
        scope: p.scope,
        value: p.value,
        baseValue: p.value - extras,
        closedAt: p.closedAt,
        paymentMethod: p.paymentMethod,
      });
      if (p.recurring !== undefined && !(sale.recurringEndedAt && !sale.recurring && !p.recurring)) {
        if (p.recurring && (!p.recurringAmount || !p.recurringStart))
          throw new DomainError('Informe o valor mensal e o início da recorrência.');
        Object.assign(sale, {
          recurring: p.recurring, recurringAmount: p.recurring ? p.recurringAmount : 0,
          recurringStart: p.recurring ? p.recurringStart : '',
          initialCoversRecurring: p.initialCoversRecurring ?? sale.initialCoversRecurring,
        });
        if (p.recurring) {
          sale.recurringEndedAt = undefined;
          sale.recurringEndReason = undefined;
        }
        reviseRecurringInvoices(s, sale, (p.recurringApplyFrom || today()).slice(0, 7));
      }
      Object.assign(get(s.opportunities, sale.opportunityId), {
        title: p.title,
        value: p.value,
      });
      entityId = sale.id;
      detail = `${p.title} · valor e condições atualizados`;
      break;
    }
    case 'project.resolve-move': {
      const p = z
        .object({
          productId: required.optional(),
          id: required,
          stage: z.enum(PROJECT_STAGE_OPTIONS),
          reason: text.default(''),
          contractSigned: z.boolean().default(false),
          approvals: z.array(
            z.enum(['briefing', 'design', 'review', 'publish']),
          ),
          tasks: z.array(required).default([]),
          url: short.optional(),
        })
        .parse(raw);
      const project = get(s.projects, p.id);
      changeSaleProduct(s, get(s.sales, project.saleId), p.productId, actor);
      if (p.contractSigned)
        s = applyCommand(
          s,
          {
            type: 'sale.contract',
            payload: {
              id: project.saleId,
              contract: 'Assinado',
              reason: 'Assinatura confirmada ao avançar o projeto.',
            },
          },
          actor,
        );
      for (const taskId of new Set(p.tasks)) {
        if (get(s.tasks, taskId).projectId !== p.id)
          throw new DomainError('Tarefa não pertence ao projeto.');
        s = applyCommand(
          s,
          { type: 'task.toggle', payload: { id: taskId, done: true } },
          actor,
        );
      }
      return applyCommand(
        s,
        {
          type: 'project.save',
          payload: {
            ...project,
            stage: p.stage,
            approvals: [...new Set([...project.approvals, ...p.approvals])],
            url: p.url ?? project.url,
            reason: p.reason,
          },
        },
        actor,
      );
    }
    case 'personal.save': {
      const p = z
        .object({
          id: short.optional(),
          title: required,
          description: text.default(''),
          stage: z.enum(PERSONAL_STAGES),
          priority: z.enum(['Baixa', 'Normal', 'Alta']),
          dueDate: optionalDate,
          url: short.default(''),
        })
        .parse(raw);
      if (p.url && !safeUrl(p.url))
        throw new DomainError('Informe um link válido.');
      const existing = p.id ? get(s.personalProjects, p.id) : undefined;
      const completedAt =
        p.stage === 'Concluído' ? existing?.completedAt || today() : '';
      if (existing)
        Object.assign(existing, p, {
          url: safeUrl(p.url),
          completedAt,
          columnId: s.internalColumns.find((c) => c.name === p.stage)?.id,
        });
      else
        s.personalProjects.push({
          ...p,
          id: id(),
          url: safeUrl(p.url),
          createdAt: today(),
          completedAt,
        });
      action = 'Projeto pessoal salvo';
      detail = p.title;
      break;
    }
    case 'personal.move': {
      const p = z
        .object({ id: required, stage: z.enum(PERSONAL_STAGES) })
        .parse(raw);
      const project = get(s.personalProjects, p.id);
      project.completedAt =
        p.stage === 'Concluído' ? project.completedAt || today() : '';
      project.stage = p.stage;
      project.columnId =
        s.internalColumns.find(
          (c) =>
            c.completed === (p.stage === 'Concluído') && c.name === p.stage,
        )?.id ||
        s.internalColumns.find((c) => c.completed === (p.stage === 'Concluído'))
          ?.id;
      entityId = p.id;
      action = 'Projeto pessoal movido';
      detail = project.title + ' · ' + p.stage;
      break;
    }
    case 'estimate.save': {
      const p = estimateSchema.parse(raw);
      calculateEstimate(p);
      const key = z.object({ id: short.optional() }).parse(raw).id;
      const now = new Date().toISOString();
      if (key) Object.assign(get(s.estimates, key), p, { updatedAt: now });
      else
        s.estimates.unshift({ ...p, id: id(), createdAt: now, updatedAt: now });
      action = 'Orçamento salvo';
      detail = p.title;
      break;
    }
    case 'portfolio.save': {
      const p = z
        .object({
          id: short.optional(),
          source: z.enum(['client', 'personal', 'manual']),
          sourceId: short.default(''),
          title: required,
          description: text.default(''),
          url: short.default(''),
          chargedAmount: z.number().int().min(0).max(1000000000),
          hoursSpent: z.number().positive().max(100000).nullable(),
          completedAt: pastDate,
        })
        .parse(raw);
      if (p.url && !safeUrl(p.url))
        throw new DomainError('Informe o endereço válido do projeto.');
      if (p.source === 'client') {
        const project = get(s.projects, p.sourceId);
        if (project.stage !== 'Entregue' || project.condition === 'Cancelado')
          throw new DomainError(
            'Finalize o projeto antes de incluí-lo no portfólio.',
          );
      }
      if (
        p.source === 'personal' &&
        get(s.personalProjects, p.sourceId).stage !== 'Concluído'
      )
        throw new DomainError(
          'Finalize o projeto pessoal antes de incluí-lo no portfólio.',
        );
      if (p.source === 'manual' && p.sourceId)
        throw new DomainError(
          'Um projeto externo não deve ter vínculo interno.',
        );
      const existing = p.id
        ? get(s.portfolio, p.id)
        : p.source !== 'manual'
          ? s.portfolio.find(
              (r) => r.source === p.source && r.sourceId === p.sourceId,
            )
          : undefined;
      if (
        existing &&
        (existing.source !== p.source || existing.sourceId !== p.sourceId)
      )
        throw new DomainError('Não é possível trocar o vínculo deste projeto.');
      if (existing)
        Object.assign(existing, p, { id: existing.id, url: safeUrl(p.url) });
      else s.portfolio.push({ ...p, id: id(), url: safeUrl(p.url) });
      action = 'Portfólio atualizado';
      detail = p.title;
      break;
    }
    case 'project.move': {
      const p = z
        .object({
          id: required,
          stage: z.enum(PROJECT_STAGE_OPTIONS),
          reason: text.default(''),
        })
        .parse(raw);
      const project = get(s.projects, p.id);
      return applyCommand(
        original,
        {
          type: 'project.save',
          payload: { ...project, stage: p.stage, reason: p.reason },
        },
        actor,
      );
    }
    case 'lead.save': {
      const p = companySchema.extend({ id: short.optional() }).parse(raw);
      if (p.id) {
        const c = get(s.companies, p.id);
        checkDuplicate(s, p, c.id);
        Object.assign(c, p);
        if (c.optOut)
          s.opportunities
            .filter((o) => o.companyId === c.id)
            .forEach((o) => {
              o.cadenceStatus = 'completed';
              o.nextDate = '';
              o.nextAction = 'Não contatar';
            });
        entityId = c.id;
        detail = c.name;
        action = 'Cadastro atualizado';
      } else {
        const c = createLead(s, p);
        entityId = c.id;
        detail = c.name;
        action = 'Novo lead';
      }
      break;
    }
    case 'company.archive': {
      const p = z.object({ id: required }).parse(raw);
      const c = get(s.companies, p.id);
      if (
        s.opportunities.some(
          (o) =>
            o.companyId === c.id && !['Ganho', 'Perdido'].includes(o.stage),
        )
      )
        throw new DomainError(
          'Encerre as oportunidades abertas antes de arquivar.',
        );
      c.archived = !c.archived;
      entityId = c.id;
      action = c.archived ? 'Cadastro arquivado' : 'Cadastro reativado';
      detail = c.name;
      break;
    }
    case 'opportunity.save': {
      const p = z
        .object({
          id: short.optional(),
          companyId: required,
          title: required,
          value: z.number().int().min(0).max(1000000000),
          stage: z.enum(STAGES).default('Novo'),
          nextAction: short.default(''),
          nextDate: optionalDate,
        })
        .parse(raw);
      const c = get(s.companies, p.companyId);
      if (c.archived)
        throw new DomainError(
          'Reative o cadastro antes de criar uma oportunidade.',
        );
      if (p.stage === 'Ganho')
        throw new DomainError(
          'Use Fechar negócio para gerar venda, projeto e recebíveis.',
        );
      if (p.id) {
        const o = get(s.opportunities, p.id);
        if (o.stage === 'Ganho')
          throw new DomainError(
            'Negócio fechado não pode voltar ao funil. Use o cancelamento da venda.',
          );
        Object.assign(o, p);
        if (o.stage === 'Perdido') {
          if (!p.nextAction)
            throw new DomainError(
              'Informe o motivo da perda no próximo passo.',
            );
          o.cadenceStatus = 'completed';
          o.nextDate = '';
        }
        entityId = o.id;
      } else {
        const o: Opportunity = {
          ...p,
          id: id(),
          createdAt: today(),
          cadenceStep: 0,
          cadenceStatus: 'inactive',
          attempts: 0,
          conversationStatus: '',
        };
        s.opportunities.push(o);
        entityId = o.id;
      }
      detail = p.title + ' · ' + c.name;
      action = 'Oportunidade atualizada';
      break;
    }
    case 'cadence.set': {
      const p = z
        .object({
          id: required,
          operation: z.enum(['start', 'pause', 'resume', 'postpone', 'stop']),
          date: optionalDate,
        })
        .parse(raw);
      const o = get(s.opportunities, p.id),
        c = get(s.companies, o.companyId);
      if (['Ganho', 'Perdido'].includes(o.stage) || c.optOut)
        throw new DomainError(
          'Não é possível iniciar contatos para este negócio.',
        );
      if (p.operation === 'pause') o.cadenceStatus = 'paused';
      else if (p.operation === 'stop') {
        o.cadenceStatus = 'completed';
        o.nextDate = '';
      } else {
        if (!p.date) throw new DomainError('Escolha a data da próxima ação.');
        if (p.operation === 'start') {
          o.cadenceStep = 0;
          o.attempts = 0;
          o.nextAction = CADENCE[0].action;
        }
        o.cadenceStatus = 'active';
        o.nextDate = p.date;
      }
      entityId = o.id;
      action = 'Cadência atualizada';
      detail = c.name + ' · ' + p.operation;
      break;
    }
    case 'opportunity.conversation.set': {
      const p = z
        .object({ id: required, status: z.enum(CONVERSATION_STATUSES) })
        .parse(raw);
      const o = get(s.opportunities, p.id);
      const c = get(s.companies, o.companyId);
      if (p.status === 'Cliente fechou')
        throw new DomainError(
          'Use Fechar negócio para confirmar a venda e criar o projeto.',
        );
      o.conversationStatus = p.status;
      if (p.status === 'Em negociação') o.stage = 'Negociação';
      if (p.status === 'Proposta enviada') o.stage = 'Proposta enviada';
      if (p.status === 'Sem resposta') o.stage = 'Em contato';
      if (p.status === 'Não rolou') {
        o.stage = 'Perdido';
        o.cadenceStatus = 'completed';
        o.nextDate = '';
        o.nextAction = 'Negociação encerrada';
      }
      entityId = o.id;
      action = 'Fase da conversa atualizada';
      detail = c.name + ' · ' + p.status;
      break;
    }
    case 'interaction.add': {
      const p = z
        .object({
          opportunityId: required,
          kind: z.enum(['contact', 'response', 'warmup', 'note']),
          channel: required,
          date: pastDate,
          note: text.min(1),
          result: z
            .enum([
              'Sem resposta',
              'Respondeu',
              'Reunião marcada',
              'Não contatar',
            ])
            .default('Sem resposta'),
          completeCadence: z.boolean().default(false),
          nextDate: optionalDate,
          nextAction: short.default(''),
        })
        .parse(raw);
      const o = get(s.opportunities, p.opportunityId),
        c = get(s.companies, o.companyId);
      if (c.optOut && p.kind !== 'note')
        throw new DomainError('Contato marcado como Não contatar.');
      if (['Ganho', 'Perdido'].includes(o.stage) && p.kind !== 'note')
        throw new DomainError('Esta oportunidade já foi encerrada.');
      if (
        p.kind === 'contact' &&
        o.attempts >= 5 &&
        o.cadenceStatus === 'completed'
      )
        throw new DomainError(
          'Ciclo encerrado. Reative explicitamente a cadência para novos contatos.',
        );
      s.interactions.unshift({
        id: id(),
        opportunityId: o.id,
        companyId: c.id,
        kind: p.kind,
        channel: p.channel,
        date: p.date,
        note: p.note,
        countsMission: p.kind === 'contact' && c.role === 'Dono / decisor',
        voided: false,
        createdAt: new Date().toISOString(),
      });
      if (p.kind === 'contact') {
        o.attempts++;
        if (o.stage === 'Novo') o.stage = 'Em contato';
        if (!o.conversationStatus) o.conversationStatus = 'Já chamei';
      }
      if (p.result === 'Não contatar') {
        c.optOut = true;
        s.opportunities
          .filter((x) => x.companyId === c.id)
          .forEach((x) => {
            x.cadenceStatus = 'completed';
            x.nextDate = '';
            x.nextAction = 'Não contatar';
          });
      } else if (
        p.kind === 'response' ||
        ['Respondeu', 'Reunião marcada'].includes(p.result)
      ) {
        if (!p.nextDate || !p.nextAction)
          throw new DomainError(
            'Uma resposta precisa de próximo passo e data.',
          );
        o.cadenceStatus = 'paused';
        o.nextAction = p.nextAction;
        o.nextDate = p.nextDate;
        if (p.result === 'Reunião marcada') o.stage = 'Reunião';
        if (
          !['Proposta enviada', 'Em negociação'].includes(o.conversationStatus)
        )
          o.conversationStatus = 'Em negociação';
      } else if (
        p.kind === 'contact' &&
        p.result === 'Sem resposta' &&
        !p.completeCadence
      ) {
        if (['', 'Já chamei', 'Sem resposta'].includes(o.conversationStatus))
          o.conversationStatus = 'Sem resposta';
        const nextAttempt = Math.min(o.attempts, FOLLOW_UPS.length - 1);
        if (o.attempts < FOLLOW_UPS.length) {
          o.nextAction = `Enviar ${FOLLOW_UPS[nextAttempt].name.toLowerCase()}`;
          o.nextDate = businessDays(p.date, [0, 2, 3, 4, 5][nextAttempt]);
        } else {
          o.nextAction = 'Decidir se encerra ou mantém a oportunidade';
          o.nextDate = '';
        }
      } else if (p.completeCadence) {
        if (o.cadenceStatus !== 'active')
          throw new DomainError('A cadência está pausada ou encerrada.');
        if (
          (o.cadenceStep < 2 && p.kind !== 'warmup') ||
          (o.cadenceStep >= 2 && p.kind !== 'contact')
        )
          throw new DomainError(
            'O tipo da interação não corresponde à etapa atual.',
          );
        if (o.cadenceStep >= 2) {
          o.cadenceStatus = 'completed';
          o.conversationStatus = 'Já chamei';
          o.nextAction = 'Acompanhar resposta e avançar a negociação';
          o.nextDate = businessDays(p.date, 2);
        } else {
          o.cadenceStep++;
          o.nextAction = CADENCE[o.cadenceStep].action;
          o.nextDate = businessDays(p.date, CADENCE[o.cadenceStep].days);
        }
      }
      entityId = o.id;
      action =
        p.kind === 'response' ? 'Resposta registrada' : 'Interação registrada';
      detail = c.name + ' · ' + p.channel;
      break;
    }
    case 'demo.toggle': {
      const p = z.object({ enabled: z.boolean() }).parse(raw);
      if (p.enabled === s.demo) {
        action = p.enabled
          ? 'Dados demonstrativos mantidos'
          : 'Dados demonstrativos permanecem ocultos';
        detail = p.enabled ? 'Ativados' : 'Desativados';
        break;
      }
      const demo = seedState();
      const demoSaleIds = new Set(demo.sales.map(x => x.id));
      const demoInvoiceIds = new Set(s.invoices.filter(x => demoSaleIds.has(x.saleId)).map(x => x.id));
      const collections = [
        'companies',
        'opportunities',
        'sales',
        'projects',
        'tasks',
        'invoices',
        'expenses',
        'payments',
        'interactions',
        'attachments',
        'meetings',
      ] as const;
      for (const key of collections) {
        const ids = new Set(demo[key].map((item) => item.id));
        if (!p.enabled && key === 'invoices') demoInvoiceIds.forEach(id => ids.add(id));
        if (!p.enabled && key === 'payments') s.payments.filter(x => demoInvoiceIds.has(x.targetId) || demoSaleIds.has(x.targetId)).forEach(x => ids.add(x.id));
        if (p.enabled) {
          const current = new Set(s[key].map((item) => item.id));
          (s[key] as Array<{ id: string }>).push(
            ...demo[key].filter((item) => !current.has(item.id)),
          );
        } else {
          (s[key] as Array<{ id: string }>) = s[key].filter(
            (item) => !ids.has(item.id),
          ) as Array<{ id: string }>;
        }
      }
      s.audit = s.audit.filter((event) => event.id !== 'seed');
      s.demo = p.enabled;
      action = p.enabled
        ? 'Dados demonstrativos ativados'
        : 'Dados demonstrativos desativados';
      detail = p.enabled
        ? 'Exemplos fictícios adicionados sem alterar seus registros.'
        : 'Exemplos fictícios removidos; registros reais foram preservados.';
      break;
    }
    case 'interaction.void': {
      const p = z.object({ id: required, reason: required }).parse(raw);
      const a = get(s.interactions, p.id);
      if (a.voided) throw new DomainError('Interação já desfeita.');
      a.voided = true;
      const o = get(s.opportunities, a.opportunityId);
      if (a.kind === 'contact') o.attempts = Math.max(0, o.attempts - 1);
      if (o.stage !== 'Ganho') {
        o.cadenceStatus = 'paused';
        o.nextAction = 'Revisar próxima ação após correção';
        o.nextDate = today();
      }
      entityId = a.opportunityId;
      action = 'Interação desfeita';
      detail = p.reason;
      break;
    }
    case 'sale.create': {
      const input = z
        .object({
          companyId: short.optional(),
          customer: companySchema.optional(),
          opportunityId: short.optional(),
        })
        .parse(raw);
      let opportunityId = input.opportunityId;
      if (input.customer && (input.companyId || opportunityId))
        throw new DomainError(
          'Escolha um cliente existente ou cadastre um novo.',
        );
      if (opportunityId) {
        const opportunity = get(s.opportunities, opportunityId);
        if (input.companyId && opportunity.companyId !== input.companyId)
          throw new DomainError('A oportunidade pertence a outro cliente.');
      } else if (input.customer) {
        const company = createLead(s, input.customer);
        const opportunity = s.opportunities.find(
          (o) => o.companyId === company.id,
        )!;
        opportunity.origin = 'direct';
        opportunityId = opportunity.id;
      } else if (input.companyId) {
        const company = get(s.companies, input.companyId);
        if (company.archived)
          throw new DomainError(
            'Reative o cliente antes de registrar uma venda.',
          );
        opportunityId = id();
        s.opportunities.push({
          id: opportunityId,
          companyId: company.id,
          origin: 'direct',
          title: '',
          value: 0,
          stage: 'Novo',
          nextAction: '',
          nextDate: '',
          cadenceStep: 0,
          cadenceStatus: 'inactive',
          attempts: 0,
          conversationStatus: '',
          createdAt: today(),
        });
      } else
        throw new DomainError(
          'Selecione um cliente ou informe os dados do novo cliente.',
        );
      // Client, sale, receivables and production are committed as one command.
      return applyCommand(
        s,
        {
          type: 'sale.close',
          payload: { ...raw, opportunityId },
        },
        actor,
      );
    }
    case 'sale.close': {
      const p = z
        .object({
          productId: required.optional(),
          opportunityId: required,
          title: required,
          value: amount,
          baseValue: amount.optional(),
          additionalItems: z
            .array(z.object({ description: required, amount }))
            .max(30)
            .default([]),
          paymentMethod: z
            .enum([
              'Pix',
              'Transferência',
              'Cartão de crédito',
              'Cartão de débito',
              'Boleto',
              'Dinheiro',
              'Outro',
            ])
            .default('Pix'),
          parentSaleId: short.default(''),
          createProject: z.boolean().default(true),
          firstReceived: z.boolean().default(false),
          receivedAt: optionalDate,
          closedAt: pastDate,
          contract: z.enum(['Pendente', 'Enviado', 'Assinado', 'Dispensado']),
          contractReason: text.default(''),
          scope: text.min(1),
          dueDate: optionalDate,
          installments: z
            .array(z.object({ amount, dueDate: date }))
            .min(1)
            .max(60),
          recurring: z.boolean().default(false),
          recurringAmount: z.number().int().min(0).default(0),
          recurringStart: optionalDate,
          initialCoversRecurring: z.boolean().optional(),
        })
        .parse(raw);
      const o = get(s.opportunities, p.opportunityId);
      if (get(s.companies, o.companyId).archived)
        throw new DomainError(
          'Reative o cliente antes de registrar uma venda.',
        );
      if (p.parentSaleId) {
        const parent = get(s.sales, p.parentSaleId);
        if (parent.companyId !== o.companyId || parent.status !== 'active')
          throw new DomainError(
            'O adicional deve estar vinculado a uma venda ativa do mesmo cliente.',
          );
      }
      const extras = p.additionalItems.reduce(
        (total, item) => total + item.amount,
        0,
      );
      const baseValue = p.baseValue ?? p.value - extras;
      if (baseValue <= 0 || baseValue + extras !== p.value)
        throw new DomainError(
          'O total precisa corresponder ao serviço mais os valores adicionais.',
        );
      if (p.firstReceived) {
        pastDate.parse(p.receivedAt);
        if (p.receivedAt < p.closedAt)
          throw new DomainError(
            'O recebimento não pode ser anterior ao fechamento.',
          );
      }
      if (o.stage === 'Ganho' || s.sales.some((x) => x.opportunityId === o.id))
        throw new DomainError('Esta oportunidade já possui uma venda.', 409);
      if (o.stage === 'Perdido')
        throw new DomainError('Reabra a oportunidade antes de fechar.');
      if (p.installments.reduce((a, x) => a + x.amount, 0) !== p.value)
        throw new DomainError(
          'A soma das parcelas precisa ser igual ao valor da venda.',
        );
      if (p.contract === 'Dispensado' && !p.contractReason)
        throw new DomainError('Justifique a dispensa do contrato.');
      if (p.recurring && (!p.recurringAmount || !p.recurringStart))
        throw new DomainError(
          'Informe o valor mensal e o início da recorrência.',
        );
      const c = get(s.companies, o.companyId),
        saleId = id(),
        projectId = id();
      const product = p.productId ? get(s.products, p.productId) : undefined;
      if (product?.archived) throw new DomainError('Escolha um produto ativo.');
      const workflow = product?.workflow ?? DEFAULT_WORKFLOW;
      const pipeline = pipelines[workflow];
      s.sales.push({
        ...(product && {productId: product.id, productName: product.name, workflow}),
        id: saleId,
        opportunityId: o.id,
        companyId: c.id,
        title: p.title,
        value: p.value,
        baseValue,
        additionalItems: p.additionalItems,
        paymentMethod: p.paymentMethod,
        parentSaleId: p.parentSaleId,
        closedAt: p.closedAt,
        contract: p.contract,
        contractReason: p.contractReason,
        scope: p.scope,
        status: 'active',
        recurring: p.recurring,
        recurringAmount: p.recurring ? p.recurringAmount : 0,
        recurringStart: p.recurring ? p.recurringStart : '',
        initialCoversRecurring: p.initialCoversRecurring,
      });
      if (p.createProject) {
        s.projects.push({
          id: projectId,
          saleId,
          companyId: c.id,
          title: c.name,
          service: p.title,
          workflow,
          stage: pipeline.stages[0],
          condition: 'Ativo',
          conditionReason: '',
          dueDate: p.dueDate,
          originalDueDate: p.dueDate,
          owner: s.settings.owner,
          url: '',
          previewUrl: '',
          briefing: '',
          notes: '',
          approvals: [],
          deliveredAt: '',
        });
        pipeline.tasks.forEach((title) =>
          s.tasks.push({
            source: 'template',
            id: id(),
            projectId,
            title,
            done: false,
            dueDate: p.dueDate,
            required: true,
          }),
        );
      }
      p.installments.forEach((x, i) => {
        const invoiceId = id();
        s.invoices.push({
          id: invoiceId,
          saleId,
          companyId: c.id,
          title:
            p.installments.length === 1
              ? 'À vista'
              : 'Parcela ' + (i + 1) + '/' + p.installments.length,
          ...x,
          cancelled: false,
        });
        if (i === 0 && p.firstReceived)
          s.payments.push({
            id: id(),
            targetId: invoiceId,
            kind: 'income',
            amount: x.amount,
            date: p.receivedAt,
            method: p.paymentMethod,
            account: 'Principal',
            note: 'Recebimento registrado junto com a venda',
            reversalOf: '',
            createdAt: new Date().toISOString(),
          });
      });
      o.stage = 'Ganho';
      o.conversationStatus = 'Cliente fechou';
      o.value = p.value;
      o.title = p.title;
      o.cadenceStatus = 'completed';
      o.nextAction = '';
      o.nextDate = '';
      entityId = saleId;
      action = 'Negócio fechado';
      detail = c.name + ' · ' + p.title;
      break;
    }
    case 'sale.recurrence': {
      const p = z
        .object({
          id: required,
          recurring: z.boolean(),
          recurringAmount: z.number().int().min(0),
          recurringStart: optionalDate,
          initialCoversRecurring: z.boolean().optional(),
          recurringApplyFrom: pastDate.optional(),
        })
        .parse(raw);
      const sale = get(s.sales, p.id);
      if (sale.status !== 'active')
        throw new DomainError('Não é possível editar uma venda cancelada.');
      if (p.recurring && (!p.recurringAmount || !p.recurringStart))
        throw new DomainError(
          'Informe o valor mensal e o início da recorrência.',
        );
      sale.recurring = p.recurring;
      if (p.recurring) {
        sale.recurringEndedAt = undefined;
        sale.recurringEndReason = undefined;
      }
      sale.recurringAmount = p.recurring ? p.recurringAmount : 0;
      sale.recurringStart = p.recurring ? p.recurringStart : '';
      sale.initialCoversRecurring = p.initialCoversRecurring ?? sale.initialCoversRecurring;
      reviseRecurringInvoices(s, sale, (p.recurringApplyFrom || today()).slice(0, 7));
      entityId = sale.id;
      action = 'Recorrência atualizada';
      detail = p.recurring
        ? `${sale.title} · ${p.recurringAmount} centavos por mês`
        : `${sale.title} · sem recorrência`;
      break;
    }
    case 'sale.recurrence.stop': {
      const p = z.object({ id: required, date: pastDate, reason: required }).parse(raw);
      const sale = get(s.sales, p.id);
      if (sale.status !== 'active' || !sale.recurring)
        throw new DomainError('Esta recorrência já está encerrada.');
      sale.recurring = false;
      sale.recurringEndedAt = p.date;
      sale.recurringEndReason = p.reason;
      for (const invoice of s.invoices.filter(i => i.saleId === sale.id && i.kind === 'recurrence')) {
        if (invoice.dueDate >= p.date && !invoice.deletedAt && netPayments(s, invoice.id) === 0)
          invoice.cancelled = true;
      }
      entityId = sale.id;
      action = 'Recorrência encerrada';
      detail = `${sale.title} · ${p.date} · ${p.reason}. Recebimentos e débitos anteriores preservados.`;
      break;
    }
    case 'meeting.save': {
      const p = z
        .object({
          id: short.optional(),
          companyId: short.default(''),
          title: required,
          date,
          startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
          endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
          location: text.default(''),
          notes: text.default(''),
          status: z.enum(['Agendada', 'Concluída', 'Cancelada']),
        })
        .parse(raw);
      if (p.endTime <= p.startTime)
        throw new DomainError('O término precisa ser posterior ao início.');
      if (p.companyId) get(s.companies, p.companyId);
      if (p.id) {
        const meeting = get(s.meetings, p.id);
        Object.assign(meeting, p);
        entityId = meeting.id;
      } else {
        entityId = id();
        s.meetings.push({
          ...p,
          id: entityId,
          createdAt: new Date().toISOString(),
        });
      }
      action = p.id ? 'Agendamento atualizado' : 'Novo agendamento';
      detail = `${p.title} · ${p.date} às ${p.startTime}`;
      break;
    }
    case 'sale.contract': {
      const p = z
        .object({
          id: required,
          contract: z.enum(['Pendente', 'Enviado', 'Assinado', 'Dispensado']),
          reason: text.default(''),
        })
        .parse(raw);
      if (p.contract === 'Dispensado' && !p.reason)
        throw new DomainError('Justifique a dispensa do contrato.');
      const sale = get(s.sales, p.id);
      sale.contract = p.contract;
      sale.contractReason = p.reason;
      entityId = sale.id;
      action = 'Contrato atualizado';
      detail = p.contract;
      break;
    }
    case 'sale.cancel': {
      const p = z
        .object({
          id: required,
          reason: required,
          date: pastDate,
          refund: z.number().int().min(0),
          decision: z.enum(['reter', 'devolver']),
        })
        .parse(raw);
      const sale = get(s.sales, p.id);
      if (sale.status === 'cancelled')
        throw new DomainError('Venda já cancelada.');
      const received = s.invoices
        .filter((i) => i.saleId === sale.id)
        .reduce((a, i) => a + netPayments(s, i.id), 0);
      if (p.refund > received)
        throw new DomainError('Devolução maior que o valor recebido.');
      if (p.decision === 'reter' && p.refund !== 0)
        throw new DomainError('Retenção deve ter devolução zero.');
      sale.status = 'cancelled';
      sale.cancelDate = p.date;
      sale.cancelReason = p.reason;
      sale.cancelAdjustment = Math.max(0, sale.value - (received - p.refund));
      s.invoices
        .filter((i) => i.saleId === sale.id)
        .forEach((i) => {
          i.cancelled = true;
        });
      const project = s.projects.find((p) => p.saleId === sale.id);
      if (project) {
        project.condition = 'Cancelado';
        project.conditionReason = p.reason;
      }
      if (p.refund)
        s.payments.push({
          id: id(),
          targetId: sale.id,
          kind: 'refund',
          amount: p.refund,
          date: p.date,
          method: 'Devolução',
          account: 'Principal',
          note: p.reason,
          reversalOf: '',
          createdAt: new Date().toISOString(),
        });
      entityId = sale.id;
      action = 'Venda cancelada';
      detail = p.reason;
      break;
    }
    case 'project.save': {
      const {productId, ...p} = z
        .object({
          productId: required.optional(),
          id: required,
          stage: z.enum(PROJECT_STAGE_OPTIONS),
          title: required.optional(),
          service: required.optional(),
          condition: z.enum(['Ativo', 'Bloqueado', 'Pausado']),
          conditionReason: text.default(''),
          dueDate: optionalDate,
          owner: required,
          url: short.default(''),
          previewUrl: short.default(''),
          briefing: text.default(''),
          notes: text.default(''),
          approvals: z.array(
            z.enum(['briefing', 'design', 'review', 'publish']),
          ),
          reason: text.default(''),
        })
        .parse(raw);
      const project = get(s.projects, p.id),
        sale = get(s.sales, project.saleId);
      if (sale.status !== 'active')
        throw new DomainError(
          'Projeto de venda cancelada não pode voltar à produção.',
        );
      const oldStage = project.stage;
      const oldWorkflow = workflowOf(project);
      const oldService = project.service;
      changeSaleProduct(s, sale, productId, actor);
      if (oldWorkflow !== workflowOf(project)) {
        if (p.stage === oldStage) p.stage = project.stage;
        p.approvals = [];
      }
      if (p.service === oldService) p.service = project.service;
      if (project.dueDate !== p.dueDate && !p.reason)
        throw new DomainError('Informe o motivo da mudança de prazo.');
      if (p.condition !== 'Ativo' && !p.conditionReason)
        throw new DomainError('Informe o motivo do bloqueio ou pausa.');
      const pipeline = pipelineOf(project);
      const website = workflowOf(project) === DEFAULT_WORKFLOW;
      const index = pipeline.stages.indexOf(p.stage);
      const prior = pipeline.stages.indexOf(project.stage);
      if (index < 0) throw new DomainError('Esta etapa não pertence à esteira do projeto.');
      if (index > prior) {
        if (
          s.settings.requireContract &&
          !['Assinado', 'Dispensado'].includes(sale.contract)
        )
          throw new DomainError(
            'Assine ou dispense o contrato antes de avançar.',
          );
        const first = s.invoices.find((x) => x.saleId === sale.id);
        if (s.settings.requireDeposit && first && balance(s, first) > 0)
          throw new DomainError('Registre a entrada antes de avançar.');
        if (website && index >= 2 && !p.approvals.includes('briefing'))
          throw new DomainError(
            'Confirme o briefing e os materiais antes de avançar.',
          );
        if (website && index >= 3 && !p.approvals.includes('design'))
          throw new DomainError('Registre a aprovação do design.');
        if (website && index >= 5 && !p.approvals.includes('review'))
          throw new DomainError('Registre o aceite da revisão do cliente.');
        if (p.stage === 'Entregue') {
          if (website && (!p.approvals.includes('publish') || !safeUrl(p.url)))
            throw new DomainError(
              'A entrega exige publicação aprovada e URL final válida.',
            );
          if (
            s.tasks.some(
              (t) => t.projectId === project.id && t.required && !t.done,
            )
          )
            throw new DomainError(
              'Conclua as tarefas obrigatórias antes de entregar.',
            );
        }
      }
      if (project.stage === 'Entregue' && p.stage !== 'Entregue' && !p.reason)
        throw new DomainError('Informe o motivo da reabertura.');
      if (p.url && !safeUrl(p.url))
        throw new DomainError('URL final inválida.');
      if (p.previewUrl && !safeUrl(p.previewUrl))
        throw new DomainError('URL de prévia inválida.');
      Object.assign(project, p);
      project.url = safeUrl(p.url);
      project.previewUrl = safeUrl(p.previewUrl);
      project.deliveredAt = p.stage === 'Entregue' ? project.deliveredAt || today() : '';
      entityId = project.id;
      action = 'Projeto atualizado';
      detail = stageLabel(project) + (p.reason ? ' · ' + p.reason : '');
      break;
    }
    case 'task.save': {
      const p = z
        .object({
          id: short.optional(),
          projectId: required,
          title: required,
          dueDate: optionalDate,
          required: z.boolean().default(true),
        })
        .parse(raw);
      const project = get(s.projects, p.projectId);
      if (project.stage === 'Entregue' || project.condition === 'Cancelado')
        throw new DomainError('Reabra o projeto antes de alterar tarefas.');
      if (p.id) {
        const t = get(s.tasks, p.id);
        if (t.projectId !== p.projectId)
          throw new DomainError('Tarefa não pertence ao projeto.');
        Object.assign(t, p, {source: 'manual'});
      } else s.tasks.push({ ...p, id: id(), done: false, source: 'manual' });
      entityId = p.projectId;
      action = 'Tarefa salva';
      detail = p.title;
      break;
    }
    case 'task.toggle': {
      const p = z.object({ id: required, done: z.boolean() }).parse(raw);
      const task = get(s.tasks, p.id),
        project = get(s.projects, task.projectId);
      if (project.stage === 'Entregue' || project.condition === 'Cancelado')
        throw new DomainError('Reabra o projeto antes de alterar tarefas.');
      task.done = p.done;
      entityId = task.projectId;
      action = p.done ? 'Tarefa concluída' : 'Tarefa reaberta';
      detail = task.title;
      break;
    }
    case 'expense.save': {
      const p = z
        .object({
          title: required,
          amount,
          dueDate: date,
          category: required,
          projectId: short.default(''),
        })
        .parse(raw);
      if (p.projectId) get(s.projects, p.projectId);
      s.expenses.push({ ...p, id: id(), cancelled: false });
      action = 'Despesa cadastrada';
      detail = p.title;
      break;
    }
    case 'payment.update': {
      const p = z.object({ id: required, amount, date: pastDate, method: required, account: required, note: text.default('') }).parse(raw);
      const payment = get(s.payments, p.id);
      if (payment.deletedAt || payment.reversalOf || s.payments.some(x => !x.deletedAt && x.reversalOf === payment.id))
        throw new DomainError('Movimentos estornados não podem ser editados. Edite um lançamento sem estorno.');
      if (payment.kind === 'income' || payment.kind === 'expense') {
        const target = payment.kind === 'income' ? get(s.invoices, payment.targetId) : get(s.expenses, payment.targetId);
        if (netPayments(s, target.id) - payment.amount + p.amount > target.amount)
          throw new DomainError('O valor supera o saldo disponível do título.');
      }
      const old = payment.amount;
      Object.assign(payment, p);
      refreshCancellationAdjustment(s, payment);
      entityId = payment.targetId || payment.id;
      action = 'Movimentação editada';
      detail = `Valor ${old} → ${p.amount} centavos · data ${p.date} · ${p.note}`;
      break;
    }
    case 'invoice.update': {
      const p = z.object({ id: required, title: required, amount, dueDate: date }).parse(raw);
      const invoice = get(s.invoices, p.id);
      if (invoice.deletedAt) throw new DomainError('Esta cobrança foi excluída.');
      if (p.amount < netPayments(s, invoice.id)) throw new DomainError('O valor não pode ficar abaixo do que já foi recebido.');
      const delta = p.amount - invoice.amount;
      if (invoice.kind !== 'recurrence') {
        const sale = get(s.sales, invoice.saleId);
        const extras = (sale.additionalItems || []).reduce((n, x) => n + x.amount, 0);
        if (sale.value + delta <= extras) throw new DomainError('O serviço deve manter um valor positivo além dos adicionais.');
        sale.value += delta;
        sale.baseValue = sale.value - extras;
        if (sale.status === 'cancelled') sale.cancelAdjustment = (sale.cancelAdjustment || 0) + delta;
        get(s.opportunities, sale.opportunityId).value = sale.value;
      }
      Object.assign(invoice, p);
      entityId = invoice.saleId;
      action = 'Cobrança editada';
      detail = p.title + ' · ' + p.dueDate;
      break;
    }
    case 'expense.update': {
      const p = z.object({ id: required, title: required, amount, dueDate: date, category: required }).parse(raw);
      const expense = get(s.expenses, p.id);
      if (expense.deletedAt) throw new DomainError('Esta despesa foi excluída.');
      if (p.amount < netPayments(s, p.id)) throw new DomainError('O valor não pode ficar abaixo do que já foi pago.');
      Object.assign(expense, p);
      entityId = expense.id;
      action = 'Despesa editada';
      detail = p.title + ' · ' + p.dueDate;
      break;
    }
    case 'financial.delete': {
      const p = z.object({ id: required, entity: z.enum(['payment', 'invoice', 'expense']), reason: required }).parse(raw);
      const deletedAt = new Date().toISOString();
      if (p.entity === 'payment') {
        const payment = get(s.payments, p.id);
        if (payment.deletedAt) throw new DomainError('Este movimento já foi excluído.');
        if (payment.reversalOf) throw new DomainError('Exclua o movimento original para remover também o estorno vinculado.');
        payment.deletedAt = deletedAt;
        s.payments.filter(x => x.reversalOf === payment.id).forEach(x => { x.deletedAt = deletedAt; });
        refreshCancellationAdjustment(s, payment);
        entityId = payment.targetId || payment.id;
      } else {
        const target = p.entity === 'invoice' ? get(s.invoices, p.id) : get(s.expenses, p.id);
        if (target.deletedAt) throw new DomainError('Este título já foi excluído.');
        target.deletedAt = deletedAt;
        entityId = target.id;
      }
      action = 'Lançamento excluído do financeiro';
      detail = p.entity + ' · ' + p.id + ' · ' + p.reason;
      break;
    }
    case 'payment.add': {
      const p = z
        .object({
          targetId: required,
          kind: z.enum(['income', 'expense']),
          amount,
          date: pastDate,
          method: required,
          account: required,
          note: text.default(''),
          fee: z.number().int().min(0).default(0),
        })
        .parse(raw);
      const target =
        p.kind === 'income'
          ? get(s.invoices, p.targetId)
          : get(s.expenses, p.targetId);
      if (target.cancelled || target.deletedAt) throw new DomainError('Título cancelado ou excluído.');
      if (p.amount > balance(s, target))
        throw new DomainError(
          'O pagamento não pode ser maior que o saldo aberto.',
        );
      if (p.fee > p.amount || (p.kind === 'expense' && p.fee))
        throw new DomainError('Taxa inválida para este pagamento.');
      s.payments.push({
        ...p,
        id: id(),
        reversalOf: '',
        createdAt: new Date().toISOString(),
      });
      if (p.fee) {
        const expenseId = id();
        s.expenses.push({
          id: expenseId,
          title: 'Taxa de recebimento',
          amount: p.fee,
          dueDate: p.date,
          category: 'Taxas',
          projectId: '',
          cancelled: false,
        });
        s.payments.push({
          id: id(),
          targetId: expenseId,
          kind: 'expense',
          amount: p.fee,
          date: p.date,
          method: p.method,
          account: p.account,
          note: 'Taxa vinculada ao recebimento ' + p.targetId,
          reversalOf: '',
          createdAt: new Date().toISOString(),
        });
      }
      entityId = p.targetId;
      action = p.kind === 'income' ? 'Recebimento registrado' : 'Despesa paga';
      detail = target.title;
      break;
    }
    case 'payment.reverse': {
      const p = z
        .object({ id: required, reason: required, date: pastDate })
        .parse(raw);
      const payment = get(s.payments, p.id);
      if (payment.deletedAt) throw new DomainError('Este movimento foi excluído.');
      if (payment.kind === 'refund')
        throw new DomainError(
          'A devolução de cancelamento não pode ser desfeita isoladamente.',
        );
      if (
        payment.reversalOf ||
        s.payments.some((x) => x.reversalOf === payment.id)
      )
        throw new DomainError(
          'Este movimento já é um estorno ou já foi estornado.',
        );
      if (p.date < payment.date)
        throw new DomainError('O estorno não pode ser anterior ao pagamento.');
      if (payment.kind === 'income') {
        const invoice = get(s.invoices, payment.targetId);
        if (invoice.cancelled)
          throw new DomainError(
            'Não é possível estornar isoladamente uma baixa de venda cancelada.',
          );
      }
      s.payments.push({
        ...payment,
        id: id(),
        date: p.date,
        note: p.reason,
        reversalOf: payment.id,
        createdAt: new Date().toISOString(),
      });
      entityId = payment.targetId;
      action = 'Movimentação estornada';
      detail = p.reason;
      break;
    }
    case 'invoice.reschedule': {
      const p = z.object({ id: required, date, reason: required }).parse(raw);
      const invoice = get(s.invoices, p.id);
      if (balance(s, invoice) === 0)
        throw new DomainError('Somente títulos abertos podem ser reagendados.');
      detail = invoice.dueDate + ' → ' + p.date + ' · ' + p.reason;
      invoice.dueDate = p.date;
      entityId = invoice.id;
      action = 'Vencimento reagendado';
      break;
    }
    case 'cash.reconcile-withdrawals': {
      const p = z.object({ toolsAmount: z.number().int().min(0), expectedCash: z.number().int().positive(), date: pastDate,
        account: required, confirmation: z.literal('REGISTRAR RETIRADAS') }).parse(raw);
      const available = cash(s);
      if (available <= 0) throw new DomainError('O caixa já está zerado ou negativo. Nenhuma retirada foi registrada.');
      if (available !== p.expectedCash) throw new DomainError('O saldo mudou. Atualize a conciliação antes de registrar as retiradas.', 409);
      if (p.toolsAmount > available) throw new DomainError('O gasto com ferramentas não pode ultrapassar o saldo a conciliar.');
      const now = new Date().toISOString();
      if (p.toolsAmount) {
        const expenseId = id();
        s.expenses.push({ id: expenseId, title: 'Ferramentas pagas · conciliação do gestor', category: 'Ferramentas',
          amount: p.toolsAmount, dueDate: p.date, projectId: '', cancelled: false });
        s.payments.push({ id: id(), targetId: expenseId, kind: 'expense', amount: p.toolsAmount, date: p.date,
          method: 'Conciliação', account: p.account, note: 'Gasto histórico informado pelo gestor; registrado na data da conciliação.',
          reversalOf: '', createdAt: now });
      }
      const withdrawal = available - p.toolsAmount;
      if (withdrawal) s.payments.push({ id: id(), targetId: 'cash', kind: 'withdrawal', amount: withdrawal, date: p.date,
        method: 'Conciliação', account: p.account, note: 'Retirada pessoal histórica informada pelo gestor; registro contábil, sem transferência bancária.',
        reversalOf: '', createdAt: now });
      action = 'Caixa conciliado com retiradas históricas';
      detail = `${p.toolsAmount} centavos em ferramentas; ${withdrawal} centavos em retirada pessoal; saldo final zero.`;
      break;
    }
    case 'cash.add': {
      const p = z
        .object({
          kind: z.enum(['opening', 'contribution', 'withdrawal']),
          amount,
          date: pastDate,
          account: required,
          note: required,
        })
        .parse(raw);
      if (
        p.kind === 'opening' &&
        s.payments.some(
          (x) =>
            x.kind === 'opening' &&
            x.account === p.account &&
            !s.payments.some((r) => r.reversalOf === x.id),
        )
      )
        throw new DomainError(
          'Esta conta já tem saldo inicial. Use aporte ou estorne o saldo anterior.',
        );
      s.payments.push({
        ...p,
        id: id(),
        targetId: 'cash',
        method: 'Manual',
        reversalOf: '',
        createdAt: new Date().toISOString(),
      });
      action = 'Movimento de caixa';
      detail = p.note;
      break;
    }
    case 'structure.save': {
      const p = z
        .object({
          id: short.optional(),
          title: required,
          description: text,
          status: z.enum([
            'Pendente',
            'Em melhoria',
            'Aprovado',
            'Não se aplica',
          ]),
          url: short.default(''),
          nextReview: optionalDate,
        })
        .parse(raw);
      if (p.url && !safeUrl(p.url)) throw new DomainError('Link inválido.');
      const item = {
        ...p,
        url: safeUrl(p.url),
        reviewedAt: today(),
        nextReview: p.nextReview || addDays(today(), 30),
      };
      if (p.id) Object.assign(get(s.structure, p.id), item);
      else s.structure.push({ ...item, id: id() });
      action = 'Estrutura revisada';
      detail = p.title + ' · ' + p.status;
      break;
    }
    case 'template.save': {
      const p = z
        .object({
          id: short.optional(),
          title: required,
          channel: required,
          niche: required,
          body: text.min(1),
        })
        .parse(raw);
      if (p.id) Object.assign(get(s.templates, p.id), p);
      else s.templates.push({ ...p, id: id() });
      action = 'Modelo salvo';
      detail = p.title;
      break;
    }
    case 'salesScript.save': {
      const p = z
        .object({
          id: short.optional(),
          method: z.enum(['Mockup', 'Consultivo']),
          phase: required,
          stage: z.number().int().min(1).max(12),
          title: required,
          whenToUse: text.default(''),
          trigger: text.default(''),
          tip: text.default(''),
          media: short.default('Texto puro'),
          variables: z.array(short).max(20).optional(),
          body: text.min(1),
          color: z.enum(SALES_SCRIPT_COLORS),
        })
        .parse(raw);
      const variables =
        p.variables && p.variables.length
          ? p.variables
          : [...p.body.matchAll(/\[([^\]]+)\]/g)]
              .map((match) => `[${match[1]}]`)
              .filter((value, index, list) => list.indexOf(value) === index);
      if (p.id) {
        const current = get(s.salesScripts, p.id);
        Object.assign(current, {
          ...p,
          variables,
          source: current.source,
          deletedAt: undefined,
        });
      } else {
        s.salesScripts.push({
          ...p,
          id: id(),
          variables,
          source: 'custom',
        });
      }
      action = 'Script salvo';
      detail = p.title;
      break;
    }
    case 'salesScript.delete': {
      const p = z.object({ id: required }).parse(raw);
      const current = get(s.salesScripts, p.id);
      if (current.source === 'catalog') current.deletedAt = new Date().toISOString();
      else s.salesScripts = s.salesScripts.filter((item) => item.id !== p.id);
      action = 'Script excluído';
      detail = current.title;
      entityId = p.id;
      break;
    }
    case 'settings.save': {
      const p = z
        .object({
          companyName: required,
          owner: required,
          profileEmail: short.refine(v => !v || z.email().safeParse(v).success, 'E-mail de contato inválido.').default(s.settings.profileEmail || ''),
          profilePhone: short.default(s.settings.profilePhone || ''),
          companyDocument: short.default(s.settings.companyDocument || ''),
          companyWebsite: z.string().trim().max(2048).refine(v => !v || !!safeUrl(v), 'Site da empresa inválido.').default(s.settings.companyWebsite || ''),
          profilePhotoKey: z.string().max(240).default(s.settings.profilePhotoKey || ''),
          calendarId: z.string().trim().max(320).default(s.settings.calendarId || ''),
          dailyGoal: z.number().int().min(1).max(100),
          monthlyGoal: z.number().int().min(0).max(1000000000),
          requireContract: z.boolean(),
          requireDeposit: z.boolean(),
        })
        .parse(raw);
      s.settings = { ...s.settings, ...p };
      action = 'Preferências atualizadas';
      detail = p.companyName;
      break;
    }
    case 'maps.import': {
      const p = z.object({
        places: z.array(mapsPlaceSchema).min(1).max(200),
        niche: short.default(''),
        region: short.default(''),
      }).parse(raw);
      let added = 0, skipped = 0;
      for (const place of p.places) {
        if (findMapsDuplicate(place, s.companies)) { skipped++; continue; }
        const notes = [
          'Google Maps ID: ' + (place.placeId || place.id),
          place.address ? 'Endereço: ' + place.address : '',
          place.rating !== null ? `Avaliação: ${place.rating}/5 (${place.reviews} avaliações)` : '',
          place.mapsUrl,
          place.website.length > 200 ? 'Site: ' + place.website : '',
        ].filter(Boolean).join('\n').slice(0, 4000);
        const company = createLead(s, companySchema.parse({
          name: place.name, niche: p.niche || place.category || 'Outros',
          city: p.region || place.address.slice(0, 200), phone: normalizeMapsPhone(place.phone),
          email: place.emails.find(email => z.email().safeParse(email).success) || '',
          website: place.website.length <= 200 ? place.website : '', source: 'Google Maps', notes,
        }));
        const opportunity = s.opportunities.find(item => item.companyId === company.id);
        if (opportunity) opportunity.origin = 'maps';
        added++;
      }
      action = 'Captação Google Maps importada';
      detail = `${added} cadastros adicionados; ${skipped} já existentes preservados`;
      break;
    }
    case 'leads.import': {
      const p = z
        .object({ rows: z.array(companySchema).min(1).max(500) })
        .parse(raw);
      for (const row of p.rows) createLead(s, row);
      action = 'Leads importados';
      detail = p.rows.length + ' cadastros adicionados';
      break;
    }
    case 'attachment.add': {
      const p = z
        .object({
          id: required,
          entityId: required,
          name: required,
          type: required,
          size: z.number().int().positive().max(10485760),
        })
        .parse(raw);
      if (
        ![
          ...s.companies,
          ...s.projects,
          ...s.sales,
          ...s.invoices,
          ...s.expenses,
        ].some((x) => x.id === p.entityId)
      )
        throw new DomainError('Registro do anexo não encontrado.');
      s.attachments.push({ ...p, date: new Date().toISOString() });
      entityId = p.entityId;
      action = 'Arquivo anexado';
      detail = p.name;
      break;
    }
    case 'demo.clear': {
      const p = z
        .object({ confirmation: z.literal('COMEÇAR DO ZERO') })
        .parse(raw);
      if (!s.demo)
        throw new DomainError(
          'Esta operação só pode limpar os dados de demonstração.',
        );
      s = emptyState();
      s.settings = original.settings;
      detail = p.confirmation;
      action = 'Workspace iniciado sem exemplos';
      break;
    }
    default:
      throw new DomainError('Operação não reconhecida.');
  }
  record(s, action, detail, entityId, actor);
  materializeRecurringInvoices(s);
  materializeFixedExpenses(s);
  assertIntegrity(s);
  return s;
}

export function assertIntegrity(s: AppState) {
  const arrays = [
    s.companies,
    s.opportunities,
    s.products,
    s.sales,
    s.projects,
    s.tasks,
    s.invoices,
    s.expenses,
    s.payments,
    s.interactions,
    s.structure,
    s.templates,
    s.attachments,
    s.meetings,
    s.personalProjects,
    s.estimates,
    s.portfolio,
    s.salesScripts,
  ];
  for (const array of arrays) {
    if (new Set(array.map((x) => x.id)).size !== array.length)
      throw new DomainError('Registro duplicado.');
  }
  const saleOpp = new Set<string>(),
    projectSales = new Set<string>();
  for (const o of s.opportunities) get(s.companies, o.companyId);
  for (const meeting of s.meetings)
    if (meeting.companyId) get(s.companies, meeting.companyId);
  for (const sale of s.sales) {
    const o = get(s.opportunities, sale.opportunityId);
    if (
      o.stage !== 'Ganho' ||
      o.companyId !== sale.companyId ||
      saleOpp.has(o.id)
    )
      throw new DomainError('Vínculo de venda inválido.');
    saleOpp.add(o.id);
    const total = s.invoices
      .filter((x) => x.saleId === sale.id && x.kind !== 'recurrence')
      .reduce((a, x) => a + x.amount, 0);
    if (total !== sale.value)
      throw new DomainError('As parcelas não correspondem à venda.');
  }
  for (const project of s.projects) {
    const sale = get(s.sales, project.saleId);
    if (sale.companyId !== project.companyId || projectSales.has(sale.id))
      throw new DomainError('Vínculo de projeto inválido.');
    projectSales.add(sale.id);
    if (sale.status === 'cancelled' && project.condition !== 'Cancelado')
      throw new DomainError(
        'Projeto de venda cancelada precisa ser cancelado.',
      );
  }
  for (const task of s.tasks) get(s.projects, task.projectId);
  for (const invoice of s.invoices) {
    const sale = get(s.sales, invoice.saleId);
    if (invoice.companyId !== sale.companyId)
      throw new DomainError('Cliente do título inválido.');
    const paid = netPayments(s, invoice.id);
    if (paid < 0 || paid > invoice.amount)
      throw new DomainError('Saldo de título inconsistente.');
  }
  for (const expense of s.expenses) {
    const paid = netPayments(s, expense.id);
    if (paid < 0 || paid > expense.amount)
      throw new DomainError('Saldo de despesa inconsistente.');
  }
  for (const payment of s.payments) {
    if (!Number.isSafeInteger(payment.amount) || payment.amount <= 0)
      throw new DomainError('Valor monetário inválido.');
    if (payment.kind === 'income') get(s.invoices, payment.targetId);
    if (payment.kind === 'expense') get(s.expenses, payment.targetId);
    if (payment.reversalOf) get(s.payments, payment.reversalOf);
  }
}

export function equalInstallments(value: number, count: number, first: string) {
  if (
    !Number.isSafeInteger(value) ||
    value <= 0 ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 60 ||
    value < count
  )
    throw new DomainError('Valor ou número de parcelas inválido.');
  date.parse(first);
  const each = Math.floor(value / count);
  return Array.from({ length: count }, (_, i) => ({
    amount: i === count - 1 ? value - each * (count - 1) : each,
    dueDate: monthDate(first, i),
  }));
}
