import Link from "next/link";

import { FooterBitcoinButton } from "@/components/FooterBitcoinButton";
import { FooterSocialsCard } from "@/components/FooterSocialsCard";
import { site } from "@/content/site";

const footerNav = [
  { label: "Início", href: "/" },
  { label: "Serviços", href: "#servicos" },
  { label: "Portfólio", href: "#portfolio" },
  { label: "Benefícios", href: "#beneficios" },
  { label: "Websites e Preço", href: "/websiteseprecos" },
  { label: "Pacotes Atômicos", href: "/pacotesatomicos" },
  { label: "Planos", href: "/apresentacao" },
  { label: "Briefing Sites", href: "/briefing-sites" },
  { label: "Briefing Sistemas", href: "/briefing-sistem" },
  { label: "Briefing ID Visual", href: "/briefing-idvisual" },
] as const;

export function SiteFooter() {
  return (
    <footer className="relative z-[1] border-t border-white/[0.08] bg-black/40 px-4 py-12 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-md space-y-3">
          <p className="text-sm font-medium text-white">{site.footer.tagline}</p>
          <nav
            className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-zinc-500"
            aria-label="Rodapé"
          >
            {footerNav.map((item, i) => (
              <span key={item.href} className="contents">
                {i > 0 ? <span className="text-zinc-700">·</span> : null}
                <Link href={item.href} className="hover:text-zinc-300">
                  {item.label}
                </Link>
              </span>
            ))}
          </nav>
        </div>

        <div className="flex flex-col items-start gap-4 text-sm md:items-end">
          <FooterSocialsCard />
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-6xl flex-col gap-4 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <p className="text-sm font-medium text-zinc-300">
            Aceitamos bitcoin e Cripto
          </p>
          <FooterBitcoinButton />
        </div>
        <p className="text-xs text-zinc-600">{site.footer.legal}</p>
      </div>
    </footer>
  );
}
