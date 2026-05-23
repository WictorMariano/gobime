import Link from "next/link";

import { FooterSocialsCard } from "@/components/FooterSocialsCard";
import { site } from "@/content/site";

const footerNav = [
  { label: "Serviços", href: "#servicos" },
  { label: "Portfólio", href: "#portfolio" },
  { label: "Benefícios", href: "#beneficios" },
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
        <div className="flex flex-col items-start gap-4 text-sm">
          <FooterSocialsCard />
          <p className="text-xs text-zinc-600">{site.footer.legal}</p>
        </div>
      </div>
    </footer>
  );
}
