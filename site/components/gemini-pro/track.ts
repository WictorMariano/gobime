type OfferEvent = "view_offer" | "begin_checkout";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function trackGeminiProEvent(event: OfferEvent, extra: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event,
    offer: "gemini-pro-18-meses",
    value: 98,
    currency: "BRL",
    ...extra,
  });
}
