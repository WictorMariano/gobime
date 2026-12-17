"use client";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";

import {
  BriefingFieldInput,
  BriefingProgress,
  isStepValid,
} from "@/site/components/briefing/BriefingShared";
import type { BriefingAnswers, BriefingConfig } from "@/site/content/briefing";
import { cn } from "@/site/lib/cn";

type BriefingCheckoutFormProps = {
  config: BriefingConfig;
  answers: BriefingAnswers;
  stepIndex: number;
  onAnswer: (fieldId: string, value: string) => void;
  onStepChange: (index: number) => void;
  onComplete: () => void;
  onChangeMode: () => void;
};

export function BriefingCheckoutForm({
  config,
  answers,
  stepIndex,
  onAnswer,
  onStepChange,
  onComplete,
  onChangeMode,
}: BriefingCheckoutFormProps) {
  const steps = config.steps;
  const total = steps.length;
  const index = Math.min(Math.max(stepIndex, 0), total - 1);
  const step = steps[index];
  const canContinue = isStepValid(step.fields, answers);

  function goNext() {
    if (!canContinue) return;
    if (index >= total - 1) {
      onComplete();
      return;
    }
    onStepChange(index + 1);
  }

  function goBack() {
    if (index <= 0) {
      onChangeMode();
      return;
    }
    onStepChange(index - 1);
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav
          aria-label="Etapas do briefing"
          className="sticky top-28 space-y-1 rounded-2xl border border-white/[0.08] bg-[#101a16]/60 p-4 backdrop-blur-md"
        >
          {steps.map((item, i) => {
            const done = i < index;
            const current = i === index;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (i <= index) onStepChange(i);
                }}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition",
                  current &&
                    "bg-[var(--gobime-neon)]/10 text-[var(--gobime-neon)]",
                  done && !current && "text-zinc-300 hover:bg-white/[0.04]",
                  !done && !current && "text-zinc-600"
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[10px] font-semibold",
                    current &&
                      "border-[var(--gobime-neon)]/50 bg-[var(--gobime-neon)]/20",
                    done &&
                      !current &&
                      "border-[var(--gobime-neon)]/35 text-[var(--gobime-neon)]",
                    !done && !current && "border-white/15"
                  )}
                >
                  {done ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                <span className="leading-snug">{item.title}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="space-y-6">
        <BriefingProgress
          current={index}
          total={total}
          label={`${step.title} · ${index + 1} de ${total}`}
        />

        <div className="rounded-2xl border border-white/[0.1] bg-[#101a16]/70 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.45)] ring-1 ring-white/[0.03] backdrop-blur-md sm:p-8">
          <div className="mb-8 border-b border-white/[0.06] pb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--gobime-neon)]">
              Etapa {index + 1}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-white">
              {step.title}
            </h2>
            <p className="mt-2 text-sm text-zinc-400">{step.description}</p>
          </div>

          <div className="space-y-6">
            {step.fields.map((field) => (
              <BriefingFieldInput
                key={field.id}
                field={field}
                value={answers[field.id] ?? ""}
                onChange={(next) => onAnswer(field.id, next)}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-sm font-medium text-zinc-300 transition hover:border-white/25 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            {config.copy.backLabel}
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={!canContinue}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--gobime-neon)]/40 bg-[var(--gobime-neon)]/15 px-5 py-2 text-sm font-semibold text-[var(--gobime-neon)] transition hover:bg-[var(--gobime-neon)]/25 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {index >= total - 1 ? "Revisar" : config.copy.continueLabel}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onChangeMode}
          className="text-xs text-zinc-600 underline-offset-2 transition hover:text-zinc-400 hover:underline"
        >
          {config.copy.changeModeLabel}
        </button>
      </div>
    </div>
  );
}
