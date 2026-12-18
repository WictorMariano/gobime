'use client';
import { DEFAULT_WORKFLOW, productOptions } from '@/lib/products';
import { PipelinePreview } from './products';
import { useState } from 'react';
import { equalInstallments } from '@/lib/domain';
import { addDays, cents, money, today } from '@/lib/helpers';
import type { AppState, Opportunity, Sale } from '@/lib/types';
import { Btn, CheckField, Choice, Field, FormActions } from './ui';
import { useWorkspace } from './workspace';

export function SaleForm({
  opportunity,
  companyId: initialCompanyId,
  parentSale,
  state,
  onClose,
}: {
  opportunity?: Opportunity;
  companyId?: string;
  parentSale?: Sale;
  state: AppState;
  onClose: () => void;
}) {
  const { run, busy } = useWorkspace();
  const [customerMode, setCustomerMode] = useState(
    opportunity ||
      initialCompanyId ||
      parentSale ||
      state.companies.some((c) => !c.archived)
      ? 'existing'
      : 'new',
  );
  const [companyId, setCompanyId] = useState(
    opportunity?.companyId || parentSale?.companyId || initialCompanyId || '',
  );
  const [opportunityId, setOpportunityId] = useState(opportunity?.id || 'new');
  const [customer, setCustomer] = useState({
    name: '',
    contact: '',
    email: '',
    phone: '',
  });
  const [productId, setProductId] = useState(
    () =>
      state.products.find(
        (p) => !p.archived && p.id === (parentSale?.productId ?? 'product-dev'),
      )?.id ?? '',
  );
  const product = state.products.find((p) => p.id === productId && !p.archived);
  const workflow = product?.workflow ?? DEFAULT_WORKFLOW;
  const [title, setTitle] = useState(
    opportunity?.title ||
      (parentSale
        ? 'Serviço adicional'
        : product && product.name !== 'Desenvolvimento'
          ? product.name
          : 'Site institucional'),
  );
  const [value, setValue] = useState(
    opportunity?.value
      ? String(opportunity.value / 100)
      : product?.price && !parentSale
        ? String(product.price / 100)
        : '',
  );
  const [additionalItems, setAdditionalItems] = useState<
    { key: number; description: string; value: string }[]
  >([]);
  const [count, setCount] = useState('1');
  const [first, setFirst] = useState(today());
  const [customParts, setCustomParts] = useState<
    { amount: number; dueDate: string }[] | null
  >(null);
  const [paymentMethod, setPaymentMethod] = useState('Pix');
  const [firstReceived, setFirstReceived] = useState(false);
  const [receivedAt, setReceivedAt] = useState(today());
  const [closedAt, setClosedAt] = useState(today());
  const [scope, setScope] = useState('');
  const [contract, setContract] = useState('Pendente');
  const [contractReason, setReason] = useState('');
  const [createProject, setCreateProject] = useState(!parentSale);
  const [dueDate, setDueDate] = useState(addDays(today(), 30));
  const [recurring, setRecurring] = useState(false);
  const [recurringAmount, setRecurringAmount] = useState('');
  const [recurringStart, setRecurringStart] = useState(today());
  const [initialCoversRecurring, setInitialCoversRecurring] = useState<
    boolean | null
  >(null);

  const baseValue = cents(value);
  const extraTotal = additionalItems.reduce(
    (total, item) => total + cents(item.value),
    0,
  );
  const total = baseValue + extraTotal;
  let automaticParts: { amount: number; dueDate: string }[] = [];
  try {
    automaticParts = equalInstallments(total, Number(count), first);
  } catch {
    /* Form remains editable until valid. */
  }
  const parts = customParts || automaticParts;
  const sum = parts.reduce((n, part) => n + part.amount, 0);
  const valid =
    (!productId || !!product) &&
    baseValue > 0 &&
    total > 0 &&
    sum === total &&
    parts.length === Number(count) &&
    parts.every((p) => p.amount > 0 && p.dueDate) &&
    additionalItems.every(
      (item) => item.description.trim() && cents(item.value) > 0,
    ) &&
    (customerMode === 'new' ? !!customer.name.trim() : !!companyId) &&
    (!recurring || (cents(recurringAmount) > 0 && !!recurringStart));
  const availableOpportunities = state.opportunities.filter(
    (o) => o.companyId === companyId && !['Ganho', 'Perdido'].includes(o.stage),
  );
  function selectCompany(id: string) {
    setCompanyId(id);
    const pending = state.opportunities.filter(
      (o) => o.companyId === id && !['Ganho', 'Perdido'].includes(o.stage),
    );
    setOpportunityId(
      !parentSale && pending.length === 1 ? pending[0].id : 'new',
    );
    if (!parentSale && pending.length === 1) {
      setTitle(pending[0].title);
      setValue(pending[0].value ? String(pending[0].value / 100) : '');
      setCustomParts(null);
    }
  }
  return (
    <form
      className="sale-entry-form"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!valid) return;
        if (
          await run(
            'sale.create',
            {
              ...(customerMode === 'new'
                ? { customer: { ...customer, source: 'Venda direta' } }
                : { companyId }),
              ...(customerMode === 'existing' && opportunityId !== 'new'
                ? { opportunityId }
                : {}),
              productId: productId || undefined,
              title,
              value: total,
              baseValue,
              additionalItems: additionalItems.map((item) => ({
                description: item.description,
                amount: cents(item.value),
              })),
              closedAt,
              contract,
              contractReason,
              scope: scope.trim() || title,
              dueDate: createProject ? dueDate : '',
              createProject,
              installments: parts,
              paymentMethod,
              firstReceived,
              receivedAt: firstReceived ? receivedAt : '',
              recurring,
              recurringAmount: recurring ? cents(recurringAmount) : 0,
              recurringStart: recurring ? recurringStart : '',
              initialCoversRecurring:
                recurring &&
                (initialCoversRecurring ??
                  (count === '1' &&
                    total === cents(recurringAmount) &&
                    first.slice(0, 7) === recurringStart.slice(0, 7))),
              parentSaleId: parentSale?.id || '',
            },
            'Venda registrada. Valores e recebimentos atualizados.',
          )
        )
          onClose();
      }}
    >
      <div className="form-note">
        {parentSale ? (
          <>
            Adicional para <strong>{parentSale.title}</strong>. Informe somente
            os novos valores vendidos.
          </>
        ) : (
          <>
            Registre uma venda já fechada. O cliente e os recebimentos serão
            salvos juntos.
          </>
        )}
      </div>
      <h3 className="form-section">Cliente</h3>
      {opportunity || parentSale ? (
        <p className="sale-customer-name">
          {state.companies.find((c) => c.id === companyId)?.name}
        </p>
      ) : (
        <>
          <Choice
            label="Cadastro do cliente"
            value={customerMode}
            onChange={setCustomerMode}
            options={[
              { value: 'existing', label: 'Usar cliente ou lead existente' },
              { value: 'new', label: 'Cadastrar cliente nesta venda' },
            ]}
          />
          {customerMode === 'existing' ? (
            <>
              <Choice
                label="Cliente *"
                value={companyId}
                onChange={selectCompany}
                options={[
                  { value: '', label: 'Selecione o cliente' },
                  ...state.companies
                    .filter((c) => !c.archived)
                    .map((c) => ({ value: c.id, label: c.name })),
                ]}
              />
              {!!availableOpportunities.length && (
                <Choice
                  label="Aproveitar cadastro em andamento"
                  value={opportunityId}
                  onChange={(id) => {
                    setOpportunityId(id);
                    const current = availableOpportunities.find(
                      (o) => o.id === id,
                    );
                    if (current) {
                      setTitle(current.title);
                      setValue(String(current.value / 100 || ''));
                      setCustomParts(null);
                    }
                  }}
                  options={[
                    { value: 'new', label: 'Registrar outra venda' },
                    ...availableOpportunities.map((o) => ({
                      value: o.id,
                      label: `${o.title} · ${money(o.value)}`,
                    })),
                  ]}
                />
              )}
            </>
          ) : (
            <div className="form-grid">
              <Field
                label="Nome do cliente / empresa *"
                value={customer.name}
                onChange={(name) => setCustomer({ ...customer, name })}
                required
              />
              <Field
                label="Pessoa de contato"
                value={customer.contact}
                onChange={(contact) => setCustomer({ ...customer, contact })}
              />
              <Field
                label="E-mail do cliente"
                type="email"
                value={customer.email}
                onChange={(email) => setCustomer({ ...customer, email })}
              />
              <Field
                label="Telefone do cliente"
                value={customer.phone}
                onChange={(phone) => setCustomer({ ...customer, phone })}
              />
            </div>
          )}
        </>
      )}
      <h3 className="form-section">O que foi vendido</h3>
      <Choice
        label="Produto ou tipo de venda"
        value={productId || 'other'}
        options={[
          ...productOptions(state.products),
          { value: 'other', label: 'Sem produto · Desenvolvimento' },
        ]}
        onChange={(key) => {
          const chosen = state.products.find((p) => p.id === key);
          setProductId(chosen?.id ?? '');
          if (
            !title.trim() ||
            title === 'Site institucional' ||
            title === 'Serviço adicional' ||
            title === product?.name
          )
            setTitle(chosen?.name ?? 'Site institucional');
          if (
            !value ||
            (product?.price && cents(value) === product.price && !customParts)
          ) {
            setValue(chosen?.price ? String(chosen.price / 100) : '');
            setCustomParts(null);
          }
        }}
      />
      {product?.price ? (
        <p className="page-note">
          Preço sugerido de {money(product.price)}. Confira o valor combinado
          abaixo.
        </p>
      ) : null}
      <div className="form-grid">
        <Field
          label="Serviço contratado *"
          value={title}
          onChange={setTitle}
          required
        />
        <Field
          label="Valor do serviço (R$) *"
          value={value}
          onChange={(v) => {
            setValue(v);
            setCustomParts(null);
          }}
          type="number"
          min=".01"
          step=".01"
          required
        />
        <Field
          label="Data da venda *"
          value={closedAt}
          onChange={setClosedAt}
          type="date"
          max={today()}
          required
        />
        <Choice
          label="Contrato"
          value={contract}
          onChange={setContract}
          options={['Pendente', 'Enviado', 'Assinado', 'Dispensado']}
        />
        {contract === 'Dispensado' && (
          <Field
            label="Motivo da dispensa *"
            value={contractReason}
            onChange={setReason}
            required
            wide
          />
        )}
        <Field
          label="Descrição / escopo"
          value={scope}
          onChange={setScope}
          multiline
          wide
        />
      </div>
      <div className="sale-extras">
        <h3 className="form-section">Valores adicionais / upsells</h3>
        {additionalItems.map((item, index) => (
          <div className="sale-extra-row" key={item.key}>
            <Field
              label={`Descrição do adicional ${index + 1} *`}
              value={item.description}
              required
              onChange={(description) =>
                setAdditionalItems(
                  additionalItems.map((x) =>
                    x.key === item.key ? { ...x, description } : x,
                  ),
                )
              }
            />
            <Field
              label={`Valor do adicional ${index + 1} (R$) *`}
              value={item.value}
              type="number"
              min=".01"
              step=".01"
              required
              onChange={(v) => {
                setAdditionalItems(
                  additionalItems.map((x) =>
                    x.key === item.key ? { ...x, value: v } : x,
                  ),
                );
                setCustomParts(null);
              }}
            />
            <Btn
              type="button"
              small
              onClick={() => {
                setAdditionalItems(
                  additionalItems.filter((x) => x.key !== item.key),
                );
                setCustomParts(null);
              }}
            >
              Remover
            </Btn>
          </div>
        ))}
        <Btn
          type="button"
          onClick={() =>
            setAdditionalItems([
              ...additionalItems,
              { key: Date.now(), description: '', value: '' },
            ])
          }
        >
          Adicionar valor adicional
        </Btn>
      </div>
      <div className="sale-total-summary" aria-live="polite">
        <span>
          Serviço {money(baseValue || 0)} + adicionais {money(extraTotal || 0)}
        </span>
        <strong>Total da venda: {money(total || 0)}</strong>
      </div>
      <h3 className="form-section">Recebimento</h3>
      <div className="form-grid">
        <Choice
          label="Condição de pagamento"
          value={count}
          onChange={(v) => {
            setCount(v);
            setCustomParts(null);
          }}
          options={[
            { value: '1', label: 'À vista' },
            ...[2, 3, 4, 5].map((n) => ({
              value: String(n),
              label: `Parcelado em ${n} vezes`,
            })),
          ]}
        />
        <Choice
          label="Forma de recebimento"
          value={paymentMethod}
          onChange={setPaymentMethod}
          options={[
            'Pix',
            'Transferência',
            'Cartão de crédito',
            'Cartão de débito',
            'Boleto',
            'Dinheiro',
            'Outro',
          ]}
        />
        <Field
          label={count === '1' ? 'Vencimento *' : 'Primeiro vencimento *'}
          value={first}
          onChange={(v) => {
            setFirst(v);
            setCustomParts(null);
          }}
          type="date"
          required
        />
      </div>
      <p className="form-note">
        Os valores são divididos automaticamente. Você pode ajustar cada parcela
        abaixo.
      </p>
      <div className="installments">
        {parts.map((part, index) => (
          <div className="installment-row" key={index}>
            <span>
              {index + 1}/{parts.length}
            </span>
            <Field
              label={`Valor da parcela ${index + 1} (R$)`}
              type="number"
              min=".01"
              step=".01"
              required
              value={String(part.amount / 100)}
              onChange={(v) =>
                setCustomParts(
                  parts.map((x, i) =>
                    i === index ? { ...x, amount: cents(v) } : x,
                  ),
                )
              }
            />
            <Field
              label={`Vencimento da parcela ${index + 1}`}
              type="date"
              required
              value={part.dueDate}
              onChange={(v) =>
                setCustomParts(
                  parts.map((x, i) => (i === index ? { ...x, dueDate: v } : x)),
                )
              }
            />
          </div>
        ))}
      </div>
      {sum !== total && (
        <p className="form-note error-note" role="alert">
          As parcelas somam {money(sum)}. Ajuste para {money(total)}.
        </p>
      )}
      <CheckField
        label={
          count === '1'
            ? 'Já recebi o pagamento à vista'
            : 'Já recebi a primeira parcela'
        }
        checked={firstReceived}
        onChange={setFirstReceived}
      />
      {firstReceived && (
        <Field
          label="Data do recebimento *"
          value={receivedAt}
          onChange={setReceivedAt}
          type="date"
          min={closedAt}
          max={today()}
          required
        />
      )}
      <h3 className="form-section">Recorrência mensal</h3>
      <CheckField
        label="Esta venda tem recorrência mensal"
        checked={recurring}
        onChange={setRecurring}
      />
      {recurring && (
        <div className="recurrence-box">
          <div className="form-grid">
            <Field
              label="Valor mensal da recorrência (R$) *"
              value={recurringAmount}
              onChange={setRecurringAmount}
              type="number"
              min=".01"
              step=".01"
              required
            />
            <Field
              label="Início da recorrência *"
              value={recurringStart}
              onChange={setRecurringStart}
              type="date"
              required
            />
          </div>
          <CheckField
            label="O pagamento inicial é a primeira mensalidade"
            checked={
              initialCoversRecurring ??
              (count === '1' &&
                total === cents(recurringAmount) &&
                first.slice(0, 7) === recurringStart.slice(0, 7))
            }
            onChange={setInitialCoversRecurring}
          />
          <p className="form-note">
            {money(cents(recurringAmount) || 0)}/mês no MRR. As mensalidades
            aparecerão no financeiro por competência; o caixa só muda ao
            registrar um recebimento. Se o pagamento inicial cobre a primeira
            mensalidade, não haverá outra cobrança nesse mês.
          </p>
        </div>
      )}
      <h3 className="form-section">Entrega</h3>
      <CheckField
        label="Criar projeto no Kanban"
        checked={createProject}
        onChange={setCreateProject}
      />
      {createProject && (
        <div className="product-preview">
          <strong>Kanban de {workflow}</strong>
          <PipelinePreview workflow={workflow} />
        </div>
      )}
      {createProject && (
        <Field
          label="Prazo de entrega"
          value={dueDate}
          onChange={setDueDate}
          type="date"
        />
      )}
      <FormActions
        busy={busy}
        invalid={!valid}
        onClose={onClose}
        label="Registrar venda"
      />
    </form>
  );
}
