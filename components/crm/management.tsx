'use client';
import { equalInstallments } from '@/lib/domain';
import { monthDate, cents, money, netPayments, today } from '@/lib/helpers';
import type { Company, Sale } from '@/lib/types';
import Link from 'next/link';
import { useState } from 'react';
import { Btn, CheckField, Choice, Field, FormActions } from './ui';
import { useWorkspace } from './workspace';
import { RecurrenceFields } from './recurrence-fields';
import { SaleFinancialHistory } from './financial-forms';
import type { ModalTarget } from './actions';

export function LeadDeleteForm({
  company,
  onClose,
}: {
  company: Company;
  onClose: () => void;
}) {
  const { snapshot, run, busy } = useWorkspace();
  const [confirmed, setConfirmed] = useState(false);
  const activeSales = snapshot!.state.sales.some(
    (s) => s.companyId === company.id && s.status === 'active',
  );
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          confirmed &&
          (await run(
            'lead.delete',
            { id: company.id },
            'Cadastro movido para a lixeira.',
          ))
        )
          onClose();
      }}
    >
      <h3>{company.name}</h3>
      {activeSales ? (
        <div className="form-note">
          Este cadastro tem vendas ativas. Cancele os negócios desfeitos antes
          de excluir o cadastro.{' '}
          <Link className="text-link" href="/crm/vendas">
            Ir para Vendas
          </Link>
        </div>
      ) : (
        <>
          <p className="form-note">
            O cadastro sairá da lista de leads e da prospecção. Você poderá
            recuperá-lo na aba Lixeira. O histórico será preservado.
          </p>
          <CheckField
            label="Mover este cadastro para a lixeira"
            checked={confirmed}
            onChange={setConfirmed}
          />
        </>
      )}
      <FormActions
        busy={busy}
        invalid={activeSales || !confirmed}
        onClose={onClose}
        label="Excluir cadastro"
      />
    </form>
  );
}

