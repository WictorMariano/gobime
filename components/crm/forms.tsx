'use client';
import { ProductPicker } from './product-picker';
import { projectForProduct, DEFAULT_WORKFLOW, workflowOf, stageLabel } from '@/lib/products';
import {
  addDays,
  balance,
  cents,
  money,
  netPayments,
  today,
} from '@/lib/helpers';
import type {
  AppState,
  Company,
  Expense,
  Invoice,
  MessageTemplate,
  Meeting,
  Opportunity,
  Project,
  SalesScript,
  StructureItem,
} from '@/lib/types';
import { SALES_SCRIPT_COLORS } from '@/lib/types';
import { CADENCE, STAGES } from '@/lib/types';
import { useState } from 'react';
import { Btn, CheckField, Choice, Field, FormActions } from './ui';
import { useWorkspace } from './workspace';
import { RecurrenceFields } from './recurrence-fields';

type End = { onClose: () => void };
export function LeadForm({ company, onClose }: { company?: Company } & End) {
  const { run, busy } = useWorkspace();
  const [v, set] = useState({
    name: company?.name || '',
    contact: company?.contact || '',
    role: company?.role || 'Dono / decisor',
    niche: company?.niche || 'Arquitetura',
    city: company?.city || '',
    phone: company?.phone || '',
    email: company?.email || '',
    instagram: company?.instagram || '',
    website: company?.website || '',
    source: company?.source || 'Instagram',
    notes: company?.notes || '',
    optOut: company?.optOut || false,
  });
  const change = (k: string) => (x: string) => set((p) => ({ ...p, [k]: x }));
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await run(
            'lead.save',
            { ...v, id: company?.id },
            company
              ? 'Cadastro atualizado.'
              : 'Lead cadastrado. Sua próxima oportunidade já está no radar.',
          )
        )
          onClose();
      }}
    >
      <div className="form-grid">
        <Field
          label="Nome do negócio *"
          value={v.name}
          onChange={change('name')}
          required
        />
        <Field
          label="Pessoa de contato"
          value={v.contact}
          onChange={change('contact')}
        />
        <Choice
          label="Papel no negócio"
          value={v.role}
          onChange={change('role')}
          options={['Dono / decisor', 'Responsável', 'Contato']}
        />
        <Choice
          label="Nicho"
          value={v.niche}
          onChange={change('niche')}
          options={[
            ...new Set([
              'Finanças',
              'Marketing',
              'Construção Civil',
              'Arquitetura',
              'Saúde',
              'Advocacia',
              'Gastronomia',
              'Design',
              'Varejo',
              'Decoração',
              'Outros',
              v.niche,
            ]),
          ]}
        />
        <Field label="Cidade / UF" value={v.city} onChange={change('city')} />
        <Field
          label="WhatsApp"
          value={v.phone}
          onChange={change('phone')}
          placeholder="DDD + número"
          type="tel"
        />
        <Field
          label="E-mail"
          value={v.email}
          onChange={change('email')}
          type="email"
        />
        <Choice
          label="Origem"
          value={v.source}
          onChange={change('source')}
          options={[
            ...new Set([
              'Instagram',
              'Indicação',
              'Google',
              'LinkedIn',
              'Prospecção ativa',
              'Cadastro manual',
              'Outros',
              v.source,
            ]),
          ]}
        />
        <Field
          label="Instagram (link)"
          value={v.instagram}
          onChange={change('instagram')}
        />
        <Field label="Site" value={v.website} onChange={change('website')} />
        <Field
          label="Observações"
          value={v.notes}
          onChange={change('notes')}
          multiline
          wide
        />
        {company && (
          <CheckField
            label="Não contatar este negócio"
            checked={v.optOut}
            onChange={(x) => set((p) => ({ ...p, optOut: x }))}
          />
        )}
      </div>
      <FormActions
        busy={busy}
        onClose={onClose}
        label={company ? 'Salvar cadastro' : 'Cadastrar lead'}
      />
    </form>
  );
}

