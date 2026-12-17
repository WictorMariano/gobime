import { env } from 'cloudflare:workers';

export function bindings() {
  if (!env.DB || !env.FILES)
    throw new Error('Os serviços de dados da Gobime não estão disponíveis.');
  return { database: env.DB, files: env.FILES };
}
