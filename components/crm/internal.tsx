'use client';
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  Plus,
  Settings2,
  Tags,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { INTERNAL_COLORS, internalColumn } from '@/lib/internal';
import { fmtDate, today } from '@/lib/helpers';
import type { AppState, PersonalProject } from '@/lib/types';
import type { PageActions } from './actions';
import {
  Badge,
  Btn,
  CheckField,
  Choice,
  Field,
  FormActions,
  SearchField,
} from './ui';
import { useWorkspace } from './workspace';

const colors = INTERNAL_COLORS.map((value, i) => ({
  value,
  label: ['Cinza', 'Verde', 'Azul', 'Roxo', 'Amarelo', 'Vermelho'][i],
}));
function InternalCard({
  card,
  open,
}: { card: PersonalProject } & Pick<PageActions, 'open'>) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state;
  const column = internalColumn(s, card);
  const drag = useDraggable({
    id: card.id,
    disabled: busy || !!card.deletedAt,
  });
  const drop = useDroppable({
    id: 'card-' + card.id,
    data: { columnId: column.id, beforeId: card.id },
  });
  return (
    <article
      ref={(node) => {
        drag.setNodeRef(node);
        drop.setNodeRef(node);
      }}
      style={{
        transform: CSS.Translate.toString(drag.transform),
        opacity: drag.isDragging ? 0.4 : 1,
      }}
      className={`internal-card cover-${card.color || 'gray'} ${drop.isOver ? 'card-over' : ''}`}
    >
      <div className="internal-card-top">
        <div className="internal-tags">
          {(card.tags || []).map((id) => {
            const tag = s.internalTags.find((t) => t.id === id);
            return (
              tag && (
                <Badge key={id} tone={tag.color}>
                  {tag.name}
                </Badge>
              )
            );
          })}
        </div>
        {!card.deletedAt && (
          <button
            type="button"
            className="drag-handle"
            {...drag.attributes}
            {...drag.listeners}
            aria-label={'Arrastar ' + card.title}
          >
            <GripVertical size={16} />
          </button>
        )}
      </div>
      <button
        className="internal-card-title"
        disabled={!!card.deletedAt}
        onClick={() => open({ kind: 'internal-card', id: card.id })}
      >
        {card.title}
      </button>
      {card.description && (
        <p className="internal-description">{card.description}</p>
      )}
      <div className="internal-card-meta">
        <Badge tone={card.priority === 'Alta' ? 'amber' : 'gray'}>
          {card.priority}
        </Badge>
        {card.dueDate && (
          <span
            className={
              !column.completed && card.dueDate < today() ? 'red-text' : ''
            }
          >
            {fmtDate(card.dueDate)}
          </span>
        )}
        {card.url && (
          <a
            href={card.url}
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            Abrir link ↗
          </a>
        )}
      </div>
      {card.deletedAt ? (
        <Btn
          small
          disabled={busy}
          onClick={() =>
            void run(
              'internal.card.restore',
              { id: card.id },
              'Card restaurado.',
            )
          }
        >
          Restaurar card
        </Btn>
      ) : (
        <div className="internal-card-actions">
          <Choice
            label="Mover card para"
            value={column.id}
            options={s.internalColumns.map((c) => ({
              value: c.id,
              label: c.name,
            }))}
            onChange={(columnId) =>
              void run(
                'internal.card.move',
                { id: card.id, columnId },
                'Card movido.',
              )
            }
          />
          <Btn
            small
            onClick={() => open({ kind: 'internal-card', id: card.id })}
          >
            Editar
          </Btn>
        </div>
      )}
    </article>
  );
}
function InternalColumn({
  column,
  cards,
  open,
}: {
  column: AppState['internalColumns'][number];
  cards: PersonalProject[];
} & Pick<PageActions, 'open'>) {
  const { run, snapshot, busy } = useWorkspace();
  const index = snapshot!.state.internalColumns.findIndex(
    (c) => c.id === column.id,
  );
  const { setNodeRef, isOver } = useDroppable({
    id: 'column-' + column.id,
    data: { columnId: column.id },
  });
  return (
    <section
      ref={setNodeRef}
      className={'internal-column ' + (isOver ? 'drag-over' : '')}
      aria-label={column.name}
    >
      <div className="internal-column-heading">
        <h3>
          {column.completed && '✓ '}
          {column.name}
        </h3>
        <span>{cards.length}</span>
        <Btn
          small
          aria-label={'Editar coluna ' + column.name}
          onClick={() => open({ kind: 'internal-column', id: column.id })}
        >
          <Settings2 size={15} />
        </Btn>
      </div>
      <div className="internal-column-order">
        <Btn
          small
          disabled={busy || index === 0}
          aria-label={'Mover coluna ' + column.name + ' à esquerda'}
          onClick={() =>
            void run(
              'internal.column.move',
              { id: column.id, direction: 'left' },
              'Coluna movida.',
            )
          }
        >
          <ArrowLeft size={13} />
        </Btn>
        <Btn
          small
          disabled={
            busy || index === snapshot!.state.internalColumns.length - 1
          }
          aria-label={'Mover coluna ' + column.name + ' à direita'}
          onClick={() =>
            void run(
              'internal.column.move',
              { id: column.id, direction: 'right' },
              'Coluna movida.',
            )
          }
        >
          <ArrowRight size={13} />
        </Btn>
      </div>
      <div className="internal-cards">
        {cards.map((card) => (
          <InternalCard key={card.id} card={card} open={open} />
        ))}
        {!cards.length && (
          <p className="column-empty">
            Espaço para sua próxima ideia.
            <br />
            Adicione ou mova um card.
          </p>
        )}
      </div>
      <Btn
        small
        onClick={() => open({ kind: 'internal-card', stage: column.id })}
      >
        <Plus size={15} />
        Adicionar card
      </Btn>
    </section>
  );
}
export function InternalProjects({ open }: PageActions) {
  const { snapshot, run } = useWorkspace();
  const s = snapshot!.state;
  const [q, setQ] = useState(''),
    [tag, setTag] = useState('all'),
    [trash, setTrash] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 7 },
    }),
  );
  const board = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  useEffect(() => {
    const el = board.current;
    if (!el || trash) return;
    const update = () =>
      setEdges({
        left: el.scrollLeft > 1,
        right: el.scrollWidth - el.clientWidth - el.scrollLeft > 1,
      });
    update();
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(el);
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      observer?.disconnect();
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [s.internalColumns.length, trash]);
  const scrollColumns = (direction: number) => {
    const el = board.current;
    if (!el) return;
    const column = el.querySelector<HTMLElement>('.internal-column');
    const width =
      (column?.getBoundingClientRect().width || 290) +
      (parseFloat(getComputedStyle(el).columnGap) || 0);
    el.scrollBy({
      left: direction * width,
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  };
  const cards = s.personalProjects.filter(
    (c) =>
      !!c.deletedAt === trash &&
      `${c.title} ${c.description}`
        .toLocaleLowerCase()
        .includes(q.toLocaleLowerCase()) &&
      (tag === 'all' || c.tags?.includes(tag)),
  );
  return (
    <>
      <div className="internal-intro">
        <div>
          <span className="mini-tag">PROJETOS INTERNOS</span>
          <h2>Ideias que fazem a Gobime crescer</h2>
          <p>
            Organize iniciativas, próximos passos e referências. Arraste os
            cards ou escolha a coluna no próprio card.
          </p>
        </div>
        <Btn kind="primary" onClick={() => open({ kind: 'internal-card' })}>
          <Plus size={16} />
          Novo card
        </Btn>
      </div>
      <div className="filter-bar">
        <SearchField
          value={q}
          onChange={setQ}
          placeholder="Buscar título ou descrição..."
        />
        <Choice
          label="Tag"
          value={tag}
          onChange={setTag}
          options={[
            { value: 'all', label: 'Todas as tags' },
            ...s.internalTags.map((t) => ({ value: t.id, label: t.name })),
          ]}
        />
        <Btn onClick={() => open({ kind: 'internal-tags' })}>
          <Tags size={15} />
          Personalizar tags
        </Btn>
        <Btn onClick={() => open({ kind: 'internal-column' })}>
          <Plus size={15} />
          Nova coluna
        </Btn>
        <Btn aria-pressed={trash} onClick={() => setTrash(!trash)}>
          {trash ? 'Voltar ao quadro' : 'Lixeira'}
        </Btn>
      </div>
      {!trash && (
        <div
          className="internal-nav"
          role="group"
          aria-label="Navegação do Kanban interno"
        >
          <span>{s.internalColumns.length} colunas</span>
          <Btn
            small
            aria-label="Ver colunas à esquerda"
            aria-controls="internal-kanban"
            disabled={!edges.left}
            onClick={() => scrollColumns(-1)}
          >
            <ArrowLeft size={17} />
          </Btn>
          <Btn
            small
            aria-label="Ver colunas à direita"
            aria-controls="internal-kanban"
            disabled={!edges.right}
            onClick={() => scrollColumns(1)}
          >
            <ArrowRight size={17} />
          </Btn>
        </div>
      )}
      {trash ? (
        <div className="internal-trash">
          {cards.map((card) => (
            <InternalCard key={card.id} card={card} open={open} />
          ))}
          {!cards.length && (
            <p className="form-note">Nenhum card na lixeira neste filtro.</p>
          )}
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          onDragEnd={(e) => {
            const target = e.over?.data.current;
            if (target?.columnId)
              void run(
                'internal.card.move',
                {
                  id: String(e.active.id),
                  columnId: target.columnId,
                  beforeId: target.beforeId,
                },
                'Card movido.',
              );
          }}
        >
          <div
            id="internal-kanban"
            ref={board}
            tabIndex={0}
            className="internal-board"
            aria-label="Kanban de projetos internos"
          >
            {s.internalColumns.map((column) => (
              <InternalColumn
                key={column.id}
                column={column}
                cards={cards.filter(
                  (c) => internalColumn(s, c).id === column.id,
                )}
                open={open}
              />
            ))}
          </div>
        </DndContext>
      )}
    </>
  );
}

export function InternalCardForm({
  id,
  columnId,
  onClose,
}: {
  id?: string;
  columnId?: string;
  onClose: () => void;
}) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state,
    card = s.personalProjects.find((c) => c.id === id);
  const [v, set] = useState({
    title: card?.title || '',
    description: card?.description || '',
    columnId: card
      ? internalColumn(s, card).id
      : columnId || s.internalColumns[0].id,
    tags: card?.tags || [],
    color: card?.color || 'gray',
    priority: card?.priority || 'Normal',
    dueDate: card?.dueDate || '',
    url: card?.url || '',
  });
  const [deleting, setDeleting] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await run(
            deleting ? 'internal.card.delete' : 'internal.card.save',
            deleting ? { id } : { ...v, id },
            deleting ? 'Card movido para a lixeira.' : 'Card salvo.',
          )
        )
          onClose();
      }}
    >
      {deleting ? (
        <p className="form-note">
          Mover “{card?.title}” para a lixeira? Você poderá restaurá-lo no
          quadro interno.
        </p>
      ) : (
        <>
          <Field
            label="Título do card"
            value={v.title}
            onChange={(title) => set({ ...v, title })}
            required
            maxLength={200}
          />
          <Field
            label="Descrição e próximos passos"
            value={v.description}
            onChange={(description) => set({ ...v, description })}
            multiline
          />
          <div className="form-grid">
            <Choice
              label="Coluna"
              value={v.columnId}
              options={s.internalColumns.map((c) => ({
                value: c.id,
                label: c.name,
              }))}
              onChange={(columnId) => set({ ...v, columnId })}
            />
            <Choice
              label="Cor do card"
              value={v.color}
              options={colors}
              onChange={(color) => set({ ...v, color })}
            />
            <Choice
              label="Prioridade"
              value={v.priority}
              options={['Baixa', 'Normal', 'Alta']}
              onChange={(priority) =>
                set({ ...v, priority: priority as typeof v.priority })
              }
            />
            <Field
              label="Prazo"
              type="date"
              value={v.dueDate}
              onChange={(dueDate) => set({ ...v, dueDate })}
            />
            <Field
              label="Link de referência"
              value={v.url}
              onChange={(url) => set({ ...v, url })}
              wide
            />
          </div>
          <h3 className="form-section">Tags</h3>
          {s.internalTags.length ? (
            s.internalTags.map((t) => (
              <CheckField
                key={t.id}
                label={t.name}
                checked={v.tags.includes(t.id)}
                onChange={(checked) =>
                  set({
                    ...v,
                    tags: checked
                      ? [...v.tags, t.id]
                      : v.tags.filter((id) => id !== t.id),
                  })
                }
              />
            ))
          ) : (
            <p className="page-note">
              Crie suas tags em “Personalizar tags” no quadro.
            </p>
          )}
        </>
      )}
      {card && (
        <Btn type="button" small onClick={() => setDeleting(!deleting)}>
          {deleting ? 'Continuar editando' : 'Excluir card'}
        </Btn>
      )}
      <FormActions
        busy={busy}
        onClose={onClose}
        label={deleting ? 'Confirmar exclusão' : 'Salvar card'}
      />
    </form>
  );
}
export function InternalColumnForm({
  id,
  onClose,
}: {
  id?: string;
  onClose: () => void;
}) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state,
    column = s.internalColumns.find((c) => c.id === id);
  const [name, setName] = useState(column?.name || ''),
    [completed, setCompleted] = useState(column?.completed || false),
    [deleting, setDeleting] = useState(false),
    [destinationId, setDestination] = useState(
      s.internalColumns.find((c) => c.id !== id)?.id || '',
    );
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await run(
            deleting ? 'internal.column.delete' : 'internal.column.save',
            deleting ? { id, destinationId } : { id, name, completed },
            deleting
              ? 'Coluna excluída e cards transferidos.'
              : 'Coluna salva.',
          )
        )
          onClose();
      }}
    >
      {deleting ? (
        <>
          <p className="form-note">
            Excluir “{column?.name}”? Todos os cards, inclusive os da lixeira,
            serão transferidos para a coluna escolhida.
          </p>
          <Choice
            label="Destino dos cards"
            value={destinationId}
            onChange={setDestination}
            options={s.internalColumns
              .filter((c) => c.id !== id)
              .map((c) => ({ value: c.id, label: c.name }))}
          />
        </>
      ) : (
        <>
          <Field
            label="Nome da coluna"
            value={name}
            onChange={setName}
            required
            maxLength={200}
          />
          <CheckField
            label="Esta coluna representa projetos concluídos"
            checked={completed}
            onChange={setCompleted}
          />
          <p className="page-note">
            Os cards desta coluna serão considerados{' '}
            {completed ? 'concluídos' : 'em andamento'}. Você pode reordenar as
            colunas pelas setas no quadro.
          </p>
        </>
      )}
      {column && (
        <Btn
          type="button"
          small
          disabled={s.internalColumns.length < 2}
          onClick={() => setDeleting(!deleting)}
        >
          {deleting ? 'Continuar editando' : 'Excluir coluna'}
        </Btn>
      )}
      <FormActions
        busy={busy}
        onClose={onClose}
        label={deleting ? 'Excluir e transferir cards' : 'Salvar coluna'}
      />
    </form>
  );
}
export function InternalTagsForm({ onClose }: { onClose: () => void }) {
  const { snapshot, run, busy } = useWorkspace();
  const [id, setId] = useState<string>(),
    [name, setName] = useState(''),
    [color, setColor] = useState('blue'),
    [remove, setRemove] = useState<string>();
  return (
    <div>
      <div className="internal-tag-list">
        {snapshot!.state.internalTags.map((t) => (
          <div key={t.id}>
            <Badge tone={t.color}>{t.name}</Badge>
            <Btn
              small
              disabled={busy}
              onClick={() => {
                setId(t.id);
                setName(t.name);
                setColor(t.color);
                setRemove(undefined);
              }}
            >
              Editar
            </Btn>
            <Btn small disabled={busy} onClick={() => setRemove(t.id)}>
              Excluir
            </Btn>
            {remove === t.id && (
              <div className="form-note">
                Remover esta tag de todos os cards?
                <Btn
                  small
                  disabled={busy}
                  onClick={async () => {
                    if (
                      await run(
                        'internal.tag.delete',
                        { id: t.id },
                        'Tag removida.',
                      )
                    ) {
                      setRemove(undefined);
                      if (id === t.id) {
                        setId(undefined);
                        setName('');
                      }
                    }
                  }}
                >
                  Confirmar exclusão da tag
                </Btn>
                <Btn small onClick={() => setRemove(undefined)}>
                  Manter tag
                </Btn>
              </div>
            )}
          </div>
        ))}
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            await run('internal.tag.save', { id, name, color }, 'Tag salva.')
          ) {
            setId(undefined);
            setName('');
          }
        }}
      >
        <h3 className="form-section">{id ? 'Editar tag' : 'Nova tag'}</h3>
        <Field
          label="Nome da tag"
          value={name}
          onChange={setName}
          required
          maxLength={200}
        />
        <Choice
          label="Cor da tag"
          value={color}
          onChange={setColor}
          options={colors}
        />
        <FormActions busy={busy} onClose={onClose} label="Salvar tag" />
        {id && (
          <Btn
            type="button"
            small
            onClick={() => {
              setId(undefined);
              setName('');
            }}
          >
            Criar outra tag
          </Btn>
        )}
      </form>
    </div>
  );
}
