'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';

import {
  BriefingFieldInput,
  BriefingProgress,
} from '@/site/components/briefing/BriefingShared';
import {
  getAllBriefingFields,
  isBriefingFieldValid,
  type BriefingAnswers,
  type BriefingConfig,
} from '@/site/content/briefing';

type BriefingQuizProps = {
  config: BriefingConfig;
  answers: BriefingAnswers;
  stepIndex: number;
  onAnswer: (fieldId: string, value: string) => void;
  onStepChange: (index: number) => void;
  onComplete: () => void;
  onChangeMode: () => void;
};

export function BriefingQuiz({
  config,
  answers,
  stepIndex,
  onAnswer,
  onStepChange,
  onComplete,
  onChangeMode,
}: BriefingQuizProps) {
  const fields = getAllBriefingFields(config.steps);
  const total = fields.length;
  const index = Math.min(Math.max(stepIndex, 0), total - 1);
  const field = fields[index];
  const value = answers[field.id] ?? '';
  const canContinue = isBriefingFieldValid(field, value);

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
    <div className="mx-auto w-full max-w-2xl space-y-8">
      <BriefingProgress
        current={index}
        total={total}
        label={`Pergunta ${index + 1} de ${total}`}
      />

      <div className="rounded-2xl border border-white/[0.1] bg-[#101a16]/70 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.45)] ring-1 ring-white/[0.03] backdrop-blur-md sm:p-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--gobime-neon)]">
          {field.stepTitle}
        </p>
        <BriefingFieldInput
          key={field.id}
          field={field}
          value={value}
          onChange={(next) => onAnswer(field.id, next)}
          autoFocus
        />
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
          {index >= total - 1 ? 'Revisar' : config.copy.continueLabel}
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
  );
}
