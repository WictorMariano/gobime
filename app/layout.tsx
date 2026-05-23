import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gobime — Alquimia digital para sua marca",
  description:
    "Sites que vendem, vídeos que param o scroll e anúncios que trazem cliente de verdade. Gobime transforma ideias em presença digital que funciona.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <body
        className="min-h-full bg-black text-zinc-100"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
