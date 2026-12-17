'use client';
import { useState } from 'react';
import { balance, cents, fullDate, money, netPayments, stats, today } from '@/lib/helpers';
import type { PageActions } from './actions';
import { Badge, Btn, CheckField, Choice, Field, Nothing } from './ui';
import { useWorkspace } from './workspace';

export function Payroll({ open }: Pick<PageActions, 'open'>) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state;
  const [person, setPerson] = useState('Victor Mariano');
  const [category, setCategory] = useState('Pró-labore');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(today());
  const [paid, setPaid] = useState(false);
  const [paidAt, setPaidAt] = useState(today());
  const [historicalDate, setHistoricalDate] = useState(today());
  const [month, setMonth] = useState(today().slice(0, 7));
  const rows = s.expenses.filter(e => !e.deletedAt && ['Pró-labore', 'Folha de pagamento'].includes(e.category) && e.dueDate.startsWith(month));
  const cash = stats(s).cash;
  const reconciled = s.audit.some(a => a.action === 'Pró-labore histórico registrado');
  return <div className="payroll-section">
    {!reconciled && cash > 0 && <section className="panel">
      <h2>Pró-labore já retirado de Victor Mariano</h2>
      <p>O saldo registrado de {money(cash)} já foi sacado? Registre a saída para conciliar o caixa, preservando o histórico das vendas e recebimentos.</p>
      <Field label="Data da retirada já realizada" type="date" value={historicalDate} onChange={setHistoricalDate} max={today()} required />
      <Btn disabled={busy || !historicalDate} onClick={() => void run('payroll.reconcile', { date: historicalDate }, 'Pró-labore histórico registrado. Caixa conciliado.')}>Registrar {money(cash)} já retirados como pró-labore</Btn>
    </section>}
    <section className="panel"><h2>Registrar pró-labore ou folha</h2>
      <form onSubmit={async e => { e.preventDefault(); if (await run('payroll.save', { person, category, amount: cents(amount), dueDate, paid, paidAt: paid ? paidAt : undefined }, 'Remuneração registrada.')) { setAmount(''); setPaid(false); } }}>
        <div className="form-grid">
          <Field label="Pessoa que recebe" value={person} onChange={setPerson} required list="payroll-people" />
          <datalist id="payroll-people">{[...new Set(['Victor Mariano', ...s.expenses.filter(e => ['Pró-labore', 'Folha de pagamento'].includes(e.category)).map(e => e.title)])].map(name => <option key={name} value={name}>{name}</option>)}</datalist>
          <Choice label="Tipo de remuneração" value={category} onChange={setCategory} options={['Pró-labore', 'Folha de pagamento']} />
          <Field label="Valor da remuneração (R$)" type="number" min=".01" step=".01" value={amount} onChange={setAmount} required />
          <Field label="Vencimento da remuneração" type="date" value={dueDate} onChange={setDueDate} required />
        </div>
        <CheckField label="Pagamento já realizado" checked={paid} onChange={setPaid} />
        {paid && <Field label="Data do pagamento da remuneração" type="date" value={paidAt} onChange={setPaidAt} max={today()} required />}
        <Btn type="submit" kind="primary" disabled={busy || cents(amount) <= 0 || !person.trim()}>Registrar remuneração</Btn>
      </form>
    </section>
    <section className="panel"><h2>Pagamentos por pessoa</h2>
      <Field label="Mês da folha" type="month" value={month} onChange={setMonth} />
      <p>Previsto: {money(rows.filter(e => !e.cancelled).reduce((n,e) => n + e.amount, 0))} · Pago: {money(rows.reduce((n,e) => n + netPayments(s,e.id), 0))} · Pendente: {money(rows.reduce((n,e) => n + balance(s,e), 0))}</p>
      {rows.map(e => <div className="daily-task" key={e.id}><div><strong>{e.title}</strong><p>{e.category} · {fullDate(e.dueDate)} · {money(e.amount)}</p></div><Badge tone={e.cancelled ? 'gray' : balance(s,e) === 0 ? 'green' : 'amber'}>{e.cancelled ? 'Cancelado' : balance(s,e) === 0 ? 'Pago' : netPayments(s,e.id) > 0 ? 'Parcial' : 'Pendente'}</Badge><div className="inline-actions">{balance(s,e) > 0 && <Btn small onClick={() => open({ kind: 'expense-payment', id: e.id })}>Confirmar pagamento</Btn>}<Btn small onClick={() => open({ kind: 'expense-edit', id: e.id })}>Editar</Btn><Btn small onClick={() => open({ kind: 'financial-delete', id: e.id, entity: 'expense' })}>Excluir</Btn></div></div>)}
      {!rows.length && <Nothing title="Nenhuma remuneração neste mês." description="Registre uma pessoa e o valor previsto acima." />}
    </section>
  </div>;
}
