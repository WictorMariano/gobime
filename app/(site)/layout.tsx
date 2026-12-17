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
import { site } from '@/site/content/site';

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Gobime',
  url: site.links.site,
  email: site.links.email,
  taxID: site.footer.cnpj,
  sameAs: [site.links.instagram, site.links.youtube, site.links.tiktok, site.links.behance].filter(
    (url) => url && url !== '#',
  ),
};

export const metadata: Metadata = {
  metadataBase: new URL('https://gobime.pro'),
  icons: { icon: '/brand/gobime-dark.png', apple: '/brand/gobime-dark.png' },
  title: {
    default: 'Gobime. Alquimia digital para sua marca',
    template: '%s',
  },
  description:
    'Sites que vendem, vídeos que param o scroll e anúncios que trazem cliente de verdade. Gobime transforma ideias em presença digital que funciona.',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Gobime',
    title: 'Gobime. Alquimia digital para sua marca',
    description:
      'Sites, sistemas, vídeos comerciais e consultoria de IA para empresas que querem o próximo passo no digital.',
  },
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <PublicTheme>{children}</PublicTheme>
      </body>
    </html>
  );
}
