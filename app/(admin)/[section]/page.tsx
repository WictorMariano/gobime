import { notFound, permanentRedirect } from 'next/navigation';
const sections = [
  'visao-geral',
  'prospeccao',
  'captacao',
  'captacao-mapa',
  'leads',
  'clientes',
  'produtos',
  'vendas',
  'scripts-venda',
  'projetos',
  'projetos-pessoais',
  'orcamentos',
  'portfolio',
  'financeiro',
  'agenda',
  'estrutura',
  'modelos',
  'copywriting',
  'configuracoes',
  'briefings',
];
export default async function LegacyPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!sections.includes(section)) notFound();
  permanentRedirect(section === 'visao-geral' ? '/crm' : '/crm/' + section);
}
