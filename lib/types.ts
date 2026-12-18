export const STAGES = [
  'Novo',
  'Em contato',
  'Qualificado',
  'Reunião',
  'Proposta enviada',
  'Negociação',
  'Ganho',
  'Perdido',
] as const;
export const PROJECT_STAGES = [
  'Onboarding',
  'Briefing e materiais',
  'Design',
  'Desenvolvimento',
  'Revisão do cliente',
  'Publicação',
  'Entregue',
] as const;
export const CADENCE = [
  {
    name: 'Aquecer',
    days: 0,
    action: 'Conhecer o negócio e interagir com uma publicação relevante.',
  },
  {
    name: 'Engajar',
    days: 1,
    action: 'Criar uma conexão contextual e identificar o decisor.',
  },
  {
    name: 'Abordar',
    days: 1,
    action: 'Enviar a primeira abordagem direta e apresentar a Gobime.',
  },
  {
    name: 'Retomar 1',
    days: 2,
    action: 'Retomar a conversa com contexto e um próximo passo.',
  },
  {
    name: 'Retomar 2',
    days: 3,
    action: 'Compartilhar um exemplo relevante para o negócio.',
  },
  {
    name: 'Retomar 3',
    days: 4,
    action: 'Verificar interesse e oferecer uma conversa rápida.',
  },
  {
    name: 'Encerrar ciclo',
    days: 5,
    action: 'Fazer a última tentativa e encerrar o ciclo sem resposta.',
  },
] as const;
export const CONVERSATION_STATUSES = [
  'Já chamei',
  'Em negociação',
  'Proposta enviada',
  'Cliente fechou',
  'Sem resposta',
  'Não rolou',
] as const;
export const FOLLOW_UPS = [
  {
    name: 'Primeira mensagem',
    delay: 'No dia do primeiro contato',
    copy: 'Oi, {nome}! Tudo bem? Conheci o trabalho da {empresa} e gostei muito do que vocês fazem. Trabalho criando sites que ajudam negócios a apresentar melhor seus serviços e gerar novos contatos. Posso te mostrar uma ideia rápida para a {empresa}?',
  },
  {
    name: 'Retomada leve',
    delay: '2 dias depois',
    copy: 'Oi, {nome}! Passando para saber se conseguiu ver minha mensagem. Separei uma sugestão simples que pode melhorar a forma como a {empresa} recebe contatos pelo site. Posso compartilhar?',
  },
  {
    name: 'Gerar valor',
    delay: '3 dias depois',
    copy: 'Olá, {nome}! Vi mais alguns detalhes da presença digital da {empresa} e encontrei oportunidades bem práticas. Se quiser, te envio um resumo curto, sem compromisso.',
  },
  {
    name: 'Convite objetivo',
    delay: '4 dias depois',
    copy: 'Oi, {nome}! Faz sentido marcarmos 15 minutos para eu te mostrar como poderia funcionar um novo site para a {empresa}? Posso me adaptar ao melhor horário para você.',
  },
  {
    name: 'Encerrar com porta aberta',
    delay: '5 dias depois',
    copy: 'Olá, {nome}. Imagino que agora talvez não seja o melhor momento. Vou encerrar meus contatos por aqui, mas fico à disposição quando um novo site fizer sentido para a {empresa}. Obrigado!',
  },
] as const;
export type ConversationStatus = (typeof CONVERSATION_STATUSES)[number];
export type Stage = (typeof STAGES)[number];
export const PROJECT_STAGE_OPTIONS = [
  ...PROJECT_STAGES, 'Agendamento', 'Preparação', 'Sessão realizada', 'A iniciar',
  'Em execução', 'Validação', 'Planejamento', 'Campanha ativa', 'Relatório',
  'Materiais', 'Edição', 'Aprovação', 'Indicação', 'Aguardando confirmação', 'Apuração',
] as const;
export type ProjectStage = (typeof PROJECT_STAGE_OPTIONS)[number];
export const WORKFLOWS = ['Desenvolvimento','Consultoria','Serviços','Tráfego pago','Edição de vídeo','Comissão'] as const;
export type Workflow = (typeof WORKFLOWS)[number];
export interface Product {
  id: string;
  name: string;
  workflow: Workflow;
  price: number;
  archived: boolean;
}
export interface Company {
  deletedAt?: string;
  id: string;
  name: string;
  contact: string;
  role: string;
  niche: string;
  city: string;
  phone: string;
  email: string;
  instagram: string;
  website: string;
  source: string;
  notes: string;
  color: string;
  archived: boolean;
  optOut: boolean;
  createdAt: string;
}
export interface Opportunity {
  prospectingArchivedAt?: string;
  origin?: 'prospecting' | 'direct' | 'maps';
  id: string;
  companyId: string;
  title: string;
  value: number;
  stage: Stage;
  nextAction: string;
  nextDate: string;
  cadenceStep: number;
  cadenceStatus: 'inactive' | 'active' | 'paused' | 'completed';
  attempts: number;
  conversationStatus: ConversationStatus | '';
  createdAt: string;
}
export interface Sale {
  productId?: string;
  productName?: string;
  workflow?: Workflow;
  recurringEndedAt?: string;
  recurringEndReason?: string;
  initialCoversRecurring?: boolean;
  deletedAt?: string;
  baseValue?: number;
  additionalItems?: { description: string; amount: number }[];
  paymentMethod?: string;
  parentSaleId?: string;
  id: string;
  opportunityId: string;
  companyId: string;
  title: string;
  value: number;
  closedAt: string;
  contract: 'Pendente' | 'Enviado' | 'Assinado' | 'Dispensado';
  contractReason: string;
  scope: string;
  status: 'active' | 'cancelled';
  cancelDate?: string;
  cancelReason?: string;
  cancelAdjustment?: number;
  recurring: boolean;
  recurringAmount: number;
  recurringStart: string;
}
export interface Meeting {
  id: string;
  companyId: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  notes: string;
  status: 'Agendada' | 'Concluída' | 'Cancelada';
  createdAt: string;
}
export interface Project {
  previousChecklists?: Partial<Record<Workflow, Task[]>>;
  workflow?: Workflow;
  id: string;
  saleId: string;
  companyId: string;
  title: string;
  service: string;
  stage: ProjectStage;
  condition: 'Ativo' | 'Bloqueado' | 'Pausado' | 'Cancelado';
  conditionReason: string;
  dueDate: string;
  originalDueDate: string;
  owner: string;
  url: string;
  previewUrl: string;
  briefing: string;
  notes: string;
  approvals: string[];
  deliveredAt: string;
}
export interface Task {
  source?: 'template' | 'manual';
  id: string;
  projectId: string;
  title: string;
  done: boolean;
  dueDate: string;
  required: boolean;
}
export interface Invoice {
  kind?: 'installment' | 'recurrence';
  recurringMonth?: string;
  deletedAt?: string;
  id: string;
  saleId: string;
  companyId: string;
  title: string;
  amount: number;
  dueDate: string;
  cancelled: boolean;
}
export interface Expense {
  fixedExpenseId?: string;
  competence?: string;
  deletedAt?: string;
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  category: string;
  projectId: string;
  cancelled: boolean;
}
export interface Payment {
  deletedAt?: string;
  id: string;
  targetId: string;
  kind:
    | 'income'
    | 'expense'
    | 'refund'
    | 'opening'
    | 'contribution'
    | 'withdrawal';
  amount: number;
  date: string;
  method: string;
  account: string;
  note: string;
  reversalOf: string;
  createdAt: string;
}
export interface Interaction {
  id: string;
  opportunityId: string;
  companyId: string;
  kind: 'contact' | 'response' | 'warmup' | 'note';
  channel: string;
  date: string;
  note: string;
  countsMission: boolean;
  voided: boolean;
  createdAt: string;
}
export interface StructureItem {
  id: string;
  title: string;
  description: string;
  url: string;
  status: 'Pendente' | 'Em melhoria' | 'Aprovado' | 'Não se aplica';
  reviewedAt: string;
  nextReview: string;
}
export interface MessageTemplate {
  id: string;
  title: string;
  channel: string;
  niche: string;
  body: string;
}
export const SALES_SCRIPT_COLORS = [
  'green',
  'blue',
  'amber',
  'rose',
  'purple',
  'slate',
] as const;
export type SalesScriptColor = (typeof SALES_SCRIPT_COLORS)[number];
export type SalesScriptMethod = 'Mockup' | 'Consultivo';
export type SalesScriptSource = 'catalog' | 'custom';
export interface SalesScript {
  id: string;
  method: SalesScriptMethod;
  phase: string;
  stage: number;
  title: string;
  whenToUse: string;
  trigger: string;
  tip: string;
  media: string;
  variables: string[];
  body: string;
  color: SalesScriptColor;
  source: SalesScriptSource;
  deletedAt?: string;
}
export interface AuditEvent {
  id: string;
  date: string;
  action: string;
  detail: string;
  entityId: string;
  actor: string;
}
export interface Attachment {
  id: string;
  entityId: string;
  name: string;
  type: string;
  size: number;
  date: string;
}
export interface Settings {
  profileEmail?: string;
  profilePhone?: string;
  companyDocument?: string;
  companyWebsite?: string;
  profilePhotoKey?: string;
  calendarId?: string;
  companyName: string;
  owner: string;
  dailyGoal: number;
  monthlyGoal: number;
  requireContract: boolean;
  requireDeposit: boolean;
}
export const PERSONAL_STAGES = [
  'Ideias',
  'Planejado',
  'Em andamento',
  'Concluído',
] as const;
export interface PersonalProject {
  columnId?: string;
  tags?: string[];
  color?: string;
  deletedAt?: string;
  id: string;
  title: string;
  description: string;
  stage: (typeof PERSONAL_STAGES)[number];
  priority: 'Baixa' | 'Normal' | 'Alta';
  dueDate: string;
  url: string;
  createdAt: string;
  completedAt: string;
}
export interface EstimateInput {
  title: string;
  hourlyRate: number;
  items: { label: string; hours: number }[];
  expenses: number;
  contingencyPercent: number;
  taxPercent: number;
  marginPercent: number;
  installments: number;
  recurringAmount: number;
  notes: string;
}
export interface Estimate extends EstimateInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}
export interface PortfolioEntry {
  id: string;
  source: 'client' | 'personal' | 'manual';
  sourceId: string;
  title: string;
  description: string;
  url: string;
  chargedAmount: number;
  hoursSpent: number | null;
  completedAt: string;
}
export interface AppState {
  fixedExpenses: import('./recurring-expenses.ts').FixedExpense[];
  internalColumns: { id: string; name: string; completed: boolean }[];
  internalTags: { id: string; name: string; color: string }[];
  schemaVersion: 2;
  demo: boolean;
  settings: Settings;
  companies: Company[];
  opportunities: Opportunity[];
  products: Product[];
  sales: Sale[];
  projects: Project[];
  tasks: Task[];
  invoices: Invoice[];
  expenses: Expense[];
  payments: Payment[];
  interactions: Interaction[];
  structure: StructureItem[];
  templates: MessageTemplate[];
  salesScripts: SalesScript[];
  audit: AuditEvent[];
  attachments: Attachment[];
  meetings: Meeting[];
  personalProjects: PersonalProject[];
  estimates: Estimate[];
  portfolio: PortfolioEntry[];
}
export interface Snapshot {
  state: AppState;
  revision: number;
  mode: 'local' | 'supabase' | 'hosted';
  protected: boolean;
}
export interface Command {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  revision: number;
}
