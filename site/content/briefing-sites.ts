import {
  briefingUiDefaults,
  type BriefingConfig,
} from "@/site/content/briefing";

export const briefingSitesConfig = {
  id: "sites",
  storageKey: "gobime-briefing-sites-v1",
  whatsappTitle: "Briefing Gobime: Sites",
  whatsappIntro:
    "Olá, vim pelo site da Gobime e enviei meu briefing de site/landing/loja:\n\n",
  copy: {
    ...briefingUiDefaults,
    title: "Briefing de sites",
    subtitle:
      "Para landing page, site institucional ou loja virtual. Quanto mais claro o briefing, mais rápida e certeira fica a proposta.",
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
          placeholder: "Como a marca se chama",
        },
      ],
    },
    {
      id: "tipo-projeto",
      title: "Tipo de projeto",
      description: "Qual presença digital você precisa agora.",
      fields: [
        {
          id: "tipo_site",
          label: "Qual tipo de site você quer criar?",
          type: "select",
          required: true,
          options: [
            { value: "landing", label: "Landing page" },
            { value: "institucional", label: "Site institucional" },
            { value: "loja", label: "Loja virtual" },
            {
              value: "nao-sei",
              label: "Ainda não sei. Quero orientação da Gobime",
            },
          ],
        },
        {
          id: "objetivo_site",
          label: "Qual é o objetivo principal deste site?",
          hint: "Ex.: gerar leads, vender online, fortalecer a marca, lançar oferta",
          type: "textarea",
          required: true,
          placeholder: "O resultado nº 1 que o site precisa entregar",
        },
        {
          id: "paginas_secoes",
          label: "Quais páginas ou seções você imagina ter?",
          hint: "Ex.: home, sobre, serviços, portfólio, blog, checkout, obrigado",
          type: "textarea",
          placeholder: "Liste o que for essencial",
        },
      ],
    },
    {
      id: "produtos",
      title: "Produtos / Serviços",
      description: "O que você vende e por que isso importa no site.",
      fields: [
        {
          id: "produtos_principais",
          label: "Quais são os principais produtos/serviços do seu negócio?",
          type: "textarea",
          required: true,
          placeholder: "Liste o que você oferece",
        },
        {
          id: "produtos_descricao",
          label: "Descreva os principais produtos/serviços em um parágrafo",
          type: "textarea",
          required: true,
          placeholder: "Conte com mais detalhes o que é entregue",
        },
        {
          id: "problema_resolvido",
          label:
            "Qual problema ou necessidade do cliente este produto/serviço resolve?",
          type: "textarea",
          required: true,
          placeholder: "A dor que o cliente quer resolver",
        },
        {
          id: "beneficios",
          label: "Quais são os principais benefícios que ele oferece?",
          type: "textarea",
          required: true,
          placeholder: "Resultados e vantagens para o cliente",
        },
        {
          id: "diferencial_unico",
          label:
            "Existe algum recurso ou característica única que deve ser destacada no site?",
          type: "textarea",
          placeholder: "O que só vocês têm",
        },
      ],
    },
    {
      id: "publico",
      title: "Público-alvo",
      description: "Para quem o site precisa falar.",
      fields: [
        {
          id: "publico_principal",
          label: "Quem é o público-alvo principal?",
          hint: "Idade, localização, profissão, interesses, comportamento de compra",
          type: "textarea",
          required: true,
          placeholder: "Descreva o cliente ideal",
        },
        {
          id: "publico_secundario",
          label: "Existe um público secundário que também deseja alcançar?",
          type: "textarea",
          placeholder: "Opcional",
        },
        {
          id: "dores",
          label: "Quais são as maiores dores/desafios do seu público-alvo?",
          type: "textarea",
          required: true,
          placeholder: "O que trava ou incomoda esse público",
        },
        {
          id: "valoriza",
          label:
            "O que seu público-alvo espera ou valoriza em produtos/serviços como estes?",
          type: "textarea",
          required: true,
          placeholder: "O que pesa na decisão de compra",
        },
        {
          id: "onde_busca",
          label:
            "Onde seu público-alvo busca informações sobre produtos/serviços similares?",
          type: "textarea",
          placeholder: "Google, Instagram, indicação, eventos…",
        },
      ],
    },
    {
      id: "concorrencia",
      title: "Concorrência",
      description: "Como o mercado se compara a você.",
      fields: [
        {
          id: "concorrentes",
          label: "Quem são os seus principais concorrentes?",
          type: "textarea",
          required: true,
          placeholder: "Marcas ou empresas que disputam o mesmo cliente",
        },
        {
          id: "sites_concorrentes",
          label: "Quais sites de concorrentes ou referências você admira?",
          type: "textarea",
          placeholder: "Links ou nomes de marcas",
        },
        {
          id: "destaque_vs_concorrencia",
          label: "O que destaca o seu produto/serviço em relação à concorrência?",
          type: "textarea",
          required: true,
          placeholder: "Seu diferencial competitivo",
        },
      ],
    },
    {
      id: "posicionamento",
      title: "Posicionamento",
      description: "A mensagem e a personalidade da marca no site.",
      fields: [
        {
          id: "atributo_mensagem",
          label:
            "Qual é o principal atributo ou mensagem que deseja associar à marca?",
          type: "textarea",
          required: true,
          placeholder: "A ideia central que o site deve transmitir",
        },
        {
          id: "tres_palavras",
          label:
            "Se a marca fosse uma pessoa, como você a descreveria em 3 palavras?",
          type: "text",
          required: true,
          placeholder: "Ex.: clara, confiável, ousada",
        },
        {
          id: "slogan",
          label:
            "Existe algum slogan, frase ou termo-chave que já usa ou gostaria de usar?",
          type: "text",
          placeholder: "Slogan ou frase-chave",
        },
        {
          id: "tom_voz",
          label: "Qual é o tom de voz da comunicação no site?",
          hint: "Formal, descontraído, técnico, motivador, etc.",
          type: "textarea",
          required: true,
          placeholder: "Como a marca deve soar",
        },
      ],
    },
    {
      id: "conversao",
      title: "Conversão & jornada",
      description: "Como o visitante deve agir no site.",
      fields: [
        {
          id: "acao_principal",
          label: "Qual ação principal o visitante deve tomar no site?",
          hint: "Ex.: chamar no WhatsApp, preencher formulário, comprar, agendar",
          type: "textarea",
          required: true,
          placeholder: "CTA principal",
        },
        {
          id: "como_compra",
          label: "Como os clientes acessam ou compram hoje?",
          type: "textarea",
          required: true,
          placeholder: "WhatsApp, loja física, outro site…",
        },
        {
          id: "etapas_compra",
          label:
            "Existem etapas no processo de compra que precisam aparecer no site?",
          type: "textarea",
          placeholder: "Ex.: escolha → formulário → confirmação",
        },
        {
          id: "oferta_especial",
          label: "Existe uma oferta ou condição especial para destacar?",
          hint: "Descontos, combos, bônus, frete, lotes",
          type: "textarea",
          placeholder: "Opcional",
        },
      ],
    },
    {
      id: "conteudo",
      title: "Conteúdo & materiais",
      description: "O que já existe para montar o site.",
      fields: [
        {
          id: "materiais",
          label: "Quais materiais você já tem?",
          hint: "Logo, fotos, textos, vídeos, identidade visual, domínio",
          type: "textarea",
          placeholder: "Liste o que já está pronto",
        },
        {
          id: "referencias",
          label: "Há referências visuais ou sites que você admira?",
          type: "textarea",
          placeholder: "Links e o que gostou em cada um",
        },
        {
          id: "nao_fazer",
          label: "Existe algo que não deve ser feito ou mencionado no site?",
          type: "textarea",
          placeholder: "Temas, cores, promessas ou abordagens a evitar",
        },
      ],
    },
    {
      id: "prazo",
      title: "Prazo & extras",
      description: "Datas e informações finais.",
      fields: [
        {
          id: "prazo",
          label: "Há alguma data importante ou prazo final?",
          type: "textarea",
          placeholder: "Lançamento, campanha, evento…",
        },
        {
          id: "algo_mais",
          label: "Algo mais que a gente precisa saber para entender o projeto?",
          type: "textarea",
          placeholder: "Contexto extra",
        },
        {
          id: "papel_aprovacao",
          label: "Qual será o seu papel no processo de aprovação?",
          type: "textarea",
          placeholder: "Como você quer participar das aprovações",
        },
      ],
    },
  ],
} as const satisfies BriefingConfig;