export function OpportunityForm({
  opportunity,
  companyId,
  state,
  onClose,
}: { opportunity?: Opportunity; companyId?: string; state: AppState } & End) {
  const { run, busy } = useWorkspace();
  const [v, set] = useState({
    companyId:
      opportunity?.companyId || companyId || state.companies[0]?.id || '',
    title: opportunity?.title || 'Site institucional',
    value: String((opportunity?.value || 0) / 100),
    stage: opportunity?.stage || 'Novo',
    nextAction: opportunity?.nextAction || 'Agendar primeira conversa',
    nextDate: opportunity?.nextDate || today(),
  });
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await run(
            'opportunity.save',
            { ...v, value: cents(v.value), id: opportunity?.id },
            'Oportunidade salva.',
          )
        )
          onClose();
      }}
    >
      <div className="form-grid">
        <Choice
          label="Negócio"
          value={v.companyId}
          onChange={(companyId) => set({ ...v, companyId })}
          options={state.companies
            .filter((c) => !c.archived)
            .map((c) => ({ value: c.id, label: c.name }))}
        />
        <Field
          label="Serviço / oportunidade *"
          value={v.title}
          onChange={(title) => set({ ...v, title })}
          required
        />
        <Field
          label="Valor estimado (R$)"
          value={v.value}
          onChange={(value) => set({ ...v, value })}
          type="number"
          min="0"
          step=".01"
        />
        <Choice
          label="Etapa"
          value={v.stage}
          onChange={(stage) => set({ ...v, stage: stage as typeof v.stage })}
          options={STAGES.filter((x) => x !== 'Ganho')}
        />
        <Field
          label={v.stage === 'Perdido' ? 'Motivo da perda *' : 'Próximo passo'}
          value={v.nextAction}
          onChange={(nextAction) => set({ ...v, nextAction })}
          required={v.stage === 'Perdido'}
        />
        <Field
          label="Data da próxima ação"
          value={v.nextDate}
          onChange={(nextDate) => set({ ...v, nextDate })}
          type="date"
        />
      </div>
      <FormActions busy={busy} onClose={onClose} />
    </form>
  );
}

export function ContactForm({
  opportunity,
  state,
  onClose,
}: { opportunity: Opportunity; state: AppState } & End) {
  const { run, busy } = useWorkspace();
  const isCadence = opportunity.cadenceStatus === 'active',
    warm = isCadence && opportunity.cadenceStep < 2;
  const [v, set] = useState({
    kind: warm ? 'warmup' : 'contact',
    channel: 'WhatsApp',
    date: today(),
    note: isCadence ? CADENCE[opportunity.cadenceStep].action : '',
    result: 'Sem resposta',
    completeCadence: isCadence,
    nextDate: addDays(today(), 1),
    nextAction: 'Retomar a conversa',
  });
  const company = state.companies.find((c) => c.id === opportunity.companyId);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await run(
            'interaction.add',
            { ...v, opportunityId: opportunity.id },
            'Interação registrada. Próximos passos atualizados.',
          )
        )
          onClose();
      }}
    >
      <div className="form-note">
        Conversa com <strong>{company?.contact || company?.name}</strong>
        {isCadence && <> · Etapa: {CADENCE[opportunity.cadenceStep].name}</>}
      </div>
      <div className="form-grid">
        <Choice
          label="Tipo de interação"
          value={v.kind}
          onChange={(kind) =>
            set({
              ...v,
              kind,
              completeCadence:
                kind === 'note' || kind === 'response' ? false : isCadence,
            })
          }
          options={[
            { value: 'contact', label: 'Abordagem direta' },
            { value: 'response', label: 'Resposta recebida' },
            { value: 'warmup', label: 'Aquecimento / engajamento' },
            { value: 'note', label: 'Anotação' },
          ]}
        />
        <Choice
          label="Canal"
          value={v.channel}
          onChange={(channel) => set({ ...v, channel })}
          options={[
            'WhatsApp',
            'Instagram',
            'E-mail',
            'Telefone',
            'Presencial',
          ]}
        />
        <Field
          label="Data efetiva"
          value={v.date}
          onChange={(date) => set({ ...v, date })}
          type="date"
          max={today()}
          required
        />
        <Choice
          label="Resultado"
          value={v.result}
          onChange={(result) => set({ ...v, result })}
          options={[
            'Sem resposta',
            'Respondeu',
            'Reunião marcada',
            'Não contatar',
          ]}
        />
        <Field
          label="Resumo da interação *"
          value={v.note}
          onChange={(note) => set({ ...v, note })}
          required
          multiline
          wide
        />
        {(v.kind === 'response' ||
          ['Respondeu', 'Reunião marcada'].includes(v.result)) && (
          <>
            <Field
              label="Próximo passo *"
              value={v.nextAction}
              onChange={(nextAction) => set({ ...v, nextAction })}
              required
            />
            <Field
              label="Quando?"
              value={v.nextDate}
              onChange={(nextDate) => set({ ...v, nextDate })}
              type="date"
              required
            />
          </>
        )}
        {isCadence && ['contact', 'warmup'].includes(v.kind) && (
          <div className="span-2">
            <CheckField
              label="Concluir a etapa atual da cadência"
              checked={v.completeCadence}
              onChange={(completeCadence) => set({ ...v, completeCadence })}
            />
          </div>
        )}
      </div>
      <FormActions busy={busy} onClose={onClose} label="Registrar interação" />
    </form>
  );
}

