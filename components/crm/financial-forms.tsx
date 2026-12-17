'use client';
import { useState } from 'react';
import { cents, fullDate, money, netPayments, today } from '@/lib/helpers';
import { financeMovementLabel } from '@/lib/finance-ledger';
import { Btn, CheckField, Field, FormActions } from './ui';
import { useWorkspace } from './workspace';

export type FinancialEntity = 'payment' | 'invoice' | 'expense';

export function FinancialEditForm({ id, entity, onClose }: { id: string; entity: FinancialEntity; onClose: () => void }) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state;
  const entry = (entity === 'payment' ? s.payments : entity === 'invoice' ? s.invoices : s.expenses).find(x => x.id === id)!;
  const payment = entity === 'payment' ? s.payments.find(x => x.id === id) : undefined;
  const expense = entity === 'expense' ? s.expenses.find(x => x.id === id) : undefined;
  const [v, set] = useState({
    title: 'title' in entry ? entry.title : '',
    amount: String(entry.amount / 100),
    date: 'date' in entry ? entry.date : entry.dueDate,
    method: payment?.method || 'Pix', account: payment?.account || 'Principal',
    note: payment?.note || '', category: expense?.category || '',
  });
  const field = (key: keyof typeof v) => (value: string) => set(current => ({ ...current, [key]: value }));
  return <form onSubmit={async e => {
    e.preventDefault();
    const payload = entity === 'payment'
      ? { id, amount: cents(v.amount), date: v.date, method: v.method, account: v.account, note: v.note }
      : { id, title: v.title, amount: cents(v.amount), dueDate: v.date, ...(entity === 'expense' ? { category: v.category } : {}) };
    if (await run(entity + '.update', payload, 'Lançamento atualizado.')) onClose();
  }}>
    <p className="form-note">{payment ? financeMovementLabel(s, payment.targetId, payment.note) : v.title}</p>
    <div className="form-grid">
      {entity !== 'payment' && <Field label="Descrição *" value={v.title} onChange={field('title')} required wide />}
      <Field label="Valor (R$) *" type="number" min={entity === 'payment' ? .01 : Math.max(.01, netPayments(s, id) / 100)} step=".01" value={v.amount} onChange={field('amount')} required />
      <Field label={entity === 'payment' ? 'Data efetiva *' : 'Vencimento *'} type="date" value={v.date} onChange={field('date')} max={entity === 'payment' ? today() : undefined} required />
      {entity === 'expense' && <Field label="Categoria *" value={v.category} onChange={field('category')} required />}
      {payment && <>
        <Field label="Forma de pagamento *" value={v.method} onChange={field('method')} required />
        <Field label="Conta *" value={v.account} onChange={field('account')} required />
        <Field label="Observação" value={v.note} onChange={field('note')} multiline wide />
      </>}
    </div>
    {entity === 'invoice' && <p className="form-note">O valor de uma parcela atualiza o total contratado da venda. Uma mensalidade altera somente esta competência; os recebimentos existentes são preservados.</p>}
    <FormActions busy={busy} onClose={onClose} invalid={!Number.isFinite(cents(v.amount)) || cents(v.amount) <= 0} label="Salvar lançamento" />
  </form>;
}

export function FinancialDeleteForm({ id, entity, onClose }: { id: string; entity: FinancialEntity; onClose: () => void }) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state;
  const entry = (entity === 'payment' ? s.payments : entity === 'invoice' ? s.invoices : s.expenses).find(x => x.id === id)!;
  const [reason, setReason] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  return <form onSubmit={async e => {
    e.preventDefault();
    if (confirmed && await run('financial.delete', { id, entity, reason }, 'Lançamento excluído dos totais financeiros.')) onClose();
  }}>
    <p className="form-note"><strong>{money(entry.amount)}</strong> · {'date' in entry ? fullDate(entry.date) : fullDate(entry.dueDate)}</p>
    <p className="form-note">{entity === 'payment'
      ? 'Este movimento será retirado dos totais. Se ele baixou uma cobrança, o saldo a receber ou a pagar será recalculado. Um estorno vinculado será retirado junto.'
      : 'Este título será retirado das contas a receber ou a pagar. Pagamentos já registrados permanecem no caixa e podem ser editados separadamente.'} A alteração fica registrada no histórico.</p>
    <Field label="Motivo da exclusão *" value={reason} onChange={setReason} required multiline />
    <CheckField label="Confirmo a exclusão deste lançamento do financeiro" checked={confirmed} onChange={setConfirmed} />
    <FormActions busy={busy} invalid={!confirmed || !reason.trim()} onClose={onClose} label="Excluir lançamento" />
  </form>;
}

export function SaleFinancialHistory({ saleId, open }: { saleId: string; open: (target: import('./actions').ModalTarget) => void }) {
  const { snapshot } = useWorkspace();
  const s = snapshot!.state;
  const invoices = s.invoices.filter(i => i.saleId === saleId && !i.deletedAt);
  const ids = new Set(invoices.map(i => i.id));
  const payments = s.payments.filter(p => !p.deletedAt && (ids.has(p.targetId) || p.targetId === saleId)).sort((a, b) => b.date.localeCompare(a.date));
  return <section className="financial-history">
    <h3 className="form-section">Recebimentos registrados</h3>
    {payments.length ? payments.map(p => <div key={p.id} className="financial-history-row">
      <div><strong>{money(p.amount)} · {fullDate(p.date)}</strong><small>{s.invoices.find(i => i.id === p.targetId)?.title || 'Devolução'} · {p.method}{p.reversalOf ? ' · Estorno' : ''}</small></div>
      {!p.reversalOf && !s.payments.some(x => !x.deletedAt && x.reversalOf === p.id) && <Btn type="button" small onClick={() => open({ kind: 'payment-edit', id: p.id })}>Editar recebimento</Btn>}
    </div>) : <p className="form-note">Nenhum dinheiro recebido foi registrado nesta venda.</p>}
  </section>;
}
