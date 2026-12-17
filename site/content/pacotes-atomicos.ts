import { pacotesParceirosPage } from "@/site/content/pacotes-parceiros";

function formatBRL(value: number) {
  return `R$ ${value.toLocaleString("pt-BR")}`;
}

function increaseBRLPrice(price: string) {
  const hasPlusSuffix = price.trim().endsWith("+");
  const matches = [...price.matchAll(/\d[\d.]*/g)];
  if (matches.length === 0) return price;

  const numbers = matches.map((m) => Number(m[0].replace(/\./g, "")));
  const updated = numbers.map((n) => Math.round(n * 1.4));

  if (updated.length === 1) {
    return `${formatBRL(updated[0])}${hasPlusSuffix ? "+" : ""}`;
  }

  return `${formatBRL(updated[0])} ~ ${formatBRL(updated[1])}${hasPlusSuffix ? "+" : ""}`;
}

const packages = pacotesParceirosPage.packages
  .filter((pkg) => pkg.name !== "Estrutura High Ticket")
  .map((pkg) => ({
    ...pkg,
    price: increaseBRLPrice(pkg.price),
  }));

export const pacotesAtomicosPage = {
  ...pacotesParceirosPage,
  title: "GOBIME — Pacotes Atômicos para Clientes Finais",
  intro:
    "Estruturas de funis completas de conversão para clientes finais, com estratégia AOV (Valor Médio por Pedido), execução técnica e foco em performance comercial.",
  packages,
} as const;
