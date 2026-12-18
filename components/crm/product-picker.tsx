'use client';
import type { Sale, Project } from '@/lib/types';
import { DEFAULT_WORKFLOW, productOptions, workflowOf } from '@/lib/products';
import { Choice } from './ui';
import { useWorkspace } from './workspace';

export function ProductPicker({
  sale,
  project,
  productId,
  onChange,
  moving = false,
  label = 'Produto do projeto',
}: {
  sale: Sale;
  project?: Project;
  productId?: string;
  moving?: boolean;
  onChange: (productId: string | undefined) => void;
  label?: string;
}) {
  const { snapshot } = useWorkspace();
  const products = snapshot!.state.products;
  const selected = products.find((p) => p.id === productId);
  const current = project ? workflowOf(project) : sale.workflow;
  const changed = productId !== sale.productId;
  const workflow = changed ? selected?.workflow : current;
  const switched = !!project && workflow !== current;
  const options = productOptions(products, sale.productId).map((option) =>
    option.value === sale.productId && sale.productName
      ? { ...option, label: sale.productName }
      : option,
  );
  if (!sale.productId)
    options.unshift({
      value: 'unassigned',
      label: current ? 'Sem produto · ' + current : 'Sem produto',
    });
  return (
    <div className="project-product-choice">
      <Choice
        label={label}
        value={productId || 'unassigned'}
        options={options}
        onChange={(value) =>
          onChange(value === 'unassigned' ? undefined : value)
        }
      />
      {project && (
        <p className="page-note" aria-live="polite">
          {changed ? (
            <>
              {moving
                ? 'A venda também será atualizada.'
                : 'A venda e o projeto ficarão vinculados ao produto escolhido.'}{' '}
              {switched && (
                <>
                  As tarefas personalizadas continuam. A lista anterior fica no
                  histórico.{' '}
                </>
              )}
            </>
          ) : null}
          {workflow === DEFAULT_WORKFLOW
            ? 'Para entregas sem site, escolha Consultoria, Serviços ou outro produto com a esteira adequada.'
            : 'Esta entrega não exige URL de site.'}
        </p>
      )}
    </div>
  );
}
