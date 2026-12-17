'use client';

import { useEffect, useState, type ChangeEvent } from 'react';

import { cn } from '@/site/lib/cn';
import type { BriefingField } from '@/site/content/briefing';
import { isBriefingFieldValid } from '@/site/content/briefing';

type BriefingFieldInputProps = {
  field: BriefingField;
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
  className?: string;
};

export function BriefingFieldInput({
  field,
  value,
  onChange,
  autoFocus,
  className,
}: BriefingFieldInputProps) {
  const inputClass = cn(
    'w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-zinc-100 outline-none transition',
    'placeholder:text-zinc-600 focus:border-[var(--gobime-neon)]/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-[var(--gobime-neon)]/15',
    className,
  );

  function handleChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    onChange(event.target.value);
  }

  return (
    <label className="block space-y-2">
      <span className="block text-sm font-medium text-zinc-100">
        {field.label}
        {field.required ? (
          <span className="ml-1 text-[var(--gobime-neon)]">*</span>
        ) : null}
      </span>
      {field.hint ? (
        <span className="block text-xs leading-relaxed text-zinc-500">
          {field.hint}
        </span>
      ) : null}
      {field.type === 'textarea' ? (
        <textarea
          name={field.id}
          value={value}
          onChange={handleChange}
          placeholder={field.placeholder}
          required={field.required}
          autoFocus={autoFocus}
          rows={5}
          maxLength={5000}
          className={cn(inputClass, 'min-h-[120px] resize-y')}
        />
      ) : field.type === 'select' ? (
        <select
          name={field.id}
          value={value}
          onChange={handleChange}
          required={field.required}
          autoFocus={autoFocus}
          className={cn(inputClass, 'appearance-none')}
        >
          <option value="" disabled>
            Selecione uma opção
          </option>
          {(field.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={field.type}
          maxLength={5000}
          name={field.id}
          value={value}
          onChange={handleChange}
          placeholder={field.placeholder}
          required={field.required}
          autoFocus={autoFocus}
          className={inputClass}
        />
      )}
      {value.trim() && !isBriefingFieldValid(field, value) && (
        <span role="alert" className="block text-sm text-red-300">
          {field.type === 'email'
            ? 'Informe um e-mail válido.'
            : field.type === 'tel'
              ? 'Informe o WhatsApp com DDD.'
              : 'Revise este campo.'}
        </span>
      )}
    </label>
  );
}

export function BriefingProgress({
  current,
  total,
  label,
}: {
  current: number;
  total: number;
  label?: string;
}) {
  const pct =
    total > 0
      ? Math.round(
          ((Math.min(Math.max(current, 0), total - 1) + 1) / total) * 100,
        )
      : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
        <span>
          {label ?? `Etapa ${Math.min(current + 1, total)} de ${total}`}
        </span>
        <span>{pct}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-[var(--gobime-neon)] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export type BriefingPersistedState = {
  mode: 'quiz' | 'form' | null;
  stepIndex: number;
  answers: Record<string, string>;
  phase: 'mode' | 'flow' | 'review';
};

export function loadBriefingState(
  storageKey: string,
): BriefingPersistedState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    return JSON.parse(raw) as BriefingPersistedState;
  } catch {
    return null;
  }
}

export function saveBriefingState(
  storageKey: string,
  state: BriefingPersistedState,
) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function clearBriefingState(storageKey: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(storageKey);
}

export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);
  return hydrated;
}

export function isStepValid(
  fields: readonly BriefingField[],
  answers: Record<string, string>,
) {
  return fields.every((field) =>
    isBriefingFieldValid(field, answers[field.id] || ''),
  );
}
