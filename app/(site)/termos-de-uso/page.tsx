import type { Metadata } from "next";
import { SiteHeader } from "@/site/components/SiteHeader";
import { SiteFooter } from "@/site/components/SiteFooter";
import { site } from "@/site/content/site";

export const metadata: Metadata = {
  title: "Termos de uso | Gobime",
  description:
    "Condições de uso do site da Gobime, dos briefings e do contato comercial.",
};

export default function TermosDeUsoPage() {
  return (
    <div className="r-public-page">
      <SiteHeader />
      <main className="r-container r-page-main r-legal">
        <p className="r-page-label">Legal</p>
        <h1>Termos de uso</h1>
        <p>
          Ao usar o site da Gobime (CNPJ {site.footer.cnpj}), você concorda com estas condições.
          O site apresenta serviços, portfólio e caminhos de contato. Um briefing não é um
          contrato de entrega até haver proposta aceita.
        </p>
        <h2>Uso do conteúdo</h2>
        <p>
          Textos, imagens, vídeos e marcas exibidos aqui pertencem à Gobime ou aos clientes
          citados. Não copie o material para uso comercial sem autorização.
        </p>
        <h2>Briefings e propostas</h2>
        <p>
          As respostas do briefing servem para entender o projeto. Valores, prazos e escopo
          só valem depois de alinhamento escrito. Preços públicos são faixas de referência.
        </p>
        <h2>Contato</h2>
        <p>
          Dúvidas: <a href={`mailto:${site.links.email}`}>{site.links.email}</a> ou{" "}
          <a href={site.links.contact} target="_blank" rel="noopener noreferrer">WhatsApp</a>.
        </p>
        <p>Última atualização: outubro de 2026.</p>
      </main>
      <SiteFooter />
    </div>
  );
}
