import type { Metadata } from "next";

import { GeminiProLandingPage } from "@/site/components/gemini-pro/GeminiProLandingPage";
import { geminiProLanding, geminiProOffer } from "@/site/content/gemini-pro-18-meses";

export const metadata: Metadata = {
  title: geminiProLanding.meta.title,
  description: geminiProLanding.meta.description,
  robots: { index: true, follow: true },
  openGraph: {
    title: geminiProLanding.meta.title,
    description: geminiProLanding.meta.description,
    url: geminiProOffer.slug,
    type: "website",
    locale: "pt_BR",
    images: [{ url: geminiProLanding.meta.ogImage, width: 1200, height: 630, alt: "Gemini Pro + Masterclass" }],
  },
  twitter: {
    card: "summary_large_image",
    title: geminiProLanding.meta.title,
    description: geminiProLanding.meta.description,
    images: [geminiProLanding.meta.ogImage],
  },
};

export default function GeminiPro18MesesPage() {
  return <GeminiProLandingPage />;
}