export function CadenceForm({
  opportunity,
  onClose,
}: { opportunity: Opportunity } & End) {
  const { run, busy } = useWorkspace();
  const [operation, setOperation] = useState(
      opportunity.cadenceStatus === 'inactive' ||
        opportunity.cadenceStatus === 'completed'
        ? 'start'
        : 'postpone',
    ),
    [date, setDate] = useState(opportunity.nextDate || today());
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await run(
            'cadence.set',
            { id: opportunity.id, operation, date },
            'Cadência atualizada.',
          )
        )
          onClose();
      }}
    >
      <div className="form-grid">
        <Choice
          label="O que deseja fazer?"
          value={operation}
          onChange={setOperation}
          options={[
            { value: 'start', label: 'Iniciar novo ciclo' },
            { value: 'postpone', label: 'Reagendar próxima ação' },
            { value: 'pause', label: 'Pausar cadência' },
            { value: 'resume', label: 'Retomar cadência' },
            { value: 'stop', label: 'Encerrar cadência' },
          ]}
        />
        {!['pause', 'stop'].includes(operation) && (
          <Field
            label="Próxima ação em"
            value={date}
            onChange={setDate}
            type="date"
            required
          />
        )}
      </div>
      <p className="form-note">
        Dias úteis de segunda a sexta. Tarefas atrasadas continuam na fila até
        serem concluídas. Um novo ciclo reinicia as tentativas.
      </p>
      <FormActions busy={busy} onClose={onClose} />
    </form>
  );
}

export { SaleForm } from './sale-form';

export function RecurrenceForm({ sale, onClose }: { sale: AppState['sales'][number] } & End) {
  const { run, busy } = useWorkspace();
  const [v, set] = useState({
    recurring: sale.recurring, recurringAmount: String(sale.recurringAmount / 100 || ''),
    recurringStart: sale.recurringStart || today(), initialCoversRecurring: sale.initialCoversRecurring || false,
    recurringApplyFrom: today().slice(0, 7) + '-01',
  });
  return <form onSubmit={async e => {
    e.preventDefault();
    if (await run('sale.recurrence', {
      ...v, id: sale.id, recurringAmount: v.recurring ? cents(v.recurringAmount) : 0,
      recurringStart: v.recurring ? v.recurringStart : '',
    }, 'Recorrência e cobranças atualizadas.')) onClose();
  }}>
    <p className="form-note">{sale.title}</p>
    <RecurrenceFields value={v} onChange={set} />
    <FormActions busy={busy} invalid={v.recurring && cents(v.recurringAmount) <= 0} onClose={onClose} />
  </form>;
}

