'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ClipboardList,
  Download,
  RefreshCw,
  Search,
  ArrowLeft,
  ExternalLink,
} from 'lucide-react';
import {
  briefingConfigs,
  briefingStatuses,
  type ReceivedBriefing,
  type BriefingStatus,
} from '@/lib/briefings';
import { formatSelectAnswer } from '@/site/content/briefing';
import { formatBriefingText } from '@/site/lib/briefing-whatsapp';
import { Btn, Badge, download } from './ui';
import { notify } from './workspace';
type Summary = Omit<ReceivedBriefing, 'answers' | 'notes' | 'source'>;
type Inbox = {
  items: Summary[];
  total: number;
  counts: { status: string; total: number }[];
};
const kinds: Record<string, string> = {
  sites: 'Sites',
  sistem: 'Sistemas',
  idvisual: 'Identidade visual',
  videos: 'Vídeo comercial',
};
const date = (value: string) =>
  new Date(value).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { cache: 'no-store', ...init });
  if (response.status === 401) {
    window.location.assign('/login');
    throw new Error('Sua sessão expirou. Entre novamente.');
  }
  const data = (await response.json()) as T & { error?: string };
  if (!response.ok)
    throw new Error(data.error || 'Não foi possível carregar os briefings.');
  return data;
}
export function Briefings() {
  const [inbox, setInbox] = useState<Inbox>({
    items: [],
    total: 0,
    counts: [],
  });
  const [query, setQuery] = useState(''),
    [status, setStatus] = useState(''),
    [kind, setKind] = useState(''),
    [page, setPage] = useState(0);
  const [selected, setSelected] = useState<ReceivedBriefing | null>(null),
    [notes, setNotes] = useState(''),
    [reviewStatus, setReviewStatus] = useState<BriefingStatus>('Novo');
  const [error, setError] = useState(''),
    [loading, setLoading] = useState(true),
    [saving, setSaving] = useState(false);
  const requestId = useRef(0),
    detailRequest = useRef(0);
  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setError('');
    try {
      const data = await api<Inbox>(
        '/api/briefings?' +
          new URLSearchParams({ q: query, status, kind, page: String(page) }),
      );
      if (id === requestId.current) setInbox(data);
    } catch (error) {
      if (id === requestId.current)
        setError(error instanceof Error ? error.message : 'Falha ao carregar.');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [query, status, kind, page]);
  useEffect(() => {
    const timer = setTimeout(() => void load(), 250);
    return () => {
      clearTimeout(timer);
      requestId.current++;
    };
  }, [load]);
  useEffect(() => {
    if (selected) return;
    const refresh = () => {
      if (document.visibilityState === 'visible') void load();
    };
    const timer = setInterval(refresh, 60000);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [load, selected]);
  async function open(id: string) {
    const request = ++detailRequest.current;
    setError('');
    setLoading(true);
    try {
      const data = await api<ReceivedBriefing>('/api/briefings?id=' + id);
      if (request === detailRequest.current) {
        setSelected(data);
        setNotes(data.notes);
        setReviewStatus(data.status);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Falha ao abrir.');
    } finally {
      setLoading(false);
    }
  }
  if (selected) {
    const config = briefingConfigs[selected.kind],
      dirty = notes !== selected.notes || reviewStatus !== selected.status;
    return (
      <div className="briefing-detail">
        <div className="inline-actions">
          <Btn
            disabled={saving}
            onClick={() => {
              if (dirty && !window.confirm('Sair sem salvar suas alterações?'))
                return;
              detailRequest.current++;
              setSelected(null);
              void load();
            }}
          >
            <ArrowLeft size={16} />
            Todos os briefings
          </Btn>
          <Btn
            onClick={() =>
              download(
                'briefing-' + selected.id + '.txt',
                formatBriefingText(config, selected.answers),
                'text/plain',
              )
            }
          >
            <Download size={16} />
            Baixar respostas
          </Btn>
        </div>
        <section className="panel briefing-contact">
          <Badge tone={selected.status === 'Novo' ? 'green' : 'gray'}>
            {selected.status}
          </Badge>
          <h2>{selected.business}</h2>
          <p>
            {kinds[selected.kind]} · Recebido em {date(selected.created_at)}
          </p>
          <div className="inline-actions">
            <strong>{selected.name}</strong>
            <a className="text-link" href={'mailto:' + selected.email}>
              {selected.email}
            </a>
            <a
              className="text-link"
              href={
                'https://wa.me/' +
                (selected.phone.replace(/\D/g, '').length <= 11 ? '55' : '') +
                selected.phone.replace(/\D/g, '')
              }
              target="_blank"
              rel="noreferrer"
            >
              {selected.phone}
              <ExternalLink size={14} />
            </a>
          </div>
          <small>
            Protocolo: {selected.id} · Origem: {selected.source}
          </small>
        </section>
        <div className="briefing-review-grid">
          <div className="briefing-answers">
            {config.steps.map((step) => (
              <section className="panel" key={step.id}>
                <h3>{step.title}</h3>
                <dl>
                  {step.fields.map((field) => (
                    <div key={field.id}>
                      <dt>{field.label}</dt>
                      <dd>
                        {selected.answers[field.id]?.trim()
                          ? formatSelectAnswer(
                              field,
                              selected.answers[field.id],
                            )
                          : 'Não informado'}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
          <aside>
            <form
              className="panel briefing-analysis"
              onSubmit={async (event) => {
                event.preventDefault();
                if (saving) return;
                setSaving(true);
                setError('');
                try {
                  const data = await api<{ revision: number }>(
                    '/api/briefings',
                    {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        id: selected.id,
                        revision: selected.revision,
                        status: reviewStatus,
                        notes,
                      }),
                    },
                  );
                  setSelected({
                    ...selected,
                    status: reviewStatus,
                    notes,
                    revision: data.revision,
                  });
                  notify('Análise salva.');
                } catch (error) {
                  setError(
                    error instanceof Error
                      ? error.message
                      : 'Não foi possível salvar.',
                  );
                } finally {
                  setSaving(false);
                }
              }}
            >
              <h3>Sua análise</h3>
              <label>
                Status
                <select
                  value={reviewStatus}
                  onChange={(event) =>
                    setReviewStatus(event.target.value as BriefingStatus)
                  }
                >
                  {briefingStatuses.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
              <label>
                Notas internas
                <textarea
                  rows={10}
                  value={notes}
                  maxLength={20000}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Pontos a esclarecer, escopo e próximos passos…"
                />
              </label>
              <p>Estas notas são visíveis somente para você.</p>
              {error && (
                <p role="alert" className="error-note">
                  {error}
                </p>
              )}
              <Btn type="submit" kind="primary" disabled={saving || !dirty}>
                {saving ? 'Salvando…' : 'Salvar análise'}
              </Btn>
            </form>
          </aside>
        </div>
      </div>
    );
  }
  return (
    <div className="briefing-inbox">
      <div className="briefing-stats">
        {['Novo', 'Em análise', 'Aguardando cliente', 'Concluído'].map(
          (value) => (
            <button
              key={value}
              className={'panel ' + (status === value ? 'selected' : '')}
              onClick={() => {
                setStatus(status === value ? '' : value);
                setPage(0);
              }}
            >
              <span>{value === 'Novo' ? 'Novos' : value}</span>
              <strong>
                {inbox.counts.find((item) => item.status === value)?.total || 0}
              </strong>
            </button>
          ),
        )}
      </div>
      <div className="filter-bar">
        <label className="search-field">
          <Search size={17} />
          <input
            aria-label="Buscar briefings"
            placeholder="Buscar nome, negócio ou e-mail"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
          />
        </label>
        <select
          aria-label="Tipo de briefing"
          value={kind}
          onChange={(event) => {
            setKind(event.target.value);
            setPage(0);
          }}
        >
          <option value="">Todos os tipos</option>
          {Object.entries(kinds).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="Status dos briefings"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(0);
          }}
        >
          <option value="">Todos os status</option>
          {briefingStatuses.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
        <Btn onClick={() => void load()} disabled={loading}>
          <RefreshCw size={16} />
          Atualizar
        </Btn>
        <a className="btn" href="/briefing" target="_blank" rel="noreferrer">
          Abrir formulários
          <ExternalLink size={15} />
        </a>
      </div>
      {error && (
        <p role="alert" className="error-note">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status">Carregando briefings…</p>
      ) : inbox.items.length ? (
        <div className="briefing-list">
          {inbox.items.map((item) => (
            <button
              key={item.id}
              className="panel briefing-row"
              onClick={() => void open(item.id)}
            >
              <span className="briefing-icon">
                <ClipboardList size={22} />
              </span>
              <span className="briefing-row-main">
                <strong>{item.business}</strong>
                <span>
                  {item.name} · {item.email}
                </span>
              </span>
              <span>{kinds[item.kind]}</span>
              <Badge tone={item.status === 'Novo' ? 'green' : 'gray'}>
                {item.status}
              </Badge>
              <time>{date(item.created_at)}</time>
              <span className="text-link">Analisar</span>
            </button>
          ))}
        </div>
      ) : (
        <section className="panel briefing-empty">
          <ClipboardList size={36} />
          <h2>
            {query || kind || status
              ? 'Nenhum briefing encontrado'
              : 'Seus próximos projetos começam aqui'}
          </h2>
          <p>
            {query || kind || status
              ? 'Experimente outros filtros.'
              : 'Assim que um cliente enviar um formulário do site, as respostas aparecerão nesta área.'}
          </p>
        </section>
      )}
      <div className="inline-actions briefing-pagination">
        <span>{inbox.total} briefing(s)</span>
        <Btn disabled={page === 0 || loading} onClick={() => setPage(page - 1)}>
          Anterior
        </Btn>
        <span>Página {page + 1}</span>
        <Btn
          disabled={(page + 1) * 30 >= inbox.total || loading}
          onClick={() => setPage(page + 1)}
        >
          Próxima
        </Btn>
      </div>
    </div>
  );
}
