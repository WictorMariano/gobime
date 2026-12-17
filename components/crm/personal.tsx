'use client';
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  pointerWithin,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Check, GripVertical, Plus, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { PERSONAL_STAGES, type PersonalProject } from '@/lib/types';
import { fmtDate, safeUrl, today } from '@/lib/helpers';
import type { PageActions } from './actions';
import { Badge, Btn, Choice, Field, FormActions, SearchField } from './ui';
import { useWorkspace } from './workspace';

function PersonalCard({
  project,
  open,
}: { project: PersonalProject } & Pick<PageActions, 'open'>) {
  const { run, busy } = useWorkspace();
  const {
    setNodeRef,
    setActivatorNodeRef,
    transform,
    isDragging,
    listeners,
    attributes,
  } = useDraggable({ id: project.id, disabled: busy });
  const finished = project.stage === 'Concluído';
  return (
    <article
      className="personal-card"
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.4 : 1,
      }}
    >
      <div className="personal-card-top">
        <Badge tone={project.priority === 'Alta' ? 'red' : 'gray'}>
          {project.priority}
        </Badge>
        <button
          type="button"
          className="drag-handle"
          ref={setActivatorNodeRef}
          {...listeners}
          {...attributes}
          disabled={busy}
          aria-label={`Arrastar ${project.title}`}
        >
          <GripVertical size={17} />
        </button>
      </div>
      <h3>{project.title}</h3>
      {project.description && (
        <p className="personal-description">{project.description}</p>
      )}
      <p
        className={
          project.dueDate && project.dueDate < today() && !finished
            ? 'red-text'
            : 'muted'
        }
      >
        {finished
          ? `Finalizado em ${fmtDate(project.completedAt)}`
          : project.dueDate
            ? `Prazo: ${fmtDate(project.dueDate)}`
            : 'Sem prazo definido'}
      </p>
      <Choice
        label={`Etapa de ${project.title}`}
        value={project.stage}
        options={[...PERSONAL_STAGES]}
        onChange={(stage) =>
          void run(
            'personal.move',
            { id: project.id, stage },
            'Etapa atualizada.',
          )
        }
      />
      <div className="personal-card-actions">
        <Btn small onClick={() => open({ kind: 'personal', id: project.id })}>
          Editar
        </Btn>
        {!finished && (
          <Btn
            small
            kind="primary"
            disabled={busy}
            onClick={() =>
              void run(
                'personal.move',
                { id: project.id, stage: 'Concluído' },
                'Projeto pessoal finalizado.',
              )
            }
          >
            <Check size={14} /> Finalizar
          </Btn>
        )}
        {safeUrl(project.url) && (
          <a
            className="btn small"
            href={safeUrl(project.url)}
            target="_blank"
            rel="noreferrer"
          >
            Abrir <ExternalLink size={14} />
          </a>
        )}
      </div>
    </article>
  );
}
function PersonalColumn({
  stage,
  projects,
  open,
}: { stage: PersonalProject['stage']; projects: PersonalProject[] } & Pick<
  PageActions,
  'open'
>) {
  const { isOver, setNodeRef } = useDroppable({ id: stage });
  return (
    <section
      className={'personal-column ' + (isOver ? 'is-over' : '')}
      ref={setNodeRef}
      aria-label={stage}
    >
      <div className="personal-column-heading">
        <h2>{stage}</h2>
        <Badge>{projects.length}</Badge>
      </div>
      {projects.map((project) => (
        <PersonalCard key={project.id} project={project} open={open} />
      ))}
      {!projects.length && (
        <p className="personal-empty">Nenhum projeto nesta etapa.</p>
      )}
      <Btn small onClick={() => open({ kind: 'personal', stage })}>
        <Plus size={14} /> Adicionar projeto
      </Btn>
    </section>
  );
}
export function PersonalProjects({ open }: PageActions) {
  const { snapshot, run } = useWorkspace();
  const projects = snapshot!.state.personalProjects;
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('Todas');
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 7 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 7 },
    }),
  );
  const visible = projects.filter(
    (p) =>
      `${p.title} ${p.description}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (priority === 'Todas' || p.priority === priority),
  );
  return (
    <>
      <div className="filter-bar">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Buscar projeto pessoal..."
        />
        <Choice
          label="Prioridade"
          value={priority}
          onChange={setPriority}
          options={['Todas', 'Alta', 'Normal', 'Baixa']}
        />
        <span>
          {projects.filter((p) => p.stage === 'Concluído').length} de{' '}
          {projects.length} finalizados
        </span>
      </div>
      <p className="page-note">
        Arraste pelo ícone de cada cartão ou escolha a etapa no campo abaixo do
        título.
      </p>
      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragEnd={(event) => {
          const project = projects.find((p) => p.id === event.active.id);
          const stage = PERSONAL_STAGES.find((s) => s === event.over?.id);
          if (project && stage && project.stage !== stage)
            void run(
              'personal.move',
              { id: project.id, stage },
              'Projeto movido.',
            );
        }}
      >
        <div className="personal-board">
          {PERSONAL_STAGES.map((stage) => (
            <PersonalColumn
              key={stage}
              stage={stage}
              projects={visible.filter((p) => p.stage === stage)}
              open={open}
            />
          ))}
        </div>
      </DndContext>
    </>
  );
}
export function PersonalProjectForm({
  project,
  stage,
  onClose,
}: {
  project?: PersonalProject;
  stage?: string;
  onClose: () => void;
}) {
  const { run, busy } = useWorkspace();
  const [v, set] = useState({
    title: project?.title || '',
    description: project?.description || '',
    stage: project?.stage || stage || 'Ideias',
    priority: project?.priority || 'Normal',
    dueDate: project?.dueDate || '',
    url: project?.url || '',
  });
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (
          await run(
            'personal.save',
            { ...v, id: project?.id },
            'Projeto pessoal salvo.',
          )
        )
          onClose();
      }}
    >
      <div className="form-grid">
        <Field
          label="Nome do projeto pessoal *"
          value={v.title}
          onChange={(title) => set({ ...v, title })}
          required
          wide
        />
        <Field
          label="Descrição e objetivos"
          value={v.description}
          onChange={(description) => set({ ...v, description })}
          multiline
          wide
        />
        <Choice
          label="Etapa"
          value={v.stage}
          onChange={(stage) => set({ ...v, stage })}
          options={[...PERSONAL_STAGES]}
        />
        <Choice
          label="Prioridade"
          value={v.priority}
          onChange={(priority) =>
            set({ ...v, priority: priority as PersonalProject['priority'] })
          }
          options={['Baixa', 'Normal', 'Alta']}
        />
        <Field
          label="Prazo"
          type="date"
          value={v.dueDate}
          onChange={(dueDate) => set({ ...v, dueDate })}
        />
        <Field
          label="Link do projeto"
          value={v.url}
          onChange={(url) => set({ ...v, url })}
          placeholder="https://..."
        />
      </div>
      <FormActions
        busy={busy}
        onClose={onClose}
        label="Salvar projeto pessoal"
      />
    </form>
  );
}