export function MeetingForm({
  meeting,
  state,
  onClose,
}: { meeting?: Meeting; state: AppState } & End) {
  const { run, busy } = useWorkspace();
  const [value, setValue] = useState({
    companyId: meeting?.companyId || '',
    title: meeting?.title || 'Reunião de diagnóstico',
    date: meeting?.date || today(),
    startTime: meeting?.startTime || '10:00',
    endTime: meeting?.endTime || '10:45',
    location: meeting?.location || 'Google Meet',
    notes: meeting?.notes || '',
    status: meeting?.status || 'Agendada',
  });
  const update = (key: string) => (next: string) =>
    setValue((current) => ({ ...current, [key]: next }));
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (
          await run(
            'meeting.save',
            { ...value, id: meeting?.id },
            meeting ? 'Agendamento atualizado.' : 'Reunião agendada.',
          )
        )
          onClose();
      }}
    >
      <div className="form-grid">
        <Field
          label="Título *"
          value={value.title}
          onChange={update('title')}
          required
        />
        <Choice
          label="Cliente ou lead"
          value={value.companyId}
          onChange={update('companyId')}
          options={[
            { value: '', label: 'Sem vínculo' },
            ...state.companies
              .filter((company) => !company.archived)
              .map((company) => ({ value: company.id, label: company.name })),
          ]}
        />
        <Field
          label="Data *"
          type="date"
          value={value.date}
          onChange={update('date')}
          required
        />
        <Field
          label="Início *"
          type="time"
          value={value.startTime}
          onChange={update('startTime')}
          required
        />
        <Field
          label="Término *"
          type="time"
          value={value.endTime}
          onChange={update('endTime')}
          required
        />
        <Field
          label="Local ou link"
          value={value.location}
          onChange={update('location')}
        />
        <Choice
          label="Situação"
          value={value.status}
          onChange={update('status')}
          options={['Agendada', 'Concluída', 'Cancelada']}
        />
        <Field
          label="Observações"
          value={value.notes}
          onChange={update('notes')}
          multiline
          wide
        />
      </div>
      <FormActions
        busy={busy}
        onClose={onClose}
        label={meeting ? 'Salvar agendamento' : 'Agendar reunião'}
      />
    </form>
  );
}

export function ProjectForm({
  project,
  onClose,
  onMove,
  onRecurrence,
  onSaleEdit,
}: { project: Project; requestedStage?: string; onMove?: () => void; onRecurrence?: () => void; onSaleEdit?: () => void } & End) {
  const { run, busy, snapshot } = useWorkspace();
  const state=snapshot!.state;
  const sale=state.sales.find(s=>s.id===project.saleId)!;
  const [productId,setProductId]=useState(sale.productId);
  const changing=productId!==sale.productId;
  const plan=projectForProduct(project, state.tasks, sale, state.products.find(p=>p.id===productId)).project;
  const website=workflowOf(plan)===DEFAULT_WORKFLOW;
  const [v, set] = useState({
    ...project,
    previousChecklists: undefined,
    stage: project.stage,
    condition: project.condition === 'Cancelado' ? 'Ativo' : project.condition,
    reason: '',
  });
  function chooseProduct(id:string|undefined) {
    const next=projectForProduct(project, state.tasks, sale, state.products.find(p=>p.id===id)).project;
    setProductId(id);
    set({...v,stage:next.stage,approvals:next.approvals,service:v.service===plan.service?next.service:v.service});
  }
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const move = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement|null)?.value==='save-move';
        if (await run('project.save', {...v,productId}, changing ? 'Produto e venda atualizados. Kanban de ' + workflowOf(plan) + '.' : 'Projeto atualizado.')) {
          if(move && onMove) onMove();
          else onClose();
        }
      }}
    >
      <ProductPicker sale={sale} project={project} productId={productId} onChange={chooseProduct}/>
      <div className="form-grid">
        <Field label="Nome do projeto *" value={v.title} onChange={title => set({ ...v, title })} required />
        <Field label="Serviço do projeto *" value={v.service} onChange={service => set({ ...v, service })} required />
        <div className="form-field">
          <span>{changing ? 'Após salvar' : 'Etapa atual'} · {workflowOf(plan)} · {stageLabel(plan)}</span>
          {onMove && (
            changing ? <Btn type="submit" value="save-move" disabled={busy}>Salvar e mover projeto</Btn> :
            <Btn type="button" onClick={onMove}>
              Mudar etapa e resolver pendências
            </Btn>
          )}
          <small>Salve as alterações antes de mudar de etapa.</small>
        </div>
        <Choice
          label="Condição"
          value={v.condition}
          onChange={(condition) =>
            set({ ...v, condition: condition as typeof v.condition })
          }
          options={['Ativo', 'Bloqueado', 'Pausado']}
        />
        <Field
          label="Responsável"
          value={v.owner}
          onChange={(owner) => set({ ...v, owner })}
          required
        />
        <Field
          label="Prazo de entrega"
          value={v.dueDate}
          onChange={(dueDate) => set({ ...v, dueDate })}
          type="date"
        />
        {v.condition !== 'Ativo' && (
          <Field
            label="Motivo do bloqueio / pausa *"
            value={v.conditionReason}
            onChange={(conditionReason) => set({ ...v, conditionReason })}
            required
            wide
          />
        )}
        <Field
          label="Link de prévia"
          value={v.previewUrl}
          onChange={(previewUrl) => set({ ...v, previewUrl })}
        />
        <Field
          label={website ? "URL final" : "Link da entrega (opcional)"}
          value={v.url}
          onChange={(url) => set({ ...v, url })}
        />
        <Field
          label="Briefing e materiais"
          value={v.briefing}
          onChange={(briefing) => set({ ...v, briefing })}
          multiline
          wide
        />
        <Field
          label="Observações"
          value={v.notes}
          onChange={(notes) => set({ ...v, notes })}
          multiline
          wide
        />
        <Field
          label="Motivo da mudança de prazo / reabertura"
          value={v.reason}
          onChange={(reason) => set({ ...v, reason })}
          wide
          required={
            project.dueDate !== v.dueDate ||
            (project.stage === 'Entregue' && v.stage !== 'Entregue')
          }
        />
      </div>
      {website && <>
      <h3 className="form-section">Aprovações e critérios de entrega</h3>
      <div className="check-list">
        {[
          ['briefing', 'Briefing e materiais completos'],
          ['design', 'Design aprovado pelo cliente'],
          ['review', 'Revisão e ajustes aprovados'],
          ['publish', 'Publicação autorizada e checklist final concluído'],
        ].map(([key, label]) => (
          <CheckField
            key={key}
            label={label}
            checked={v.approvals.includes(key)}
            onChange={(checked) =>
              set({
                ...v,
                approvals: checked
                  ? [...v.approvals, key]
                  : v.approvals.filter((x) => x !== key),
              })
            }
          />
        ))}
      </div>
      </>}
      <div className="card-action-row">
        {onSaleEdit && <Btn type="button" onClick={onSaleEdit}>Editar venda e recebimentos</Btn>}
        {onRecurrence && <Btn type="button" onClick={onRecurrence}>Editar recorrência</Btn>}
      </div>
      <p className="page-note">Salve as alterações do projeto antes de abrir a venda ou a recorrência.</p>
      <FormActions busy={busy} onClose={onClose} />
    </form>
  );
}

