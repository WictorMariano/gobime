'use client';
import { Progress } from '@/components/ui/progress';
import {
  cents,
  csvEncode,
  fmtDate,
  missionCount,
  parseCsv,
  safeUrl,
  today,
} from '@/lib/helpers';
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  Camera,
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  LogOut,
  MessagesSquare,
  Plus,
  ShieldCheck,
  Target,
  Upload,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import type { PageActions } from './actions';
import {
  Badge,
  Btn,
  CheckField,
  Choice,
  Field,
  SearchField,
  download,
} from './ui';
import { notify, useWorkspace } from './workspace';

export function Structure({ open }: PageActions) {
  const { snapshot } = useWorkspace();
  const s = snapshot!.state;
  const [filter, setFilter] = useState('Todos');
  const eligible = s.structure.filter((i) => i.status !== 'Não se aplica'),
    approved = eligible.filter((i) => i.status === 'Aprovado').length,
    pct = eligible.length ? Math.round((approved / eligible.length) * 100) : 0;
  return (
    <>
      <div className="structure-hero">
        <span className="structure-hero-icon">
          <Building2 size={30} />
        </span>
        <div>
          <h2>Uma presença que inspira confiança.</h2>
          <p>
            Revise a estrutura da Gobime: perfis completos, bons links e um
            portfólio que representa seu trabalho.
          </p>
        </div>
        <strong>
          {pct}%<small>da base aprovada</small>
        </strong>
      </div>
      <div className="structure-progress">
        <span>
          {approved} de {eligible.length} itens aprovados
        </span>
        <Progress value={pct} />
      </div>
      <div className="filter-bar">
        <Choice
          label="Mostrar"
          value={filter}
          onChange={setFilter}
          options={[
            'Todos',
            'Pendente',
            'Em melhoria',
            'Aprovado',
            'Não se aplica',
          ]}
        />
        <Btn className="ml-auto" onClick={() => open({ kind: 'structure' })}>
          <Plus size={15} />
          Adicionar item
        </Btn>
      </div>
      <div className="structure-list">
        {s.structure
          .filter((i) => filter === 'Todos' || i.status === filter)
          .map((item, index) => (
            <article
              key={item.id}
              className={
                'structure-card ' +
                (item.status === 'Aprovado' ? 'approved' : '')
              }
            >
              <span className="structure-check">
                {item.status === 'Aprovado' ? (
                  <Check size={23} />
                ) : (
                  String(index + 1).padStart(2, '0')
                )}
              </span>
              <div>
                <h3>
                  {item.title}
                  <Badge
                    tone={
                      item.status === 'Aprovado'
                        ? 'green'
                        : item.status === 'Em melhoria'
                          ? 'amber'
                          : 'gray'
                    }
                  >
                    {item.status}
                  </Badge>
                </h3>
                <p>{item.description}</p>
                <div className="structure-meta">
                  {item.reviewedAt && (
                    <span>Revisado em {fmtDate(item.reviewedAt)}</span>
                  )}
                  {item.nextReview && (
                    <span
                      className={item.nextReview < today() ? 'red-text' : ''}
                    >
                      Próxima revisão: {fmtDate(item.nextReview)}
                    </span>
                  )}
                  {safeUrl(item.url) && (
                    <a
                      className="text-link"
                      href={safeUrl(item.url)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Abrir link
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </div>
              <Btn
                small
                onClick={() => open({ kind: 'structure', id: item.id })}
              >
                Revisar item
                <ArrowUpRight size={14} />
              </Btn>
            </article>
          ))}
      </div>
    </>
  );
}

export function Templates({ open }: PageActions) {
  const { snapshot } = useWorkspace();
  const s = snapshot!.state;
  const [q, setQ] = useState(''),
    [selected, setSelected] = useState(''),
    [service, setService] = useState('site profissional'),
    [portfolio, setPortfolio] = useState('');
  const company = s.companies.find((c) => c.id === selected);
  const count = missionCount(s);
  const copy = async (body: string) => {
    const message = body
      .replaceAll('{nome}', company?.contact || '{nome}')
      .replaceAll('{empresa}', company?.name || '{empresa}')
      .replaceAll('{servico}', service)
      .replaceAll('{link_portfolio}', portfolio || '{link_portfolio}');
    try {
      await navigator.clipboard.writeText(message);
      notify(
        message.includes('{')
          ? 'Modelo copiado. Revise as variáveis antes de enviar.'
          : 'Mensagem copiada. Revise e envie pelo canal escolhido.',
      );
    } catch {
      notify(
        'Não foi possível acessar a área de transferência. Selecione e copie o texto.',
        'error',
      );
    }
  };
  return (
    <>
      <div className="model-mission">
        <Target size={28} />
        <div>
          <h2>Fale com {s.settings.dailyGoal} donos de negócio por dia.</h2>
          <p>
            Hoje: {count} negócios contatados. Abrir um canal ou copiar uma
            mensagem não conta como abordagem.
          </p>
        </div>
        <Link className="btn primary" href="/crm/prospeccao">
          Registrar conversa
          <ArrowUpRight size={15} />
        </Link>
      </div>
      <div className="panel template-personalize">
        <h3>Personalize sua próxima conversa</h3>
        <div className="form-grid">
          <Choice
            label="Negócio"
            value={selected}
            onChange={setSelected}
            options={[
              { value: '', label: 'Selecionar depois' },
              ...s.companies
                .filter((c) => !c.archived && !c.optOut)
                .map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
          <Field label="Serviço" value={service} onChange={setService} />
          <Field
            label="Link do portfólio"
            value={portfolio}
            onChange={setPortfolio}
            wide
          />
        </div>
      </div>
      <div className="filter-bar">
        <SearchField
          value={q}
          onChange={setQ}
          placeholder="Buscar modelo por título, nicho ou canal..."
        />
        <Btn className="ml-auto" onClick={() => open({ kind: 'template' })}>
          <Plus size={15} />
          Novo modelo
        </Btn>
      </div>
      <div className="template-grid">
        {s.templates
          .filter((t) =>
            `${t.title} ${t.niche} ${t.channel}`
              .toLowerCase()
              .includes(q.toLowerCase()),
          )
          .map((t) => (
            <article className="template-card" key={t.id}>
              <div className="detail-item-top">
                <span className="template-icon">
                  <MessagesSquare size={19} />
                </span>
                <Badge tone="green">{t.channel}</Badge>
              </div>
              <h3>{t.title}</h3>
              <small className="muted">{t.niche}</small>
              <p className="template-body">
                {t.body
                  .replaceAll('{nome}', company?.contact || '{nome}')
                  .replaceAll('{empresa}', company?.name || '{empresa}')
                  .replaceAll('{servico}', service)
                  .replaceAll(
                    '{link_portfolio}',
                    portfolio || '{link_portfolio}',
                  )}
              </p>
              <div className="card-bottom-links">
                <Btn small onClick={() => open({ kind: 'template', id: t.id })}>
                  Editar
                </Btn>
                <Btn small kind="primary" onClick={() => void copy(t.body)}>
                  <Copy size={14} />
                  Copiar mensagem
                </Btn>
              </div>
            </article>
          ))}
      </div>
      <section className="copy-prompts">
        <div className="section-heading">
          <div>
            <span className="eyebrow">PROMPTS DE COPYWRITING</span>
            <h2>Use para criar mensagens com mais contexto</h2>
          </div>
          <Badge tone="purple">IA + revisão humana</Badge>
        </div>
        <div className="prompt-grid">
          {[
            [
              'Abordagem personalizada',
              'Crie uma mensagem curta de primeira abordagem para {empresa}, do nicho selecionado. Apresente {servico}, cite uma oportunidade concreta de melhoria e termine com uma pergunta simples. Não use linguagem genérica nem prometa resultados.',
            ],
            [
              'Follow-up sem pressão',
              'Escreva um follow-up de até 70 palavras para {nome}, da {empresa}, retomando a conversa sobre {servico}. Traga uma ideia útil, seja direto e termine oferecendo dois horários para uma conversa rápida.',
            ],
            [
              'Roteiro de diagnóstico',
              'Crie um roteiro de reunião comercial com 8 perguntas para entender objetivos, público, diferenciais, dificuldades atuais, prazo e orçamento da {empresa} antes de propor {servico}.',
            ],
          ].map(([title, body]) => (
            <article className="prompt-card" key={title}>
              <MessagesSquare size={19} />
              <h3>{title}</h3>
              <p>{body}</p>
              <Btn small onClick={() => void copy(body)}>
                <Copy size={14} />
                Copiar prompt
              </Btn>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export function AuthForm({ setup = false }: { setup?: boolean }) {
  const { refresh } = useWorkspace();
  const [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  return (
    <form
      className="auth-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
          const r = await fetch('/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: setup ? 'setup' : 'login',
              email,
              password,
            }),
          });
          const data = (await r.json()) as { error?: string };
          if (!r.ok) throw new Error(data.error);
          setPassword('');
          await refresh();
          notify(
            setup
              ? 'Acesso protegido. Use seu e-mail e senha nas próximas sessões.'
              : 'Bem-vindo à Gobime.',
          );
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Não foi possível entrar.');
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="form-grid">
        <Field
          label="E-mail"
          value={email}
          onChange={setEmail}
          type="email"
          required
          autoComplete="username"
        />
        <Field
          label={setup ? 'Senha (mínimo 10 caracteres)' : 'Senha'}
          value={password}
          onChange={setPassword}
          type="password"
          minLength={setup ? 10 : 1}
          maxLength={200}
          required
          autoComplete={setup ? 'new-password' : 'current-password'}
        />
      </div>
      {error && (
        <p className="error-note" role="alert">
          {error}
        </p>
      )}
      <Btn kind="primary" type="submit" disabled={busy}>
        {busy
          ? 'Aguarde...'
          : setup
            ? 'Proteger meu acesso'
            : 'Entrar no workspace'}
      </Btn>
    </form>
  );
}

export function Settings() {
  const { snapshot, run, busy, refresh } = useWorkspace();
  const s = snapshot!.state;
  const [v, set] = useState({
    ...s.settings,
    monthlyGoal: String(s.settings.monthlyGoal / 100),
    dailyGoal: String(s.settings.dailyGoal),
  });
  const [preview, setPreview] = useState<Record<string, string>[]>([]),
    [fileError, setFileError] = useState('');
  const columns = [
    'name',
    'contact',
    'role',
    'niche',
    'city',
    'phone',
    'email',
    'instagram',
    'website',
    'source',
    'notes',
  ];
  const importFile = async (file: File) => {
    setFileError('');
    setPreview([]);
    try {
      if (file.size > 1024 * 1024) throw new Error('O CSV deve ter até 1 MB.');
      const lines = parseCsv(await file.text()),
        header = lines.shift()?.map((c) => c.toLowerCase()) || [];
      if (!header.includes('name'))
        throw new Error(
          'A coluna name (nome do negócio) é obrigatória. Baixe o modelo.',
        );
      if (lines.length > 500)
        throw new Error('Importe até 500 linhas por arquivo.');
      const seen = new Set<string>();
      const rows = lines.map((line, index) => {
        const row: Record<string, string> = {};
        header.forEach((key, i) => {
          if (columns.includes(key)) row[key] = line[i] || '';
        });
        if (!row.name?.trim())
          throw new Error(`Linha ${index + 2}: nome do negócio vazio.`);
        if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email))
          throw new Error(`Linha ${index + 2}: e-mail inválido.`);
        for (const [key, value] of [
          ['email', row.email?.toLowerCase()],
          ['phone', row.phone?.replace(/\D/g, '')],
        ]) {
          if (value) {
            const unique = key + ':' + value;
            if (
              seen.has(unique) ||
              s.companies.some((c) =>
                key === 'email'
                  ? c.email.toLowerCase() === value
                  : c.phone.replace(/\D/g, '') === value,
              )
            )
              throw new Error(
                `Linha ${index + 2}: ${key === 'email' ? 'e-mail' : 'telefone'} já cadastrado ou repetido no arquivo.`,
              );
            seen.add(unique);
          }
        }
        return row;
      });
      if (!rows.length) throw new Error('O arquivo não contém cadastros.');
      setPreview(rows);
    } catch (e) {
      setFileError(e instanceof Error ? e.message : 'Arquivo inválido.');
    }
  };
  return (
    <div className="settings-stack">
      <section className="panel settings-panel">
        <div className="settings-heading">
          <Camera size={21} />
          <div>
            <h2>Integrações comerciais</h2>
            <p>
              Atalhos disponíveis agora e conexões preparadas para automação.
            </p>
          </div>
        </div>
        <div className="integration-grid">
          <article className="integration-card">
            <Camera size={20} />
            <div>
              <strong>Instagram profissional</strong>
              <p>
                Os perfis dos leads já abrem diretamente no Instagram. A futura
                conexão com a API da Meta poderá importar conversas autorizadas.
              </p>
            </div>
            <Badge tone="amber">Preparado para Meta OAuth</Badge>
            <a
              className="btn"
              href="https://business.facebook.com/"
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={14} />
              Abrir Meta Business
            </a>
          </article>
          <article className="integration-card">
            <CalendarDays size={20} />
            <div>
              <strong>Google Agenda</strong>
              <p>
                Eventos criados na área Agenda podem ser enviados ao Google já
                preenchidos. Sincronização automática depende das credenciais do
                Google Workspace.
              </p>
            </div>
            <Badge tone="green">Atalho ativo</Badge>
            <Link className="btn" href="/crm/agenda">
              Abrir agenda
            </Link>
          </article>
        </div>
      </section>
      <section className="panel settings-panel">
        <div className="settings-heading">
          <Building2 size={21} />
          <div>
            <h2>Seu workspace</h2>
            <p>Nome, metas e critérios para iniciar a produção.</p>
          </div>
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await run(
              'settings.save',
              {
                ...v,
                dailyGoal: Number(v.dailyGoal),
                monthlyGoal: cents(v.monthlyGoal),
              },
              'Preferências salvas.',
            );
          }}
        >
          <div className="form-grid">
            <Field
              label="Nome da empresa"
              value={v.companyName}
              onChange={(companyName) => set({ ...v, companyName })}
              required
            />
            <Field
              label="Seu nome"
              value={v.owner}
              onChange={(owner) => set({ ...v, owner })}
              required
            />
            <Field
              label="Meta de abordagens / dia"
              value={v.dailyGoal}
              onChange={(dailyGoal) => set({ ...v, dailyGoal })}
              type="number"
              min="1"
              max="100"
              required
            />
            <Field
              label="Meta de vendas / mês (R$)"
              value={v.monthlyGoal}
              onChange={(monthlyGoal) => set({ ...v, monthlyGoal })}
              type="number"
              min="0"
              step=".01"
              required
            />
          </div>
          <div className="check-list">
            <CheckField label="Habilitar área de prospecção" checked={v.prospectingEnabled !== false} onChange={(prospectingEnabled) => set({ ...v, prospectingEnabled })} />
            <CheckField
              label="Exigir contrato assinado ou dispensado antes de avançar a produção"
              checked={v.requireContract}
              onChange={(requireContract) => set({ ...v, requireContract })}
            />
            <CheckField
              label="Exigir pagamento integral da primeira parcela antes de avançar a produção"
              checked={v.requireDeposit}
              onChange={(requireDeposit) => set({ ...v, requireDeposit })}
            />
          </div>
          <Btn kind="primary" type="submit" disabled={busy}>
            Salvar preferências
          </Btn>
        </form>
      </section>
      <section className="panel settings-panel">
        <div className="settings-heading">
          <ShieldCheck size={21} />
          <div>
            <h2>Acesso e armazenamento</h2>
            <p>
              {snapshot!.mode === 'hosted'
                ? 'Dados protegidos no banco online da Gobime.'
                : snapshot!.mode === 'local'
                  ? 'Os dados são salvos no banco local desta máquina.'
                  : 'Workspace conectado ao Supabase.'}
            </p>
          </div>
          <Badge tone={snapshot!.protected ? 'green' : 'amber'}>
            {snapshot!.protected ? 'Acesso protegido' : 'Apenas nesta máquina'}
          </Badge>
        </div>
        {snapshot!.mode === 'local' && !snapshot!.protected ? (
          <>
            <p className="form-note">
              Crie seu acesso para solicitar e-mail e senha ao abrir a
              plataforma. Guarde essas credenciais; recuperação por e-mail não
              está disponível no modo local.
            </p>
            <AuthForm setup />
          </>
        ) : (
          <Btn
            onClick={async () => {
              try {
                const r = await fetch('/api/auth', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'logout' }),
                });
                if (!r.ok) throw new Error();
                const data = (await r.json()) as { signout?: string };
                if (data.signout) {
                  window.location.assign(data.signout);
                  return;
                }
                await refresh();
              } catch {
                notify('Não foi possível encerrar a sessão.', 'error');
              }
            }}
          >
            <LogOut size={16} />
            Sair da conta
          </Btn>
        )}
      </section>
      <section className="panel settings-panel">
        <div className="settings-heading">
          <Database size={21} />
          <div>
            <h2>Seus dados, com você</h2>
            <p>Exporte registros e importe sua base de leads por planilha.</p>
          </div>
        </div>
        <div className="inline-actions">
          <Btn
            onClick={() =>
              download(
                'gobime-dados-' + today() + '.json',
                JSON.stringify(
                  { exportedAt: new Date().toISOString(), state: s },
                  null,
                  2,
                ),
                'application/json',
              )
            }
          >
            <Download size={16} />
            Exportar dados JSON
          </Btn>
          <Btn
            onClick={() =>
              download(
                'modelo-leads-gobime.csv',
                csvEncode([
                  columns,
                  [
                    'Meu negócio',
                    'Maria',
                    'Dono / decisor',
                    'Arquitetura',
                    'São Paulo / SP',
                    '',
                    '',
                    '',
                    '',
                    'Indicação',
                    '',
                  ],
                ]),
              )
            }
          >
            <Download size={16} />
            Modelo CSV
          </Btn>
          <label className="btn upload-button">
            <Upload size={16} />
            Importar CSV
            <input
              type="file"
              accept=".csv,text/csv"
              aria-label="Importar leads por CSV"
              onChange={(e) => {
                if (e.target.files?.[0]) void importFile(e.target.files[0]);
                e.target.value = '';
              }}
            />
          </label>
        </div>
        <p className="page-note">
          A exportação JSON contém os registros e os metadados dos anexos. Baixe
          os arquivos nas fichas para guardar as cópias. No modo local, o backup
          completo é a cópia da pasta plataforma/.wrangler/state com o servidor parado.
        </p>
        {fileError && (
          <p className="form-note error-note" role="alert">
            {fileError}
          </p>
        )}
        {preview.length > 0 && (
          <div className="import-preview">
            <h3>{preview.length} leads prontos para importar</h3>
            <p>
              {preview
                .slice(0, 8)
                .map((x) => x.name)
                .join(' · ')}
              {preview.length > 8 ? ' · …' : ''}
            </p>
            <div className="inline-actions">
              <Btn onClick={() => setPreview([])}>Cancelar importação</Btn>
              <Btn
                kind="primary"
                disabled={busy}
                onClick={async () => {
                  if (
                    await run(
                      'leads.import',
                      { rows: preview },
                      'Base de leads importada.',
                    )
                  )
                    setPreview([]);
                }}
              >
                Confirmar importação
              </Btn>
            </div>
          </div>
        )}
      </section>
      <section className="panel settings-panel demo-control">
        <div className="settings-heading">
          <Database size={21} />
          <div>
            <h2>Dados demonstrativos</h2>
            <p>
              Ligue para explorar o CRM com exemplos fictícios. Ao desligar,
              somente os exemplos são removidos; seus próprios registros ficam
              preservados.
            </p>
          </div>
          <Badge tone={s.demo ? 'amber' : 'green'}>
            {s.demo ? 'Exemplos visíveis' : 'Somente dados reais'}
          </Badge>
        </div>
        <fieldset className="demo-switch" aria-label="Dados demonstrativos">
          <button
            type="button"
            className={!s.demo ? 'active' : ''}
            aria-pressed={!s.demo}
            disabled={busy}
            onClick={() =>
              void run(
                'demo.toggle',
                { enabled: false },
                'Dados demonstrativos desligados.',
              )
            }
          >
            Desligados
          </button>
          <button
            type="button"
            className={s.demo ? 'active' : ''}
            aria-pressed={s.demo}
            disabled={busy}
            onClick={() =>
              void run(
                'demo.toggle',
                { enabled: true },
                'Dados demonstrativos ligados.',
              )
            }
          >
            Ligados
          </button>
        </fieldset>
      </section>
      <section className="panel settings-panel">
        <h2>Atividade recente</h2>
        <p className="panel-sub">
          Últimas 20 alterações registradas no workspace.
        </p>
        {s.audit.slice(0, 20).map((a) => (
          <div className="audit-row" key={a.id}>
            <div>
              <strong>{a.action}</strong>
              <p>{a.detail}</p>
            </div>
            <small>
              {fmtDate(a.date)} · {a.actor}
            </small>
          </div>
        ))}
        {!s.audit.length && (
          <p className="page-note">As ações realizadas aparecerão aqui.</p>
        )}
      </section>
    </div>
  );
}
