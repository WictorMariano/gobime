import { balance, fullDate, money, netPayments, paymentSign, today } from './helpers.ts';
import { financeMovementLabel } from './finance-ledger.ts';
import { portfolioEntries } from './studio.ts';
import type { AppState } from './types.ts';

export type MetricKind = 'mrr' | 'sold' | 'contracted' | 'contracted-net' | 'sale-received' | 'received' | 'spent' | 'receivable' | 'payable' | 'cash' | 'result' | 'projects' | 'opportunities' | 'portfolio-count' | 'portfolio-value' | 'portfolio-hours';
export type MetricScope = { metric: MetricKind; month?: string; saleIds?: string[]; companyId?: string; includeRecurring?: boolean };
export type MetricRow = {
  id: string; title: string; description: string; amount: number; date?: string;
  companyId?: string; saleId?: string; paymentId?: string; invoiceId?: string; expenseId?: string; projectId?: string;
  source?: 'client' | 'personal' | 'manual'; sourceId?: string;
};
export function directoryCompanies(s: AppState, clients = false) {
  return s.companies.filter(c => !clients || s.sales.some(sale => sale.companyId === c.id));
}

export function metricDetails(s: AppState, scope: MetricScope) {
  const month = scope.month || today().slice(0, 7);
  const company = (id: string) => s.companies.find(c => c.id === id)?.name || 'Cliente';
  const selectedSales = s.sales.filter(sale => (!scope.saleIds || scope.saleIds.includes(sale.id)) && (!scope.companyId || sale.companyId === scope.companyId));
  const saleRow = (sale: AppState['sales'][number], amount = sale.value): MetricRow => ({
    id: sale.id, title: company(sale.companyId) + ' · ' + sale.title, amount, date: sale.closedAt,
    description: (sale.status === 'cancelled' ? 'Venda cancelada' : 'Venda ativa') + (sale.deletedAt ? ' · Card removido; histórico preservado' : ''),
    companyId: sale.companyId, saleId: sale.id,
  });
  let rows: MetricRow[] = [], title = '', description = '', unit: 'money' | 'count' | 'hours' = 'money', period = '';
  if (scope.metric === 'mrr') {
    title = 'Composição do MRR';
    description = 'MRR é o valor mensal contratado: a soma das recorrências dos contratos ativos. Ele não representa dinheiro recebido. Confira o início, a cobrança e os pagamentos de cada contrato abaixo.';
    period = 'Contratos ativos atuais · cobranças de ' + month.slice(5) + '/' + month.slice(0, 4);
    rows = selectedSales.filter(sale => sale.status === 'active' && sale.recurring).map(sale => {
      const invoice = s.invoices.find(i => i.saleId === sale.id && i.recurringMonth === month && !i.deletedAt && !i.cancelled);
      const paid = invoice ? netPayments(s, invoice.id) : 0;
      return { ...saleRow(sale, sale.recurringAmount), date: sale.recurringStart,
        invoiceId: invoice?.id, description: 'Início ' + fullDate(sale.recurringStart) + ' · ' +
          (invoice ? money(paid) + ' recebidos nesta competência · ' + money(balance(s, invoice)) + ' em aberto' : sale.recurringStart > today() ? 'Contrato ainda não iniciou' : 'Sem cobrança ativa nesta competência') +
          (sale.deletedAt ? ' · Venda removida da lista; contrato mantido' : ''),
      };
    });
  } else if (['sold', 'contracted', 'contracted-net'].includes(scope.metric)) {
    title = scope.metric === 'contracted' ? 'Composição do valor contratado' : scope.metric === 'sold' ? 'Vendido no mês' : 'Contratado após cancelamentos';
    description = 'Valores dos serviços vendidos. O total contratado não é um recebimento. Ajustes de cancelamento aparecem como valores negativos.';
    const sales = scope.metric === 'sold' ? selectedSales.filter(sale => sale.closedAt.startsWith(month)) : selectedSales;
    rows = sales.map(sale => saleRow(sale));
    if (scope.metric !== 'contracted') {
      const adjusted = scope.metric === 'sold' ? selectedSales.filter(sale => sale.cancelDate?.startsWith(month)) : sales;
      rows.push(...adjusted.filter(sale => sale.cancelAdjustment).map(sale => ({
        ...saleRow(sale, -(sale.cancelAdjustment || 0)), id: 'adjustment:' + sale.id, date: sale.cancelDate,
        description: 'Ajuste de cancelamento · ' + (sale.cancelReason || ''),
      })));
    }
    period = scope.metric === 'sold' ? 'Fechamentos e ajustes de ' + month.slice(5) + '/' + month.slice(0, 4) : 'Vendas do filtro selecionado';
  } else if (scope.metric === 'receivable' || scope.metric === 'payable') {
    const incoming = scope.metric === 'receivable';
    title = incoming ? 'Composição do total a receber' : 'Composição do total a pagar';
    description = 'Saldo restante de cada cobrança, descontando pagamentos e estornos. Títulos cancelados ou excluídos não entram no total.';
    period = 'Vencimentos de todos os meses';
    rows = (incoming ? s.invoices : s.expenses).filter(i => balance(s, i) > 0 && (!scope.companyId || ('companyId' in i && i.companyId === scope.companyId))).map(i => ({
      id: i.id, title: 'companyId' in i ? company(i.companyId) + ' · ' + i.title : i.title,
      description: 'Valor original ' + money(i.amount) + ' · baixado ' + money(netPayments(s, i.id)),
      amount: balance(s, i), date: i.dueDate,
      ...('companyId' in i ? { companyId: i.companyId, saleId: i.saleId, invoiceId: i.id } : { expenseId: i.id }),
    }));
  } else if (['received', 'spent', 'cash', 'result', 'sale-received'].includes(scope.metric)) {
    const titles = { received: 'Composição dos recebimentos', spent: 'Composição das despesas pagas', cash: 'Composição do saldo de caixa', result: 'Resultado de caixa do mês', 'sale-received': 'Recebimentos das vendas selecionadas' };
    title = titles[scope.metric as keyof typeof titles];
    description = scope.metric === 'result' ? 'Entradas de clientes menos despesas pagas no período. Estornos e devoluções participam com seu sinal correspondente.'
      : scope.metric === 'cash' ? 'Saldo inicial, aportes, recebimentos, pagamentos, retiradas e devoluções. Some os valores positivos e negativos para conferir o saldo.'
      : scope.metric === 'sale-received' ? scope.includeRecurring ? 'Recebimentos registrados neste contrato, incluindo o pagamento inicial e as mensalidades, líquidos de estornos e devoluções.' : 'Recebimentos efetivamente registrados nas vendas do filtro, líquidos de estornos e devoluções. Mensalidades separadas são exibidas no financeiro.'
      : 'Movimentos efetivos do período. Estornos e devoluções têm sinal contrário ao lançamento original.';
    period = scope.metric === 'cash' ? 'Todos os movimentos, de todos os meses' : scope.metric === 'sale-received' ? 'Todas as datas das vendas selecionadas' : 'Data efetiva em ' + month.slice(5) + '/' + month.slice(0, 4);
    const ids = new Set(selectedSales.map(sale => sale.id));
    const invoices = new Set(s.invoices.filter(i => ids.has(i.saleId) && (scope.includeRecurring || i.kind !== 'recurrence')).map(i => i.id));
    rows = s.payments.filter(p => {
      if (p.deletedAt) return false;
      if (scope.metric === 'sale-received') return (p.kind === 'income' && invoices.has(p.targetId)) || (p.kind === 'refund' && ids.has(p.targetId));
      if (scope.metric === 'cash') return true;
      if (!p.date.startsWith(month)) return false;
      return scope.metric === 'spent' ? p.kind === 'expense' : scope.metric === 'result' ? ['income', 'refund', 'expense'].includes(p.kind) : ['income', 'refund'].includes(p.kind);
    }).map(p => {
      const invoice = s.invoices.find(i => i.id === p.targetId);
      return { id: p.id, title: financeMovementLabel(s, p.targetId, p.note), amount: (scope.metric === 'spent' ? -paymentSign(p) : paymentSign(p)) * p.amount, date: p.date,
        description: (p.reversalOf ? 'Estorno' : ({ income: 'Recebimento', expense: 'Pagamento', opening: 'Saldo inicial', contribution: 'Aporte', withdrawal: 'Retirada', refund: 'Devolução' })[p.kind]) + ' · ' + p.account + ' · ' + p.method,
        paymentId: p.id, companyId: invoice?.companyId, saleId: invoice?.saleId, invoiceId: invoice?.id,
      };
    });
  } else if (scope.metric === 'projects' || scope.metric === 'opportunities') {
    unit = 'count'; period = 'Situação atual';
    title = scope.metric === 'projects' ? 'Projetos em andamento' : 'Oportunidades abertas';
    description = 'Os registros abaixo compõem a quantidade exibida no indicador.';
    rows = scope.metric === 'projects'
      ? s.projects.filter(p => p.stage !== 'Entregue' && p.condition !== 'Cancelado').map(p => ({ id: p.id, title: p.title, description: p.stage + ' · ' + p.owner, amount: 1, date: p.dueDate, projectId: p.id, companyId: p.companyId }))
      : s.opportunities.filter(o => !['Ganho', 'Perdido'].includes(o.stage) && !s.companies.find(c => c.id === o.companyId)?.archived).map(o => ({ id: o.id, title: company(o.companyId) + ' · ' + o.title, description: o.stage + ' · potencial de ' + money(o.value), amount: 1, date: o.nextDate, companyId: o.companyId }));
  } else {
    const entries = portfolioEntries(s);
    title = scope.metric === 'portfolio-value' ? 'Valores dos trabalhos no portfólio' : scope.metric === 'portfolio-hours' ? 'Horas registradas no portfólio' : 'Projetos concluídos no portfólio';
    description = 'Histórico dos trabalhos concluídos. Os valores e as horas do portfólio não registram entradas no caixa.';
    unit = scope.metric === 'portfolio-value' ? 'money' : scope.metric === 'portfolio-hours' ? 'hours' : 'count';
    period = 'Todos os trabalhos concluídos, incluindo aqueles sem link';
    rows = entries.map(e => ({ id: e.id || e.source + ':' + e.sourceId, title: e.title, description: e.description + (e.hoursSpent === null && unit === 'hours' ? ' · Horas não informadas' : ''),
      date: e.completedAt, amount: unit === 'money' ? e.chargedAmount : unit === 'hours' ? e.hoursSpent || 0 : 1, source: e.source, sourceId: e.sourceId,
    }));
  }
  return { title, description, period, unit, rows, total: rows.reduce((n, row) => n + row.amount, 0) };
}