export function TaskForm({ projectId, onClose }: { projectId: string } & End) {
  const { run, busy } = useWorkspace();
  const [title, setTitle] = useState(''),
    [dueDate, setDue] = useState(today()),
    [required, setRequired] = useState(true);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await run(
            'task.save',
            { projectId, title, dueDate, required },
            'Tarefa criada.',
          )
        )
          onClose();
      }}
    >
      <div className="form-grid">
        <Field
          label="Tarefa *"
          value={title}
          onChange={setTitle}
          required
          wide
        />
        <Field label="Prazo" value={dueDate} onChange={setDue} type="date" />
        <CheckField
          label="Obrigatória para entrega"
          checked={required}
          onChange={setRequired}
        />
      </div>
      <FormActions busy={busy} onClose={onClose} label="Adicionar tarefa" />
    </form>
  );
}

export function PaymentForm({
  target,
  kind,
  state,
  onClose,
}: {
  target: Invoice | Expense;
  kind: 'income' | 'expense';
  state: AppState;
} & End) {
  const { run, busy } = useWorkspace();
  const [value, setValue] = useState(String(balance(state, target) / 100)),
    [date, setDate] = useState(today()),
    [method, setMethod] = useState('Pix'),
    [account, setAccount] = useState('Principal'),
    [note, setNote] = useState(''),
    [fee, setFee] = useState('0');
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await run(
            'payment.add',
            {
              targetId: target.id,
              kind,
              amount: cents(value),
              date,
              method,
              account,
              note,
              fee: cents(fee),
            },
            kind === 'income'
              ? 'Recebimento registrado no caixa.'
              : 'Pagamento registrado no caixa.',
          )
        )
          onClose();
      }}
    >
      <div className="form-note">
        {target.title} · Saldo aberto:{' '}
        <strong>{money(balance(state, target))}</strong>
      </div>
      <div className="form-grid">
        <Field
          label="Valor pago (R$) *"
          value={value}
          onChange={setValue}
          type="number"
          min=".01"
          max={balance(state, target) / 100}
          step=".01"
          required
        />
        <Field
          label="Data efetiva"
          value={date}
          onChange={setDate}
          type="date"
          max={today()}
          required
        />
        <Choice
          label="Meio de pagamento"
          value={method}
          onChange={setMethod}
          options={[
            'Pix',
            'Transferência',
            'Cartão',
            'Boleto',
            'Dinheiro',
            'Outro',
          ]}
        />
        <Field label="Conta" value={account} onChange={setAccount} required />
        {kind === 'income' && (
          <Field
            label="Taxa do recebimento (R$)"
            value={fee}
            onChange={setFee}
            type="number"
            min="0"
            step=".01"
          />
        )}
        <Field
          label="Observação"
          value={note}
          onChange={setNote}
          multiline
          wide
        />
      </div>
      <FormActions
        busy={busy}
        onClose={onClose}
        label={
          kind === 'income' ? 'Confirmar recebimento' : 'Confirmar pagamento'
        }
      />
    </form>
  );
}

