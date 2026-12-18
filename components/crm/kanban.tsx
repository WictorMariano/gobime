'use client';
import { Progress } from '@/components/ui/progress';
import {
  balance,
  fmtDate,
  progress,
  projectMoveBlockers,
  today,
} from '@/lib/helpers';
import type { Project, ProjectStage, Workflow } from '@/lib/types';
import {
  projectForProduct,
  DEFAULT_WORKFLOW,
  pipelineOf,
  pipelines,
  workflowOf,
  workflowOptions,
  stageLabel,
} from '@/lib/products';
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type KeyboardCoordinateGetter,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckSquare,
  GripVertical,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { PageActions } from './actions';
import {
  Avatar,
  Badge,
  Btn,
  CheckField,
  Choice,
  Field,
  FormActions,
} from './ui';
import { ProductPicker } from './product-picker';
import { useWorkspace } from './workspace';
const keyboardCoordinates: KeyboardCoordinateGetter = (
  event,
  { context, currentCoordinates },
) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.code)) return;
  event.preventDefault();
  const current = String(
    context.over?.id || context.active?.data.current?.column || 'column-0',
  );
  const index = Number(current.replace('column-', ''));
  const next = Math.min(
    context.droppableRects.size - 1,
    Math.max(0, index + (event.code === 'ArrowRight' ? 1 : -1)),
  );
  const rect = context.droppableRects.get('column-' + next);
  return rect
    ? { x: rect.left + rect.width / 2, y: rect.top + 100 }
    : currentCoordinates;
};
function ProjectCard({
  project: p,
  detail,
  open,
  handle,
  overlay = false,
}: {
  project: Project;
  handle?: React.ReactNode;
  overlay?: boolean;
} & PageActions) {
  const { snapshot } = useWorkspace();
  const s = snapshot!.state,
    c = s.companies.find((c) => c.id === p.companyId)!;
  const productName = s.sales.find((x) => x.id === p.saleId)?.productName;
  const tasks = s.tasks.filter((t) => t.projectId === p.id),
    late =
      p.dueDate &&
      p.dueDate < today() &&
      p.stage !== 'Entregue' &&
      p.condition !== 'Cancelado';
  return (
    <article className={'project-card ' + (overlay ? 'drag-overlay' : '')}>
      <div className="project-card-top">
        <Avatar name={c.name} color={c.color} />
        <span className="muted" title={p.service}>
          {productName || p.service}
        </span>
        {handle}
      </div>
      <button className="project-title" onClick={() => detail('project', p.id)}>
        {p.title}
        <ArrowUpRight size={14} />
      </button>
      {p.condition !== 'Ativo' && (
        <Badge tone={p.condition === 'Cancelado' ? 'red' : 'amber'}>
          {p.condition}
        </Badge>
      )}
      <p className="project-owner">{p.owner}</p>
      <div className="project-card-progress">
        <span>
          <CheckSquare size={13} />
          {tasks.filter((t) => t.done).length}/{tasks.length} tarefas
        </span>
        <strong>{progress(s, p)}%</strong>
      </div>
      <Progress value={progress(s, p)} />
      <div className="project-card-footer">
        <span className={late ? 'red-text' : ''}>
          <CalendarDays size={13} />
          {p.stage === 'Entregue' ? stageLabel(p) : fmtDate(p.dueDate)}
          {late ? ' · Atrasado' : ''}
        </span>
        <Btn
          small
          disabled={p.condition === 'Cancelado'}
          onClick={() => open({ kind: 'project', id: p.id })}
        >
          Editar
        </Btn>
        <Btn
          small
          disabled={p.condition === 'Cancelado'}
          onClick={() => open({ kind: 'project-move', id: p.id })}
        >
          Mover
          <ArrowRight size={12} />
        </Btn>
      </div>
    </article>
  );
}
function DraggableProject({
  project,
  ...actions
}: { project: Project } & PageActions) {
  const { busy } = useWorkspace();
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: project.id,
      disabled: busy || project.condition === 'Cancelado',
      data: {
        column: 'column-' + pipelineOf(project).stages.indexOf(project.stage),
      },
    });
  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.25 : 1,
      }}
    >
      <ProjectCard
        project={project}
        {...actions}
        handle={
          <button
            type="button"
            className="drag-handle"
            {...attributes}
            {...listeners}
            aria-label={'Arrastar projeto ' + project.title}
            title="Arraste para outra etapa. Com teclado: Espaço, setas e Espaço."
            disabled={busy || project.condition === 'Cancelado'}
          >
            <GripVertical size={15} />
          </button>
        }
      />
    </div>
  );
}
function Column({
  label,
  stage,
  index,
  projects,
  ...actions
}: {
  label: string;
  stage: ProjectStage;
  index: number;
  projects: Project[];
} & PageActions) {
  const { setNodeRef, isOver } = useDroppable({
    id: 'column-' + index,
    data: { stage },
  });
  return (
    <section
      ref={setNodeRef}
      className={'kanban-column ' + (isOver ? 'drag-over' : '')}
      aria-label={label}
    >
      <div className="kanban-heading">
        <i className={'stage-dot stage-' + index} />
        <h3>{label}</h3>
        <span>{projects.length}</span>
      </div>
      <div className="kanban-cards">
        {projects.map((project) => (
          <DraggableProject key={project.id} project={project} {...actions} />
        ))}
        {projects.length === 0 && (
          <div className="column-empty">
            Solte um projeto aqui
            <br />
            ou use o botão Mover
          </div>
        )}
      </div>
    </section>
  );
}
export function ProjectBoard({
  workflow,
  projects,
  ...actions
}: { workflow: Workflow; projects: Project[] } & PageActions) {
  const { snapshot, run } = useWorkspace();
  const [dragging, setDragging] = useState<string | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 7 },
    }),
    useSensor(KeyboardSensor, { coordinateGetter: keyboardCoordinates }),
  );
  const drop = async (event: DragEndEvent) => {
    setDragging(null);
    const stage = event.over?.data.current?.stage as ProjectStage | undefined,
      p = projects.find((p) => p.id === event.active.id);
    if (!p || !stage || p.stage === stage) return;
    if (
      projectMoveBlockers(snapshot!.state, p, stage).length ||
      p.stage === 'Entregue'
    ) {
      actions.open({ kind: 'project-move', id: p.id, stage });
      return;
    }
    await run(
      'project.move',
      { id: p.id, stage },
      `${p.title} movido para ${stageLabel({ stage, workflow })}.`,
    );
  };
  const active = projects.find((p) => p.id === dragging);
  return (
    <>
      <div className="board-control-row">
        <p>
          Arraste pelo ícone <GripVertical size={13} /> ou use{' '}
          <strong>Mover</strong> em cada projeto.
        </p>
        <div className="board-navigation">
          <span>Etapas do projeto</span>
          <Btn
            small
            aria-label="Ver etapas anteriores"
            onClick={() =>
              board.current?.scrollBy({ left: -540, behavior: 'smooth' })
            }
          >
            <ArrowLeft size={15} />
          </Btn>
          <Btn
            small
            aria-label="Ver próximas etapas"
            onClick={() =>
              board.current?.scrollBy({ left: 540, behavior: 'smooth' })
            }
          >
            <ArrowRight size={15} />
          </Btn>
        </div>
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={(args) => {
          const pointer = pointerWithin(args);
          return pointer.length ? pointer : closestCenter(args);
        }}
        onDragStart={(e) => setDragging(String(e.active.id))}
        onDragCancel={() => setDragging(null)}
        onDragEnd={(e) => void drop(e)}
        accessibility={{
          screenReaderInstructions: {
            draggable:
              'Pressione Espaço para mover. Use as setas esquerda e direita para escolher a etapa. Pressione Espaço para soltar ou Escape para cancelar.',
          },
        }}
      >
        <div ref={board} className="kanban" aria-label="Quadro de projetos">
          {pipelines[workflow].stages.map((stage, index) => (
            <Column
              key={stage}
              label={stageLabel({ stage, workflow })}
              stage={stage}
              index={index}
              projects={projects.filter((p) => p.stage === stage)}
              {...actions}
            />
          ))}
        </div>
        <DragOverlay dropAnimation={null}>
          {active ? (
            <ProjectCard project={active} {...actions} overlay />
          ) : null}
        </DragOverlay>
      </DndContext>
    </>
  );
}
export function ProjectMoveForm({
  project,
  requestedStage,
  onClose,
  onResolve,
}: {
  project: Project;
  requestedStage?: string;
  onClose: () => void;
  onResolve: (invoiceId: string) => void;
}) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state;
  const sale = s.sales.find((x) => x.id === project.saleId)!;
  const [productId, setProductId] = useState(sale.productId);
  const plan = projectForProduct(
    project,
    s.tasks,
    sale,
    s.products.find((p) => p.id === productId),
  );
  const workflow = workflowOf(plan.project);
  const website = workflow === DEFAULT_WORKFLOW;
  const { stages } = pipelines[workflow];
  const [stage, setStage] = useState(
      requestedStage ||
        stages[Math.min(stages.length - 1, stages.indexOf(project.stage) + 1)],
    ),
    [reason, setReason] = useState('');
  const [contractSigned, setContractSigned] = useState(false);
  const [approvals, setApprovals] = useState(project.approvals);
  const [tasks, setTasks] = useState<string[]>([]);
  const [url, setUrl] = useState(project.url);
  function chooseProduct(id: string | undefined) {
    const candidate = projectForProduct(
      project,
      s.tasks,
      sale,
      s.products.find((p) => p.id === id),
    ).project;
    setProductId(id);
    if (workflowOf(candidate) !== workflow) {
      setStage(
        stage === 'Entregue' ||
          (id === sale.productId && requestedStage === 'Entregue')
          ? 'Entregue'
          : candidate.stage,
      );
      setApprovals(candidate.approvals);
      setTasks([]);
      setContractSigned(false);
      setUrl(project.url);
    }
  }
  const next = stages.indexOf(stage as ProjectStage);
  const advancing = next > stages.indexOf(plan.project.stage);
  const productChanged = productId !== sale.productId;
  const entry = s.invoices.find((x) => x.saleId === sale.id);
  const needsContract =
    advancing &&
    s.settings.requireContract &&
    !['Assinado', 'Dispensado'].includes(sale.contract);
  const pendingTasks = plan.tasks.filter(
    (t) => t.projectId === project.id && t.required && !t.done,
  );
  const preview = {
    ...s,
    sales: s.sales.map((x) =>
      x.id === sale.id && contractSigned
        ? { ...x, contract: 'Assinado' as const }
        : x,
    ),
    tasks: plan.tasks.map((t) =>
      tasks.includes(t.id) ? { ...t, done: true } : t,
    ),
  };
  const blockers = projectMoveBlockers(
    preview,
    { ...plan.project, approvals, url },
    stage,
  );
  const reopening = project.stage === 'Entregue' && stage !== 'Entregue';
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await run(
            'project.resolve-move',
            {
              id: project.id,
              productId,
              stage,
              reason,
              contractSigned,
              approvals,
              tasks,
              url,
            },
            `${workflow} · ${stageLabel({ stage: stage as ProjectStage, workflow })}. ${stage === 'Entregue' ? 'Consulte em Entregues.' : ''}`,
          )
        )
          onClose();
      }}
    >
      <div className="move-project-identity">
        <Avatar name={project.title} />
        <div>
          <strong>{project.title}</strong>
          <small>Etapa atual: {stageLabel(project)}</small>
        </div>
      </div>
      <ProductPicker
        sale={sale}
        project={project}
        productId={productId}
        moving
        onChange={chooseProduct}
      />
      <Choice
        label="Mover para"
        value={stage}
        onChange={setStage}
        options={workflowOptions(workflow)}
      />
      {reopening && (
        <Field
          label="Motivo da reabertura"
          value={reason}
          onChange={setReason}
          required
        />
      )}
      {advancing &&
        (website ||
          needsContract ||
          (s.settings.requireDeposit && entry && balance(s, entry) > 0) ||
          (stage === 'Entregue' && pendingTasks.length > 0)) && (
          <div className="move-checklist">
            <h3 className="form-section">Confirme o que já foi concluído</h3>
            <p className="page-note">
              Marque apenas as confirmações reais. Elas serão salvas junto com a
              mudança de etapa.
            </p>
            {needsContract && (
              <CheckField
                label="Confirmo que o contrato foi assinado"
                checked={contractSigned}
                onChange={setContractSigned}
              />
            )}
            {s.settings.requireDeposit && entry && balance(s, entry) > 0 && (
              <div className="form-note">
                A entrada ainda está pendente.{' '}
                <Btn type="button" small onClick={() => onResolve(entry.id)}>
                  Registrar entrada
                </Btn>
                <p>Após registrar o recebimento, use Mover novamente.</p>
              </div>
            )}
            {[
              {
                key: 'briefing',
                label: 'Briefing e materiais recebidos',
                at: 2,
              },
              { key: 'design', label: 'Design aprovado pelo cliente', at: 3 },
              { key: 'review', label: 'Revisão aprovada pelo cliente', at: 5 },
              {
                key: 'publish',
                label: 'Publicação autorizada e checklist final concluído',
                at: 6,
              },
            ]
              .filter((a) => website && next >= a.at)
              .map((a) => (
                <CheckField
                  key={a.key}
                  label={a.label}
                  checked={approvals.includes(a.key)}
                  disabled={plan.project.approvals.includes(a.key)}
                  onChange={(checked) =>
                    setApprovals(
                      checked
                        ? [...approvals, a.key]
                        : approvals.filter((x) => x !== a.key),
                    )
                  }
                />
              ))}
            {stage === 'Entregue' && (
              <>
                {website && (
                  <Field
                    label="URL final do site entregue"
                    value={url}
                    onChange={setUrl}
                    placeholder="https://cliente.com.br"
                    required
                  />
                )}
                {pendingTasks.length > 0 && (
                  <h4 className="form-section">Tarefas obrigatórias</h4>
                )}
                {pendingTasks.map((t) => (
                  <CheckField
                    key={t.id}
                    label={t.title}
                    checked={tasks.includes(t.id)}
                    onChange={(checked) =>
                      setTasks(
                        checked
                          ? [...tasks, t.id]
                          : tasks.filter((id) => id !== t.id),
                      )
                    }
                  />
                ))}
              </>
            )}
          </div>
        )}
      {blockers.length > 0 && (
        <div className="move-blockers" aria-live="polite">
          <h3>
            Antes de avançar para{' '}
            {stageLabel({ stage: stage as ProjectStage, workflow })}:
          </h3>
          <ul>
            {blockers.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
          <p>
            Resolva os itens acima nesta janela para habilitar o botão Mover
            projeto.
          </p>
        </div>
      )}
      <FormActions
        busy={busy}
        invalid={
          blockers.length > 0 || (!productChanged && stage === project.stage)
        }
        onClose={onClose}
        label={
          productChanged && project.stage === stage
            ? 'Salvar produto'
            : 'Mover projeto'
        }
      />
    </form>
  );
}
