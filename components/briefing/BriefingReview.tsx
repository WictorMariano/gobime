"use client";

import { Check, Copy, MessageCircle } from "lucide-react";
import { useState } from "react";

import { formatSelectAnswer } from "@/content/briefing";
import type { BriefingAnswers, BriefingConfig } from "@/content/briefing";
import {
  buildBriefingWhatsAppUrl,
  formatBriefingText,
} from "@/lib/briefing-whatsapp";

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
  const whatsappUrl = buildBriefingWhatsAppUrl(config, answers);
  const text = formatBriefingText(config, answers);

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
          const filled = step.fields.filter((field) => answers[field.id]?.trim());
          if (filled.length === 0) return null;
          return (
            <section
              key={step.id}
              className="rounded-2xl border border-white/[0.09] bg-zinc-950/70 p-5 backdrop-blur-md sm:p-6"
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

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--gobime-neon)]/45 bg-[var(--gobime-neon)]/15 px-6 py-3 text-sm font-semibold text-[var(--gobime-neon)] transition hover:bg-[var(--gobime-neon)]/25"
        >
          <MessageCircle className="h-4 w-4" />
          {config.copy.whatsappCta}
        </a>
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
          className="text-zinc-500 underline-offset-2 transition hover:text-zinc-300 hover:underline"
        >
          {config.copy.backLabel}
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="text-zinc-500 underline-offset-2 transition hover:text-zinc-300 hover:underline"
        >
          {config.copy.restartLabel}
        </button>
      </div>
    </div>
  );
}
