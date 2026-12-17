import { z } from 'zod';
import { briefingSitesConfig } from '../site/content/briefing-sites.ts';
import { briefingSistemConfig } from '../site/content/briefing-sistem.ts';
import { briefingIdVisualConfig } from '../site/content/briefing-idvisual.ts';
import { briefingVideosConfig } from '../site/content/briefing-videos.ts';
import type { BriefingConfig } from '../site/content/briefing.ts';

export const briefingConfigs: Record<string, BriefingConfig> = {
  sites: briefingSitesConfig,
  sistem: briefingSistemConfig,
  idvisual: briefingIdVisualConfig,
  videos: briefingVideosConfig,
};
export const briefingStatuses = [
  'Novo',
  'Em análise',
  'Aguardando cliente',
  'Concluído',
  'Arquivado',
] as const;
export type BriefingStatus = (typeof briefingStatuses)[number];
export type ReceivedBriefing = {
  id: string;
  kind: string;
  name: string;
  email: string;
  phone: string;
  business: string;
  answers: Record<string, string>;
  source: string;
  status: BriefingStatus;
  notes: string;
  revision: number;
  created_at: string;
  updated_at: string;
};

export const submissionSchema = z
  .object({
    id: z.uuid(),
    kind: z.enum(['sites', 'sistem', 'idvisual', 'videos']),
    answers: z.record(z.string().max(100), z.string().max(5000)),
    consent: z.literal(true, {
      error: 'Autorize o uso dos dados para atendimento.',
    }),
    website: z.string().max(200).optional().default(''),
  })
  .strict()
  .superRefine((data, ctx) => {
    const config = briefingConfigs[data.kind];
    const fields = config.steps.flatMap((step) => [...step.fields]);
    for (const key of Object.keys(data.answers)) {
      if (!fields.some((field) => field.id === key))
        ctx.addIssue({
          code: 'custom',
          message: 'Campo desconhecido no briefing.',
        });
    }
    for (const field of fields) {
      const value = data.answers[field.id]?.trim() || '';
      let error = '';
      if (field.required && !value) error = `Preencha: ${field.label}.`;
      else if (
        value &&
        field.type === 'email' &&
        !z.email().safeParse(value).success
      )
        error = 'Informe um e-mail válido.';
      else if (value && field.type === 'tel' && !/^\+?[\d\s().-]+$/.test(value))
        error = 'Informe um WhatsApp válido.';
      else if (
        value &&
        field.type === 'tel' &&
        (value.replace(/\D/g, '').length < 10 ||
          value.replace(/\D/g, '').length > 15)
      )
        error = 'Informe o WhatsApp com DDD.';
      else if (
        value &&
        field.type === 'select' &&
        !field.options?.some((option) => option.value === value)
      )
        error = `Selecione uma opção válida: ${field.label}.`;
      if (error)
        ctx.addIssue({
          code: 'custom',
          path: ['answers', field.id],
          message: error,
        });
    }
  });
