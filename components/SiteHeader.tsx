"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useState } from "react";

import { HeaderContactCta } from "@/components/HeaderContactCta";
import { cn } from "@/lib/cn";
import { site } from "@/content/site";

const nav = [
  { label: "Serviços", href: "/#servicos" },
  { label: "Portfólio", href: "/#portfolio" },
  { label: "Benefícios", href: "/#beneficios" },
  { label: "Sobre nós", href: "/#para-quem" },
] as const;

function LogoLink({ className }: { className?: string }) {
  return (
    <Link
      href="/#topo"
      className={cn(
        "shrink-0 text-lg font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:text-[var(--gobime-neon)] sm:text-xl",
        className
      )}
    >
      GOBIME
    </Link>
  );
}

export function SiteHeader({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("");
  const panelId = useId();

  useEffect(() => {
    const read = () =>
      setHash(typeof window !== "undefined" ? window.location.hash : "");
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const close = useCallback(() => setOpen(false), []);

  const linkClass = (href: string) =>
    cn(
      "whitespace-nowrap text-sm transition-colors",
      hash === href
        ? "font-medium text-[var(--gobime-neon)]"
        : "text-zinc-300 hover:text-white"
    );

  return (
    <>
      <header
        className={cn(
          "relative z-[40] w-full border-b border-white/[0.06] bg-black/25 backdrop-blur-md",
          className
        )}
      >
        {/* Mobile: logo à esquerda, menu sanduíche à direita */}
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 md:hidden">
          <LogoLink className="min-w-0" />
          <button
            type="button"
            className="flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] text-white touch-manipulation"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              <span className="text-xl font-light leading-none" aria-hidden>
                ×
              </span>
            ) : (
              <>
                <span className="block h-0.5 w-5 rounded-full bg-white" />
                <span className="block h-0.5 w-5 rounded-full bg-white" />
                <span className="block h-0.5 w-5 rounded-full bg-white" />
              </>
            )}
          </button>
        </div>

        {/* Desktop: logo | nav | Contato */}
        <div className="mx-auto hidden max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-6 px-4 py-3 sm:px-6 md:grid">
          <div className="justify-self-start">
            <LogoLink />
          </div>
          <nav
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 md:gap-8"
            aria-label="Principal"
          >
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={linkClass(item.href)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="justify-self-end">
            <HeaderContactCta href={site.links.contact} />
          </div>
        </div>
      </header>

      {open ? (
        <div
          className="fixed inset-0 z-[50] md:hidden"
          role="presentation"
          onClick={close}
        >
          <div
            id={panelId}
            className="absolute right-0 top-0 flex h-full w-[min(100%,320px)] flex-col border-l border-white/10 bg-black/90 px-5 pb-8 pt-20 shadow-2xl backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            onClick={(e) => e.stopPropagation()}
          >
            <nav className="flex flex-col gap-1" aria-label="Principal">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3 py-3 text-base transition-colors",
                    hash === item.href
                      ? "bg-white/10 font-medium text-[var(--gobime-neon)]"
                      : "text-zinc-200 hover:bg-white/5 hover:text-white"
                  )}
                  onClick={close}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-8">
              <HeaderContactCta
                href={site.links.contact}
                fullWidth
                onClick={close}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
