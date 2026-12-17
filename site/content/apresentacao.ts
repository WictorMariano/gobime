export const apresentacaoPage = {
  title: "Estrutura digital para empresas",
  hero: {
    line1: "Sua empresa não precisa",
    line2: "só de um site.",
    line3: "Precisa de uma estrutura que venda.",
    lead:
      "Esta apresentação mostra os problemas mais comuns no digital das empresas e como a Gobime responde com pacotes personalizados de estrutura digital.",
    pills: [
      "Diagnóstico claro",
      "Pacotes sob medida",
      "Pronto para crescer",
    ] as const,
    panelTitle: "O que vamos apresentar",
    panelText:
      "Problemas reais do mercado, a solução Gobime em camadas, o preparo para orgânico e tráfego pago, e como escolher o pacote certo para o seu momento.",
    metrics: [
      { label: "01 · Diagnóstico", value: "Problemas reais" },
      { label: "02 · Solução", value: "Estrutura em camadas" },
      { label: "03 · Pacotes", value: "Personalizados" },
    ] as const,
  },
  problems: {
    eyebrow: "O cenário",
    title: "Problemas reais que vemos nas empresas.",
    lead: "Antes da solução, o diagnóstico. Estes são padrões que se repetem e custam tempo, lead e dinheiro.",
    items: [
      {
        number: "01",
        title: "Digital fragmentado",
        description:
          "Canais soltos, sem uma base própria que unifique mensagem, confiança e próximo passo do cliente.",
      },
      {
        number: "02",
        title: "Lead sem processo",
        description:
          "O contato chega, mas não há dono, histórico nem etapas claras. A oportunidade some no meio do caminho.",
      },
      {
        number: "03",
        title: "Zero mensuração útil",
        description:
          "A empresa investe em presença ou anúncio, mas não sabe o que converte de verdade.",
      },
      {
        number: "04",
        title: "Anúncio sem base",
        description:
          "Tráfego pago sobe sem página, eventos e funil prontos. O custo sobe e o retorno não aparece.",
      },
      {
        number: "05",
        title: "Crescimento sem estrutura",
        description:
          "A operação escala no improviso. Cada novo cliente exige mais esforço manual do que o anterior.",
      },
    ] as const,
  },
  solution: {
    eyebrow: "A solução",
    title: "Gobime: estrutura digital, pacote personalizado.",
    lead: "Não entregamos um produto genérico. Montamos a estrutura conforme o momento da empresa e o pacote se ajusta a esse cenário.",
    points: [
      {
        title: "Estrutura, não peça solta",
        description:
          "Presença, operação comercial e base de crescimento pensados para trabalhar juntos.",
      },
      {
        title: "Pacote sob medida",
        description:
          "Start, Pro ou Business: o nível certo para o que a empresa precisa agora, com espaço para evoluir depois.",
      },
      {
        title: "Pronto para atrair",
        description:
          "A entrega deixa a base preparada para crescimento orgânico e para tráfego pago, quando fizer sentido.",
      },
    ] as const,
  },
  layers: {
    eyebrow: "As camadas",
    title: "Três camadas. Uma estrutura.",
    lead: "Cada pacote empilha essas camadas. Você começa pelo essencial e sobe quando o negócio pedir.",
    items: [
      {
        number: "01",
        title: "Presença digital",
        description:
          "A base que apresenta a empresa, gera confiança e transforma visita em contato.",
        items: ["Landing page", "Site institucional", "Loja virtual"],
      },
      {
        number: "02",
        title: "Operação comercial",
        description:
          "O sistema que centraliza leads, histórico, tarefas e o progresso de cada oportunidade.",
        items: ["CRM e funil", "Equipe e atendimento", "Relatórios e follow-up"],
      },
      {
        number: "03",
        title: "Crescimento",
        description:
          "A estrutura para ser encontrado, medir resultado e ativar campanhas com rastreamento.",
        items: ["SEO técnico", "Analytics e pixels", "Google e Meta Ads"],
      },
    ] as const,
  },
  growth: {
    eyebrow: "Orgânico e pago",
    title: "Estrutura preparada para atrair nos dois caminhos.",
    lead: "Não prometemos milagre de ranking. Deixamos a base técnica pronta para o orgânico trabalhar e para o tráfego pago converter com dados.",
    organic: {
      tag: "Crescimento orgânico",
      title: "SEO e base indexável",
      items: [
        "SEO técnico na estrutura (performance, indexação, arquitetura)",
        "Páginas e conteúdos pensados para busca e clareza",
        "Mensuração para entender o que o orgânico realmente traz",
        "Caminho para evoluir SEO com o tempo, sem refazer tudo",
      ] as const,
    },
    paid: {
      tag: "Tráfego pago",
      title: "Pronto para anunciar com rastreamento",
      items: [
        "Pixels, eventos e conversões configurados na base",
        "Estrutura inicial de campanhas Google ou Meta (no Business)",
        "Página e funil alinhados ao anúncio, com menos desperdício de verba",
        "Dados para otimizar: você sabe o que converte",
      ] as const,
    },
    footnote:
      "Gestão contínua de SEO ou de mídia fica em planos mensais, quando a empresa quiser evoluir com acompanhamento.",
  },
  guide: {
    eyebrow: "Pacotes personalizados",
    title: "Qual pacote encaixa no seu cenário?",
    lead: "Os pacotes são personalizados ao momento da empresa. O objetivo aqui é orientar, não empurrar o mais caro.",
    items: [
      {
        name: "Start",
        forWho: "Quando a prioridade é existir bem e gerar contato",
        when: "A empresa precisa de uma base profissional: landing, site ou loja com clareza e conversão.",
        fit: "Presença sólida. Operação comercial ainda simples.",
      },
      {
        name: "Pro",
        forWho: "Quando o contato já chega e a operação precisa de ordem",
        when: "Há demanda, mas leads e follow-up ainda dependem de memória, planilha ou conversas soltas.",
        fit: "Mais escolhido: presença + sistema comercial. Pacote personalizado ao volume e à equipe.",
        featured: true,
      },
      {
        name: "Business",
        forWho: "Quando a empresa quer crescer com previsibilidade",
        when: "Há intenção de investir em aquisição, orgânica e/ou paga, com mensuração de verdade.",
        fit: "Estrutura completa: presença, operação e base de crescimento.",
      },
    ] as const,
  },
  bases: {
    eyebrow: "Formato da base",
    title: "Primeiro, o tipo de projeto.",
    lead: "Landing, site institucional ou loja. O formato muda; a lógica Start / Pro / Business permanece.",
    items: [
      {
        kicker: "Uma oferta, uma ação",
        title: "Landing Page",
        description:
          "Para campanhas, captação, lançamentos ou venda de um serviço específico.",
        items: [
          "Copy orientada à conversão",
          "Formulário ou WhatsApp",
          "Rastreamento básico",
        ],
        price: "R$ 1.200",
      },
      {
        kicker: "Marca e confiança",
        title: "Site Institucional",
        description:
          "Para apresentar serviços, diferenciais, equipe e canais de contato.",
        items: [
          "Até 5 páginas estratégicas",
          "SEO estrutural inicial",
          "Conteúdo e navegação clara",
        ],
        price: "R$ 1.800",
      },
      {
        kicker: "Catálogo e venda",
        title: "Loja Virtual",
        description:
          "Para vender produtos online com pagamento, pedidos e gestão.",
        items: [
          "Produtos e categorias",
          "Pagamento e checkout",
          "Pedidos e painel de gestão",
        ],
        price: "R$ 3.000",
      },
    ] as const,
  },
  packages: {
    eyebrow: "Níveis",
    title: "Depois, o nível da estrutura.",
    lead: "Mesma lógica em qualquer base. O pacote é personalizado: escopo e prioridades se ajustam ao briefing.",
    footnote: "Manutenção mensal é opcional e contratada separadamente.",
    items: [
      {
        kicker: "Essencial",
        name: "Start",
        description:
          "Base digital clara, profissional e focada em conversão.",
        items: [
          "Projeto do site",
          "Design responsivo",
          "Publicação e configuração",
          "Treinamento de uso",
        ],
        featured: false,
      },
      {
        kicker: "Site + sistema",
        name: "Pro",
        description:
          "Adiciona o sistema comercial para organizar leads e equipe.",
        items: [
          "Tudo do Start",
          "Sistema comercial próprio",
          "Funil e histórico de leads",
          "Implantação e treinamento",
        ],
        featured: true,
      },
      {
        kicker: "Estrutura completa",
        name: "Business",
        description:
          "Presença, operação e preparo para orgânico e tráfego pago.",
        items: [
          "Tudo do Pro",
          "SEO técnico inicial",
          "Analytics, pixels e eventos",
          "Estrutura de campanhas",
        ],
        featured: false,
      },
    ] as const,
  },
  pricing: {
    eyebrow: "Investimento",
    title: "Valores por tipo de projeto.",
    lead: "Compare Start, Pro e Business na base escolhida. O pacote final é personalizado no diagnóstico.",
  },
  pricingTabs: [
    {
      id: "landing",
      label: "Landing Page",
      plans: [
        {
          tier: "Site",
          name: "Start",
          price: "R$ 1.200",
          note: "Pagamento único",
          items: [
            "Landing page de alta conversão",
            "Até 8 seções estratégicas",
            "Formulário e WhatsApp",
            "Publicação e configuração técnica",
          ],
          footer: "Prazo sugerido: 7 a 12 dias úteis.",
          featured: false,
        },
        {
          tier: "Site + sistema",
          name: "Pro",
          price: "R$ 3.200",
          note: "Pagamento único",
          items: [
            "Tudo do pacote Start",
            "Sistema comercial implantado",
            "Funil, cadastro e histórico de leads",
            "Painel e treinamento da equipe",
          ],
          footer: "Equilíbrio entre investimento e operação.",
          featured: true,
        },
        {
          tier: "Estrutura completa",
          name: "Business",
          price: "R$ 4.700",
          note: "Pagamento único",
          items: [
            "Tudo do pacote Pro",
            "SEO técnico e mensuração",
            "Pixels, eventos e conversões",
            "Estrutura inicial de Google ou Meta Ads",
          ],
          footer: "Verba de anúncios não inclusa.",
          featured: false,
        },
      ],
    },
    {
      id: "institucional",
      label: "Site Institucional",
      plans: [
        {
          tier: "Site",
          name: "Start",
          price: "R$ 1.800",
          note: "Pagamento único",
          items: [
            "Site institucional de até 5 páginas",
            "Design responsivo e personalizado",
            "Formulários, WhatsApp e mapa",
            "SEO estrutural e publicação",
          ],
          footer: "Prazo sugerido: 12 a 20 dias úteis.",
          featured: false,
        },
        {
          tier: "Site + sistema",
          name: "Pro",
          price: "R$ 3.800",
          note: "Pagamento único",
          items: [
            "Tudo do pacote Start",
            "Sistema comercial implantado",
            "Distribuição e acompanhamento de leads",
            "Relatórios e treinamento da equipe",
          ],
          footer: "Comum em serviços, clínicas e negócios locais.",
          featured: true,
        },
        {
          tier: "Estrutura completa",
          name: "Business",
          price: "R$ 5.300",
          note: "Pagamento único",
          items: [
            "Tudo do pacote Pro",
            "SEO técnico e presença local",
            "Analytics, pixels e conversões",
            "Estrutura inicial de campanhas",
          ],
          footer: "Gestão mensal de tráfego contratada à parte.",
          featured: false,
        },
      ],
    },
    {
      id: "loja",
      label: "Loja Virtual",
      plans: [
        {
          tier: "Loja",
          name: "Start",
          price: "R$ 3.000",
          note: "Pagamento único",
          items: [
            "Loja virtual responsiva",
            "Cadastro inicial de até 30 produtos",
            "Pagamento, pedidos e frete",
            "Treinamento do painel",
          ],
          footer: "Prazo sugerido: 20 a 30 dias úteis.",
          featured: false,
        },
        {
          tier: "Loja + sistema",
          name: "Pro",
          price: "R$ 5.000",
          note: "Pagamento único",
          items: [
            "Tudo do pacote Start",
            "Sistema comercial implantado",
            "Leads, clientes e pós-venda organizados",
            "Relatórios e treinamento da equipe",
          ],
          footer: "Atendimento alinhado à recompra.",
          featured: true,
        },
        {
          tier: "Estrutura completa",
          name: "Business",
          price: "R$ 6.500",
          note: "Pagamento único",
          items: [
            "Tudo do pacote Pro",
            "SEO técnico para categorias e produtos",
            "Eventos de compra e remarketing",
            "Estrutura inicial de campanhas",
          ],
          footer: "Integrações especiais podem alterar o valor.",
          featured: false,
        },
      ],
    },
  ] as const,
  system: {
    eyebrow: "Sistema comercial",
    title: "O que muda no dia a dia (Pro e Business).",
    lead: "Com o sistema, cada contato ganha dono, histórico e próximo passo. A operação deixa de depender só da memória da equipe.",
    items: [
      {
        number: "01",
        title: "Leads centralizados",
        description:
          "Cadastros do site, canais e campanhas ficam organizados em um só lugar.",
      },
      {
        number: "02",
        title: "Histórico completo",
        description:
          "A equipe vê conversas, observações, tarefas e próximos passos de cada cliente.",
      },
      {
        number: "03",
        title: "Funil de vendas",
        description:
          "Cada oportunidade avança por etapas claras: menos esquecimento, menos lead perdido.",
      },
      {
        number: "04",
        title: "Gestão da equipe",
        description:
          "Responsáveis, prioridades e atividades ficam visíveis para melhorar a produtividade.",
      },
      {
        number: "05",
        title: "Follow-up organizado",
        description:
          "Lembretes e rotinas ajudam a retomar conversas no momento certo.",
      },
      {
        number: "06",
        title: "Relatórios comerciais",
        description:
          "Volume de leads, evolução do funil e pontos de melhoria em um só painel.",
      },
    ] as const,
  },
  recurring: {
    eyebrow: "Depois da entrega",
    title: "Manutenção e evolução, se fizer sentido.",
    lead: "Não há licença obrigatória do sistema. Suporte, evolução e aquisição contínua entram quando a empresa quiser acompanhar.",
    footnote:
      "Gestão de tráfego pago: a partir de R$ 900/mês. A verba dos anúncios é paga diretamente às plataformas.",
    plans: [
      {
        tier: "Plano mensal",
        name: "Care",
        price: "R$ 197",
        period: "/mês",
        items: [
          "Hospedagem e monitoramento",
          "Backups e segurança",
          "Correções técnicas",
          "Até 30 min de ajustes/mês",
        ],
        featured: false,
      },
      {
        tier: "Plano mensal",
        name: "Operação",
        price: "R$ 397",
        period: "/mês",
        items: [
          "Tudo do Care",
          "Suporte do sistema comercial",
          "Ajustes em campos e etapas",
          "Até 2 h de melhorias/mês",
        ],
        featured: true,
      },
      {
        tier: "Plano mensal",
        name: "Growth",
        price: "R$ 897",
        period: "/mês",
        items: [
          "Tudo do Operação",
          "Acompanhamento de métricas",
          "SEO e otimizações mensais",
          "Relatório e reunião estratégica",
        ],
        featured: false,
      },
    ] as const,
  },
  path: {
    eyebrow: "Como funciona",
    title: "Do diagnóstico à ativação.",
    lead: "Processo claro: entendemos o cenário, personalizamos o pacote e entregamos a estrutura funcionando.",
    footnote:
      "O prazo final depende do escopo, do conteúdo disponível e das integrações necessárias.",
    steps: [
      {
        number: "01",
        title: "Diagnóstico",
        description:
          "Objetivo, público, oferta e como a operação comercial funciona hoje.",
      },
      {
        number: "02",
        title: "Construção",
        description:
          "Design, conteúdo, desenvolvimento da base e configuração técnica.",
      },
      {
        number: "03",
        title: "Implantação",
        description:
          "No Pro e Business: sistema, acessos, integrações e treinamento.",
      },
      {
        number: "04",
        title: "Ativação",
        description:
          "Publicação, mensuração e plano de evolução (orgânico e/ou pago).",
      },
    ] as const,
  },
  cta: {
    eyebrow: "Próximo passo",
    titleBefore: "Vamos alinhar o pacote certo",
    titleAccent: "para o seu cenário?",
    lead: "Briefing ou conversa. A gente cruza o momento da empresa com Start, Pro ou Business.",
    briefingLabel: "Ir para o briefing",
    whatsappLabel: "Falar no WhatsApp",
  },
} as const;
