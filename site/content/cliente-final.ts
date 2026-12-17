import { parceirosPage } from "@/site/content/parceiros";

function formatBRL(value: number) {
  return `R$ ${value.toLocaleString("pt-BR")}`;
}

function increaseBRLPrice(price: string) {
  const matches = [...price.matchAll(/\d[\d.]*/g)];
  if (matches.length === 0) return price;

  const numbers = matches.map((m) => Number(m[0].replace(/\./g, "")));
  const updated = numbers.map((n) => Math.round(n * 1.4));

  if (updated.length === 1) {
    return formatBRL(updated[0]);
  }

  return `${formatBRL(updated[0])} ~ ${formatBRL(updated[1])}`;
}

const services = parceirosPage.services.map((service) => ({
  ...service,
  price: increaseBRLPrice(service.price),
}));

export const clienteFinalPage = {
  ...parceirosPage,
  title: "GOBIME — Websites e Preços",
  intro:
    "Estruturas digitais criadas para gerar autoridade, acelerar conversão e sustentar crescimento com performance, design e experiência premium.",
  services,
  recurringPlans: {
    title: "Assessoria e Manutenção",
    plans: [
      {
        name: "Essential",
        price: "R$ 97/mês",
        items: [
          "Suporte básico",
          "Pequenas alterações",
          "Backup",
          "Monitoramento básico",
        ],
      },
      {
        name: "Pro",
        price: "R$ 197/mês",
        items: [
          "Até 3 alterações mensais",
          "Prioridade no suporte",
          "Pequenas otimizações",
          "Ajustes visuais",
          "Backup",
          "Acompanhamento do SEO",
        ],
      },
      {
        name: "Epico",
        price: "R$ 497/mês",
        items: [
          "Suporte prioritário",
          "Alterações recorrentes",
          "Melhorias contínuas",
          "Assessoria de Estrutura Tech",
          "Suporte operacional digital",
          "SEO + GEO inclusos",
        ],
      },
    ],
  },
} as const;
