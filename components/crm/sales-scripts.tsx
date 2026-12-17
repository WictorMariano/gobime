'use client';

import type { SalesScript } from '@/lib/types';
import { Copy, ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { PageActions } from './actions';
import { Badge, Btn, Choice, Field, Nothing, SearchField, ViewTabs } from './ui';
import { notify, useWorkspace } from './workspace';

type FillValues = {
  name: string;
  company: string;
  service: string;
  link: string;
  channel: string;
};

const FILL_ALIASES: Record<string, keyof FillValues> = {
  nome: 'name',
  'nome da empresa': 'company',
  empresa: 'company',
  'produtos/serviços': 'service',
  'produtos/serviços da empresa': 'service',
  'serviço mencionado': 'service',
  'escopo definido': 'service',
  'trabalhos/diferenciais mencionados': 'service',
  link: 'link',
  canal: 'channel',
};

function fillScript(body: string, values: FillValues) {
  return body.replace(/\[([^\]]+)\]/g, (token, key: string) => {
    const field = FILL_ALIASES[key.toLowerCase()];
    const value = field ? values[field].trim() : '';
    return value || token;
  });
}

function highlightBody(body: string) {
  return body.split(/(\[[^\]]+\])/g).map((part, index) =>
    part.startsWith('[') ? (
      <mark key={`${part}-${index}`}>{part}</mark>
    ) : (
      <span key={`${index}`}>{part}</span>
    ),
  );
}

export function SalesScripts({ open }: PageActions) {
  const { snapshot, run, busy } = useWorkspace();
  const scripts = (snapshot?.state.salesScripts || []).filter((item) => !item.deletedAt);
  const companies = (snapshot?.state.companies || []).filter(
    (company) => !company.archived && !company.optOut,
  );
  const [query, setQuery] = useState('');
  const [method, setMethod] = useState('Todos');
  const [phase, setPhase] = useState('Todas');
  const [fill, setFill] = useState<FillValues>({
    name: '',
    company: '',
    service: '',
    link: 'https://gobime.pro/portfolio',
    channel: 'Instagram',
  });

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return scripts
      .filter((item) => (method === 'Todos' ? true : item.method === method))
      .filter((item) => phase === 'Todas' || item.phase === phase)
      .filter((item) =>
        term
          ? `${item.title} ${item.phase} ${item.trigger} ${item.tip} ${item.body}`
              .toLowerCase()
              .includes(term)
          : true,
      )
      .sort((a, b) => a.stage - b.stage || a.title.localeCompare(b.title, 'pt-BR'));
  }, [scripts, method, query, phase]);

  const groups = useMemo(() => {
    const map = new Map<string, SalesScript[]>();
    for (const item of visible) {
      const key = `${item.method} · ${item.phase}`;
      const list = map.get(key) || [];
      list.push(item);
      map.set(key, list);
    }
    return [...map.entries()];
  }, [visible]);

  const copy = async (item: SalesScript) => {
    const message = fillScript(item.body, fill);
    try {
      await navigator.clipboard.writeText(message);
      notify(
        /\[[^\]]+\]/.test(message)
          ? 'Script copiado. Revise os campos entre colchetes antes de enviar.'
          : 'Script copiado. Cole no WhatsApp e envie.',
      );
    } catch {
      notify(
        'Não foi possível acessar a área de transferência. Selecione e copie o texto.',
        'error',
      );
    }
  };

  const remove = async (item: SalesScript) => {
    if (!window.confirm(`Excluir o script "${item.title}"?`)) return;
    await run('salesScript.delete', { id: item.id }, 'Script excluído.');
  };

  return (
    <>
      <div className="panel template-personalize">
        <h3>Personalize antes de copiar</h3>
        <div className="form-grid">
          <Field
            label="Nome"
            value={fill.name}
            onChange={(name) => setFill({ ...fill, name })}
          />
          <Field
            label="Empresa"
            value={fill.company}
            onChange={(company) => setFill({ ...fill, company })}
            list="sales-script-companies"
          />
          <Field
            label="Serviço"
            value={fill.service}
            onChange={(service) => setFill({ ...fill, service })}
          />
          <Field
            label="Canal"
            value={fill.channel}
            onChange={(channel) => setFill({ ...fill, channel })}
          />
          <Field
            label="Link"
            value={fill.link}
            onChange={(link) => setFill({ ...fill, link })}
            wide
          />
        </div>
        <datalist id="sales-script-companies">
          {companies.map((company) => (
            <option key={company.id} value={company.name}>{company.name}</option>
          ))}
        </datalist>
      </div>
      <ViewTabs
        value={method}
        onChange={setMethod}
        items={[
          { id: 'Todos', label: 'Todos', count: scripts.length },
          {
            id: 'Mockup',
            label: 'Mockup',
            count: scripts.filter((item) => item.method === 'Mockup').length,
          },
          {
            id: 'Consultivo',
            label: 'Consultivo',
            count: scripts.filter((item) => item.method === 'Consultivo').length,
          },
        ]}
      />
      <div className="filter-bar">
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Buscar por título, etapa, gatilho ou texto..."
        />
        <Choice label="Etapa do script" value={phase} onChange={setPhase} options={['Todas', ...new Set(scripts.map(item => item.phase))]} />
        <output className="muted">{visible.length} scripts encontrados</output>
        <Btn className="ml-auto" kind="primary" onClick={() => open({ kind: 'sales-script' })}>
          <Plus size={15} />
          Novo script
        </Btn>
      </div>
      {!visible.length ? (
        <Nothing
          title="Nenhum script encontrado"
          description="Ajuste a busca ou crie um script novo para esta etapa."
        />
      ) : (
        <div className="sales-script-library">{groups.map(([label, items]) => (
          <section className="sales-script-group" key={label}>
            <header className="sales-script-group-head">
              <h2>{label}</h2>
              <small>{items.length} variação{items.length === 1 ? '' : 'ões'}</small>
            </header>
            <div className="sales-script-grid">
              {items.map((item) => (
                <article
                  className="sales-script-card"
                  data-color={item.color}
                  key={item.id}
                >
                  <div className="detail-item-top">
                    <Badge tone={item.color === 'slate' ? 'gray' : item.color}>
                      {item.method}
                    </Badge>
                    <Badge tone="gray">{item.media}</Badge>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="sales-script-meta">{item.trigger}</p>
                  {item.tip ? <p className="sales-script-tip">{item.tip}</p> : null}
                  {item.media.toLowerCase().includes('imagem') ? (
                    <p className="sales-script-media">
                      <ImageIcon size={14} />
                      Mande com imagem
                    </p>
                  ) : null}
                  <details className="sales-script-preview"><summary>Ver texto do script</summary><p className="sales-script-body">{highlightBody(fillScript(item.body, fill))}</p></details>
                  <div className="card-bottom-links">
                    <Btn small onClick={() => open({ kind: 'sales-script', id: item.id })}>
                      <Pencil size={14} />
                      Editar
                    </Btn>
                    <Btn small disabled={busy} onClick={() => void remove(item)}>
                      <Trash2 size={14} />
                      Excluir
                    </Btn>
                    <Btn small kind="primary" onClick={() => void copy(item)}>
                      <Copy size={14} />
                      Copiar
                    </Btn>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}</div>
      )}
    </>
  );
}