export function SaleEditForm({
  sale,
  onClose,
  onContract,
  open,
}: {
  sale: Sale;
  onClose: () => void;
  onContract: () => void;
  open?: (target: ModalTarget) => void;
}) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state;
  const [v, set] = useState({
    title: sale.title,
    scope: sale.scope,
    value: String(sale.value / 100),
    closedAt: sale.closedAt,
    paymentMethod: sale.paymentMethod || 'Pix',
    recurring: sale.recurring,
    recurringAmount: String(sale.recurringAmount / 100 || ''),
    recurringStart: sale.recurringStart || today(),
    initialCoversRecurring: sale.initialCoversRecurring || false,
    recurringApplyFrom: today().slice(0, 7) + '-01',
  });
  const [invoices, setInvoices] = useState(
    s.invoices
      .filter((i) => i.saleId === sale.id && i.kind !== 'recurrence')
      .map((i) => ({
        id: i.id,
        amount: String(i.amount / 100),
        dueDate: i.dueDate,
      })),
  );
  const total = invoices.reduce((sum, i) => sum + cents(i.amount), 0);
  const invalid =
    total !== cents(v.value) ||
    invoices.some((i) => cents(i.amount) <= 0 || cents(i.amount) < netPayments(s, i.id)) ||
    (v.recurring && (!v.recurringStart || cents(v.recurringAmount) <= 0));
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (invalid) return;
        if (
          await run(
            'sale.update',
            {
              ...v,
              id: sale.id,
              value: cents(v.value),
              recurringAmount: v.recurring ? cents(v.recurringAmount) : 0,
              recurringStart: v.recurring ? v.recurringStart : '',
              invoices: invoices.map((i) => ({
                ...i,
                id: i.id.startsWith('new:') ? undefined : i.id,
                amount: cents(i.amount),
              })),
            },
            'Venda atualizada.',
          )
        )
          onClose();
      }}
    >
      <p className="form-note">
        {s.companies.find((c) => c.id === sale.companyId)?.name} · Recebimentos
        já registrados serão preservados.
      </p>
      <div className="form-grid">
        <Field
          label="Serviço / título da venda"
          value={v.title}
          onChange={(title) => set({ ...v, title })}
          required
        />
        <Field
          label="Valor total (R$)"
          value={v.value}
          onChange={(value) => {
            set({ ...v, value });
            if (invoices.length === 1)
              setInvoices([{ ...invoices[0], amount: value }]);
          }}
          type="number"
          min="0.01"
          step=".01"
          required
        />
        <Field
          label="Data do fechamento"
          value={v.closedAt}
          onChange={(closedAt) => set({ ...v, closedAt })}
          type="date"
          max={today()}
          required
        />
        <Choice
          label="Forma de pagamento"
          value={v.paymentMethod}
          onChange={(paymentMethod) => set({ ...v, paymentMethod })}
          options={[
            ...new Set([
              'Pix',
              'Transferência',
              'Cartão',
              'Boleto',
              'Dinheiro',
              v.paymentMethod,
            ]),
          ]}
        />
        <Field
          label="Escopo da venda"
          value={v.scope}
          onChange={(scope) => set({ ...v, scope })}
          multiline
          wide
        />
      </div>
      <h3 className="form-section">Parcelas e vencimentos</h3>
      <Choice label="Quantidade de parcelas" value={String(invoices.length)} onChange={value => {
        const fixed = invoices.filter(i => s.payments.some(p => p.targetId === i.id));
        const remaining = cents(v.value) - fixed.reduce((n, i) => n + cents(i.amount), 0);
        const count = Number(value) - fixed.length;
        if (count <= 0 || remaining < count) return;
        const firstDue = invoices.find(i => !fixed.includes(i))?.dueDate || today();
        setInvoices([...fixed, ...equalInstallments(remaining, count, firstDue).map(i => ({ id: 'new:' + crypto.randomUUID(), amount: String(i.amount / 100), dueDate: i.dueDate }))]);
      }} options={Array.from({length: 60}, (_,i) => i + 1).filter(n => n > invoices.filter(i => s.payments.some(p => p.targetId === i.id)).length || n === invoices.length).map(n => ({value: String(n), label: n === 1 ? 'À vista' : n + ' vezes'}))} />
      <Btn type="button" disabled={invoices.length >= 60} onClick={() => setInvoices([...invoices, { id: 'new:' + crypto.randomUUID(), amount: '', dueDate: monthDate(invoices.at(-1)?.dueDate || today(), 1) }])}>Adicionar parcela</Btn>
      <p className="form-note">Até 60 parcelas. Ajuste os valores e o total preservando os recebimentos registrados.</p>
      {invoices.map((i, index) => (
        <div className="form-grid" key={i.id}>
          <Field
            label={`Parcela ${index + 1} (R$) · recebido ${money(netPayments(s, i.id))}`}
            type="number"
            min={Math.max(0.01, netPayments(s, i.id) / 100)}
            step=".01"
            value={i.amount}
            onChange={(amount) =>
              setInvoices(
                invoices.map((x) => (x.id === i.id ? { ...x, amount } : x)),
              )
            }
            required
          />
          <Field
            label={`Vencimento ${index + 1}`}
            type="date"
            value={i.dueDate}
            onChange={(dueDate) =>
              setInvoices(
                invoices.map((x) => (x.id === i.id ? { ...x, dueDate } : x)),
              )
            }
            required
          />
        </div>
      ))}
      <Choice label="Remover parcela sem recebimentos" value="" onChange={id => setInvoices(invoices.filter(i => i.id !== id))} options={[{value: '', label: 'Selecione uma parcela para remover'}, ...invoices.filter(i => invoices.length > 1 && !s.payments.some(p => p.targetId === i.id)).map(i => ({value: i.id, label: 'Parcela ' + (invoices.indexOf(i) + 1)}))]} />
      <p className={invalid ? 'red-text' : 'form-note'} aria-live="polite">
        Soma das parcelas: {money(total)}.{' '}
        {invalid
          ? 'A soma deve corresponder à venda e cada parcela deve cobrir o valor já recebido.'
          : 'Valores conferidos.'}
      </p>
      <h3 className="form-section">Recorrência e primeira mensalidade</h3>
      <RecurrenceFields value={v} onChange={next => set({ ...v, ...next })} />
      {open && <SaleFinancialHistory saleId={sale.id} open={open} />}
      <div className="card-action-row">
        <span>Contrato: {sale.contract}</span>
        <Btn type="button" small onClick={onContract}>
          Atualizar contrato
        </Btn>
      </div>
      <p className="page-note">
        Atualizar o contrato abre outra janela. Salve primeiro as alterações
        desta venda.
      </p>
      <FormActions
        busy={busy}
        invalid={invalid}
        onClose={onClose}
        label="Salvar venda"
      />
    </form>
  );
}
