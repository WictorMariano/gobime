import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

Object.assign(globalThis, { React });
import assert from "node:assert/strict";
import { after, afterEach, test } from "node:test";
import { GeminiProLandingPage } from "../site/components/gemini-pro/GeminiProLandingPage.tsx";
import { getGeminiProCheckoutHref, geminiProLanding, geminiProOffer } from "../site/content/gemini-pro-18-meses.ts";
import { closeDom } from "./dom-setup.ts";

afterEach(() => {
  cleanup();
});
after(closeDom);

test("a oferta centraliza preço único, prazo e masterclass", () => {
  assert.equal(geminiProOffer.price, "R$ 98,00");
  assert.equal(geminiProOffer.duration, "18 meses");
  assert.equal(getGeminiProCheckoutHref(), "#oferta");
  assert.match(geminiProLanding.hero.title, /Gemini Pro/);
  assert.match(geminiProLanding.masterclass.title, /Aprenda/);
});

test("a landing mostra a oferta, o FAQ e o aviso de elegibilidade", () => {
  render(<GeminiProLandingPage />);
  assert.ok(screen.getAllByText("R$ 98,00").length >= 2);
  assert.ok(screen.getByRole("heading", { name: /Desbloqueie o poder do Gemini Pro/ }));
  assert.ok(screen.getByText(/Masterclass inclusa/));
  assert.ok(screen.getAllByText(/Pagamento único/).length >= 1);
  assert.ok(screen.getByText(/Contas Workspace gerenciadas/));
  assert.ok(screen.getByText(/não representa oficialmente o Google/i));
  fireEvent.click(screen.getByText("O Claude está incluído nessa assinatura?"));
  assert.ok(screen.getByText(/Claude é um produto da Anthropic/));
  fireEvent.click(screen.getByText("O Gemini gera vídeos e imagens sem limites?"));
  assert.ok(screen.getByText(/não a uso ilimitado/i));
});

test("todos os CTAs de compra usam o mesmo destino configurável", () => {
  render(<GeminiProLandingPage />);
  const links = screen.getAllByRole("link").filter((link) => link.getAttribute("data-checkout-source"));
  assert.ok(links.length >= 4);
  for (const link of links) {
    assert.equal(link.getAttribute("href"), getGeminiProCheckoutHref());
  }
});
