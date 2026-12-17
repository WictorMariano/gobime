import { site } from '@/site/content/site';
import type { ShowcaseCase } from '@/site/components/apps/AppShowcaseModal';

export type PortfolioCategory = 'institucional' | 'landing' | 'loja' | 'sistema';

export type PortfolioProject = (typeof site.portfolio.projects)[number] & {
  youtubeHref?: string;
  behanceHref?: string;
  liveHref?: string;
};

export const portfolioCategories: { id: PortfolioCategory; label: string; summary: string }[] = [
  { id: 'institucional', label: 'Site institucional', summary: 'Presença, credibilidade e conteúdo para quem chega pelo Google ou pelo cartão de visita.' },
  { id: 'landing', label: 'Landing Page', summary: 'Uma página, uma oferta, um próximo passo. Feita para captar ou vender.' },
  { id: 'loja', label: 'Loja virtual', summary: 'Catálogo, checkout e pagamento. Quem entra consegue comprar sem se perder.' },
  { id: 'sistema', label: 'Sistemas', summary: 'Painel, fluxo e gestão. O site vira ferramenta do dia a dia.' },
];

const demoYoutube = new Set([
  'Noxglobal',
  'CAL Câmara Arbitral Libertária',
  'Max Frame',
  'Congresso SOFBA',
  'Click Épico',
  'Agência Machado',
]);

const liveSites: Record<string, string> = {
  'Max Frame': 'https://maxframe.com.br',
  'Nubes Smart': 'https://nubesmart.com.br',
};

export function projectCategory(service: string): PortfolioCategory {
  const value = service.toLowerCase();
  if (value.includes('e-commerce') || value.includes('loja')) return 'loja';
  if (value.includes('landing')) return 'landing';
  if (value.includes('sistema')) return 'sistema';
  return 'institucional';
}

export function allPortfolioProjects(): PortfolioProject[] {
  return [...site.portfolio.projects, ...site.portfolio.projectsSecondWave].map((project) => ({
    ...project,
    behanceHref: site.links.behance,
    youtubeHref: demoYoutube.has(project.client) ? site.links.youtube : undefined,
    liveHref: liveSites[project.client],
  }));
}

export function toPortfolioShowcase(project: PortfolioProject): ShowcaseCase {
  const category = portfolioCategories.find((item) => item.id === projectCategory(project.service));
  const live = project.liveHref;
  const extraLinks: { label: string; href: string }[] = [];
  if (live && project.behanceHref) extraLinks.push({ label: 'Behance', href: project.behanceHref });
  if (project.youtubeHref) extraLinks.push({ label: 'Ver vídeo', href: project.youtubeHref });

  return {
    id: project.client,
    name: project.client,
    category: project.service,
    summary: project.result,
    image: project.image,
    status: category?.label ?? project.service,
    href: live ?? project.behanceHref,
    primaryLabel: 'Ver o projeto',
    extraLinks,
    videoHref: project.youtubeHref,
    cropTop: true,
  };
}
