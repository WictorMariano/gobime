import type { AppState, Expense, Invoice, Payment, Project } from './types.ts';
import { DEFAULT_WORKFLOW, pipelineOf, workflowOf } from './products.ts';
export function projectMoveBlockers(s: AppState, p: Project, stage: string) {
  const { stages } = pipelineOf(p);
  const website = workflowOf(p) === DEFAULT_WORKFLOW;
  const reasons: string[] = [],
    next = stages.indexOf(stage as Project['stage']),
    prior = stages.indexOf(p.stage),
    sale = s.sales.find((x) => x.id === p.saleId);
  if (!sale || sale.status !== 'active')
    return ['A venda deste projeto está cancelada.'];
  if (next < 0) return ['Selecione uma etapa válida.'];
  if (next <= prior) return reasons;
  if (
    s.settings.requireContract &&
    !['Assinado', 'Dispensado'].includes(sale.contract)
  )
    reasons.push('O contrato ainda não foi assinado ou dispensado.');
  const entry = s.invoices.find((x) => x.saleId === sale.id);
  if (s.settings.requireDeposit && entry && balance(s, entry) > 0)
    reasons.push('A primeira parcela ainda tem saldo aberto.');
  if (website && next >= 2 && !p.approvals.includes('briefing'))
    reasons.push('Confirme o recebimento do briefing e dos materiais.');
  if (website && next >= 3 && !p.approvals.includes('design'))
    reasons.push('Registre a aprovação do design pelo cliente.');
  if (website && next >= 5 && !p.approvals.includes('review'))
    reasons.push('Registre o aceite da revisão do cliente.');
  if (stage === 'Entregue') {
    if (website && !p.approvals.includes('publish'))
      reasons.push('Confirme a autorização de publicação.');
    if (website && !safeUrl(p.url)) reasons.push('Adicione a URL final do site.');
    const pending = s.tasks.filter(
      (t) => t.projectId === p.id && t.required && !t.done,
    ).length;
    if (pending)
      reasons.push(
        `Conclua ${pending} tarefa(s) obrigatória(s) antes da entrega.`,
      );
  }
  return reasons;
}
export const money = (v: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 2,
  }).format((v || 0) / 100);
export const moneyShort = (v: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format((v || 0) / 100);
export const today = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
export const fmtDate = (v: string) =>
  v
    ? new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' })
        .format(new Date(v.slice(0, 10) + 'T12:00:00Z'))
        .replace('.', '')
    : 'A definir';
export const fullDate = (v: string) =>
  v ? v.slice(0, 10).split('-').reverse().join('/') : 'A definir';
export const initials = (v: string) =>
  v
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0])
    .join('')
    .toUpperCase();
export function addDays(date: string, n: number) {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function businessDays(date: string, n: number) {
  let result = date;
  for (let i = 0; i < n;) {
    result = addDays(result, 1);
    if (![0, 6].includes(new Date(result + 'T12:00:00Z').getUTCDay())) i++;
  }
  return result;
}
export function monthDate(date: string, n: number) {
  const d = new Date(date + 'T12:00:00Z'),
    day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
  ).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d.toISOString().slice(0, 10);
}
export const cents = (v: string | number) =>
  Math.round(Number(typeof v === 'string' ? v.replace(',', '.') : v) * 100);
export function netPayments(s: AppState, targetId: string) {
  return s.payments
    .filter(
      (p) => !p.deletedAt && p.targetId === targetId && ['income', 'expense'].includes(p.kind),
    )
    .reduce((sum, p) => sum + (p.reversalOf ? -p.amount : p.amount), 0);
}
export const balance = (s: AppState, t: Invoice | Expense) =>
  t.cancelled || t.deletedAt ? 0 : Math.max(0, t.amount - netPayments(s, t.id));
export const paymentSign = (p: Payment) =>
  (['income', 'opening', 'contribution'].includes(p.kind) ? 1 : -1) *
  (p.reversalOf ? -1 : 1);
