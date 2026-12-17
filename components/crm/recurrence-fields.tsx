'use client';
import { CheckField, Field } from './ui';
import { today } from '@/lib/helpers';
export type RecurrenceInput = {
  recurring: boolean; recurringAmount: string; recurringStart: string;
  initialCoversRecurring: boolean; recurringApplyFrom: string;
};
export function RecurrenceFields({ value, onChange, editing = true }: {
  value: RecurrenceInput; onChange: (value: RecurrenceInput) => void; editing?: boolean;
}) {
  return <>
    <CheckField label="Venda com recorrência mensal" checked={value.recurring} onChange={recurring => onChange({ ...value, recurring })} />
    {value.recurring && <div className="recurrence-box">
      <div className="form-grid">
        <Field label="Valor mensal da recorrência (R$) *" type="number" min=".01" step=".01" value={value.recurringAmount} onChange={recurringAmount => onChange({ ...value, recurringAmount })} required />
        <Field label="Início da recorrência *" type="date" value={value.recurringStart} onChange={recurringStart => onChange({ ...value, recurringStart })} required />
      </div>
      <CheckField label="O pagamento inicial é a primeira mensalidade" checked={value.initialCoversRecurring} onChange={initialCoversRecurring => onChange({ ...value, initialCoversRecurring })} />
      <p className="form-note">{value.initialCoversRecurring ? 'A parcela inicial será vinculada à primeira competência. Não será criada outra cobrança nesse mês.' : 'O serviço inicial e as mensalidades são cobranças separadas.'}</p>
    </div>}
    {editing && <Field label="Aplicar alteração às mensalidades não pagas a partir de *" type="date" max={today()} value={value.recurringApplyFrom} onChange={recurringApplyFrom => onChange({ ...value, recurringApplyFrom })} required />}
    <p className="form-note">Cobranças mensais são geradas no financeiro até o mês atual. Recebimentos já registrados são preservados; o dinheiro só entra quando você registrar o pagamento.</p>
  </>;
}
