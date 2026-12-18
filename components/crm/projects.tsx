'use client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { WORKFLOWS, type Workflow } from '@/lib/types';
import { DEFAULT_WORKFLOW, stageLabel, workflowOf } from '@/lib/products';
import { fmtDate, progress, today } from '@/lib/helpers';
import { ArrowUpRight, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { PageActions } from './actions';
import { InternalProjects } from './internal';
import { ProjectBoard } from './kanban';
import {
  Badge,
  Btn,
  Choice,
  Nothing,
  SearchField,
  ViewTabs,
  stageTone,
} from './ui';
import { useWorkspace } from './workspace';
export function Projects(actions: PageActions) {
  const [mode, setMode] = useState('commercial');
  return (
    <>
      <ViewTabs
        value={mode}
        onChange={setMode}
        items={[
          { id: 'commercial', label: 'Projetos comerciais' },
          { id: 'internal', label: 'Projetos internos' },
        ]}
      />
      {mode === 'internal' ? (
        <InternalProjects {...actions} />
      ) : (
        <CommercialProjects {...actions} />
      )}
    </>
  );
}
function CommercialProjects({ open, detail }: PageActions) {
  const { snapshot } = useWorkspace();
  const s = snapshot!.state;
  const [q, setQ] = useState(''),
    [condition, setCondition] = useState('Em produção'),
    [view, setView] = useState('kanban');
  const [workflow, setWorkflow] = useState<Workflow>(
    () =>
      WORKFLOWS.find((w) =>
        s.projects.some(
          (p) =>
            workflowOf(p) === w &&
            p.condition !== 'Cancelado' &&
            p.stage !== 'Entregue',
        ),
      ) ?? DEFAULT_WORKFLOW,
  );
  const previousProjects = useRef(s.projects);
  useEffect(() => {
    const before = new Map(previousProjects.current.map((p) => [p.id, p]));
    previousProjects.current = s.projects;
    const moved = s.projects.find((p) => {
      const old = before.get(p.id);
      return old && workflowOf(old) !== workflowOf(p);
    });
    if (moved) {
      setWorkflow(workflowOf(moved));
      setCondition(moved.stage === 'Entregue' ? 'Entregues' : 'Em produção');
      setQ('');
    }
  }, [s.projects]);
  const filtered = s.projects.filter(
    (p) =>
      s.sales.some((x) => x.id === p.saleId) &&
      (condition === 'Todos' || condition === 'Em produção'
        ? condition === 'Todos' ||
          (p.stage !== 'Entregue' && p.condition !== 'Cancelado')
        : condition === 'Entregues'
          ? p.stage === 'Entregue' && p.condition !== 'Cancelado'
          : p.condition === condition) &&
      `${p.title} ${p.service} ${p.owner} ${workflowOf(p)} ${s.sales.find((x) => x.id === p.saleId)?.productName ?? ''}`
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const rows =
    view === 'lista'
      ? filtered
      : filtered.filter((p) => workflowOf(p) === workflow);
  const late = rows.filter(
    (p) =>
      p.dueDate &&
      p.dueDate < today() &&
      p.stage !== 'Entregue' &&
      p.condition !== 'Cancelado',
  );
  return (
    <>
      <div className="project-toolbar">
        <div>
          <span className="mini-tag">PRODUÇÃO</span>
          <p>
            {view === 'lista'
              ? 'Projetos de todas as esteiras.'
              : 'Escolha a esteira do produto vendido. Para rever entregas, selecione Entregues em Situação.'}
          </p>
        </div>
        <ViewTabs
          value={view}
          onChange={setView}
          items={[
            { id: 'kanban', label: 'Kanban' },
            { id: 'lista', label: 'Lista' },
          ]}
        />
      </div>
      {view === 'kanban' && (
        <div
          role="group"
          aria-label="Esteiras de projetos"
          className="pipeline-switch"
        >
          {WORKFLOWS.map((w) => (
            <button
              type="button"
              key={w}
              aria-pressed={workflow === w}
              onClick={() => setWorkflow(w)}
            >
              {w}
              <span>{filtered.filter((p) => workflowOf(p) === w).length}</span>
            </button>
          ))}
        </div>
      )}
      <div className="filter-bar">
        <SearchField
          value={q}
          onChange={setQ}
          placeholder="Buscar projeto, serviço ou responsável..."
        />
        <Choice
          label="Situação"
          value={condition}
          onChange={setCondition}
          options={[
            'Em produção',
            'Todos',
            'Entregues',
            'Bloqueado',
            'Pausado',
            'Cancelado',
          ]}
        />
        <span className="muted text-sm">{rows.length} projetos</span>
        <Link className="text-link ml-auto" href="/crm/produtos">
          Gerenciar produtos
        </Link>
        <Link className="text-link" href="/crm/vendas">
          Ver vendas
          <ArrowUpRight size={14} />
        </Link>
      </div>
      {late.length > 0 && (
        <div className="notice warning">
          <TriangleAlert size={17} />
          <span>
            <strong>
              {late.length}{' '}
              {late.length === 1 ? 'projeto precisa' : 'projetos precisam'} de
              atenção ao prazo.
            </strong>{' '}
            Revise as pendências e combine a próxima entrega.
          </span>
        </div>
      )}
      {view === 'kanban' ? (
        <>
          <ProjectBoard
            key={workflow}
            workflow={workflow}
            projects={rows}
            open={open}
            detail={detail}
          />
        </>
      ) : (
        <div className="panel table-panel">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Projeto</TableHead>
                <TableHead>Etapa</TableHead>
                <TableHead>Responsável</TableHead>
                <TableHead>Entrega</TableHead>
                <TableHead>Tarefas</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <strong>{p.title}</strong>
                    <small>
                      {s.sales.find((sale) => sale.id === p.saleId)
                        ?.productName || workflowOf(p)}{' '}
                      · {p.service}
                    </small>
                  </TableCell>
                  <TableCell>
                    <Badge tone={stageTone(p.stage)}>{stageLabel(p)}</Badge>
                  </TableCell>
                  <TableCell>{p.owner}</TableCell>
                  <TableCell>{fmtDate(p.dueDate)}</TableCell>
                  <TableCell>{progress(s, p)}%</TableCell>
                  <TableCell>
                    <Btn small onClick={() => detail('project', p.id)}>
                      Abrir projeto
                    </Btn>
                    <Btn
                      small
                      disabled={p.condition === 'Cancelado'}
                      onClick={() => open({ kind: 'project', id: p.id })}
                    >
                      Editar projeto
                    </Btn>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!rows.length && (
            <Nothing
              title="Nenhum projeto neste filtro."
              description="Os projetos são criados quando você fecha um negócio."
            />
          )}
        </div>
      )}
    </>
  );
}
