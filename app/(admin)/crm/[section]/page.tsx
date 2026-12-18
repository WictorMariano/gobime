import Gobime from '@/components/gobime';
import { notFound } from 'next/navigation';
const sections = [
  'briefings',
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
];
export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!sections.includes(section)) notFound();
  return <Gobime section={section} />;
}
