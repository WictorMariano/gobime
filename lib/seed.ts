import { addDays, monthDate, today } from './helpers.ts';
import { materializeRecurringInvoices } from './finance-ledger.ts';
import { materializeFixedExpenses } from './recurring-expenses.ts';
import { mergeSalesScripts } from './sales-scripts-catalog.ts';
import { defaultProducts } from './products.ts';
import type { AppState, Opportunity, ProjectStage } from './types.ts';
export function emptyState(): AppState {
  return {
    schemaVersion: 2,
    demo: false,
    settings: {
      companyName: 'Gobime Studio',
      owner: 'Gestor Gobime',
      dailyGoal: 7,
      monthlyGoal: 4000000,
      requireContract: true,
      requireDeposit: false,
    },
    companies: [],
    opportunities: [],
    products: defaultProducts(),
    sales: [],
    projects: [],
    tasks: [],
    invoices: [],
    expenses: [],
    payments: [],
    fixedExpenses: [],
    interactions: [],
    attachments: [],
    meetings: [],
    personalProjects: [],
    internalColumns: [
      { id: 'internal-idea', name: 'Ideias', completed: false },
      { id: 'internal-plan', name: 'Planejado', completed: false },
      { id: 'internal-progress', name: 'Em andamento', completed: false },
      { id: 'internal-done', name: 'Concluído', completed: true },
    ],
    internalTags: [],
    estimates: [],
    portfolio: [],
    salesScripts: [],
    audit: [],
    structure: [
      {
        id: 'st1',
        title: 'Instagram profissional',
        description:
          'Bio clara, contato e link funcionando, destaques e portfólio atualizados.',
        url: '',
        status: 'Pendente',
        reviewedAt: '',
        nextReview: '',
      },
      {
        id: 'st2',
        title: 'WhatsApp Business',
        description:
          'Perfil completo, serviços, horário de atendimento e respostas rápidas revisadas.',
        url: '',
        status: 'Pendente',
        reviewedAt: '',
        nextReview: '',
      },
      {
        id: 'st3',
        title: 'Site da Gobime',
        description:
          'Serviços, portfólio e formulário de contato. Testado também no celular.',
        url: '',
        status: 'Pendente',
        reviewedAt: '',
        nextReview: '',
      },
      {
        id: 'st4',
        title: 'Perfil da Empresa no Google',
        description:
          'Informações corretas, contato e site. Avaliar se é aplicável à empresa.',
        url: '',
        status: 'Pendente',
        reviewedAt: '',
        nextReview: '',
      },
      {
        id: 'st5',
        title: 'Portfólio e cases',
        description:
          'Projetos selecionados, entregáveis e resultados que demonstram seu trabalho.',
        url: '',
        status: 'Pendente',
        reviewedAt: '',
        nextReview: '',
      },
      {
        id: 'st6',
        title: 'LinkedIn',
        description:
          'Posicionamento profissional, serviços e um caminho simples para entrar em contato.',
        url: '',
        status: 'Pendente',
        reviewedAt: '',
        nextReview: '',
      },
      {
        id: 'st7',
        title: 'Base comercial',
        description:
          'Modelos de proposta, contrato, briefing e apresentação organizados.',
        url: '',
        status: 'Pendente',
        reviewedAt: '',
        nextReview: '',
      },
    ],
    templates: [
      {
        id: 'tm1',
        title: 'Uma primeira conexão',
        channel: 'Instagram',
        niche: 'Todos',
        body: 'Olá, {nome}! Conheci a {empresa} e gostei muito do trabalho de vocês. Sou da Gobime e criamos sites que ajudam negócios a apresentar seus serviços e receber novos contatos. Faz sentido conversarmos sobre a presença digital de vocês?',
      },
      {
        id: 'tm2',
        title: 'Retomar com contexto',
        channel: 'WhatsApp',
        niche: 'Todos',
        body: 'Oi, {nome}! Passando para retomar nossa conversa sobre o site da {empresa}. Separei algumas ideias que podem facilitar o contato dos seus clientes. Posso compartilhar?',
      },
      {
        id: 'tm3',
        title: 'Depois da proposta',
        channel: 'WhatsApp',
        niche: 'Todos',
        body: 'Olá, {nome}! Conseguiu dar uma olhada na proposta para a {empresa}? Estou por aqui para esclarecer o escopo e combinar o próximo passo.',
      },
      {
        id: 'tm4',
        title: 'Encerrar sem fechar portas',
        channel: 'E-mail',
        niche: 'Todos',
        body: 'Olá, {nome}. Imagino que este não seja o melhor momento para o site da {empresa}. Vou encerrar os contatos por aqui. Quando fizer sentido, a Gobime está à disposição. Obrigado pela atenção!',
      },
    ],
  };
}
export function normalizeState(raw: AppState): AppState {
  const base = emptyState();
  return materializeFixedExpenses(materializeRecurringInvoices({
    ...base,
    ...raw,
    settings: { ...base.settings, ...raw.settings },
    fixedExpenses: (raw.fixedExpenses || []).map(model => structuredClone(model)),
    expenses: (raw.expenses || []).map(expense => ({ ...expense })),
    schemaVersion: 2,
    meetings: raw.meetings || [],
    personalProjects: raw.personalProjects || [],
    internalColumns: raw.internalColumns?.length
      ? raw.internalColumns
      : base.internalColumns,
    internalTags: raw.internalTags || [],
    estimates: raw.estimates || [],
    portfolio: raw.portfolio || [],
    salesScripts: mergeSalesScripts(raw.salesScripts || []),
    invoices: (raw.invoices || []).map(invoice => ({ ...invoice })),
    opportunities: (raw.opportunities || []).map((opportunity) => ({
      ...opportunity,
      conversationStatus:
        opportunity.conversationStatus ||
        (opportunity.stage === 'Ganho'
          ? 'Cliente fechou'
          : opportunity.stage === 'Perdido'
            ? 'Não rolou'
            : opportunity.stage === 'Proposta enviada'
              ? 'Proposta enviada'
              : opportunity.stage === 'Negociação'
                ? 'Em negociação'
                : opportunity.attempts > 0
                  ? 'Já chamei'
                  : ''),
    })),
    products: raw.products ?? base.products,
    sales: (raw.sales || []).map((sale) => ({
      ...sale,
      baseValue: sale.baseValue ?? sale.value,
      additionalItems: sale.additionalItems || [],
      paymentMethod: sale.paymentMethod || '',
      parentSaleId: sale.parentSaleId || '',
      recurring: sale.recurring || false,
      recurringAmount: sale.recurringAmount || 0,
      recurringStart: sale.recurringStart || '',
    })),
  }));
}
export function seedState(): AppState {
  const s = emptyState();
  s.demo = true;
  const now = today(),
    month = now.slice(0, 7),
    base = month + '-01';
  const names = [
    ['Studio Horizonte', 'Marina Costa', 'Arquitetura', 'São Paulo', 'blue'],
    ['Flor de Sal', 'Beatriz Lima', 'Gastronomia', 'Campinas', 'amber'],
    ['Ateliê Verde', 'Lucas Santos', 'Design', 'Curitiba', 'purple'],
    ['Clínica Aurora', 'Ana Paula', 'Saúde', 'Belo Horizonte', 'green'],
    ['Nexus Arquitetura', 'Rafael Alves', 'Arquitetura', 'São Paulo', 'blue'],
    [
      'Dra. Paula Advocacia',
      'Paula Mendes',
      'Advocacia',
      'Uberlândia',
      'purple',
    ],
    ['Essência Arquitetura', 'André Lopes', 'Arquitetura', 'Curitiba', 'amber'],
    ['Café Botânico', 'Julia Ramos', 'Gastronomia', 'São Paulo', 'green'],
    ['Viva Pilates', 'Camila Rocha', 'Saúde', 'Campinas', 'blue'],
    ['Ótica Lumina', 'Pedro Oliveira', 'Varejo', 'Santos', 'purple'],
    ['Casa Oliva', 'Fernanda Dias', 'Decoração', 'São Paulo', 'amber'],
    ['Mova Fitness', 'Diego Silva', 'Saúde', 'Curitiba', 'green'],
  ];
  names.forEach(([name, contact, niche, city, color], i) =>
    s.companies.push({
      id: 'c' + i,
      name,
      contact,
      role: 'Dono / decisor',
      niche,
      city,
      color,
      phone: '',
      email: '',
      instagram: '',
      website: '',
      source: i % 2 ? 'Instagram' : 'Indicação',
      notes: 'Registro fictício para explorar o CRM.',
      archived: false,
      optOut: false,
      createdAt: addDays(now, -(i + 3)),
    }),
  );
  const amounts = [680000, 500000, 420000, 650000, 350000, 650000];
  const pStages: ProjectStage[] = [
    'Desenvolvimento',
    'Revisão do cliente',
    'Design',
    'Onboarding',
    'Briefing e materiais',
    'Desenvolvimento',
  ];
  for (let i = 0; i < 6; i++) {
    s.opportunities.push({
      id: 'o' + i,
      companyId: 'c' + i,
      title: 'Site institucional',
      value: amounts[i],
      stage: 'Ganho',
      nextAction: '',
      nextDate: '',
      cadenceStep: 2,
      cadenceStatus: 'completed',
      attempts: 2,
      conversationStatus: 'Cliente fechou',
      createdAt: addDays(now, -15),
    });
    s.sales.push({
      id: 's' + i,
      opportunityId: 'o' + i,
      companyId: 'c' + i,
      title: 'Site institucional',
      value: amounts[i],
      closedAt: base,
      contract: i === 3 ? 'Pendente' : 'Assinado',
      contractReason: '',
      scope:
        'Site institucional responsivo com até 5 páginas, formulário e integração com WhatsApp.',
      status: 'active',
      recurring: i === 0 || i === 4,
      recurringAmount: i === 0 ? 79000 : i === 4 ? 59000 : 0,
      recurringStart: i === 0 || i === 4 ? base : '',
    });
    s.projects.push({
      id: 'p' + i,
      saleId: 's' + i,
      companyId: 'c' + i,
      title: s.companies[i].name,
      service: 'Site institucional',
      stage: pStages[i],
      condition: 'Ativo',
      conditionReason: '',
      dueDate: addDays(now, i === 1 ? -2 : i * 3 + 3),
      originalDueDate: addDays(now, i === 1 ? -2 : i * 3 + 3),
      owner: 'Gestor Gobime',
      url: '',
      previewUrl: '',
      briefing: 'Apresentar os serviços e facilitar novos contatos.',
      notes: '',
      approvals: i < 3 ? ['briefing', 'design'] : [],
      deliveredAt: '',
    });
    const taskNames = [
      'Receber briefing e materiais',
      'Desenhar a estrutura das páginas',
      'Aprovar direção visual',
      'Desenvolver versão responsiva',
      'Testar formulários e navegação',
      'Publicar e entregar acessos',
    ];
    taskNames.forEach((title, j) =>
      s.tasks.push({
        id: 't' + i + '-' + j,
        projectId: 'p' + i,
        title,
        done: j < [4, 5, 2, 0, 1, 3][i],
        dueDate: addDays(now, j - 2 + i),
        required: true,
      }),
    );
    for (let n = 0; n < 2; n++)
      s.invoices.push({
        id: 'i' + i + '-' + n,
        saleId: 's' + i,
        companyId: 'c' + i,
        title: n === 0 ? 'Entrada · 1/2' : 'Saldo · 2/2',
        amount: amounts[i] / 2,
        dueDate: n === 0 ? base : addDays(now, i === 1 ? -1 : 10 + i),
        cancelled: false,
      });
    if (i !== 3)
      s.payments.push({
        id: 'pay' + i,
        targetId: 'i' + i + '-0',
        kind: 'income',
        amount: amounts[i] / 2,
        date: base,
        method: 'Pix',
        account: 'Principal',
        note: 'Entrada do projeto',
        reversalOf: '',
        createdAt: base + 'T12:00:00Z',
      });
  }
  for (let i = 6; i < 12; i++) {
    const step = [2, 0, 3, 1, 2, 4][i - 6];
    s.opportunities.push({
      id: 'o' + i,
      companyId: 'c' + i,
      title: i % 2 ? 'Landing page' : 'Site institucional',
      value: 350000 + i * 25000,
      stage: [
        'Em contato',
        'Novo',
        'Proposta enviada',
        'Qualificado',
        'Reunião',
        'Negociação',
      ][i - 6] as Opportunity['stage'],
      nextAction: step >= 2 ? 'Retomar a conversa' : 'Conhecer o negócio',
      nextDate: addDays(now, i === 6 ? -2 : i === 10 ? 2 : 0),
      cadenceStep: step,
      cadenceStatus: 'active',
      attempts: Math.max(0, step - 1),
      conversationStatus:
        step >= 2
          ? i === 8
            ? 'Proposta enviada'
            : i === 11
              ? 'Em negociação'
              : 'Já chamei'
          : '',
      createdAt: addDays(now, -8),
    });
  }
  for (let m = 5; m > 0; m--) {
    const d = monthDate(base, -m);
    const amount = [1200000, 1900000, 1600000, 2600000, 2300000][5 - m];
    const id = 'hist' + m;
    s.opportunities.push({
      id: 'o' + id,
      companyId: 'c0',
      title: 'Projetos anteriores · ' + d.slice(0, 7),
      value: amount,
      stage: 'Ganho',
      nextAction: '',
      nextDate: '',
      cadenceStep: 6,
      cadenceStatus: 'completed',
      attempts: 3,
      conversationStatus: 'Cliente fechou',
      createdAt: d,
    });
    s.sales.push({
      id,
      opportunityId: 'o' + id,
      companyId: 'c0',
      title: 'Projeto entregue · ' + d.slice(0, 7),
      value: amount,
      closedAt: d,
      contract: 'Assinado',
      contractReason: '',
      scope: 'Exemplo fictício de histórico.',
      status: 'active',
      recurring: false,
      recurringAmount: 0,
      recurringStart: '',
    });
    s.projects.push({
      id: 'p' + id,
      saleId: id,
      companyId: 'c0',
      title: 'Projeto anterior · ' + d.slice(0, 7),
      service: 'Site institucional',
      stage: 'Entregue',
      condition: 'Ativo',
      conditionReason: '',
      dueDate: d,
      originalDueDate: d,
      owner: 'Gestor Gobime',
      url: 'https://example.com',
      previewUrl: '',
      briefing: '',
      notes: '',
      approvals: ['briefing', 'design', 'review', 'publish'],
      deliveredAt: d,
    });
    s.invoices.push({
      id: 'i' + id,
      saleId: id,
      companyId: 'c0',
      title: 'Pagamento integral',
      amount,
      dueDate: d,
      cancelled: false,
    });
    s.payments.push({
      id: 'pay' + id,
      targetId: 'i' + id,
      kind: 'income',
      amount,
      date: d,
      method: 'Pix',
      account: 'Principal',
      note: 'Histórico de demonstração',
      reversalOf: '',
      createdAt: d + 'T12:00:00Z',
    });
  }
  for (let i = 0; i < 5; i++)
    s.interactions.push({
      id: 'a' + i,
      opportunityId: 'o' + (i + 6),
      companyId: 'c' + (i + 6),
      kind: 'contact',
      channel: 'WhatsApp',
      date: now,
      note: 'Primeira conversa sobre presença digital.',
      countsMission: true,
      voided: false,
      createdAt: now + 'T12:00:00Z',
    });
  [
    ['Ferramentas e assinaturas', 34900, 'Ferramentas'],
    ['Designer parceiro', 120000, 'Terceiros'],
    ['Hospedagem dos projetos', 17900, 'Hospedagem'],
  ].forEach(([title, amount, category], i) => {
    s.expenses.push({
      id: 'e' + i,
      title: String(title),
      amount: Number(amount),
      category: String(category),
      dueDate: i === 1 ? addDays(now, 3) : base,
      projectId: i === 1 ? 'p0' : '',
      cancelled: false,
    });
    if (i !== 1)
      s.payments.push({
        id: 'ep' + i,
        targetId: 'e' + i,
        kind: 'expense',
        amount: Number(amount),
        date: base,
        method: 'Cartão',
        account: 'Principal',
        note: '',
        reversalOf: '',
        createdAt: base + 'T12:00:00Z',
      });
  });
  s.structure.forEach((x, i) => {
    if (i < 4) {
      x.status = 'Aprovado';
      x.reviewedAt = addDays(now, -10);
      x.nextReview = addDays(now, 20);
    } else if (i === 4) x.status = 'Em melhoria';
  });
  s.audit.push({
    id: 'seed',
    date: new Date().toISOString(),
    action: 'Ambiente criado',
    detail: 'Dados fictícios adicionados para explorar a plataforma.',
    entityId: 'workspace',
    actor: 'Gobime',
  });
  s.meetings.push(
    {
      id: 'm1',
      companyId: 'c6',
      title: 'Diagnóstico do novo site',
      date: addDays(now, 1),
      startTime: '10:00',
      endTime: '10:45',
      location: 'Google Meet',
      notes: 'Entender objetivos, público e prazo.',
      status: 'Agendada',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'm2',
      companyId: 'c8',
      title: 'Apresentação da proposta',
      date: addDays(now, 3),
      startTime: '15:00',
      endTime: '15:30',
      location: 'Google Meet',
      notes: '',
      status: 'Agendada',
      createdAt: new Date().toISOString(),
    },
  );
  return materializeRecurringInvoices(s);
}
