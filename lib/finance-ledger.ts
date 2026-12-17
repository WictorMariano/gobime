import { monthDate, netPayments, today } from './helpers.ts';
import type { AppState, Sale } from './types.ts';

export function salesDateRange(period: string, from = '', to = '', now = today()) {
  const dates = { '15 dias': 14, '30 dias': 29, Trimestre: 89 } as Record<string, number>;
  if (period === 'Este mês') return { from: now.slice(0, 7) + '-01', to: now };
  if (period === 'Personalizado') return { from, to };
  if (period in dates) {
    const d = new Date(now + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() - dates[period]);
    return { from: d.toISOString().slice(0, 10), to: now };
  }
  return { from: '', to: '' };
}

/** Deterministic monthly receivables, never an automatic receipt of money. */
export function materializeRecurringInvoices(s: AppState, through = today().slice(0, 7)) {
  for (const sale of s.sales) {
    if (sale.status !== 'active' || !sale.recurring || !sale.recurringStart || !sale.recurringAmount) continue;
    const firstMonth = sale.recurringStart.slice(0, 7);
    const initial = s.invoices.find(i => i.saleId === sale.id && i.kind !== 'recurrence');
    if (sale.initialCoversRecurring === undefined) {
      const installments = s.invoices.filter(i => i.saleId === sale.id && i.kind !== 'recurrence');
      sale.initialCoversRecurring = installments.length === 1 && sale.value === sale.recurringAmount && initial?.dueDate.slice(0, 7) === firstMonth;
    }
    if (sale.initialCoversRecurring && initial && !initial.recurringMonth) initial.recurringMonth = firstMonth;
    const count = (Number(through.slice(0, 4)) - Number(firstMonth.slice(0, 4))) * 12 + Number(through.slice(5)) - Number(firstMonth.slice(5)) + 1;
    for (let offset = 0; offset < Math.min(count, 1200); offset++) {
      const dueDate = monthDate(sale.recurringStart, offset);
      const month = dueDate.slice(0, 7);
      if (s.invoices.some(i => i.saleId === sale.id && i.recurringMonth === month)) continue;
      s.invoices.push({
        id: 'recurrence:' + sale.id + ':' + month,
        saleId: sale.id, companyId: sale.companyId, kind: 'recurrence',
        recurringMonth: month, title: 'Mensalidade · ' + month.slice(5) + '/' + month.slice(0, 4),
        amount: sale.recurringAmount, dueDate, cancelled: false,
      });
    }
  }
  return s;
}

export function reviseRecurringInvoices(s: AppState, sale: Sale, effectiveMonth: string) {
  const initial = s.invoices.find(i => i.saleId === sale.id && i.kind !== 'recurrence');
  if (initial && (!initial.recurringMonth || netPayments(s, initial.id) === 0))
    initial.recurringMonth = sale.recurring && sale.initialCoversRecurring ? sale.recurringStart.slice(0, 7) : undefined;
  for (const invoice of s.invoices.filter(i => i.saleId === sale.id && i.kind === 'recurrence')) {
    if (invoice.deletedAt || netPayments(s, invoice.id) > 0 || !invoice.recurringMonth || invoice.recurringMonth < effectiveMonth) continue;
    const firstMonth = sale.recurringStart.slice(0, 7);
    const covered = !!initial && sale.initialCoversRecurring && invoice.recurringMonth === firstMonth;
    invoice.cancelled = !sale.recurring || invoice.recurringMonth < firstMonth || !!covered;
    if (!invoice.cancelled) {
      const offset = (Number(invoice.recurringMonth.slice(0, 4)) - Number(firstMonth.slice(0, 4))) * 12 + Number(invoice.recurringMonth.slice(5)) - Number(firstMonth.slice(5));
      invoice.amount = sale.recurringAmount;
      invoice.dueDate = monthDate(sale.recurringStart, offset);
    }
  }
  materializeRecurringInvoices(s);
}

export function financeMovementLabel(s: AppState, targetId: string, note = '') {
  const invoice = s.invoices.find(i => i.id === targetId);
  const sale = s.sales.find(x => x.id === (invoice?.saleId || targetId));
  const company = s.companies.find(x => x.id === (invoice?.companyId || sale?.companyId));
  return invoice ? [company?.name, sale?.title, invoice.title].filter(Boolean).join(' · ')
    : sale ? [company?.name, sale.title, 'Devolução'].filter(Boolean).join(' · ')
    : s.expenses.find(e => e.id === targetId)?.title || note || 'Movimento de caixa';
}
