import type { AppState, Sale } from './types.ts';
import { monthDate, netPayments, paymentSign, today } from './helpers.ts';
import { isNetworkProspectingOpportunity } from './prospecting-controls.ts';

/** One source for the daily queue in the sidebar, overview and prospecting. */
export function prospectingQueues(s: AppState, date = today()) {
  const eligible = s.opportunities.filter((o) => {
    const company = s.companies.find((c) => c.id === o.companyId);
    return isNetworkProspectingOpportunity(o, company) && !o.prospectingArchivedAt && company && !company.archived && !company.deletedAt;
  });
  const open = eligible.filter((o) => !['Ganho', 'Perdido'].includes(o.stage));
  const actionable = open.filter(
    (o) => !s.companies.find((c) => c.id === o.companyId)!.optOut,
  );
  const contacted = (o: AppState['opportunities'][number]) =>
    !!o.conversationStatus || o.attempts > 0 || o.cadenceStep >= 3;
  return {
    open,
    initial: actionable.filter((o) => !contacted(o)),
    called: eligible.filter(contacted),
    due: actionable
      .filter((o) => o.nextDate && o.nextDate <= date)
      .sort((a, b) => a.nextDate.localeCompare(b.nextDate)),
  };
}

export function saleCollection(s: AppState, sale: Sale) {
  const received =
    s.invoices
      .filter((i) => i.saleId === sale.id && i.kind !== 'recurrence')
      .reduce((sum, i) => sum + netPayments(s, i.id), 0) +
    s.payments
      .filter((p) => !p.deletedAt && p.kind === 'refund' && p.targetId === sale.id)
      .reduce((sum, p) => sum + paymentSign(p) * p.amount, 0);
  const contracted = Math.max(0, sale.value - (sale.cancelAdjustment || 0));
  const percent =
    contracted > 0
      ? Math.max(0, Math.min(100, (received / contracted) * 100))
      : 0;
  return { received, contracted, percent };
}

export function financialMonths(s: AppState, currentDate = today()) {
  const dates = [
    ...s.sales.map((sale) => sale.closedAt),
    ...s.payments.map((payment) => payment.date),
    currentDate,
  ];
  dates.sort((a, b) => a.localeCompare(b));
  const firstMonth = dates[0].slice(0, 7);
  const currentMonth = currentDate.slice(0, 7);
  const count = Math.max(
    12,
    (Number(currentMonth.slice(0, 4)) - Number(firstMonth.slice(0, 4))) * 12 +
      Number(currentMonth.slice(5)) -
      Number(firstMonth.slice(5)) +
      1,
  );
  return Array.from({ length: Math.min(count, 1200) }, (_, i) => {
    const date = monthDate(currentMonth + '-01', -i);
    return {
      value: date.slice(0, 7),
      label: new Intl.DateTimeFormat('pt-BR', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(date + 'T12:00:00Z')),
    };
  });
}
