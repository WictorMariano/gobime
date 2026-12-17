export type ModalKind =
  | 'metric'
  | 'payment-edit'
  | 'invoice-edit'
  | 'expense-edit'
  | 'financial-delete'
  | 'lead-delete'
  | 'sale-edit'
  | 'delete-sale'
  | 'internal-card'
  | 'internal-column'
  | 'internal-tags'
  | 'lead'
  | 'opportunity'
  | 'contact'
  | 'cadence'
  | 'sale'
  | 'project'
  | 'personal'
  | 'portfolio'
  | 'project-move'
  | 'task'
  | 'income'
  | 'expense-payment'
  | 'expense'
  | 'structure'
  | 'template'
  | 'sales-script'
  | 'reverse'
  | 'reschedule'
  | 'cancel-sale'
  | 'cash'
  | 'contract'
  | 'void'
  | 'meeting'
  | 'recurrence'
  | 'recurrence-stop'
  | 'cash-reconcile';
export type ModalTarget = {
  kind: ModalKind;
  id?: string;
  companyId?: string;
  parentSaleId?: string;
  stage?: string;
  source?: 'client' | 'personal' | 'manual';
  sourceId?: string;
  entity?: 'payment' | 'invoice' | 'expense';
  metricScope?: import('@/lib/metric-details').MetricScope;
};
export type PageActions = {
  open: (target: ModalTarget) => void;
  detail: (kind: 'company' | 'project', id: string) => void;
};
