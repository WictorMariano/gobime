import { z } from 'zod';
import type { AppState, EstimateInput, PortfolioEntry } from './types.ts';
const moneyInput = z.number().int().min(0).max(1000000000);
export const estimateSchema = z
  .object({
    title: z.string().trim().min(1, 'Dê um nome ao orçamento.').max(200),
    hourlyRate: z
      .number()
      .int()
      .positive('Informe um valor por hora maior que zero.')
      .max(100000000),
    items: z
      .array(
        z.object({
          label: z.string().trim().min(1).max(200),
          hours: z.number().min(0).max(10000),
        }),
      )
      .min(1)
      .max(30),
    expenses: moneyInput,
    contingencyPercent: z.number().min(0).max(100),
    taxPercent: z.number().min(0).max(99),
    marginPercent: z.number().min(0).max(99),
    installments: z.number().int().min(1).max(60),
    recurringAmount: moneyInput,
    notes: z.string().max(4000).default(''),
  })
  .refine(
    (p) => p.taxPercent + p.marginPercent < 100,
    'Taxas e margem somadas precisam ser menores que 100%.',
  )
  .refine(
    (p) => p.items.some((i) => i.hours > 0),
    'Informe as horas estimadas do projeto.',
  );

export function calculateEstimate(raw: EstimateInput) {
  const input = estimateSchema.parse(raw);
  const hours = input.items.reduce((n, item) => n + item.hours, 0);
  const labor = Math.round(hours * input.hourlyRate);
  const costs = labor + input.expenses;
  const contingency = Math.round((costs * input.contingencyPercent) / 100);
  const protectedCosts = costs + contingency;
  const price = Math.ceil(
    protectedCosts / (1 - (input.taxPercent + input.marginPercent) / 100),
  );
  if (!Number.isSafeInteger(price) || price > 1000000000)
    throw new Error('O orçamento ultrapassa o limite permitido.');
  if (price < input.installments)
    throw new Error(
      'O preço precisa comportar pelo menos R$ 0,01 por parcela.',
    );
  const taxes = Math.round((price * input.taxPercent) / 100);
  const margin = price - protectedCosts - taxes;
  return { hours, labor, costs, contingency, price, taxes, margin };
}

// Completed work enters the portfolio automatically; metadata does not change accounting.
export function portfolioEntries(state: AppState): PortfolioEntry[] {
  const records = state.portfolio || [];
  const client = state.projects
    .filter(
      (p) =>
        p.stage === 'Entregue' &&
        p.condition !== 'Cancelado' &&
        state.sales.find((s) => s.id === p.saleId)?.status === 'active',
    )
    .map((p) => {
      const saved = records.find(
        (r) => r.source === 'client' && r.sourceId === p.id,
      );
      return (
        saved || {
          id: '',
          source: 'client' as const,
          sourceId: p.id,
          title: p.title,
          description: p.service,
          url: p.url,
          chargedAmount:
            state.sales.find((sale) => sale.id === p.saleId)?.value || 0,
          hoursSpent: null,
          completedAt: p.deliveredAt,
        }
      );
    });
  const personal = (state.personalProjects || [])
    .filter((p) => p.stage === 'Concluído' && !p.deletedAt)
    .map((p) => {
      return (
        records.find((r) => r.source === 'personal' && r.sourceId === p.id) || {
          id: '',
          source: 'personal' as const,
          sourceId: p.id,
          title: p.title,
          description: p.description,
          url: p.url,
          chargedAmount: 0,
          hoursSpent: null,
          completedAt: p.completedAt,
        }
      );
    });
  return [
    ...client,
    ...personal,
    ...records.filter((r) => r.source === 'manual'),
  ].sort((a, b) => b.completedAt.localeCompare(a.completedAt));
}
