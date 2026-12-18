import {
  PROJECT_STAGES,
  WORKFLOWS,
  type Project,
  type ProjectStage,
  type Workflow,
  type Product,
  type Sale,
  type Task,
} from './types.ts';

export const DEFAULT_WORKFLOW: Workflow = 'Desenvolvimento';
type Pipeline = {
  stages: readonly ProjectStage[];
  finalLabel: string;
  tasks: string[];
};
export const pipelines: Record<Workflow, Pipeline> = {
  Desenvolvimento: {
    stages: PROJECT_STAGES,
    finalLabel: 'Entregue',
    tasks: [
      'Receber briefing e materiais',
      'Aprovar o design',
      'Desenvolver o site',
      'Revisar com o cliente',
      'Testar e publicar',
    ],
  },
  Consultoria: {
    stages: ['Agendamento', 'Preparação', 'Sessão realizada', 'Entregue'],
    finalLabel: 'Entrega realizada',
    tasks: [
      'Alinhar os objetivos da consultoria',
      'Realizar a sessão',
      'Enviar as orientações combinadas',
    ],
  },
  Serviços: {
    stages: ['A iniciar', 'Em execução', 'Validação', 'Entregue'],
    finalLabel: 'Serviço entregue',
    tasks: [
      'Conferir o escopo',
      'Executar o serviço',
      'Confirmar a entrega com o cliente',
    ],
  },
  'Tráfego pago': {
    stages: ['Planejamento', 'Campanha ativa', 'Relatório', 'Entregue'],
    finalLabel: 'Serviço entregue',
    tasks: [
      'Definir metas e orçamento',
      'Ativar a campanha',
      'Apresentar os resultados',
    ],
  },
  'Edição de vídeo': {
    stages: ['Materiais', 'Edição', 'Aprovação', 'Entregue'],
    finalLabel: 'Vídeo entregue',
    tasks: [
      'Receber os arquivos',
      'Editar e validar o vídeo',
      'Enviar a versão final',
    ],
  },
  Comissão: {
    stages: ['Indicação', 'Aguardando confirmação', 'Apuração', 'Entregue'],
    finalLabel: 'Comissão apurada',
    tasks: ['Confirmar o negócio indicado', 'Conferir o valor da comissão'],
  },
};
export function defaultProducts(): Product[] {
  const ids: Record<Workflow, string> = {
    Desenvolvimento: 'dev',
    Consultoria: 'consulting',
    Serviços: 'service',
    'Tráfego pago': 'ads',
    'Edição de vídeo': 'video',
    Comissão: 'commission',
  };
  return WORKFLOWS.map((workflow) => ({
    id: 'product-' + ids[workflow],
    name: workflow,
    workflow,
    price: 0,
    archived: false,
  }));
}
export const workflowOf = (p: Pick<Project, 'workflow'>) =>
  p.workflow ?? DEFAULT_WORKFLOW;
export const pipelineOf = (p: Pick<Project, 'workflow'>) =>
  pipelines[workflowOf(p)];
export function stageLabel(p: Pick<Project, 'workflow' | 'stage'>) {
  return p.stage === 'Entregue' ? pipelineOf(p).finalLabel : p.stage;
}
export function workflowOptions(workflow: Workflow) {
  return pipelines[workflow].stages.map((stage) => ({
    value: stage,
    label: stageLabel({ workflow, stage }),
  }));
}
export function productOptions(products: Product[], selected?: string) {
  return products
    .filter((p) => !p.archived || p.id === selected)
    .map((p) => ({
      value: p.id,
      label: p.name + (p.archived ? ' (arquivado)' : ''),
    }));
}

// Older projects predate the template/manual marker. Only exact, known
// checklist titles from the old pipeline qualify for moving into history.
const oldSiteTasks = [
  'Desenhar a estrutura das páginas',
  'Aprovar direção visual',
  'Desenvolver versão responsiva',
  'Testar formulários e navegação',
  'Publicar e entregar acessos',
];

export function projectForProduct(
  project: Project,
  tasks: Task[],
  sale: Sale,
  product: Product | undefined,
): { project: Project; tasks: Task[] } {
  if (!product || product.id === sale.productId) return { project, tasks };
  const previous = workflowOf(project);
  const workflow = product.workflow;
  const service = [sale.productName, 'Site institucional', previous].includes(
    project.service,
  )
    ? product.name
    : project.service;
  if (workflow === previous) return { project: { ...project, service }, tasks };

  const known = new Set([
    ...pipelines[previous].tasks,
    ...(previous === DEFAULT_WORKFLOW ? oldSiteTasks : []),
  ]);
  const old = tasks.filter(
    (t) =>
      t.projectId === project.id &&
      (t.source === 'template' || (!t.source && known.has(t.title))),
  );
  const history = { ...project.previousChecklists, [previous]: old };
  const restored = history[workflow];
  delete history[workflow];
  const delivered = project.stage === 'Entregue';
  const incoming: Task[] =
    restored ??
    (delivered
      ? []
      : pipelines[workflow].tasks.map((title, index) => ({
          id:
            project.id +
            ':workflow:' +
            WORKFLOWS.indexOf(workflow) +
            ':' +
            index,
          projectId: project.id,
          title,
          done: false,
          dueDate: project.dueDate,
          source: 'template',
          // Don't invent new delivery requirements for work already performed.
          required: workflow === DEFAULT_WORKFLOW,
        })));
  const retired = new Set(old.map((t) => t.id));
  return {
    project: {
      ...project,
      workflow,
      service,
      previousChecklists: history,
      stage: delivered ? 'Entregue' : pipelines[workflow].stages[0],
      approvals: [],
    },
    tasks: [...tasks.filter((t) => !retired.has(t.id)), ...incoming],
  };
}
