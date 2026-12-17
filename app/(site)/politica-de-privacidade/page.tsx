import type { Metadata } from "next";
import { SiteHeader } from "@/site/components/SiteHeader";
import { SiteFooter } from "@/site/components/SiteFooter";
import { site } from "@/site/content/site";

export const metadata: Metadata = {
  title: "Política de privacidade | Gobime",
  description:
    "Como a Gobime trata dados pessoais coletados no site, nos briefings e no contato comercial.",
};

export default function PoliticaDePrivacidadePage() {
  return (
    <div className="r-public-page">
      <SiteHeader />
      <main className="r-container r-page-main r-legal">
        <p className="r-page-label">Legal</p>
        <h1>Política de privacidade</h1>
        <p>
          A Gobime (CNPJ {site.footer.cnpj}) trata dados pessoais para atender pedidos, responder
          briefings e melhorar o site. Esta página explica o que coletamos e por quê.
        </p>
        <h2>Quais dados coletamos</h2>
        <p>
          No briefing e no contato, pedimos nome, e-mail, WhatsApp e informações do projeto.
          O site também pode guardar preferência de tema, consentimento de cookies e dados
          técnicos básicos de navegação.
        </p>
        <h2>Como usamos</h2>
        <p>
          Usamos os dados para analisar o pedido, retornar o contato, emitir proposta e
          operar o site. Não vendemos lista de clientes.
        </p>
        <h2>Com quem compartilhamos</h2>
        <p>
          Dados podem passar por ferramentas de hospedagem, e-mail e WhatsApp necessárias
          para o atendimento. Acesso interno fica restrito à administração da Gobime.
        </p>
        <h2>Seus direitos</h2>
        <p>
          Você pode pedir acesso, correção ou exclusão dos dados. Escreva para{" "}
          <a href={`mailto:${site.links.email}`}>{site.links.email}</a> ou fale no{" "}
          <a href={site.links.contact} target="_blank" rel="noopener noreferrer">WhatsApp</a>.
        </p>
        <p>Última atualização: outubro de 2026.</p>
      </main>
      <SiteFooter />
    </div>
  );
}