export function ExpenseForm({ state, onClose }: { state: AppState } & End) {
  const { run, busy } = useWorkspace();
  const [v, set] = useState({
    title: '',
    value: '',
    dueDate: today(),
    category: 'Ferramentas',
    projectId: '',
  });
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await run(
            'expense.save',
            { ...v, amount: cents(v.value) },
            'Despesa cadastrada em contas a pagar.',
          )
        )
          onClose();
      }}
    >
      <div className="form-grid">
        <Field
          label="Descrição *"
          value={v.title}
          onChange={(title) => set({ ...v, title })}
          required
          wide
        />
        <Field
          label="Valor (R$)"
          value={v.value}
          onChange={(value) => set({ ...v, value })}
          type="number"
          min=".01"
          step=".01"
          required
        />
        <Field
          label="Vencimento"
          value={v.dueDate}
          onChange={(dueDate) => set({ ...v, dueDate })}
          type="date"
          required
        />
        <Choice
          label="Categoria"
          value={v.category}
          onChange={(category) => set({ ...v, category })}
          options={[
            'Ferramentas',
            'Hospedagem',
            'Domínio',
            'Terceiros',
            'Marketing',
            'Impostos',
            'Taxas',
            'Outras',
          ]}
        />
        <Choice
          label="Vincular a um projeto"
          value={v.projectId}
          onChange={(projectId) => set({ ...v, projectId })}
          options={[
            { value: '', label: 'Despesa geral' },
            ...state.projects.map((x) => ({ value: x.id, label: x.title })),
          ]}
        />
      </div>
      <FormActions busy={busy} onClose={onClose} label="Cadastrar despesa" />
    </form>
  );
}

export function StructureForm({
  item,
  onClose,
}: { item?: StructureItem } & End) {
  const { run, busy } = useWorkspace();
  const [v, set] = useState({
    title: item?.title || '',
    description: item?.description || '',
    url: item?.url || '',
    status: item?.status || 'Pendente',
    nextReview: item?.nextReview || addDays(today(), 30),
  });
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await run(
            'structure.save',
            { ...v, id: item?.id },
            'Revisão da estrutura salva.',
          )
        )
          onClose();
      }}
    >
      <div className="form-grid">
        <Field
          label="Item *"
          value={v.title}
          onChange={(title) => set({ ...v, title })}
          required
          wide
        />
        <Field
          label="Critério de qualidade"
          value={v.description}
          onChange={(description) => set({ ...v, description })}
          multiline
          wide
        />
        <Field
          label="Link / evidência"
          value={v.url}
          onChange={(url) => set({ ...v, url })}
          wide
        />
        <Choice
          label="Status"
          value={v.status}
          onChange={(status) =>
            set({ ...v, status: status as typeof v.status })
          }
          options={['Pendente', 'Em melhoria', 'Aprovado', 'Não se aplica']}
        />
        <Field
          label="Próxima revisão"
          value={v.nextReview}
          onChange={(nextReview) => set({ ...v, nextReview })}
          type="date"
        />
      </div>
      <FormActions busy={busy} onClose={onClose} />
    </form>
  );
}

