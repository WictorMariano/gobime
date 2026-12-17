export const site = {
  name: "Gobime",
  links: {
    /** Troque pelos links reais */
    instagram: "https://www.instagram.com/gobime.pro/",
    tiktok: "https://www.tiktok.com/@gobime.pro",
    twitter: "#",
    youtube: "https://www.youtube.com/@gobime.pro",
    behance: "https://www.behance.net/wictormariano",
    discord: "#",
    whatsapp:
      "https://wa.me/5581983398018?text=Ol%C3%A1%2C%20vim%20pelo%20site%20da%20Gobime%20e%20quero%20saber%20mais",
    brief: "/briefing",
    briefSites: "/briefing-sites",
    briefSistem: "/briefing-sistem",
    briefIdVisual: "/briefing-idvisual",
    briefVideos: "/briefing-videos",
    email: "marianovicto@gmail.com",
    site: "https://gobime.pro",
    contact:
      "https://wa.me/5581983398018?text=Ol%C3%A1%2C%20vim%20pelo%20site%20da%20Gobime%20e%20quero%20saber%20mais",
  },
  services: {
    title: "Conheça nossos principais serviços.",
    intro:
      "A gente desenha e desenvolve páginas e sistemas com foco no que importa: clareza, velocidade e um caminho óbvio para o visitante agir. Do primeiro clique ao fluxo que roda no dia a dia, tudo conversa com o objetivo do seu negócio.",
    funnelIntro:
      "Montamos funis sob medida: páginas e mensagens em sequência, do interesse ao contato ou à compra.",
    funnelStructuresLead: "Estruturas completas para:",
    funnelStructureNiches: [
      "Lançamentos",
      "Venda direta",
      "E-commerce",
      "E além!",
    ] as const,
    sectionCta: "Começar agora!",
    items: [
      {
        title: "Landing Pages",
        icon: "chart" as const,
        coverImageSrc: "/services/landing-pages.png",
        description:
          "Páginas feitas para capturar leads ou vender direto: mensagem clara, sem distrações e foco total na ação que importa.",
        cta: "Quero minha landing",
      },
      {
        title: "Sites Institucionais",
        icon: "layout" as const,
        coverImageSrc: "/services/sites-institucionais.png",
        description:
          "Seu cartão de visita digital: credibilidade, serviços claros e conteúdo pensado para o Google e para quem chega pela primeira vez.",
        cta: "Quero meu site institucional",
      },
      {
        title: "Sistemas Web",
        icon: "system" as const,
        coverImageSrc: "/services/sistemas-web.png",
        description:
          "Ferramentas sob medida: e-commerce, agendamento, áreas exclusivas e integrações alinhadas ao fluxo do seu negócio.",
        cta: "Quero meu sistema web",
      },
      {
        title: "Aplicativos sob medida",
        icon: "mobile" as const,
        description:
          "Aplicativos para conectar seu negócio às pessoas: da ideia à experiência de uso, com design e desenvolvimento sob medida.",
        cta: "Quero criar meu aplicativo",
      },
    ],
    consultoria: {
      title: "Consultoria IA para negócios.",
      lead:
        "IA com direção. A gente mostra onde usar, como implementar e como medir resultado, com acompanhamento humano em cada etapa.",
      points: [
        {
          title: "Onde usar",
          text: "Separar o que vale automatizar do que ainda pede gente. Sem ferramenta solta no meio da operação.",
        },
        {
          title: "Como implementar",
          text: "Encaixar a IA no fluxo real: atendimento, conteúdo, análise ou rotina interna.",
        },
        {
          title: "Como medir",
          text: "Combinar o que conta como resultado e acompanhar depois que estiver no ar.",
        },
      ],
      cta: "Quero consultoria em IA",
    },
    videos: {
      title: "Vídeos comerciais.",
      lead:
        "Vídeo para atrair e converter, no orgânico ou no tráfego pago. A mensagem certa, no formato que a pessoa realmente assiste.",
      cta: "Peça o seu vídeo",
      href: "/portfolio-de-videos",
    },
  },
  audience: {
    title: "Para quem é a Gobime",
    paragraphs: [
      {
        segments: [
          { text: "Muitos negócios ainda não entenderam o " },
          { text: "poder da internet", highlight: true },
          { text: " e subestimam o impacto que uma boa " },
          { text: "infraestrutura digital", highlight: true },
          { text: " pode fazer na empresa." },
        ],
      },
      {
        segments: [
          { text: "Temos planos de implementação em " },
          { text: "15 dias", highlight: true },
          {
            text: ", mesmo que você não tenha nada estruturado no digital hoje. Sem site, sem anúncio, sem funil, sem redes sociais ativas, sem IA? ",
          },
          { text: "Não se preocupe.", highlight: true },
        ],
      },
      {
        segments: [
          { text: "A Gobime resolve isso com o " },
          { text: "Pacote Atômico", highlight: true },
          {
            text: ": pacotes de serviços que se adaptam à sua empresa, entregando o que ela precisa para ser mais ",
          },
          { text: "atraente e desejada", highlight: true },
          { text: " no digital." },
        ],
      },
      {
        segments: [
          { text: "Tudo " },
          { text: "orquestrado por humanos", highlight: true },
          {
            text: ". Em conversas estratégicas com você e seu time, chegamos aos pontos certos de melhoria, com ",
          },
          { text: "IA", highlight: true },
          { text: " onde faz sentido, " },
          { text: "baixo custo", highlight: true },
          { text: " e foco em " },
          { text: "alavancar faturamento e vendas", highlight: true },
          { text: "." },
        ],
      },
    ],
    packageLabel: "Pacote Atômico",
    packageHint:
      "No centro, o pacote sob medida. Clique em um perfil ao redor para ver o fit.",
    examplesLead: "Perfis que mais atendemos:",
    nodes: [
      {
        id: 1,
        title: "Autônomos",
        content:
          "Profissionais que precisam de presença clara, contato fácil e credibilidade, sem montar um departamento de marketing.",
        icon: "user" as const,
      },
      {
        id: 2,
        title: "PME local",
        content:
          "Negócios de bairro, cidade ou região que querem ser encontrados, passar confiança e converter visita em cliente.",
        icon: "building" as const,
      },
      {
        id: 3,
        title: "Do zero no digital",
        content:
          "Quem ainda não tem site, funil ou tráfego estruturado e precisa sair do papel em poucos dias, com direção.",
        icon: "rocket" as const,
      },
      {
        id: 4,
        title: "Venda online",
        content:
          "Marcas que querem catálogo, landing ou loja enxuta, com checkout, mensagem e jornada de compra alinhadas.",
        icon: "cart" as const,
      },
      {
        id: 5,
        title: "Serviços",
        content:
          "Consultorias, clínicas, escritórios e prestadores que vendem confiança: site, conteúdo e captação de leads.",
        icon: "briefcase" as const,
      },
      {
        id: 6,
        title: "Em expansão",
        content:
          "Empresas que já vendem, mas precisam escalar presença, anúncios e sistemas sem perder o que já funciona.",
        icon: "trending" as const,
      },
    ],
    cta: "Quer estruturar o seu negócio? Fale com o time",
  },
  /**
   * Hero principal (copy + CTA). Deixe vazio para fundo em ondas (canvas); ou URL de MP4 em `public/videos/`.
   */
  testSection: {
    backgroundVideoSrc: "",
    slogan:
      "Criamos sua infraestrutura digital para você vender mais.",
    subtitle:
      "Sites, landing pages, funis de venda e sistemas que atraem, convertem e escalam o seu negócio.",
    sectionCta: "Conhecer",
  },
  /** Barra de métricas no fundo da hero (layout horizontal + ícones). */
  statsShowcase: {
    items: [
      {
        icon: "box" as const,
        value: "+120",
        label: "projetos entregues",
      },
      {
        icon: "smile" as const,
        value: "95%",
        label: "dos clientes satisfeitos",
      },
      {
        icon: "zap" as const,
        value: "8",
        label: "anos de experiência",
      },
      {
        icon: "globe" as const,
        value: "Brasil",
        label: "Atendemos todo o país",
      },
    ],
  },
  portfolio: {
    headlineTop: "Projetos que fazem",
    headlineBottomBefore: "a ",
    headlineBottomEmphasis: "diferença",
    subtitle:
      "Sites, landings, lojas e sistemas que saíram da conversa e foram para o mundo. Cada um tem um motivo para existir e um próximo passo claro.",
    seeAllLabel: "Ver todos",
    totalProjectCount: 21,
    cta: "Ver portfólio completo",
    projects: [
      {
        client: "Noxglobal",
        service: "Landing Page",
        year: "2026",
        result:
          "Landing focada em conversão e presença digital alinhada à marca.",
        image: "/portfolio/sites/noxglobal.webp",
        imageAlt: "Página completa do site Noxglobal",
        tags: ["UI/UX", "Copywriting", "SEO"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "TALC Comércio",
        service: "E-commerce",
        year: "2023",
        result:
          "Loja virtual com catálogo, checkout e integração de pagamentos.",
        image: "/portfolio/sites/talc.webp",
        imageAlt: "Página completa do e-commerce TALC Comércio",
        tags: ["Loja virtual", "Checkout", "UX"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Assine ITV",
        service: "Landing Page",
        year: "2025",
        result: "Landing de assinatura com foco em conversão.",
        image: "/portfolio/sites/assine-itv.webp",
        imageAlt: "Landing page Assine ITV",
        tags: ["Landing", "Conversão"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Click Épico",
        service: "Landing Page",
        year: "2025",
        result: "Página de captura para campanha digital.",
        image: "/portfolio/sites/click-epico.webp",
        imageAlt: "Landing page Click Épico",
        tags: ["Landing", "Marketing"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Caminho Soberano Workshop PNE",
        service: "Landing Page",
        year: "2025",
        result: "Página de inscrição para o workshop.",
        image: "/portfolio/sites/caminho-soberano-workshop-pne.webp",
        imageAlt: "Landing page Caminho Soberano Workshop PNE",
        tags: ["Landing"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Compra Far",
        service: "Site institucional",
        year: "2025",
        result: "Site para apresentar a oferta com clareza e facilitar o próximo passo.",
        image: "/portfolio/sites/compra-far.webp",
        imageAlt: "Site Compra Far",
        tags: ["Institucional"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Fábio Ótica",
        service: "Site institucional",
        year: "2025",
        result: "Site profissional com conteúdo e contato direto.",
        image: "/portfolio/sites/fabio-etica.webp",
        imageAlt: "Site Fábio Ótica",
        tags: ["Institucional"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "CAL Câmara Arbitral Libertária",
        service: "Site institucional + sistema",
        year: "2025",
        result:
          "Site institucional e plataforma de gestão para a CAL: vitrine da câmara no digital com sistema completo de pedidos de serviços arbitrais, gestão de clientes e conteúdos, blog e páginas otimizadas para SEO, painel CMS e checkout integrado para contratação online.",
        image: "/portfolio/sites/cal.webp",
        imageAlt: "Página completa do site CAL Câmara Arbitral Libertária",
        tags: ["Institucional", "Blog", "CMS", "Checkout"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Agência Machado",
        service: "Site institucional",
        year: "2025",
        result: "Presença digital para a agência, com serviços e contato claros.",
        image: "/portfolio/sites/agencia-machado.webp",
        imageAlt: "Site institucional da Agência Machado",
        tags: ["Institucional", "UI/UX"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Brio Food",
        service: "Landing Page",
        year: "2025",
        result: "Landing de comida com foco em pedido e conversão.",
        image: "/portfolio/sites/brio-food.webp",
        imageAlt: "Landing page Brio Food",
        tags: ["Landing", "Conversão"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Versato Móveis Planejados",
        service: "Site institucional",
        year: "2025",
        result: "Vitrine digital para móveis planejados, com catálogo e contato claros.",
        image: "/portfolio/sites/versato.webp",
        imageAlt: "Site Versato Móveis Planejados",
        tags: ["Institucional", "Branding"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
    ],
    projectsSecondWave: [
      {
        client: "Caminho Soberano",
        service: "Site institucional",
        year: "2025",
        result: "Site para apresentar o projeto e facilitar o próximo passo.",
        image: "/portfolio/sites/caminho-soberano.webp",
        imageAlt: "Site Caminho Soberano",
        tags: ["Institucional"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Souza & Moraes Advogados",
        service: "Site institucional",
        year: "2024",
        result: "Site profissional para escritório de advocacia.",
        image: "/portfolio/sites/souza-moraes.webp",
        imageAlt: "Site Souza e Moraes Advogados",
        tags: ["Institucional", "SEO"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Catarina Resíduos",
        service: "Site institucional",
        year: "2025",
        result: "Site institucional para a operação de resíduos.",
        image: "/portfolio/sites/catarina-residuos.webp",
        imageAlt: "Site institucional Catarina Resíduos",
        tags: ["Institucional"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Congresso SOFBA",
        service: "Sistema",
        year: "2025",
        result: "Sistema para o congresso, com fluxo de inscrição e gestão.",
        image: "/portfolio/sites/congresso-sofba.webp",
        imageAlt: "Sistema Congresso SOFBA",
        tags: ["Sistema"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Matatiririca",
        service: "Site institucional",
        year: "2024",
        result: "Vitrine digital da marca.",
        image: "/portfolio/sites/matatiririca.webp",
        imageAlt: "Site Matatiririca",
        tags: ["Institucional", "Branding"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Limpsete",
        service: "Site institucional",
        year: "2025",
        result: "Presença digital para serviços de limpeza.",
        image: "/portfolio/sites/limpsete-mockup.webp",
        imageAlt: "Site Limpsete",
        tags: ["Institucional"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Max Frame",
        service: "E-commerce",
        year: "2025",
        result: "Loja virtual com catálogo e jornada de compra.",
        image: "/portfolio/sites/max-frame.webp",
        imageAlt: "Loja virtual Max Frame",
        tags: ["Loja virtual", "Checkout"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Nubes Smart",
        service: "Site institucional",
        year: "2025",
        result: "Site institucional para apresentar a solução e gerar contato.",
        image: "/portfolio/sites/nubes-smart.webp",
        imageAlt: "Site institucional Nubes Smart",
        tags: ["Institucional"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Gobime",
        service: "Site institucional",
        year: "2026",
        result: "A primeira versão do site da Gobime. A casa digital da marca, no ar.",
        image: "/portfolio/sites/gobime-v1.webp",
        imageAlt: "Primeira versão do site da Gobime",
        tags: ["Institucional", "Branding"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
      {
        client: "Liberty Saúde",
        service: "Site institucional",
        year: "2024",
        result: "Site para saúde e terceira idade.",
        image: "/portfolio/sites/liberty-saude.webp",
        imageAlt: "Site Liberty Saúde para terceira idade",
        tags: ["Institucional", "Saúde"],
        href: "#contato",
        cardCtaLabel: "Ver projeto",
        scrollPreview: true,
      },
    ],
  },
  howWeWork: {
    title: "Como fazemos.",
    moment: "Seu momento é o nosso ponto de partida.",
    lead:
      "Para quem enxerga uma oportunidade e quer transformá-la em um produto digital. Do briefing ao código, trabalhamos com as principais tecnologias do mercado.",
    cards: {
      briefing: "Briefing, texto e concepção.",
      sketch: "Esboço da interface, no papel.",
      design: "Design aprovado no Figma, Photoshop e Illustrator.",
      code: "Código bruto. React Native, TypeScript e Python.",
      stack:
        "WordPress, Shopify, React, Python, PHP e TypeScript",
      security: "Checagem de segurança, pentest e Cloudflare.",
    },
    tools: [
      { name: "WordPress", src: "/tech/wordpress.svg", bg: "#21759B" },
      { name: "Shopify", src: "/tech/shopify.svg", bg: "#95BF47" },
      { name: "React", src: "/tech/react.svg", bg: "#087EA4" },
      { name: "Python", src: "/tech/python.svg", bg: "#3776AB" },
      { name: "PHP", src: "/tech/php.svg", bg: "#4F5B93" },
      { name: "TypeScript", src: "/tech/typescript.svg", bg: "#3178C6" },
    ],
  },
  benefits: {
    titleTop: "O que nos diferencia",
    titleBottom: "na hora de colocar no ar",
    subtitle:
      "Processo sem enrolação: escopo claro, conversa direta e entrega no ritmo do seu negócio.",
    items: [
      {
        id: 1,
        title: "Investimento claro",
        tagline: "Caixa previsível",
        description:
          "Proposta legível e escopo fechado. Sem surpresa na fatura.",
        icon: "wallet" as const,
        imageSrc: "/benefits/investimento-claro.jpg",
        imageAlt:
          "Dashboard em laptop com métricas e painéis de investimento e crescimento.",
        imageFit: "cover" as const,
      },
      {
        id: 2,
        title: "Quem faz, atende",
        tagline: "Conversa direta",
        description:
          "Você fala com quem desenha e entrega. Menos ida e volta.",
        icon: "message" as const,
        imageSrc: "/benefits/quem-faz-atende.jpg",
        imageAlt:
          "Consultor e cliente em reunião presencial, alinhando estratégia de crescimento no notebook.",
        imageFit: "cover" as const,
      },
      {
        id: 3,
        title: "Feito para converter",
        tagline: "Resultado real",
        description:
          "Site e funil pensados para gerar contato, não só visual: do interesse à compra, com jornada clara.",
        icon: "target" as const,
        imageSrc: "/benefits/funil-converter.jpg",
        imageAlt:
          "Compra pelo celular: jornada de conversão até a ação no dispositivo móvel.",
        imageFit: "cover" as const,
      },
      {
        id: 4,
        title: "Funis de venda",
        tagline: "Conhecimento avançado",
        description:
          "Uma das coisas que nos diferencia é o conhecimento avançado em funis de venda: cada etapa com um propósito, da atração ao pedido.",
        icon: "layers" as const,
        imageSrc: "/funil-vendas.png",
        imageAlt:
          "Funil de vendas: do primeiro contato à conversão, com etapas claras.",
        imageFit: "contain" as const,
      },
    ],
  },
  partners: {
    title: "Empresas parceiras.",
    lead: "Descontos e condições exclusivas e promocionais para implementar as tecnologias mais atuais do mercado, no seu projeto ou na sua empresa.",
    logos: [
      { name: "Nvidia", src: "/partners/nvidia.svg", srcDark: "/partners/nvidia-dark.svg", mono: false, tone: "soft", plus: ["br"] },
      { name: "Supabase", src: "/partners/supabase.svg", srcDark: "/partners/supabase-dark.svg", mono: false, tone: "plain", plus: [] },
      { name: "GitHub", src: "/partners/github.svg", mono: true, tone: "soft", plus: ["br", "bl-md"] },
      { name: "OpenAI", src: "/partners/openai.svg", mono: true, tone: "soft-mobile", plus: [] },
      { name: "Gemini Pro", src: "/partners/gemini-pro.svg", srcDark: "/partners/gemini-pro-dark.svg", mono: false, tone: "soft-mobile", plus: ["br-sm"] },
      { name: "Grok", src: "/partners/grok.svg", mono: true, tone: "soft-desktop", plus: [] },
      { name: "Claude", src: "/partners/claude.svg", srcDark: "/partners/claude-dark.svg", mono: false, tone: "plain", plus: [] },
      { name: "Vercel", src: "/partners/vercel.svg", mono: true, tone: "soft", plus: [] },
    ],
  },
  testimonials: {
    title: "Quem já adquiriu, recomenda.",
    subtitle:
      "Prova social em movimento: marcas e negócios que confiaram na Gobime para existir melhor no digital.",
    closing:
      "Do terceiro setor ao varejo, negócios reais já confiaram na Gobime para crescer no digital. Quer ser o próximo?",
    cta: "Quero começar agora",
    items: [
      {
        highlight: "Parceiro, não fornecedor",
        quote:
          "Trabalhar com a Gobime foi sensacional: eles entregam sempre mais do que prometem: prazo, capricho e uma conversa direta com quem realmente faz o projeto. A sensação é de parceiro, não de fornecedor.",
        author: "C.A.L",
        role: "Câmara Arbitrária Libertária",
        logoSrc: "/testimonials/cal-logo.png",
        logoBg: "dark" as const,
      },
      {
        highlight: "Confiança na hora do orçamento",
        quote:
          "Somos focados em limpeza pós-obra e precisávamos de um site que passasse confiança na hora do orçamento. A Gobime entendeu o nosso serviço, organizou a mensagem e o resultado superou o que a gente imaginava. Recebemos elogio de cliente por causa do site.",
        author: "Limpsete",
        role: "Limpeza pós-obra",
        logoSrc: "/testimonials/limpsete-logo.png",
        logoBg: "light" as const,
        logoFit: "contain" as const,
      },
      {
        highlight: "Landing que converte de verdade",
        quote:
          "A landing da Click Épico precisava captar leads rápido, sem confundir quem chegava. A Gobime montou a página com narrativa direta, visual forte e um fluxo de conversão que a gente usa até hoje nas campanhas.",
        author: "Click Épico",
        role: "Marketing digital",
        logoSrc: "/testimonials/click-epico.png",
        logoBg: "dark" as const,
      },
      {
        highlight: "Visita vira assinante",
        quote:
          "A gente precisava de uma presença digital que explicasse o serviço sem enrolação. A Gobime montou uma narrativa simples, bonita e funcional. Hoje o site ajuda a gente a converter visita em assinante com muito mais clareza.",
        author: "Assine iTv",
        role: "Assinatura de conteúdo",
        logoSrc: "/testimonials/assine-itv-logo.png",
        logoBg: "dark" as const,
      },
      {
        highlight: "Surpreendeu positivamente",
        quote:
          "Confesso que fiquei surpreso com o resultado. O site da Hostiz ficou moderno, intuitivo e muito profissional, exatamente o que uma empresa de hospedagem precisa transmitir no digital.",
        author: "Hostiz",
        role: "hostiz.cloud",
        logoSrc: "/testimonials/hostiz-logo.png",
        logoBg: "dark" as const,
      },
      {
        highlight: "Criatividade que supera a expectativa",
        quote:
          "A Gobime nos ajuda com demandas de marketing e estruturas há anos, sempre muito criativa e agregando mais do que imaginávamos.",
        author: "Broker Agent",
        role: "Secretário digital imobiliário",
        logoSrc: "/testimonials/broker-agent.png",
        logoBg: "dark" as const,
      },
      {
        highlight: "Um amigo que sempre podemos contar",
        quote:
          "Precisávamos de vídeos para a Infinity Comercial e o Billy (Wictor Mariano), sempre muito esforçado, nos ajudou mesmo em horário inusitado. Um amigo que sempre podemos contar.",
        author: "Infinity Comercial & IA",
        role: "Comercial e inteligência artificial",
        logoSrc: "/testimonials/infinity-comercial-ia.png",
        logoBg: "light" as const,
      },
      {
        highlight: "Parceria que fortalece entrega",
        quote:
          "O Wictor tem sido nosso parceiro há um bom tempo, e essa entrega da Noxglobal fortaleceu ainda mais a parceria. O site ficou incrível: rápido, claro e com a cara do que a gente quer transmitir.",
        author: "Noxglobal",
        role: "noxglobal.io",
        logoSrc: "/testimonials/noxglobal-logo.png",
        logoBg: "light" as const,
      },
      {
        highlight: "Operação mais clara no digital",
        quote:
          "Com a OrdemFlux, precisávamos de uma presença que explicasse nosso serviço de forma objetiva. A Gobime traduziu o produto em uma página clara, moderna e alinhada ao que a operação realmente entrega.",
        author: "OrdemFlux",
        role: "Gestão e fluxo operacional",
        logoSrc: "/testimonials/ordemflux.png",
        logoBg: "light" as const,
      },
      {
        highlight: "Rede com mais confiança online",
        quote:
          "Como rede de farmácias, precisávamos passar confiança e proximidade com o cliente. O trabalho da Gobime deixou nosso digital mais profissional, acessível e fiel à identidade da Supermais.",
        author: "Supermais",
        role: "Rede de farmácias",
        logoSrc: "/testimonials/super-mais.png",
        logoBg: "light" as const,
      },
    ],
  },
  strategyMapping: {
    title: "Do mapeamento à estrutura que vende",
    subtitle:
      "Mapeamos os pontos estratégicos da sua marca e estruturamos um funil focado em vendas. Cada etapa tem propósito claro, da atração à conversão.",
    nodes: [
      { text: "Diagnóstico da marca", icon: "target" as const, angle: 202, radius: 44 },
      { text: "Jornada do cliente", icon: "route" as const, angle: 230, radius: 52 },
      { text: "Funil de conversão", icon: "funnel" as const, angle: 258, radius: 46 },
      { text: "Métricas e evolução", icon: "trending" as const, angle: 286, radius: 50 },
      { text: "Oferta e mensagem", icon: "megaphone" as const, angle: 304, radius: 52 },
      { text: "Páginas de venda", icon: "layout" as const, angle: 332, radius: 42 },
    ],
  },
  faq: {
    title: "Perguntas que a gente já sabe que você tem",
    subtitle:
      "Transparência é parte do nosso trabalho. Se sua dúvida não estiver aqui, é só chamar.",
    items: [
      {
        q: "Como funciona o processo para contratar um serviço?",
        a: "É simples. Você escolhe o serviço que precisa, responde algumas perguntas sobre o seu projeto, o que a gente chama de briefing, e envia seus dados de contato. A partir daí, a gente entra em contato em até 24 horas com uma proposta personalizada. Sem compromisso inicial.",
      },
      {
        q: "Quanto tempo leva para entregar um site?",
        a: "Depende do escopo, mas em geral uma landing page sai em 7 a 10 dias úteis após a aprovação do projeto. Sites institucionais maiores podem levar de 2 a 4 semanas. Tudo isso é alinhado na proposta antes de começar.",
      },
      {
        q: "Vocês trabalham com negócios de qual tamanho?",
        a: "Trabalhamos especialmente com pequenos negócios, autônomos e empreendedores que estão construindo sua presença digital. Se você está começando agora ou quer dar um salto de qualidade no que já tem, a Gobime é pra você.",
      },
      {
        q: "Preciso ter identidade visual para contratar um serviço?",
        a: "Não. A gente consegue trabalhar com o que você já tem, mesmo que seja só uma ideia na cabeça. Se precisar de direção visual, orientamos no processo. Nosso objetivo é fazer funcionar, independente do ponto de partida.",
      },
      {
        q: "Como funciona o pagamento?",
        a: "Isso é definido na proposta, mas em geral trabalhamos com entrada e pagamento na entrega. Para projetos maiores ou recorrentes, discutimos a melhor forma juntos. Sem surpresa no boleto.",
      },
      {
        q: "Posso pedir apenas um serviço ou tenho que contratar o pacote completo?",
        a: "Pode contratar só o que precisar. Cada serviço funciona de forma independente. Se com o tempo quiser combinar mais de um, a gente monta isso junto.",
      },
    ],
  },
  finalCta: {
    title: "Pronto para transformar sua marca?",
    button: "Quero começar",
  },
  footer: {
    tagline: "Gobime. Fazemos a alquimia digital por você.",
    legal: `© ${new Date().getFullYear()} Gobime. Todos os direitos reservados.`,
    cnpj: "45.125.936/0001-87",
    bitcoinNote: "Na Gobime a gente também aceita Bitcoin.",
  },
};

