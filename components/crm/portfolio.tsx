'use client';
import {
  Clock3,
  ExternalLink,
  FolderCheck,
  Pencil,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { cents, fmtDate, money, safeUrl, today } from '@/lib/helpers';
import { portfolioEntries } from '@/lib/studio';
import type { PortfolioEntry } from '@/lib/types';
import type { PageActions } from './actions';
import {
  Badge,
  Btn,
  Choice,
  Field,
  FormActions,
  Metric,
  Nothing,
  SearchField,
  ViewTabs,
} from './ui';
import { useWorkspace } from './workspace';

const origins = {
  client: 'Projeto de cliente',
  personal: 'Projeto pessoal',
  manual: 'Trabalho anterior',
};
export function Portfolio({ open }: PageActions) {
  const { snapshot } = useWorkspace();
  const [query, setQuery] = useState('');
  const [view, setView] = useState('published');
  const [source, setSource] = useState('all');
  const entries = portfolioEntries(snapshot!.state);
  const published = entries.filter((entry) => safeUrl(entry.url));
  const visible = entries.filter(
    (entry) =>
      (view === 'all' ||
        (view === 'published' ? !!safeUrl(entry.url) : !safeUrl(entry.url))) &&
      (source === 'all' || entry.source === source) &&
      `${entry.title} ${entry.description}`
        .toLocaleLowerCase('pt-BR')
        .includes(query.toLocaleLowerCase('pt-BR')),
  );
  return (
    <>
      <div className="metric-grid studio-metrics">
        <Metric
          label="Projetos concluídos"
          onClick={() => open({ kind: 'metric', metricScope: { metric: 'portfolio-count' } })}
          value={String(entries.length)}
          note={`${published.length} com endereço cadastrado`}
          icon={FolderCheck}
        />
        <Metric
          label="Valor no portfólio"
          onClick={() => open({ kind: 'metric', metricScope: { metric: 'portfolio-value' } })}
          value={money(
            entries.reduce((sum, entry) => sum + entry.chargedAmount, 0),
          )}
          note="Histórico dos trabalhos, sem alterar o financeiro"
          icon={Wallet}
        />
        <Metric
          label="Horas registradas"
          onClick={() => open({ kind: 'metric', metricScope: { metric: 'portfolio-hours' } })}
          value={`${entries.reduce((sum, entry) => sum + (entry.hoursSpent || 0), 0).toLocaleString('pt-BR')} h`}
          note={`${entries.filter((entry) => entry.hoursSpent !== null).length} trabalhos com tempo informado`}
          icon={Clock3}
        />
      </div>
      <ViewTabs
        value={view}
        onChange={setView}
        items={[
          { id: 'published', label: 'Com link', count: published.length },
          { id: 'all', label: 'Todos concluídos', count: entries.length },
          {
            id: 'missing',
            label: 'Sem link',
            count: entries.length - published.length,
          },
        ]}
      />
      <div className="studio-toolbar">
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Buscar no portfólio..."
        />
        <Choice
          label="Origem do projeto"
          value={source}
          onChange={setSource}
          options={[
            { value: 'all', label: 'Todas as origens' },
            ...Object.entries(origins).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
        />
      </div>
      <p className="page-note">
        Projetos entregues e pessoais concluídos aparecem aqui automaticamente.
        Cadastre o endereço para vê-los em “Com link”; a disponibilidade do site
        não é verificada automaticamente.
      </p>
      {visible.length ? (
        <div className="portfolio-grid">
          {visible.map((entry) => (
            <article
              className="panel portfolio-card"
              key={entry.id || `${entry.source}:${entry.sourceId}`}
            >
              <div className={`portfolio-cover portfolio-${entry.source}`}>
                <FolderCheck size={32} />
                <span>{origins[entry.source]}</span>
              </div>
              <div className="portfolio-body">
                <Badge tone={entry.url ? 'green' : 'gray'}>
                  {entry.url ? 'Endereço cadastrado' : 'Adicionar endereço'}
                </Badge>
                <h2>{entry.title}</h2>
                <p className="portfolio-description">
                  {entry.description ||
                    'Adicione uma descrição deste trabalho.'}
                </p>
                <dl className="portfolio-facts">
                  <div>
                    <dt>Valor cobrado</dt>
                    <dd>{money(entry.chargedAmount)}</dd>
                  </div>
                  <div>
                    <dt>Tempo de execução</dt>
                    <dd>
                      {entry.hoursSpent === null
                        ? 'Não informado'
                        : `${entry.hoursSpent.toLocaleString('pt-BR')} h`}
                    </dd>
                  </div>
                  <div>
                    <dt>Concluído em</dt>
                    <dd>{fmtDate(entry.completedAt)}</dd>
                  </div>
                  <div>
                    <dt>Valor por hora</dt>
                    <dd>
                      {entry.hoursSpent
                        ? money(
                            Math.round(entry.chargedAmount / entry.hoursSpent),
                          )
                        : '—'}
                    </dd>
                  </div>
                </dl>
                <div className="portfolio-actions">
                  <Btn
                    small
                    onClick={() =>
                      open({
                        kind: 'portfolio',
                        id: entry.id || undefined,
                        source: entry.source,
                        sourceId: entry.sourceId,
                      })
                    }
                  >
                    <Pencil size={14} /> Editar trabalho
                  </Btn>
                  {safeUrl(entry.url) && (
                    <a
                      className="btn small"
                      href={safeUrl(entry.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={14} /> Visitar site
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Nothing
          title="Nenhum trabalho nesta visualização"
          description="Conclua um projeto ou adicione um trabalho anterior. Projetos sem endereço ficam na aba Sem link."
          action={() => open({ kind: 'portfolio' })}
          label="Adicionar trabalho"
        />
      )}
    </>
  );
}

export function PortfolioForm({
  entry,
  onClose,
}: {
  entry?: PortfolioEntry;
  onClose: () => void;
}) {
  const { run, busy } = useWorkspace();
  const [v, set] = useState({
    title: entry?.title || '',
    description: entry?.description || '',
    url: entry?.url || '',
    chargedAmount: String((entry?.chargedAmount || 0) / 100),
    hours: entry?.hoursSpent == null ? '' : String(entry.hoursSpent),
    completedAt: entry?.completedAt || today(),
  });
  const update = (key: keyof typeof v, value: string) =>
    set({ ...v, [key]: value });
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (
          await run(
            'portfolio.save',
            {
              ...(entry?.id ? { id: entry.id } : {}),
              source: entry?.source || 'manual',
              sourceId: entry?.sourceId || '',
              title: v.title,
              description: v.description,
              url: v.url,
              chargedAmount: cents(v.chargedAmount),
              hoursSpent: v.hours === '' ? null : Number(v.hours),
              completedAt: v.completedAt,
            },
            'Trabalho salvo no portfólio.',
          )
        )
          onClose();
      }}
    >
      <p className="form-note">
        {entry
          ? origins[entry.source]
          : 'Cadastre um trabalho já concluído, mesmo que tenha sido feito antes de usar a Gobime.'}
      </p>
      <div className="form-grid">
        <Field
          label="Nome do trabalho *"
          value={v.title}
          onChange={(value) => update('title', value)}
          required
          wide
        />
        <Field
          label="Descrição do trabalho"
          value={v.description}
          onChange={(value) => update('description', value)}
          multiline
          wide
        />
        <Field
          label="Endereço do site"
          value={v.url}
          onChange={(value) => update('url', value)}
          placeholder="https://meuprojeto.com.br"
          wide
        />
        <Field
          label="Valor cobrado (R$) *"
          value={v.chargedAmount}
          onChange={(value) => update('chargedAmount', value)}
          type="number"
          min="0"
          step=".01"
          required
        />
        <Field
          label="Tempo de execução (horas)"
          value={v.hours}
          onChange={(value) => update('hours', value)}
          type="number"
          min=".01"
          max="100000"
          step=".01"
          placeholder="Ex.: 24 ou 1,5"
        />
        <Field
          label="Data de conclusão *"
          value={v.completedAt}
          onChange={(value) => update('completedAt', value)}
          type="date"
          max={today()}
          required
        />
      </div>
      <p className="page-note">
        Informe o tempo de trabalho em horas: 1,5 h equivale a 1 h e 30 min.
        Valor e horas são dados do portfólio; editar aqui não modifica vendas ou
        recebimentos.
      </p>
      <FormActions busy={busy} onClose={onClose} label="Salvar trabalho" />
    </form>
  );
}