export function TemplateForm({
  template,
  onClose,
}: { template?: MessageTemplate } & End) {
  const { run, busy } = useWorkspace();
  const [v, set] = useState({
    title: template?.title || '',
    channel: template?.channel || 'WhatsApp',
    niche: template?.niche || 'Todos',
    body: template?.body || '',
  });
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await run(
            'template.save',
            { ...v, id: template?.id },
            'Modelo salvo.',
          )
        )
          onClose();
      }}
    >
      <div className="form-grid">
        <Field
          label="Título *"
          value={v.title}
          onChange={(title) => set({ ...v, title })}
          required
          wide
        />
        <Choice
          label="Canal"
          value={v.channel}
          onChange={(channel) => set({ ...v, channel })}
          options={['WhatsApp', 'Instagram', 'E-mail', 'Telefone']}
        />
        <Field
          label="Nicho"
          value={v.niche}
          onChange={(niche) => set({ ...v, niche })}
          required
        />
        <Field
          label="Mensagem *"
          value={v.body}
          onChange={(body) => set({ ...v, body })}
          required
          multiline
          wide
        />
      </div>
      <p className="form-note">
        Variáveis disponíveis: {'{nome}'}, {'{empresa}'}, {'{servico}'} e{' '}
        {'{link_portfolio}'}. Copiar não envia a mensagem.
      </p>
      <FormActions busy={busy} onClose={onClose} />
    </form>
  );
}

export function SalesScriptForm({
  script,
  onClose,
}: { script?: SalesScript } & End) {
  const { run, busy } = useWorkspace();
  const [v, set] = useState({
    title: script?.title || '',
    method: script?.method || 'Consultivo',
    phase: script?.phase || 'Fase 1: Abordagem inicial',
    stage: String(script?.stage || 1),
    whenToUse: script?.whenToUse || '',
    trigger: script?.trigger || '',
    tip: script?.tip || '',
    media: script?.media || 'Texto puro',
    color: script?.color || 'green',
    body: script?.body || '',
  });
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await run(
            'salesScript.save',
            {
              ...v,
              stage: Number(v.stage) || 1,
              id: script?.id,
            },
            'Script salvo.',
          )
        )
          onClose();
      }}
    >
      <div className="form-grid">
        <Field
          label="Título *"
          value={v.title}
          onChange={(title) => set({ ...v, title })}
          required
          wide
        />
        <Choice
          label="Método"
          value={v.method}
          onChange={(method) => {
            if (method === 'Mockup' || method === 'Consultivo') set({ ...v, method });
          }}
          options={['Mockup', 'Consultivo']}
        />
        <Choice
          label="Cor do card"
          value={v.color}
          onChange={(color) => {
            const selected = SALES_SCRIPT_COLORS.find((item) => item === color);
            if (selected) set({ ...v, color: selected });
          }}
          options={[...SALES_SCRIPT_COLORS]}
        />
        <Field
          label="Etapa *"
          value={v.phase}
          onChange={(phase) => set({ ...v, phase })}
          required
        />
        <Choice
          label="Ordem"
          value={v.stage}
          onChange={(stage) => set({ ...v, stage })}
          options={['1', '2', '3', '4', '5', '6', '7', '8']}
        />
        <Field
          label="Quando usar"
          value={v.whenToUse}
          onChange={(whenToUse) => set({ ...v, whenToUse })}
          wide
        />
        <Field
          label="Gatilho"
          value={v.trigger}
          onChange={(trigger) => set({ ...v, trigger })}
          wide
        />
        <Field
          label="Dica"
          value={v.tip}
          onChange={(tip) => set({ ...v, tip })}
          wide
        />
        <Field
          label="Mídia"
          value={v.media}
          onChange={(media) => set({ ...v, media })}
        />
        <Field
          label="Mensagem *"
          value={v.body}
          onChange={(body) => set({ ...v, body })}
          required
          multiline
          wide
        />
      </div>
      <p className="form-note">
        Use colchetes para campos variáveis, como [Nome], [Empresa] e [LINK]. O
        botão copiar troca esses campos pelo que você preencheu na página.
      </p>
      <FormActions busy={busy} onClose={onClose} />
    </form>
  );
}

