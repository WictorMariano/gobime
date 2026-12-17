'use client';

import { Check, Copy, Mail, MessageCircle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

import { formatSelectAnswer } from '@/site/content/briefing';
import type { BriefingAnswers, BriefingConfig } from '@/site/content/briefing';
import {
  buildBriefingWhatsAppUrl,
  formatBriefingText,
} from '@/site/lib/briefing-whatsapp';
import { site } from '@/site/content/site';

type BriefingReviewProps = {
  config: BriefingConfig;
  answers: BriefingAnswers;
  onBack: () => void;
  onRestart: () => void;
};

export function BriefingReview({
  config,
  answers,
  onBack,
  onRestart,
}: BriefingReviewProps) {
  const [copied, setCopied] = useState(false);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState('');
  const locked = useRef(false);
  const pending = useRef<{ id: string; signature: string } | null>(null);
  const signature = JSON.stringify(answers);
  const receiptKey = config.storageKey + '-receipt';
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(receiptKey) || 'null');
      if (saved?.signature === signature) {
        pending.current = saved;
        if (saved.received) setReceipt(saved.id);
      }
    } catch {}
  }, [receiptKey, signature]);
  const whatsappUrl = buildBriefingWhatsAppUrl(config, answers);
  const text = formatBriefingText(config, answers);

  async function sendBriefing() {
    if (locked.current || !consent || receipt) return;
    locked.current = true;
    setSending(true);
    setError('');
    try {
      const attempt =
        pending.current?.signature === signature
          ? pending.current
          : { id: crypto.randomUUID(), signature };
      pending.current = attempt;
      try {
        localStorage.setItem(receiptKey, JSON.stringify(attempt));
      } catch {}
      const response = await fetch('/api/briefings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: attempt.id,
          kind: config.id,
          answers,
          consent,
          website,
        }),
        signal: AbortSignal.timeout(30000),
      });
      const data = (await response.json()) as { id: string; error?: string };
      if (!response.ok)
        throw new Error(data.error || 'Não foi possível enviar.');
      setReceipt(data.id);
      try {
        localStorage.setItem(
          receiptKey,
          JSON.stringify({ ...attempt, received: true }),
        );
        localStorage.removeItem(config.storageKey);
      } catch {}
    } catch (error) {
      setError(
        error instanceof Error && error.name !== 'TimeoutError'
          ? error.message
          : 'A conexão falhou. Suas respostas foram mantidas; tente enviar novamente.',
      );
    } finally {
      locked.current = false;
      setSending(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.04em] text-white sm:text-3xl">
          {config.copy.reviewTitle}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
          {config.copy.reviewSubtitle}
        </p>
      </div>

      <div className="space-y-4">
        {config.steps.map((step) => {
          const filled = step.fields.filter((field) =>
            answers[field.id]?.trim(),
          );
          if (filled.length === 0) return null;
          return (
            <section
              key={step.id}
              className="rounded-2xl border border-white/[0.09] bg-[#101a16]/70 p-5 backdrop-blur-md sm:p-6"
            >
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--gobime-neon)]">
                {step.title}
              </h3>
              <dl className="mt-4 space-y-4">
                {filled.map((field) => (
                  <div key={field.id}>
                    <dt className="text-sm font-medium text-zinc-200">
                      {field.label}
                    </dt>
                    <dd className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-zinc-400">
                      {formatSelectAnswer(field, answers[field.id])}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
      </div>

      <section className="rounded-2xl border border-[var(--gobime-neon)]/30 bg-[#101a16] p-6">
        {receipt ? (
          <div role="status" className="space-y-3 text-center">
            <Check className="mx-auto h-8 w-8 text-[var(--gobime-neon)]" />
            <h3 className="text-xl font-semibold text-white">
              Briefing recebido!
            </h3>
            <p className="text-zinc-300">
              A equipe Gobime vai analisar suas respostas e entrar em contato.
            </p>
            <p className="break-all text-sm text-zinc-400">
              Protocolo: {receipt}
            </p>
            <p className="text-sm text-zinc-400">
              Fale direto com a Gobime pelo WhatsApp ou pelo e-mail{" "}
              <a className="text-[var(--gobime-neon)] underline-offset-2 hover:underline" href={`mailto:${site.links.email}`}>
                {site.links.email}
              </a>
              .
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <label className="flex items-start gap-3 text-sm leading-relaxed text-zinc-300">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                className="mt-1 h-4 w-4 shrink-0"
              />
              Autorizo a Gobime a usar estas respostas e meus dados de contato
              para analisar o projeto e retornar sobre minha solicitação. O
              briefing será acessível somente à administração da Gobime.
            </label>
            <div className="hidden" aria-hidden="true">
              <label>
                Seu website de confirmação
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </label>
            </div>
            {error && (
              <p role="alert" className="text-sm text-red-300">
                {error}
              </p>
            )}
            <button
              type="button"
              onClick={() => void sendBriefing()}
              disabled={sending || !consent}
              className="min-h-12 w-full rounded-xl bg-[var(--gobime-neon)] px-6 py-3 font-semibold text-black transition disabled:opacity-40"
            >
              {sending ? 'Enviando briefing…' : 'Enviar briefing para a Gobime'}
            </button>
          </div>
        )}
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
        {receipt && (
          <>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--gobime-neon)]/45 bg-[var(--gobime-neon)]/15 px-6 py-3 text-sm font-semibold text-[var(--gobime-neon)] transition hover:bg-[var(--gobime-neon)]/25"
            >
              <MessageCircle className="h-4 w-4" />
              Conversar no WhatsApp
            </a>
            <a
              href={`mailto:${site.links.email}`}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-zinc-100 transition hover:border-white/25 hover:bg-white/[0.07]"
            >
              <Mail className="h-4 w-4" />
              Enviar e-mail
            </a>
          </>
        )}
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-zinc-100 transition hover:border-white/25 hover:bg-white/[0.07]"
        >
          {copied ? (
            <Check className="h-4 w-4 text-[var(--gobime-neon)]" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          {copied ? config.copy.copiedLabel : config.copy.copyCta}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
        <button
          type="button"
          onClick={onBack}
          disabled={sending || Boolean(receipt)}
          className="text-zinc-500 underline-offset-2 transition hover:text-zinc-300 hover:underline"
        >
          {config.copy.backLabel}
        </button>
        <button
          type="button"
          disabled={sending}
          onClick={() => {
            try {
              localStorage.removeItem(receiptKey);
            } catch {}
            onRestart();
          }}
          className="text-zinc-500 underline-offset-2 transition hover:text-zinc-300 hover:underline"
        >
          {config.copy.restartLabel}
        </button>
      </div>
    </div>
  );
}
