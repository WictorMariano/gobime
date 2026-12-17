import { missionCount, stats } from '@/lib/helpers';
import type { Snapshot } from '@/lib/types';
import { useEffect, useRef } from 'react';
type Tool = {
  name: string;
  title: string;
  description: string;
  inputSchema: object;
  annotations: { readOnlyHint: boolean; untrustedContentHint: boolean };
  execute: (input: unknown) => unknown;
};
type ModelContext = {
  registerTool: (
    tool: Tool,
    options: { signal: AbortSignal },
  ) => void | Promise<void>;
};
export function useWebMcp(
  snapshot: Snapshot | null,
  run: (
    type: string,
    payload: Record<string, unknown>,
    message?: string,
  ) => Promise<boolean>,
) {
  const latest = useRef({ snapshot, run });
  useEffect(() => {
    latest.current = { snapshot, run };
  }, [snapshot, run]);
  useEffect(() => {
    const registry = (document as Document & { modelContext?: ModelContext })
      .modelContext;
    if (!registry?.registerTool) return;
    const lifecycle = new AbortController();
    const tools: Tool[] = [
      {
        name: 'gobime_get_summary',
        title: 'Resumo da Gobime',
        description:
          'Ler indicadores atuais do workspace autenticado. Valores financeiros em centavos de reais.',
        inputSchema: {
          type: 'object',
          properties: {},
          additionalProperties: false,
        },
        annotations: { readOnlyHint: true, untrustedContentHint: true },
        execute: () => {
          const state = latest.current.snapshot?.state;
          if (!state) throw new Error('Abra o workspace e entre na conta.');
          return {
            ...stats(state),
            contactsToday: missionCount(state),
            dailyGoal: state.settings.dailyGoal,
          };
        },
      },
      {
        name: 'gobime_create_leads',
        title: 'Cadastrar leads na Gobime',
        description:
          'Criar de 1 a 20 negócios e suas oportunidades usando o mesmo cadastro da interface. Não envia mensagens. Não use para clientes existentes.',
        inputSchema: {
          type: 'object',
          properties: {
            leads: {
              type: 'array',
              minItems: 1,
              maxItems: 20,
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string', minLength: 1, maxLength: 200 },
                  contact: { type: 'string', maxLength: 200 },
                  email: { type: 'string', maxLength: 200 },
                  phone: { type: 'string', maxLength: 200 },
                },
                required: ['name'],
                additionalProperties: false,
              },
            },
          },
          required: ['leads'],
          additionalProperties: false,
        },
        annotations: { readOnlyHint: false, untrustedContentHint: true },
        execute: async (input) => {
          if (!latest.current.snapshot) throw new Error('Entre no workspace.');
          const data = input as { leads?: unknown[] };
          if (
            !data ||
            !Array.isArray(data.leads) ||
            data.leads.length < 1 ||
            data.leads.length > 20
          )
            throw new Error('Informe de 1 a 20 leads.');
          for (const row of data.leads) {
            if (!row || typeof row !== 'object')
              throw new Error('Lead inválido.');
            for (const [k, v] of Object.entries(row)) {
              if (
                !['name', 'contact', 'email', 'phone'].includes(k) ||
                typeof v !== 'string' ||
                v.length > 200
              )
                throw new Error('Campo inválido.');
            }
            if (
              !('name' in row) ||
              typeof row.name !== 'string' ||
              !row.name.trim()
            )
              throw new Error('Nome obrigatório.');
          }
          const ok = await latest.current.run(
            'leads.import',
            { rows: data.leads },
            'Leads cadastrados.',
          );
          if (!ok)
            throw new Error(
              'O cadastro não foi confirmado. Confira o aviso no workspace.',
            );
          await new Promise<void>((resolve) =>
            requestAnimationFrame(() => resolve()),
          );
          return {
            created: data.leads.length,
            revision: latest.current.snapshot?.revision,
          };
        },
      },
    ];
    for (const tool of tools) {
      try {
        void Promise.resolve(
          registry.registerTool(tool, { signal: lifecycle.signal }),
        ).catch(() => {
          console.warn('WebMCP indisponível para ' + tool.name);
        });
      } catch {
        console.warn('WebMCP indisponível para ' + tool.name);
      }
    }
    return () => lifecycle.abort();
  }, []);
}
