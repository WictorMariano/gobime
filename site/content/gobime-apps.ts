export const gobimeApps = {
  title: "Plataformas e apps prontos para o seu negócio.",
  intro:
    "Sistemas e aplicativos da Gobime para rotinas reais: beleza, atendimento comercial, gastronomia, conteúdo e o setor automotivo. Você contrata a solução pronta, personaliza o que precisar ou pede um sistema do zero.",
  items: [
    {
      id: "clickepico",
      name: "Click Épico",
      category: "Beleza e estética",
      description: "Sistema para salão de beleza, barbearias, studios e clínicas de estética.",
      summary:
        "Sistema de atendimento e agenda para negócios de beleza: barbearias, salões, clínicas de estética e estúdios de sobrancelha e unhas. Organiza horários, clientes e serviços em um só lugar, para a equipe atender melhor e perder menos tempo com tarefas manuais.",
      href: "https://clickepico.site",
      image: "/images/apps-gobime/click-epico.png",
      status: "Disponível",
    },
    {
      id: "teseu",
      name: "Teseu.space",
      category: "Comercial e atendimento",
      description: "Gestão de atendimento para o seu time comercial, com IA integrada.",
      summary:
        "Central de atendimento para o time comercial, com IA integrada. Reúne conversas e oportunidades e permite automatizar várias etapas do comercial, do primeiro contato ao acompanhamento.",
      href: "https://teseu.space",
      image: "/images/apps-gobime/teseu-space.png",
      status: "Disponível",
    },
    {
      id: "ordemflux",
      name: "Ordem Flux",
      category: "Gastronomia e delivery",
      description: "Plataforma de pedidos online para restaurantes, delivery e negócios gastronômicos.",
      summary:
        "Sistema de pedidos online para restaurantes, negócios locais e delivery. O cliente monta o pedido em um cardápio digital, e o pedido chega organizado direto no WhatsApp do estabelecimento.",
      href: "https://wa.me/5581983398018?text=Ol%C3%A1%2C%20quero%20conhecer%20o%20Ordem%20Flux.",
      image: "/images/apps-gobime/ordem-flux.png",
      status: "Disponível",
    },
    {
      id: "baseepica",
      name: "Base Épica",
      category: "Conteúdo e IA",
      description: "Sistema de criação de conteúdo automatizado com inteligência artificial.",
      summary:
        "Hub de criação de conteúdo com IA: posts para Instagram, vídeos, imagens e melhoria de fotos do negócio, para manter uma presença ativa sem depender de produzir tudo do zero.",
      href: "https://wa.me/5581983398018?text=Ol%C3%A1%2C%20quero%20conhecer%20a%20Base%20%C3%89pica.",
      image: "/images/apps-gobime/base-epica.png",
      status: "Disponível",
    },
    {
      id: "automotors",
      name: "AutoMotors Bazar",
      category: "Automotivo",
      description: "Plataforma para concessionárias e negócios automotivos, com catálogo de veículos.",
      summary:
        "Plataforma de catálogo para concessionárias. O dono da loja monta o site de catálogo com os veículos disponíveis e deixa tudo acessível para a clientela, online.",
      href: "https://wa.me/5581983398018?text=Ol%C3%A1%2C%20quero%20conhecer%20o%20AutoMotors%20Bazar.",
      image: "/images/apps-gobime/automotors-bazar.png",
      status: "Disponível",
    },
    {
      id: "promeika",
      name: "ProMeka",
      category: "Oficinas mecânicas",
      description: "Sistema de gestão para oficinas e mecânicos autônomos.",
      summary: "Sistema de gestão para oficinas e mecânicos autônomos. Em desenvolvimento.",
      href: "",
      image: "/images/apps-gobime/promeika.png",
      status: "Em breve",
    },
  ],
} as const;

export type GobimeApp = (typeof gobimeApps.items)[number];
