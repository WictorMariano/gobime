'use client';
import { ProductPicker } from './product-picker';
import { projectForProduct, stageLabel, workflowOf } from '@/lib/products';
import { cents, money, netPayments, today } from '@/lib/helpers';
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
    productId: sale.productId,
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
  const linkedProject=s.projects.find(p=>p.saleId===sale.id);
  const target=linkedProject && projectForProduct(linkedProject,s.tasks,sale,s.products.find(p=>p.id===v.productId)).project;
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
    invoices.some((i) => cents(i.amount) < netPayments(s, i.id));
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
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
      <ProductPicker sale={sale} label="Produto ou tipo de venda" productId={v.productId} project={linkedProject}
        onChange={productId=>set({...v,productId})} />
      {target && v.productId !== sale.productId &&
        <p className="form-note">Após salvar, o projeto ficará em {workflowOf(target)} · {stageLabel(target)}.</p>}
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
