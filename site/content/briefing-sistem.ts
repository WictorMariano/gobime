import {
  briefingUiDefaults,
  type BriefingConfig,
} from "@/site/content/briefing";

export const briefingSistemConfig = {
  id: "sistem",
  storageKey: "gobime-briefing-sistem-v1",
  whatsappTitle: "Briefing Gobime: Sistema / App",
  whatsappIntro:
    "Olá, vim pelo site da Gobime e enviei meu briefing de sistema/software/app:\n\n",
  copy: {
    ...briefingUiDefaults,
    title: "Briefing de sistemas",
    subtitle:
      "Para sistema web, software ou aplicativo mobile. Conte o problema, os usuários e o que a ferramenta precisa fazer no dia a dia.",
  },
  steps: [
    {
      id: "contato",
      title: "Contato",
      description: "Para a gente saber quem é você e como retornar.",
      fields: [
        {
          id: "nome",
          label: "Seu nome",
          type: "text",
          required: true,
          placeholder: "Nome completo",
        },
        {
          id: "email",
          label: "E-mail",
          type: "email",
          required: true,
          placeholder: "seu@email.com",
        },
        {
          id: "whatsapp",
          label: "WhatsApp",
          type: "tel",
          required: true,
          placeholder: "(81) 99999-9999",
        },
        {
          id: "negocio",
          label: "Nome do negócio / marca",
          type: "text",
          required: true,
          placeholder: "Como a empresa se chama",
        },
        {
          id: "cargo",
          label: "Seu cargo / papel no projeto",
          type: "text",
          placeholder: "Sócio, gestor, product owner…",
        },
      ],
    },
    {
      id: "tipo-solucao",
      title: "Tipo de solução",
      description: "O que você precisa construir.",
      fields: [
        {
          id: "tipo_sistema",
          label: "O que você precisa?",
          type: "select",
          required: true,
          options: [
            { value: "sistema-web", label: "Sistema / software web" },
            { value: "app-mobile", label: "Aplicativo mobile" },
            { value: "ambos", label: "Sistema web + aplicativo mobile" },
            {
              value: "nao-sei",
              label: "Ainda não sei. Quero orientação da Gobime",
            },
          ],
        },
        {
          id: "nome_produto",
          label: "Nome do produto / sistema (se já tiver)",
          type: "text",
          placeholder: "Ex.: painel interno, app do cliente…",
        },
        {
          id: "objetivo_solucao",
          label: "Qual é o objetivo principal desta solução?",
          hint: "Ex.: organizar operação, vender online, atender clientes, controlar estoque",
          type: "textarea",
          required: true,
          placeholder: "O resultado nº 1 que o sistema precisa entregar",
        },
      ],
    },
    {
      id: "problema",
      title: "Problema & contexto",
      description: "O que dói hoje e o que precisa mudar.",
      fields: [
        {
          id: "problema_atual",
          label: "Qual problema ou gargalo a solução precisa resolver?",
          type: "textarea",
          required: true,
          placeholder: "Descreva a dor operacional ou comercial",
        },
        {
          id: "como_faz_hoje",
          label: "Como isso é feito hoje?",
          hint: "Planilhas, WhatsApp, outro sistema, papel…",
          type: "textarea",
          required: true,
          placeholder: "Ferramentas e processos atuais",
        },
        {
          id: "dor_principal",
          label: "Qual é a maior dor dessa forma atual de trabalhar?",
          type: "textarea",
          required: true,
          placeholder: "Ex.: retrabalho, perda de leads, falta de controle",
        },
        {
          id: "resultado_esperado",
          label: "Como será o sucesso da solução daqui a 90 dias?",
          type: "textarea",
          required: true,
          placeholder: "O que muda na rotina se der certo",
        },
      ],
    },
    {
      id: "usuarios",
      title: "Usuários",
      description: "Quem vai usar e com qual permissão.",
      fields: [
        {
          id: "perfis_usuarios",
          label: "Quais perfis de usuário existirá?",
          hint: "Ex.: admin, vendedor, cliente final, financeiro",
          type: "textarea",
          required: true,
          placeholder: "Liste os tipos de usuário",
        },
        {
          id: "quantidade_usuarios",
          label: "Quantas pessoas devem usar no começo?",
          type: "text",
          placeholder: "Ex.: 5 internos e 200 clientes",
        },
        {
          id: "permissoes",
          label: "Há regras de permissão importantes?",
          hint: "O que cada perfil pode ver ou fazer",
          type: "textarea",
          placeholder: "Ex.: só admin vê relatórios financeiros",
        },
      ],
    },
    {
      id: "modulos",
      title: "Funcionalidades",
      description: "O que o sistema ou app precisa fazer.",
      fields: [
        {
          id: "modulos_essenciais",
          label: "Quais módulos ou funcionalidades são essenciais no MVP?",
          type: "textarea",
          required: true,
          placeholder: "Ex.: cadastro, funil, agenda, pedidos, chat",
        },
        {
          id: "modulos_futuros",
          label: "O que pode ficar para uma segunda fase?",
          type: "textarea",
          placeholder: "Ideias importantes, mas não urgentes",
        },
        {
          id: "fluxos_criticos",
          label: "Descreva o fluxo principal que o usuário precisa concluir",
          type: "textarea",
          required: true,
          placeholder: "Do início ao resultado esperado",
        },
        {
          id: "relatorios",
          label: "Quais relatórios ou indicadores precisa acompanhar?",
          type: "textarea",
          placeholder: "Métricas e dashboards",
        },
      ],
    },
    {
      id: "integracoes",
      title: "Integrações & dados",
      description: "Com o que a solução precisa conversar.",
      fields: [
        {
          id: "integracoes",
          label: "Precisa integrar com alguma ferramenta?",
          hint: "WhatsApp, pagamento, ERP, e-mail, Google, Meta…",
          type: "textarea",
          placeholder: "Liste integrações desejadas",
        },
        {
          id: "dados_existentes",
          label: "Existem dados ou sistemas atuais para migrar?",
          type: "textarea",
          placeholder: "Planilhas, base de clientes, outro software",
        },
        {
          id: "requisitos_tecnicos",
          label: "Há requisitos técnicos ou de segurança importantes?",
          hint: "LGPD, login, 2FA, offline, multiempresa…",
          type: "textarea",
          placeholder: "Opcional, mas importante se existir",
        },
      ],
    },
    {
      id: "experiencia",
      title: "Experiência & plataformas",
      description: "Como a solução deve ser usada no dia a dia.",
      fields: [
        {
          id: "plataformas",
          label: "Em quais plataformas precisa funcionar?",
          hint: "Navegador, Android, iOS, tablet, desktop",
          type: "textarea",
          required: true,
          placeholder: "Liste os dispositivos prioritários",
        },
        {
          id: "referencia_apps",
          label: "Há apps ou sistemas que você admira como referência?",
          type: "textarea",
          placeholder: "Links ou nomes + o que gostou",
        },
        {
          id: "identidade",
          label: "Já existe identidade visual / logo / cores?",
          type: "textarea",
          placeholder: "O que já tem pronto",
        },
      ],
    },
    {
      id: "operacao",
      title: "Operação & escopo",
      description: "Como o projeto será tocado e aprovado.",
      fields: [
        {
          id: "urgencia",
          label: "Qual é o prazo ou urgência do projeto?",
          type: "textarea",
          required: true,
          placeholder: "Data-alvo ou janela desejada",
        },
        {
          id: "orcamento",
          label: "Há faixa de investimento já pensada?",
          type: "text",
          placeholder: "Opcional",
        },
        {
          id: "equipe_interna",
          label: "Quem da sua equipe participará do projeto?",
          type: "textarea",
          placeholder: "Decisor, operador, TI…",
        },
        {
          id: "papel_aprovacao",
          label: "Como serão as aprovações?",
          type: "textarea",
          placeholder: "Quem valida escopo, design e entregas",
        },
      ],
    },
    {
      id: "extras",
      title: "Informações adicionais",
      description: "Tudo que ainda falta para entendermos o produto.",
      fields: [
        {
          id: "restricoes",
          label: "Existe algo que não pode ser feito ou deve ser evitado?",
          type: "textarea",
          placeholder: "Restrições de negócio, marca ou tecnologia",
        },
        {
          id: "algo_mais",
          label: "Algo mais importante para entendermos a solução?",
          type: "textarea",
          placeholder: "Contexto extra, visão de produto, roadmap",
        },
      ],
    },
  ],
} as const satisfies BriefingConfig;