export const cash = (s: AppState) =>
  s.payments.filter(p => !p.deletedAt).reduce((n, p) => n + paymentSign(p) * p.amount, 0);
export function progress(s: AppState, p: Project) {
  if (p.condition === 'Cancelado') return 0;
  if (p.stage === 'Entregue') return 100;
  const t = s.tasks.filter((t) => t.projectId === p.id);
  return t.length
    ? Math.round((t.filter((x) => x.done).length / t.length) * 100)
    : 0;
}
export function missionCount(s: AppState, date = today()) {
  return new Set(
    s.interactions
      .filter((x) => x.date === date && x.countsMission && !x.voided)
      .map((x) => x.companyId),
  ).size;
}
export function stats(s: AppState, month = today().slice(0, 7)) {
  const monthPayments = s.payments.filter((p) => !p.deletedAt && p.date.startsWith(month));
  return {
    sold: s.sales
      .filter((x) => x.closedAt.startsWith(month))
      .reduce((a, x) => a + x.value, 0),
    adjustments: s.sales
      .filter((x) => x.cancelDate?.startsWith(month))
      .reduce((a, x) => a + (x.cancelAdjustment || 0), 0),
    received: monthPayments
      .filter((p) => p.kind === 'income' || p.kind === 'refund')
      .reduce((a, p) => a + paymentSign(p) * p.amount, 0),
    spent: -monthPayments
      .filter((p) => p.kind === 'expense')
      .reduce((a, p) => a + paymentSign(p) * p.amount, 0),
    receivable: s.invoices.reduce((a, x) => a + balance(s, x), 0),
    payable: s.expenses.reduce((a, x) => a + balance(s, x), 0),
    overdue: s.invoices
      .filter((x) => x.dueDate < today())
      .reduce((a, x) => a + balance(s, x), 0),
    projects: s.projects.filter(
      (p) => p.stage !== 'Entregue' && p.condition !== 'Cancelado',
    ).length,
    opportunities: s.opportunities.filter(
      (x) =>
        !['Ganho', 'Perdido'].includes(x.stage) &&
        !s.companies.find((c) => c.id === x.companyId)?.archived,
    ).length,
    pipeline: s.opportunities
      .filter(
        (x) =>
          !['Ganho', 'Perdido'].includes(x.stage) &&
          !s.companies.find((c) => c.id === x.companyId)?.archived,
      )
      .reduce((a, x) => a + x.value, 0),
    cash: cash(s),
  };
}
export function safeUrl(url: string) {
  if (!url) return '';
  try {
    const u = new URL(url.startsWith('http') ? url : 'https://' + url);
    return ['http:', 'https:'].includes(u.protocol) ? u.href : '';
  } catch {
    return '';
  }
}
export function csvEncode(
  rows: (string | number | boolean | null | undefined)[][],
) {
  return (
    '\ufeff' +
    rows
      .map((row) =>
        row
          .map((v) => {
            let t = String(v ?? '');
            if (/^[=+@\-\t\r]/.test(t)) t = "'" + t;
            return '"' + t.replaceAll('"', '""') + '"';
          })
          .join(';'),
      )
      .join('\r\n')
  );
}
export function parseCsv(text: string) {
  const lines: string[][] = [];
  let row: string[] = [],
    cell = '',
    quoted = false;
  const first = text.split(/\r?\n/)[0];
  const delimiter = first.includes(';') ? ';' : ',';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (quoted && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (ch === delimiter && !quoted) {
      row.push(cell.trim());
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !quoted) {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell.trim());
      if (row.some(Boolean)) lines.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) lines.push(row);
  if (quoted) throw new Error('CSV com aspas não fechadas.');
  return lines.map((r, i) =>
    i === 0 ? r.map((v) => v.replace(/^\ufeff/, '')) : r,
  );
}
