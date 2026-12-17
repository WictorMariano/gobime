'use client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { fullDate, money } from '@/lib/helpers';
import { metricDetails, type MetricScope } from '@/lib/metric-details';
import type { PageActions } from './actions';
import { Btn, Nothing } from './ui';
import { useWorkspace } from './workspace';

export function MetricDetail({ scope, open, detail }: { scope: MetricScope } & PageActions) {
  const { snapshot } = useWorkspace();
  const s = snapshot!.state;
  const data = metricDetails(s, scope);
  const format = (amount: number) => data.unit === 'money' ? money(amount) : amount.toLocaleString('pt-BR') + (data.unit === 'hours' ? ' h' : '');
  return <section className="metric-detail">
    <h2>{data.title}</h2>
    <p className="form-note">{data.description}</p>
    <div className="detail-total"><span>{data.period}</span><strong>{format(data.total)}{scope.metric === 'mrr' ? '/mês' : ''}</strong></div>
    <p className="page-note">{data.rows.length} registros na composição · {data.unit === 'money' ? 'Os valores abaixo somam o total exibido.' : 'Cada registro participa do total informado.'}</p>
    {data.rows.length ? <div className="table-panel"><Table><TableHeader><TableRow><TableHead>Origem</TableHead><TableHead>{scope.metric === 'mrr' ? 'Início' : 'Data'}</TableHead><TableHead>{data.unit === 'money' ? 'Valor' : data.unit === 'hours' ? 'Horas' : 'Quantidade'}</TableHead><TableHead>Ações</TableHead></TableRow></TableHeader><TableBody>
      {data.rows.map(row => <TableRow key={row.id}>
        <TableCell><strong>{row.title}</strong><small>{row.description}</small></TableCell>
        <TableCell>{row.date ? fullDate(row.date) : '—'}</TableCell>
        <TableCell><strong className={row.amount < 0 ? 'red-text' : ''}>{format(row.amount)}</strong></TableCell>
        <TableCell><div className="inline-actions">
          {row.companyId && <Btn small onClick={() => detail('company', row.companyId!)}>Ver cliente</Btn>}
          {row.projectId && <Btn small onClick={() => detail('project', row.projectId!)}>Abrir projeto</Btn>}
          {scope.metric === 'mrr' && row.saleId && <Btn small onClick={() => open({ kind: 'recurrence', id: row.saleId })}>Editar recorrência</Btn>}
          {row.saleId && s.sales.find(sale => sale.id === row.saleId)?.recurring && s.sales.find(sale => sale.id === row.saleId)?.status === 'active' && <Btn small onClick={() => open({ kind: 'recurrence-stop', id: row.saleId })}>Encerrar recorrência</Btn>}
          {row.saleId && s.sales.find(sale => sale.id === row.saleId)?.status === 'active' && <Btn small onClick={() => open({ kind: 'cancel-sale', id: row.saleId })}>Cancelar contrato</Btn>}
          {scope.metric === 'mrr' && row.saleId && <Btn small onClick={() => open({ kind: 'metric', metricScope: { metric: 'sale-received', saleIds: [row.saleId!], includeRecurring: true } })}>Ver recebimentos</Btn>}
          {scope.metric !== 'mrr' && row.saleId && !row.paymentId && !row.invoiceId && s.sales.find(sale => sale.id === row.saleId)?.status === 'active' && <Btn small onClick={() => open({ kind: 'sale-edit', id: row.saleId })}>Editar venda</Btn>}
          {row.paymentId && !s.payments.find(p => p.id === row.paymentId)?.reversalOf && !s.payments.some(p => !p.deletedAt && p.reversalOf === row.paymentId) && <Btn small onClick={() => open({ kind: 'payment-edit', id: row.paymentId })}>Editar lançamento</Btn>}
          {row.paymentId && !s.payments.find(p => p.id === row.paymentId)?.reversalOf && <Btn small onClick={() => open({ kind: 'financial-delete', id: row.paymentId, entity: 'payment' })}>Excluir lançamento</Btn>}
          {row.invoiceId && <Btn small onClick={() => open({ kind: 'invoice-edit', id: row.invoiceId })}>Editar cobrança</Btn>}
          {row.expenseId && <Btn small onClick={() => open({ kind: 'expense-edit', id: row.expenseId })}>Editar despesa</Btn>}
          {row.source && <Btn small onClick={() => open({ kind: 'portfolio', source: row.source, sourceId: row.sourceId })}>Abrir trabalho</Btn>}
        </div></TableCell>
      </TableRow>)}
    </TableBody></Table></div> : <Nothing title="Nenhum registro compõe este indicador no período." />}
  </section>;
}