export function CorrectionForm({
  kind,
  id,
  state,
  onClose,
}: {
  kind:
    | 'reverse'
    | 'reschedule'
    | 'cancel-sale'
    | 'delete-sale'
    | 'cash'
    | 'contract'
    | 'void';
  id: string;
  state: AppState;
} & End) {
  const { run, busy } = useWorkspace();
  const [reason, setReason] = useState(''),
    [date, setDate] = useState(today()),
    [value, setValue] = useState('0'),
    [choice, setChoice] = useState(
      kind === 'contract' ? 'Assinado' : kind === 'cash' ? 'opening' : 'reter',
    ),
    [account, setAccount] = useState('Principal'),
    [financialImpact, setFinancialImpact] = useState('preserve');
  const sale = state.sales.find((x) => x.id === id);
  const paid = sale
    ? state.invoices
        .filter((x) => x.saleId === sale.id)
        .reduce((n, x) => n + netPayments(state, x.id), 0)
    : 0;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        let type = '',
          payload: Record<string, unknown> = { id, reason, date };
        if (kind === 'reverse') type = 'payment.reverse';
        if (kind === 'reschedule') type = 'invoice.reschedule';
        if (kind === 'void') type = 'interaction.void';
        if (kind === 'cancel-sale' || kind === 'delete-sale') {
          type = kind === 'delete-sale' ? 'sale.delete' : 'sale.cancel';
          payload = {
            ...payload,
            refund: choice === 'reter' ? 0 : cents(value),
            decision: choice,
            ...(kind === 'delete-sale' ? { financialImpact } : {}),
          };
        }
        if (kind === 'cash') {
          type = 'cash.add';
          payload = {
            kind: choice,
            amount: cents(value),
            date,
            account,
            note: reason,
          };
        }
        if (kind === 'contract') {
          type = 'sale.contract';
          payload = { id, contract: choice, reason };
        }
        if (await run(type, payload, 'Operação registrada no histórico.'))
          onClose();
      }}
    >
      {kind === 'delete-sale' && (
        <p className="form-note">
          A venda {sale?.title} sairá da lista e poderá ser restaurada. Escolha se deseja somente limpar a lista ou também cancelar o negócio.
        </p>
      )}
      <div className="form-grid">
        {kind === 'delete-sale' && <Choice label="Impacto da exclusão" value={financialImpact} onChange={setFinancialImpact} options={[
          { value: 'preserve', label: 'Só limpar a lista e manter financeiro e projeto' },
          { value: 'cancel', label: 'Cancelar negócio e encerrar cobranças e projeto' },
        ]} wide />}
        {kind === 'delete-sale' && financialImpact === 'preserve' && <p className="form-note span-2">Recebimentos, cobranças, recorrência e projeto permanecem ativos. Esta opção remove apenas o card da lista de vendas.</p>}
        {kind === 'contract' && (
          <Choice
            label="Situação do contrato"
            value={choice}
            onChange={setChoice}
            options={['Pendente', 'Enviado', 'Assinado', 'Dispensado']}
          />
        )}
        <Field
          label={kind === 'cash' ? 'Descrição *' : 'Motivo / observação *'}
          value={reason}
          onChange={setReason}
          required
          wide
        />
        {!['contract', 'void'].includes(kind) && (
          <Field
            label={kind === 'reschedule' ? 'Novo vencimento' : 'Data efetiva'}
            value={date}
            onChange={setDate}
            type="date"
            max={kind === 'reschedule' ? undefined : today()}
            required
          />
        )}
        {(kind === 'cancel-sale' ||
          (kind === 'delete-sale' && financialImpact === 'cancel' && sale?.status === 'active')) && (
          <>
            <Choice
              label="Valores já recebidos"
              value={choice}
              onChange={setChoice}
              options={[
                { value: 'reter', label: 'Reter o valor recebido' },
                { value: 'devolver', label: 'Devolver parte ou total' },
              ]}
            />
            <div className="form-note span-2">
              Recebido nesta venda: <strong>{money(paid)}</strong>. O projeto
              será cancelado e os títulos abertos serão encerrados.
            </div>
            {choice === 'devolver' && (
              <Field
                label="Devolução efetiva (R$)"
                value={value}
                onChange={setValue}
                type="number"
                min="0"
                max={paid / 100}
                step=".01"
              />
            )}
          </>
        )}
        {kind === 'cash' && (
          <>
            <Choice
              label="Tipo de movimento"
              value={choice}
              onChange={setChoice}
              options={[
                { value: 'opening', label: 'Saldo inicial' },
                { value: 'contribution', label: 'Aporte' },
                { value: 'withdrawal', label: 'Retirada' },
              ]}
            />
            <Field
              label="Valor (R$)"
              value={value}
              onChange={setValue}
              type="number"
              min=".01"
              step=".01"
              required
            />
            <Field
              label="Conta"
              value={account}
              onChange={setAccount}
              required
            />
          </>
        )}
      </div>
      <FormActions busy={busy} onClose={onClose} label="Confirmar operação" />
    </form>
  );
}
