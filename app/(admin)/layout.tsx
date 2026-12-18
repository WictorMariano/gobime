import type { Metadata } from 'next';
import '../globals.css';
import '../ux.css';
import '../polish.css';
import '../briefings.css';
import '../workspace.css';
import '../brand.css';
import '../operations.css';
import '../products.css';

export const metadata: Metadata = {
  title: 'Gobime. Seu negócio em movimento',
  description: 'Sua central de clientes, prospecção, projetos e finanças.',
  icons: { icon: '/brand/gobime-light.png', apple: '/brand/gobime-light.png' },
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="crm-root" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.classList.toggle('dark',localStorage.getItem('gobime.theme')==='dark')}catch(e){}",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
