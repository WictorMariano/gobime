export const geminiProOffer = {
  slug: "/gemini-pro-18-meses",
  name: "Gemini Pro + Masterclass",
  price: "R$ 98,00",
  priceValue: 98,
  monthlyEquivalent: "R$ 5,44",
  duration: "18 meses",
  checkoutUrl: "",
  supportWhatsApp:
    "https://wa.me/5581983398018?text=Ol%C3%A1%2C%20vim%20pela%20oferta%20Gemini%20Pro%20%2B%20Masterclass%20e%20preciso%20de%20ajuda",
  legal: {
    companyName: "",
    taxId: "",
    termsUrl: "",
    privacyUrl: "",
    refundUrl: "",
  },
} as const;

export function getGeminiProCheckoutHref() {
  return geminiProOffer.checkoutUrl || "#oferta";
}

export const geminiProLanding = {
  meta: {
    title: "Gemini Pro 18 meses + Masterclass | Gobime",
    description:
      "18 meses de acesso ao Google AI Pro por R$ 98, pagamento único, com masterclass exclusiva para aprender a usar Gemini, imagens, vídeos e produtividade.",
    ogImage: "/images/gemini-pro/og-cover.svg",
  },
  nav: [
    { label: "Recursos", href: "#recursos" },
    { label: "Masterclass", href: "#masterclass" },
    { label: "Como funciona", href: "#como-funciona" },
    { label: "FAQ", href: "#faq" },
  ],
  hero: {
    eyebrow: "18 meses de inteligência artificial + masterclass exclusiva",
    title: "Desbloqueie o poder do Gemini Pro. E aprenda a usar tudo o que ele oferece.",
    description:
      "Tenha acesso a recursos avançados de inteligência artificial para criar imagens, produzir vídeos, estudar, trabalhar e desenvolver projetos. E ainda receba uma masterclass para aproveitar todo esse potencial.",
    pills: ["18 meses de acesso", "Masterclass inclusa", "Pagamento único"],
    priceNote: "Pagamento único. Sem mensalidade da oferta.",
    cta: "Quero garantir meus 18 meses",
  },
  possibilities: {
    eyebrow: "Um universo de possibilidades",
    title: "Uma única inteligência artificial. Inúmeras maneiras de criar.",
    subtitle: "Da primeira ideia ao projeto finalizado, descubra ferramentas que podem transformar sua rotina.",
    items: [
      {
        title: "Crie imagens incríveis",
        description: "Produza conceitos, campanhas, ilustrações e composições visuais com IA.",
        image: "/images/gemini-pro/possibility-images.svg",
      },
      {
        title: "Transforme ideias em vídeos",
        description: "Explore ferramentas capazes de gerar cenas e conteúdos audiovisuais.",
        image: "/images/gemini-pro/possibility-video.svg",
      },
      {
        title: "Estude e pesquise melhor",
        description: "Entenda conteúdos complexos, analise documentos e organize o conhecimento.",
        image: "/images/gemini-pro/possibility-study.svg",
      },
      {
        title: "Trabalhe com mais eficiência",
        description: "Desenvolva projetos, escreva textos, organize tarefas e explore programação.",
        image: "/images/gemini-pro/possibility-work.svg",
      },
    ],
  },
  ecosystem: {
    eyebrow: "Conheça o ecossistema",
    title: "Tecnologia para ir muito além das respostas de um chatbot.",
    note: "A disponibilidade e os limites de cada ferramenta variam conforme o plano, o país, o dispositivo e a elegibilidade da conta.",
    items: [
      {
        title: "Gemini Pro",
        description: "IA avançada para criação, análise e raciocínio.",
        icon: "/images/gemini-pro/icon-gemini.png",
      },
      {
        title: "Google Flow / Veo",
        description: "Criação de vídeos por inteligência artificial.",
        icon: "/images/gemini-pro/icon-flow.svg",
      },
      {
        title: "Nano Banana",
        description: "Geração e edição de imagens.",
        icon: "/images/gemini-pro/icon-images.svg",
      },
      {
        title: "NotebookLM",
        description: "Pesquisa, resumos e estudos com documentos.",
        icon: "/images/gemini-pro/icon-notebook.svg",
      },
      {
        title: "Google Workspace",
        description: "Recursos de IA no Gmail, Docs e Planilhas.",
        icon: "/images/gemini-pro/icon-gmail.png",
      },
      {
        title: "Google Antigravity",
        description: "Desenvolvimento de projetos com agentes de IA.",
        icon: "/images/gemini-pro/icon-antigravity.svg",
      },
      {
        title: "Google One",
        description: "Armazenamento na nuvem conforme o plano disponibilizado.",
        icon: "/images/gemini-pro/icon-one.png",
      },
    ],
  },
  showcase: {
    eyebrow: "Do prompt ao resultado",
    title: "Imagine. Descreva. Crie.",
    items: [
      {
        title: "Conceito visual de campanha",
        tool: "Gemini / Nano Banana",
        description: "Uma direção visual para apresentar um produto sem precisar começar do zero no editor.",
        prompt: "Fotografia editorial de um café noturno, luz âmbar, identidade limpa e atmosfera premium.",
        image: "/images/gemini-pro/showcase-image.svg",
        kind: "image" as const,
      },
      {
        title: "Cena audiovisual a partir de texto",
        tool: "Google Flow / Veo",
        description: "Um exemplo de como um comando pode virar uma cena para estudo, pitch ou conteúdo.",
        prompt: "Travelling suave por um estúdio criativo, com telas de geração de imagem e vídeo ao fundo.",
        image: "/images/gemini-pro/showcase-video.svg",
        kind: "video" as const,
      },
      {
        title: "Estudo ancorado em documentos",
        tool: "NotebookLM",
        description: "Resumos, perguntas e organização de material a partir de arquivos enviados pelo usuário.",
        prompt: "Resuma este PDF e extraia os pontos que eu posso aplicar no meu próximo projeto.",
        image: "/images/gemini-pro/showcase-study.svg",
        kind: "image" as const,
      },
      {
        title: "Texto e análise para o trabalho",
        tool: "Gemini Pro",
        description: "Estruture ideias, revise documentos e organize o raciocínio com um assistente avançado.",
        prompt: "Transforme estas anotações em um plano de execução com etapas, riscos e próximos passos.",
        image: "/images/gemini-pro/showcase-work.svg",
        kind: "image" as const,
      },
    ],
  },
  masterclass: {
    eyebrow: "Bônus incluso na sua compra",
    title: "Não basta ter acesso. Aprenda a extrair o máximo da inteligência artificial.",
    subtitle:
      "Uma masterclass prática para descobrir ferramentas, aprender comandos, explorar recursos pouco conhecidos e aplicar a IA em situações reais.",
    courseTitle: "Masterclass: Dominando a Inteligência Artificial",
    courseNote: "Treinamento exclusivo incluído na oferta de R$ 98.",
    modules: [
      "Módulo 1 — Gemini do básico ao avançado: recursos, comandos e boas práticas.",
      "Módulo 2 — Engenharia de prompts: como conseguir resultados melhores.",
      "Módulo 3 — Criação de imagens: composição, edição e aplicações comerciais.",
      "Módulo 4 — Criação de vídeos: ferramentas, prompts e técnicas de geração.",
      "Módulo 5 — Produtividade e pesquisa: documentos, relatórios, estudo e automação.",
      "Módulo 6 — Ferramentas pouco conhecidas: funcionalidades experimentais, recursos avançados e fluxos de trabalho.",
      "Módulo bônus — Claude e outras IAs: demonstração dos serviços e integrações efetivamente disponíveis, sem pressupor que Claude está incluído na assinatura Google.",
    ],
  },
  audiences: {
    eyebrow: "Feito para quem quer ir além",
    title: "Independentemente do que você faz, existe uma maneira de usar IA a seu favor.",
    items: [
      { title: "Criadores de conteúdo", description: "Produção de imagens, vídeos, roteiros e ideias." },
      { title: "Empreendedores", description: "Marketing, apresentações e planejamento." },
      { title: "Estudantes", description: "Pesquisas, resumos e organização de estudos." },
      { title: "Designers", description: "Referências, composições e exploração criativa." },
      { title: "Desenvolvedores", description: "Programação, protótipos e assistência técnica." },
      { title: "Profissionais em geral", description: "Documentos, análises e ganho de produtividade." },
    ],
  },
  comparison: {
    eyebrow: "Mais do que uma assinatura",
    title: "Acesso às ferramentas. Conhecimento para utilizá-las.",
    columns: ["Benefício", "Acesso isolado", "Nossa oferta"],
    rows: [
      ["Acesso ao Gemini Pro", true, true],
      ["Recursos de criação com IA", true, true],
      ["Masterclass exclusiva", false, true],
      ["Tutoriais de recursos avançados", false, true],
      ["Exemplos práticos de prompts", false, true],
      ["Preço desta oferta", "Variável", "R$ 98"],
    ] as const,
  },
  steps: {
    eyebrow: "Simples do início ao fim",
    title: "Seu acesso em poucos passos.",
    items: [
      {
        title: "Faça sua compra",
        description: "Finalize o pagamento único de R$ 98 no checkout seguro da Kiwify.",
      },
      {
        title: "Acesse a área de membros",
        description:
          "Após a confirmação, você recebe acesso à área de membros com o aulão da masterclass e o link para resgatar o convite do Google AI Pro.",
      },
      {
        title: "Ative o convite na sua conta",
        description:
          "Use o link de resgate em uma Conta Google pessoal elegível. A ativação não pede a senha da sua conta e depende dos critérios do Google.",
      },
    ],
    note: "Contas Workspace gerenciadas, escolares ou que não atendam aos critérios de elegibilidade do Google podem ter restrições. Os 18 meses começam a contar após a conclusão da ativação.",
  },
  offer: {
    eyebrow: "Condição especial",
    title: "Seu próximo projeto pode começar com inteligência artificial.",
    packageName: "Pacote Gemini Pro + Masterclass",
    included: [
      "18 meses de acesso ao plano anunciado",
      "Recursos de criação e produtividade elegíveis",
      "Masterclass exclusiva",
      "Tutoriais e aplicações práticas",
      "Instruções para ativação na área de membros",
    ],
    cta: "Garantir minha oferta por R$ 98",
    disclaimer:
      "Oferta sujeita aos critérios de elegibilidade e condições de ativação informados antes da compra. A disponibilidade das ferramentas e os limites de uso seguem as regras do Google.",
  },
  faq: [
    {
      q: "O pagamento de R$ 98 é único ou mensal?",
      a: "Único. Você paga R$ 98 uma vez por esta oferta e recebe o acesso anunciado de 18 meses mais a masterclass. Não há mensalidade cobrada por esta página.",
    },
    {
      q: "Quando começam a contar os 18 meses?",
      a: "O período começa a contar depois que o convite é resgatado e a ativação é concluída em uma Conta Google pessoal elegível.",
    },
    {
      q: "Posso ativar o plano na minha Conta Google?",
      a: "Sim, quando a conta for pessoal e elegível. Você recebe um link de convite na área de membros e conclui o resgate na sua própria conta, sem compartilhar senha.",
    },
    {
      q: "Minha conta precisa atender a algum requisito?",
      a: "Sim. Contas Google pessoais elegíveis são o caminho previsto. Contas corporativas, escolares ou gerenciadas por Workspace podem ter restrições definidas pelo Google.",
    },
    {
      q: "O Gemini gera vídeos e imagens sem limites?",
      a: "Não. As ferramentas de criação têm limites, créditos ou restrições que variam conforme o recurso, o país e o momento. A oferta dá acesso ao plano anunciado, não a uso ilimitado.",
    },
    {
      q: "O Claude está incluído nessa assinatura?",
      a: "Não. Claude é um produto da Anthropic e não faz parte do Google AI Pro. Ele aparece apenas como conteúdo complementar da masterclass, para comparação e fluxos de trabalho.",
    },
    {
      q: "Como vou receber a masterclass?",
      a: "Na área de membros liberada após a compra na Kiwify. Lá ficam o aulão, os módulos e o link para resgatar o convite do Google AI Pro.",
    },
    {
      q: "Quanto tempo demora para receber o acesso?",
      a: "Em geral, a área de membros é liberada assim que o pagamento é confirmado pela Kiwify. Se o acesso atrasar, fale com o suporte pelo WhatsApp informado no rodapé.",
    },
    {
      q: "O que acontece se minha ativação não funcionar?",
      a: "Abra o suporte com o comprovante da compra e o e-mail da Conta Google usada no resgate. Vamos orientar o próximo passo conforme a elegibilidade da conta e as instruções da área de membros.",
    },
    {
      q: "Existe garantia ou política de reembolso?",
      a: "A política de reembolso será a da plataforma de checkout e da oferta no momento da compra. Os links legais serão publicados nesta página assim que estiverem disponíveis.",
    },
    {
      q: "A empresa é vinculada oficialmente ao Google?",
      a: "Não. Esta é uma oferta independente de afiliado. A Gobime não representa o Google e não vende o Google AI Pro em nome oficial da empresa.",
    },
  ],
  close: {
    title: "O acesso é o começo. O que você vai criar com ele é o que importa.",
    subtitle: "Aproveite a oferta de 18 meses e receba uma masterclass para transformar ferramentas de IA em resultados.",
    cta: "Quero meu acesso por R$ 98",
  },
  footer: {
    disclaimer:
      "Oferta independente. A Gobime não representa oficialmente o Google, o Gemini ou o Google One. Marcas e nomes de produtos pertencem aos respectivos titulares e aparecem aqui apenas para identificar a oferta.",
    supportLabel: "Suporte via WhatsApp",
    legalPending: "Razão social, CNPJ, Termos de Uso, Política de Privacidade e política de reembolso serão publicados antes do lançamento pago.",
  },
} as const;
