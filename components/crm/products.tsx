'use client';
import { useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  BriefcaseBusiness,
  Clapperboard,
  CodeXml,
  Handshake,
  Megaphone,
  MessagesSquare,
  Pencil,
  Plus,
} from 'lucide-react';
import { WORKFLOWS, type Workflow, type Product } from '@/lib/types';
import { workflowOptions } from '@/lib/products';
import { cents, money } from '@/lib/helpers';
import {
  Btn,
  Choice,
  Field,
  FormActions,
  Nothing,
  SearchField,
  ViewTabs,
} from './ui';
import { useWorkspace } from './workspace';

const icons = {
  Desenvolvimento: CodeXml,
  Consultoria: MessagesSquare,
  Serviços: BriefcaseBusiness,
  'Edição de vídeo': Clapperboard,
  'Tráfego pago': Megaphone,
  Comissão: Handshake,
};
export function PipelinePreview({ workflow }: { workflow: Workflow }) {
  return (
    <ol className="pipeline-steps" aria-label={'Etapas de ' + workflow}>
      {workflowOptions(workflow).map((step) => (
        <li key={step.value}>{step.label}</li>
      ))}
    </ol>
  );
}

function ProductEditor({
  product,
  close,
  saved,
}: {
  product?: Product;
  close: () => void;
  saved: () => void;
}) {
  const { snapshot, run, busy } = useWorkspace();
  const [name, setName] = useState(product?.name || '');
  const [price, setPrice] = useState(
    product?.price ? String(product.price / 100) : '',
  );
  const [workflow, setWorkflow] = useState<Workflow>(
    product?.workflow ?? 'Serviços',
  );
  const duplicate = snapshot!.state.products.find(
    (p) =>
      p.id !== product?.id &&
      p.name.localeCompare(name.trim().replace(/\s+/g, ' '), 'pt-BR', {
        sensitivity: 'base',
      }) === 0,
  );
  return (
    <form
      className="product-editor panel"
      onSubmit={async (e) => {
        e.preventDefault();
        if (duplicate || !name.trim()) return;
        if (
          await run(
            'product.save',
            {
              id: product?.id,
              name,
              price: price ? cents(price) : 0,
              workflow,
            },
            product ? 'Produto atualizado.' : 'Produto disponível em Vendas.',
          )
        )
          saved();
      }}
    >
      <h2>{product ? 'Editar produto' : 'Cadastrar produto'}</h2>
      <div className="product-fields">
        <Field
          autoFocus
          required
          maxLength={80}
          label="Nome do produto ou serviço"
          value={name}
          onChange={setName}
          placeholder="Ex. Consultoria de marketing"
        />
        <Field
          label="Preço sugerido (R$)"
          value={price}
          onChange={setPrice}
          type="number"
          min="0"
          step="0.01"
          max="10000000"
          placeholder="A combinar"
        />
        <Choice
          label="Esteira do Kanban"
          value={workflow}
          options={[...WORKFLOWS]}
          onChange={(v) => setWorkflow(v as Workflow)}
        />
      </div>
      {duplicate && (
        <p role="alert" className="red-text">
          Já existe um produto com esse nome
          {duplicate.archived ? ' em Arquivados' : ''}.
        </p>
      )}
      <div className="product-preview">
        <strong>Etapas ao criar um projeto</strong>
        <PipelinePreview workflow={workflow} />
      </div>
      <p className="page-note">
        O preço pode ser ajustado na venda. Alterações no produto valem para as
        próximas vendas.
      </p>
      <FormActions
        onClose={close}
        busy={busy}
        invalid={!!duplicate || !name.trim()}
        label={product ? 'Salvar alterações' : 'Salvar produto'}
      />
    </form>
  );
}

export function Products() {
  const { snapshot, run, busy } = useWorkspace();
  const { products, sales } = snapshot!.state;
  const [tab, setTab] = useState('active');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const archived = tab === 'archived';
  const visible = products.filter(
    (p) =>
      p.archived === archived &&
      (p.name + ' ' + p.workflow)
        .toLocaleLowerCase('pt-BR')
        .includes(query.trim().toLocaleLowerCase('pt-BR')),
  );
  const active = products.filter((p) => !p.archived).length;
  if (editing)
    return (
      <ProductEditor
        product={editing === 'new' ? undefined : editing}
        close={() => setEditing(null)}
        saved={() => {
          setEditing(null);
          setTab('active');
          setQuery('');
        }}
      />
    );
  return (
    <>
      <ViewTabs
        value={tab}
        onChange={setTab}
        items={[
          { id: 'active', label: 'Ativos', count: active },
          {
            id: 'archived',
            label: 'Arquivados',
            count: products.length - active,
          },
        ]}
      />
      <div className="filter-bar">
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Buscar produto ou esteira..."
        />
        <Btn
          className="ml-auto"
          kind="primary"
          onClick={() => setEditing('new')}
        >
          <Plus size={16} />
          Novo produto
        </Btn>
      </div>
      {visible.length ? (
        <div className="product-list panel">
          {visible.map((p) => {
            const Icon = icons[p.workflow];
            const total = sales.filter(
              (s) =>
                s.productId === p.id && !s.deletedAt && s.status === 'active',
            ).length;
            return (
              <article key={p.id} className="product-row">
                <div className="product-name">
                  <span>
                    <Icon size={19} />
                  </span>
                  <div>
                    <h2>{p.name}</h2>
                    <small>
                      {p.price ? money(p.price) : 'A combinar'} · {total}{' '}
                      {total === 1 ? 'venda ativa' : 'vendas ativas'}
                    </small>
                  </div>
                </div>
                <div className="product-route">
                  <strong>Kanban de {p.workflow}</strong>
                  <PipelinePreview workflow={p.workflow} />
                </div>
                <div className="product-actions">
                  {!archived && (
                    <Btn
                      small
                      aria-label={'Editar ' + p.name}
                      onClick={() => setEditing(p)}
                    >
                      <Pencil size={14} />
                      Editar
                    </Btn>
                  )}
                  <Btn
                    small
                    disabled={busy}
                    aria-label={(archived ? 'Reativar ' : 'Arquivar ') + p.name}
                    onClick={() =>
                      void run(
                        'product.archive',
                        { id: p.id, archived: !archived },
                        archived
                          ? 'Produto reativado.'
                          : 'Produto arquivado. Vendas e projetos preservados.',
                      )
                    }
                  >
                    {archived ? (
                      <>
                        <ArchiveRestore size={15} />
                        Reativar
                      </>
                    ) : (
                      <>
                        <Archive size={15} />
                        Arquivar
                      </>
                    )}
                  </Btn>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <Nothing
          title={
            query
              ? 'Nenhum resultado'
              : archived
                ? 'Nenhum produto arquivado'
                : 'Nenhum produto ativo'
          }
          description={
            query
              ? 'Experimente outro nome.'
              : archived
                ? 'Os itens arquivados aparecem aqui e podem ser reativados.'
                : 'Cadastre um produto ou reative um dos arquivados.'
          }
        />
      )}
      <p className="page-note">
        Arquivar retira o produto das próximas vendas e preserva o histórico.
      </p>
    </>
  );
}
