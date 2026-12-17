import { parceirosPage } from "@/site/content/parceiros";

export const clienteFinalPage = {
  ...parceirosPage,
  title: "GOBIME. Websites e Preços",
  intro:
    "Estruturas digitais criadas para gerar autoridade, acelerar conversão e sustentar crescimento com performance, design e experiência premium.",
  services: [
    {
      name: "Landing page",
      structure:
        "Landing page premium ou longa, com as melhores práticas mobile, animações interativas e foco em conversão. Até 12 seções, conforme o objetivo da campanha.",
      price: "R$ 1.200 ~ R$ 1.500",
      featured: false,
    },
    {
      name: "Landing Page com Imersão 3D",
      structure:
        "3 ou mais seções com animações de scroll e efeitos 3D mais avançados",
      price: "R$ 2.050 ~ R$ 3.000",
      featured: true,
    },
    {
      name: "Site Institucional",
      structure:
        "Até 5 páginas com média de 5 seções por página. Estrutura pensada para posicionamento profissional da marca, organização clara dos serviços e construção de autoridade digital para gerar mais confiança no primeiro contato.",
      price: "R$ 1.690 ~ R$ 3.000",
      featured: false,
    },
    {
      name: "Site Institucional Imersivo",
      structure:
        "Versão institucional com experiência premium: 3 ou mais seções com animações de scroll, transições avançadas e elementos 3D para elevar percepção de valor e reforçar diferenciação da empresa.",
      price: "R$ 2.100 ~ R$ 2.800",
      featured: true,
    },
    {
      name: "Loja Virtual",
      structure:
        "Estrutura completa de e-commerce com opção em WordPress, Shopify, Nuvem Shop ou desenvolvimento do zero com código próprio, conforme estratégia, orçamento, escala e nível de personalização desejado.",
      price: "R$ 4.100 ~ R$ 10.000",
      featured: false,
    },
    {
      name: "Web App",
      structure:
        "Aplicações web sob medida para operação do negócio: áreas logadas, fluxos internos, painéis, integrações e automações. Ideal para empresas que precisam de uma ferramenta personalizada para ganhar eficiência, controle e escala.",
      price: "R$ 5.800 ~ R$ 12.000",
      featured: true,
    },
    {
      name: "Sistemas / Softwares",
      structure:
        "Projetos de maior complexidade técnica, com regras de negócio específicas, integrações via API, autenticação, banco de dados e módulos personalizados. Em média, o investimento varia conforme escopo e briefing.",
      price: "R$ 4.300 ~ R$ 35.000",
      featured: false,
    },
  ],
  recurringPlans: {
    title: "Assessoria e Manutenção",
    plans: [
      {
        name: "Essential",
        price: "R$ 97/mês",
        items: [
          "Suporte para o site no ar",
          "Pequenas alterações pontuais",
          "Backup periódico",
          "Monitoramento básico de disponibilidade",
        ],
      },
      {
        name: "Pro",
        price: "R$ 197/mês",
        items: [
          "Até 3 alterações por mês",
          "Fila prioritária de suporte",
          "Ajustes visuais e de conteúdo",
          "Pequenas otimizações de performance",
          "Backup periódico",
          "Acompanhamento de SEO",
        ],
      },
      {
        name: "Epico",
        price: "R$ 497/mês",
        items: [
          "Suporte prioritário da equipe",
          "Alterações recorrentes no mês",
          "Melhorias contínuas de estrutura",
          "Assessoria de stack e operação digital",
          "SEO e GEO inclusos",
          "Olho no que está no ar e no que pode crescer",
        ],
      },
    ],
  },
} as const;
