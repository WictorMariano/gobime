export type VideoFormat = "vertical" | "horizontal";

export type VideoExample = {
  id: string;
  client: string;
  title: string;
  format: VideoFormat;
  src: string;
};

export const videoExamples: VideoExample[] = [
  {
    id: "loovi",
    client: "Loovi",
    title: "Vídeo comercial vertical",
    format: "vertical",
    src: "/videos/verticais/loovi.mp4",
  },
  {
    id: "nike-shok",
    client: "Nike",
    title: "Vídeo comercial vertical",
    format: "vertical",
    src: "/videos/verticais/nike-shok.mp4",
  },
  {
    id: "redbull",
    client: "Red Bull",
    title: "Vídeo comercial vertical",
    format: "vertical",
    src: "/videos/verticais/redbull.mp4",
  },
  {
    id: "c6-bank",
    client: "C6 Bank",
    title: "Vídeo comercial horizontal",
    format: "horizontal",
    src: "/videos/horizontais/c6-bank.mp4",
  },
  {
    id: "mercado-livre",
    client: "Mercado Livre",
    title: "Vídeo comercial horizontal",
    format: "horizontal",
    src: "/videos/horizontais/mercado-livre.mp4",
  },
];

export const verticalVideos = videoExamples.filter((item) => item.format === "vertical");
export const horizontalVideos = videoExamples.filter((item) => item.format === "horizontal");

export const videosPage = {
  label: "Vídeos comerciais",
  title: "Portfólio de vídeos.",
  description:
    "A Gobime cria vídeos com motion graphic e motion design para atrair e converter. Inteligência artificial, After Effects, Premiere Pro e CapCut entram no processo. Em breve também fazemos vídeo para redes sociais. Hoje o que você vê aqui são comerciais verticais e horizontais feitos para outras empresas.",
  ctaPrimary: "Ver exemplos",
  ctaSecondary: "Pedir orçamento",
  whatsapp:
    "https://wa.me/5581983398018?text=Ol%C3%A1%2C%20vim%20pelo%20site%20da%20Gobime%20e%20quero%20um%20or%C3%A7amento%20para%20v%C3%ADdeo%20comercial",
  processTitle: "Como a gente produz.",
  processLead: "Do briefing à entrega, o vídeo sai completo: imagem, voz, texto e movimento.",
  process: [
    {
      title: "Motion graphic e motion design",
      text: "A peça ganha ritmo, composição e movimento pensados para a marca, não um template genérico.",
    },
    {
      title: "Inteligência artificial",
      text: "Usamos IA para acelerar ideias, variações e etapas de produção sem perder o controle criativo.",
    },
    {
      title: "After Effects, Premiere Pro e CapCut",
      text: "A ferramenta muda conforme o formato e o prazo. O que não muda é o acabamento.",
    },
    {
      title: "Assets próprios",
      text: "Criamos os elementos do vídeo. Ícones, cenários, tipografia em movimento e peças que a marca passa a ter.",
    },
    {
      title: "Dublagem, legenda e animação",
      text: "Voz, texto na tela e animação entram juntos para a mensagem ser entendida com o som ligado ou mudo.",
    },
  ],
  homeChip: "Vídeos comerciais",
  homeTitle: "Vídeos que geram",
  homeAccent: "resultados.",
  homeLead:
    "Produzimos vídeos comerciais no formato ideal para o seu objetivo, com roteiro, captação e edição profissional.",
  homeCta: "Solicitar meu vídeo comercial",
  homeVerticalChip: "Vídeos verticais",
  homeVerticalTitle: "Para redes",
  homeVerticalAccent: "sociais",
  homeVertical:
    "Vídeos no formato vertical para Instagram, TikTok e Reels. Ideais para atrair, engajar e gerar novas oportunidades.",
  homeHorizontalChip: "Vídeos horizontais",
  homeHorizontalTitle: "Para site e",
  homeHorizontalAccent: "campanhas",
  homeHorizontal:
    "Vídeos no formato horizontal para sites, YouTube e campanhas. Ideais para apresentar sua marca e destacar seus diferenciais.",
  watchVideo: "Assistir vídeo",
  watchSound: "Assistir com som",
  examplesTitle: "O que já fizemos para outras empresas.",
  examplesLead:
    "Dois formatos comerciais no ar hoje. Verticais para o celular. Horizontais para site, TV e campanha.",
  verticalTitle: "Vídeos comerciais verticais",
  horizontalTitle: "Vídeos comerciais horizontais",
  closeTitle: "Quer um vídeo nessa linha?",
  closeLead: "Conta o produto, o público e o formato. A gente responde com caminho, prazo e o próximo passo.",
};
