'use client';
import type { PageActions } from './actions';
import { Btn } from './ui';
import { useWorkspace } from './workspace';

export function FinancialContextActions({ id, entity, open }: { id: string; entity: 'payment' | 'invoice' | 'expense'; open: PageActions['open'] }) {
  const { snapshot } = useWorkspace();
  const state = snapshot!.state;
  const payment = entity === 'payment' ? state.payments.find(item => item.id === id) : undefined;
  const invoice = state.invoices.find(item => item.id === (payment?.targetId || (entity === 'invoice' ? id : '')));
  const sale = state.sales.find(item => item.id === (invoice?.saleId || (payment?.kind === 'refund' ? payment.targetId : '')));
  if (!sale || sale.status !== 'active') return null;
  return <section className="financial-context-actions">
    <h3>Contrato associado</h3>
    <p className="form-note">Excluir ou estornar um pagamento corrige o caixa. Para interromper as próximas cobranças, encerre a recorrência ou cancele o contrato.</p>
    <div className="inline-actions">
      {sale.recurring && <Btn type="button" onClick={() => open({ kind: 'recurrence-stop', id: sale.id })}>Encerrar recorrência</Btn>}
      <Btn type="button" onClick={() => open({ kind: 'cancel-sale', id: sale.id })}>Cancelar contrato</Btn>
    </div>
  </section>;
}
