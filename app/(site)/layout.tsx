import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';

import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

import '../brand.css';
import '../../site/styles/premium.css';
import '../../site/styles/redesign.css';
import { PublicTheme } from '@/site/components/PublicTheme';

export const metadata: Metadata = {
  icons: { icon: '/brand/gobime-dark.png', apple: '/brand/gobime-dark.png' },
  title: 'Gobime — Alquimia digital para sua marca',
  description:
    'Sites que vendem, vídeos que param o scroll e anúncios que trazem cliente de verdade. Gobime transforma ideias em presença digital que funciona.',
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
      <body className="min-h-full" suppressHydrationWarning>
        <PublicTheme>{children}</PublicTheme>
      </body>
    </html>
  );
}
