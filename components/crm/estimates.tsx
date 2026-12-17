'use client';
import { Calculator, Copy, Plus, Save } from 'lucide-react';
import { useState } from 'react';
import { calculateEstimate } from '@/lib/studio';
import { equalInstallments } from '@/lib/domain';
import { cents, fmtDate, money, today } from '@/lib/helpers';
import type { EstimateInput } from '@/lib/types';
import { Btn, Choice, Field } from './ui';
import { notify, useWorkspace } from './workspace';

const initial = (): EstimateInput => ({
  title: 'Site institucional',
  hourlyRate: 10000,
  items: [
    { label: 'Planejamento e briefing', hours: 4 },
    { label: 'Design', hours: 8 },
    { label: 'Desenvolvimento', hours: 16 },
    { label: 'Testes e publicação', hours: 4 },
  ],
  expenses: 0,
  contingencyPercent: 10,
  taxPercent: 0,
  marginPercent: 20,
  installments: 2,
  recurringAmount: 0,
  notes: '',
});
export function EstimateCalculator() {
  const { snapshot, run, busy } = useWorkspace();
  const [v, set] = useState<EstimateInput>(initial);
  const [selected, setSelected] = useState('');
  const [saved, setSaved] = useState(false);
  if (saved && !selected && snapshot?.state.estimates[0])
    setSelected(snapshot.state.estimates[0].id);
  function update(change: Partial<EstimateInput>) {
    set({ ...v, ...change });
    setSaved(false);
  }
  let result: ReturnType<typeof calculateEstimate> | null = null;
  let error = '';
  try {
    result = calculateEstimate(v);
  } catch (e) {
    error =
      e instanceof Error && 'issues' in e
        ? String((e as { issues: { message: string }[] }).issues[0]?.message)
        : e instanceof Error
          ? e.message
          : 'Revise os valores.';
  }
  const parts = result
    ? equalInstallments(result.price, v.installments, today())
    : [];
  async function copy() {
    if (!result) return;
    const content = [
      v.title,
      ...v.items.map((item) => `${item.label}: ${item.hours}h`),
      `Total estimado: ${result.hours}h`,
      `Orçamento: ${money(result.price)}`,
      `Pagamento: ${v.installments === 1 ? 'à vista' : `${v.installments} parcelas: ${parts.map((p) => money(p.amount)).join(' + ')}`}`,
      v.recurringAmount
        ? `Recorrência mensal: ${money(v.recurringAmount)}`
        : '',
      v.notes,
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(content);
      notify('Resumo do orçamento copiado.');
    } catch {
      notify(
        'Não foi possível copiar. Verifique a permissão da área de transferência.',
        'error',
      );
    }
  }
  return (
    <>
      <div className="studio-toolbar">
        <p>
          Estime o esforço e ajuste seus custos e sua margem antes de definir o
          preço.
        </p>
        <Btn
          onClick={() => {
            set(initial());
            setSelected('');
            setSaved(false);
          }}
        >
          <Plus size={16} /> Novo cálculo
        </Btn>
      </div>
      <div className="estimate-layout">
        <form
          className="panel studio-panel"
          onSubmit={async (event) => {
            event.preventDefault();
            if (
              result &&
              (await run(
                'estimate.save',
                { ...v, ...(selected ? { id: selected } : {}) },
                'Orçamento salvo para consulta.',
              ))
            )
              setSaved(true);
          }}
        >
          <h2>
            <Calculator size={20} /> Composição do orçamento
          </h2>
          <div className="form-grid">
            <Field
              label="Nome do orçamento *"
              value={v.title}
              onChange={(title) => update({ title })}
              required
            />
            <Field
              label="Valor da sua hora (R$)"
              type="number"
              min=".01"
              step=".01"
              value={String(v.hourlyRate / 100)}
              onChange={(value) => update({ hourlyRate: cents(value) })}
              required
            />
          </div>
          <h3 className="form-section">Horas por etapa</h3>
          {v.items.map((item, index) => (
            <div className="estimate-item" key={index}>
              <Field
                label={`Etapa ${index + 1}`}
                value={item.label}
                onChange={(label) =>
                  update({
                    items: v.items.map((x, i) =>
                      i === index ? { ...x, label } : x,
                    ),
                  })
                }
                required
              />
              <Field
                label={`Horas da etapa ${index + 1}`}
                value={String(item.hours)}
                type="number"
                min="0"
                max="10000"
                step=".5"
                onChange={(hours) =>
                  update({
                    items: v.items.map((x, i) =>
                      i === index ? { ...x, hours: Number(hours) } : x,
                    ),
                  })
                }
                required
              />
              <Btn
                small
                type="button"
                disabled={v.items.length === 1}
                aria-label={`Remover etapa ${index + 1}`}
                onClick={() =>
                  update({ items: v.items.filter((_, i) => i !== index) })
                }
              >
                Remover
              </Btn>
            </div>
          ))}
          <Btn
            type="button"
            small
            disabled={v.items.length >= 30}
            onClick={() =>
              update({ items: [...v.items, { label: 'Nova etapa', hours: 0 }] })
            }
          >
            Adicionar etapa
          </Btn>
          <h3 className="form-section">Custos e margem</h3>
          <div className="form-grid">
            <Field
              label="Custos extras (R$)"
              value={String(v.expenses / 100)}
              type="number"
              min="0"
              step=".01"
              onChange={(value) => update({ expenses: cents(value) })}
            />
            <Field
              label="Reserva para imprevistos (%)"
              value={String(v.contingencyPercent)}
              type="number"
              min="0"
              max="100"
              step=".1"
              onChange={(value) =>
                update({ contingencyPercent: Number(value) })
              }
            />
            <Field
              label="Taxas e impostos estimados (%)"
              value={String(v.taxPercent)}
              type="number"
              min="0"
              max="99"
              step=".1"
              onChange={(value) => update({ taxPercent: Number(value) })}
            />
            <Field
              label="Margem desejada sobre o preço (%)"
              value={String(v.marginPercent)}
              type="number"
              min="0"
              max="99"
              step=".1"
              onChange={(value) => update({ marginPercent: Number(value) })}
            />
            <Choice
              label="Condição de pagamento"
              value={String(v.installments)}
              onChange={(value) => update({ installments: Number(value) })}
              options={[
                { value: '1', label: 'À vista' },
                ...Array.from({ length: 59 }, (_, i) => i + 2).map((n) => ({
                  value: String(n),
                  label: `${n} parcelas`,
                })),
              ]}
            />
            <Field
              label="Recorrência mensal opcional (R$)"
              value={String(v.recurringAmount / 100)}
              type="number"
              min="0"
              step=".01"
              onChange={(value) => update({ recurringAmount: cents(value) })}
            />
            <Field
              label="Escopo e observações"
              value={v.notes}
              onChange={(notes) => update({ notes })}
              multiline
              wide
            />
          </div>
          <p className="page-note">
            Os valores iniciais são apenas um exemplo. Ajuste a hora, os custos
            e as taxas à realidade da Gobime.
          </p>
          <Btn kind="primary" type="submit" disabled={busy || !result || saved}>
            <Save size={16} />{' '}
            {saved
              ? 'Orçamento salvo'
              : selected
                ? 'Atualizar orçamento'
                : 'Salvar orçamento'}
          </Btn>
        </form>
        <aside className="panel estimate-result" aria-live="polite">
          <span className="eyebrow">PREÇO ESTIMADO</span>
          {result ? (
            <>
              <strong className="estimate-price">{money(result.price)}</strong>
              <p>{result.hours} horas de trabalho estimadas</p>
              <dl>
                <div>
                  <dt>Seu trabalho</dt>
                  <dd>{money(result.labor)}</dd>
                </div>
                <div>
                  <dt>Custos extras</dt>
                  <dd>{money(v.expenses)}</dd>
                </div>
                <div>
                  <dt>Reserva para imprevistos</dt>
                  <dd>{money(result.contingency)}</dd>
                </div>
                <div>
                  <dt>Taxas estimadas</dt>
                  <dd>{money(result.taxes)}</dd>
                </div>
                <div>
                  <dt>Margem projetada</dt>
                  <dd>{money(result.margin)}</dd>
                </div>
              </dl>
              <div className="estimate-payment">
                <strong>
                  {v.installments === 1
                    ? 'Pagamento à vista'
                    : `${v.installments} parcelas`}
                </strong>
                {parts.map((p, i) => (
                  <span key={i}>
                    {i + 1}/{parts.length} · {money(p.amount)}
                  </span>
                ))}
              </div>
              {v.recurringAmount > 0 && (
                <p>+ {money(v.recurringAmount)}/mês de recorrência</p>
              )}
              <Btn onClick={() => void copy()}>
                <Copy size={16} /> Copiar resumo
              </Btn>
              <p className="page-note">
                Preço = (trabalho + custos + reserva) ÷ (1 − taxas − margem). A
                recorrência fica separada.
              </p>
            </>
          ) : (
            <p className="form-note error-note" role="alert">
              {error}
            </p>
          )}
          <p className="page-note">
            Salvar um orçamento não registra uma venda nem movimenta o
            financeiro.
          </p>
        </aside>
      </div>
      <section className="panel studio-panel saved-estimates">
        <h2>Orçamentos salvos</h2>
        {!snapshot!.state.estimates.length && (
          <p>Seus cálculos salvos aparecerão aqui.</p>
        )}
        {snapshot!.state.estimates.map((estimate) => (
          <div className="saved-estimate" key={estimate.id}>
            <div>
              <strong>{estimate.title}</strong>
              <p>
                {money(calculateEstimate(estimate).price)} · atualizado em{' '}
                {fmtDate(estimate.updatedAt)}
              </p>
            </div>
            <Btn
              small
              onClick={() => {
                set({
                  ...estimate,
                  items: estimate.items.map((i) => ({ ...i })),
                });
                setSelected(estimate.id);
                setSaved(false);
              }}
            >
              Abrir orçamento
            </Btn>
          </div>
        ))}
      </section>
    </>
  );
}
