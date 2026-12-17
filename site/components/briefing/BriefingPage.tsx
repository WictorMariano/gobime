"use client";

import { ClipboardList, Sparkles } from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { BalancedText } from "@/site/components/studio/BalancedHeading";
import { BackgroundOrbs } from "@/site/components/BackgroundOrbs";
import { BriefingCheckoutForm } from "@/site/components/briefing/BriefingCheckoutForm";
import { BriefingQuiz } from "@/site/components/briefing/BriefingQuiz";
import { BriefingReview } from "@/site/components/briefing/BriefingReview";
import {
  clearBriefingState,
  loadBriefingState,
  saveBriefingState,
  useHydrated,
} from "@/site/components/briefing/BriefingShared";
import { SiteFooter } from "@/site/components/SiteFooter";
import { SiteHeader } from "@/site/components/SiteHeader";
import type { BriefingAnswers, BriefingConfig } from "@/site/content/briefing";
import { cn } from "@/site/lib/cn";

type Mode = "quiz" | "form";
type Phase = "mode" | "flow" | "review";

type BriefingPageProps = {
  config: BriefingConfig;
};

export function BriefingPage({ config }: BriefingPageProps) {
  const hydrated = useHydrated();
  const [phase, setPhase] = useState<Phase>("mode");
  const [mode, setMode] = useState<Mode | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<BriefingAnswers>({});

  useEffect(() => {
    const saved = loadBriefingState(config.storageKey);
    if (!saved) return;
    setPhase(saved.phase);
    setMode(saved.mode);
    setStepIndex(saved.stepIndex);
    setAnswers(saved.answers ?? {});
  }, [config.storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    saveBriefingState(config.storageKey, {
      mode,
      stepIndex,
      answers,
      phase,
    });
  }, [answers, config.storageKey, hydrated, mode, phase, stepIndex]);

  const onAnswer = useCallback((fieldId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [fieldId]: value }));
  }, []);

  function startMode(next: Mode) {
    setMode(next);
    setStepIndex(0);
    setPhase("flow");
  }

  function changeMode() {
    setPhase("mode");
    setStepIndex(0);
  }

  function restart() {
    clearBriefingState(config.storageKey);
    setPhase("mode");
    setMode(null);
    setStepIndex(0);
    setAnswers({});
  }

  return (
    <div className="r-briefing-page relative isolate min-h-screen overflow-x-hidden">
      <BackgroundOrbs />
      <SiteHeader />

      <main className="relative z-[1] mx-auto w-full max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
        <header className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--gobime-neon)]">
            Gobime
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-white sm:text-4xl md:text-5xl">
            <BalancedText text={config.copy.title} />
          </h1>
          <p className="mt-4 text-pretty text-base leading-relaxed text-zinc-400 sm:text-lg">
            {config.copy.subtitle}
          </p>
        </header>

        {!hydrated ? (
          <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-10 text-center text-sm text-zinc-500">
            Carregando briefing…
          </div>
        ) : null}

        {hydrated && phase === "mode" ? (
          <section className="mx-auto max-w-3xl">
            <div className="mb-8 text-center">
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                <BalancedText text={config.copy.modeTitle} />
              </h2>
              <p className="mt-2 text-sm text-zinc-400">
                {config.copy.modeSubtitle}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <ModeCard
                icon={<Sparkles className="h-5 w-5" />}
                title={config.copy.quizLabel}
                hint={config.copy.quizHint}
                onClick={() => startMode("quiz")}
              />
              <ModeCard
                icon={<ClipboardList className="h-5 w-5" />}
                title={config.copy.formLabel}
                hint={config.copy.formHint}
                onClick={() => startMode("form")}
              />
            </div>
          </section>
        ) : null}

        {hydrated && phase === "flow" && mode === "quiz" ? (
          <BriefingQuiz
            config={config}
            answers={answers}
            stepIndex={stepIndex}
            onAnswer={onAnswer}
            onStepChange={setStepIndex}
            onComplete={() => setPhase("review")}
            onChangeMode={changeMode}
          />
        ) : null}

        {hydrated && phase === "flow" && mode === "form" ? (
          <BriefingCheckoutForm
            config={config}
            answers={answers}
            stepIndex={stepIndex}
            onAnswer={onAnswer}
            onStepChange={setStepIndex}
            onComplete={() => setPhase("review")}
            onChangeMode={changeMode}
          />
        ) : null}

        {hydrated && phase === "review" ? (
          <BriefingReview
            config={config}
            answers={answers}
            onBack={() => setPhase("flow")}
            onRestart={restart}
          />
        ) : null}
      </main>

      <SiteFooter />
    </div>
  );
}

function ModeCard({
  icon,
  title,
  hint,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group rounded-2xl border border-white/[0.1] bg-[#101a16]/70 p-6 text-left shadow-[0_18px_60px_rgba(0,0,0,0.35)] ring-1 ring-white/[0.03] backdrop-blur-md transition",
        "hover:-translate-y-0.5 hover:border-[var(--gobime-neon)]/40 hover:bg-[#101a16]/90"
      )}
    >
      <span className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-[var(--gobime-neon)] transition group-hover:border-[var(--gobime-neon)]/40">
        {icon}
      </span>
      <span className="mt-4 block text-lg font-semibold text-white">{title}</span>
      <span className="mt-2 block text-sm leading-relaxed text-zinc-400">
        {hint}
      </span>
    </button>
  );
}
