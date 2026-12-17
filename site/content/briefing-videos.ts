import {
  briefingUiDefaults,
  type BriefingConfig,
} from "@/site/content/briefing";

export const briefingVideosConfig = {
  id: "videos",
  storageKey: "gobime-briefing-videos-v1",
  whatsappTitle: "Briefing Gobime: Vídeo comercial",
  whatsappIntro:
    "Olá, vim pelo site da Gobime e enviei meu briefing de vídeo comercial:\n\n",
  copy: {
    ...briefingUiDefaults,
    title: "Briefing de vídeo comercial",
    subtitle:
      "Perguntas curtas para entendermos formato, uso e o que o vídeo precisa comunicar.",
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
          label: "Nome da empresa / negócio",
          type: "text",
          required: true,
          placeholder: "Como o negócio se chama",
        },
      ],
    },
    {
      id: "formato",
      title: "Formato e uso",
      description: "Onde o vídeo vai viver e em qual formato.",
      fields: [
        {
          id: "formato",
          label: "Qual formato você precisa?",
          type: "select",
          required: true,
          options: [
            { value: "vertical", label: "Vertical" },
            { value: "horizontal", label: "Horizontal" },
            { value: "ambos", label: "Os dois" },
          ],
        },
        {
          id: "uso",
          label: "Para que o vídeo vai servir?",
          type: "select",
          required: true,
          options: [
            { value: "redes", label: "Redes sociais" },
            { value: "campanhas", label: "Campanhas e anúncios" },
            { value: "ambos", label: "Redes e campanhas" },
          ],
        },
        {
          id: "distribuicao",
          label: "Se for para redes sociais, o vídeo será orgânico ou impulsionado?",
          hint: "Se for só para campanha, escolha a opção que mais se aproxima.",
          type: "select",
          required: true,
          options: [
            { value: "organico", label: "Orgânico" },
            { value: "pago", label: "Tráfego pago / impulsionado" },
            { value: "ambos", label: "Os dois" },
            { value: "campanha", label: "É para campanha, não para rede" },
          ],
        },
        {
          id: "collab",
          label: "Vai ter collab?",
          type: "select",
          required: true,
          options: [
            { value: "nao", label: "Não" },
            { value: "sim", label: "Sim" },
            { value: "talvez", label: "Ainda não sei" },
          ],
        },
      ],
    },
    {
      id: "tempo",
      title: "Tempo e rede",
      description: "Duração e preferência de canal.",
      fields: [
        {
          id: "duracao",
          label: "Qual o tempo do vídeo?",
          type: "select",
          required: true,
          options: [
            { value: "15s", label: "Até 15 segundos" },
            { value: "30s", label: "Até 30 segundos" },
            { value: "60s", label: "Até 60 segundos" },
            { value: "90s", label: "Até 90 segundos" },
            { value: "2-3min", label: "2 a 3 minutos" },
            { value: "outro", label: "Outro tempo. Eu explico nas próximas perguntas" },
          ],
        },
        {
          id: "rede",
          label: "Tem preferência por alguma rede social?",
          type: "select",
          required: true,
          options: [
            { value: "instagram", label: "Instagram" },
            { value: "tiktok", label: "TikTok" },
            { value: "youtube", label: "YouTube" },
            { value: "varias", label: "Mais de uma" },
            { value: "nenhuma", label: "Nenhuma preferência" },
          ],
        },
      ],
    },
    {
      id: "ideia",
      title: "O vídeo",
      description: "O que você quer ver na tela.",
      fields: [
        {
          id: "referencias",
          label: "Tem referência de como gostaria que fosse o vídeo?",
          hint: "Links, marcas ou um vídeo que você admira.",
          type: "textarea",
          placeholder: "Cole links ou descreva o que gostou",
        },
        {
          id: "com_suas_palavras",
          label: "Fale com suas palavras o que você gostaria de ter no vídeo",
          type: "textarea",
          required: true,
          placeholder: "Produto, mensagem, tom, o que não pode faltar",
        },
      ],
    },
    {
      id: "empresa",
      title: "A empresa",
      description: "Um resumo curto para o vídeo nascer no tom certo.",
      fields: [
        {
          id: "resumo_empresa",
          label: "Resumo breve sobre a empresa",
          type: "textarea",
          required: true,
          placeholder: "O que vocês fazem e para quem",
        },
        {
          id: "vibe",
          label: "Qual é a vibe da empresa?",
          type: "select",
          required: true,
          options: [
            { value: "seria", label: "Mais séria" },
            { value: "descontraida", label: "Descontraída" },
            { value: "tecnica", label: "Técnica" },
            { value: "premium", label: "Premium" },
            { value: "proxima", label: "Próxima e acessível" },
          ],
        },
      ],
    },
  ],
} as const satisfies BriefingConfig;
