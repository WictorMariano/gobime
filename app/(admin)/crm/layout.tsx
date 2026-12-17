import { WorkspaceProvider } from '@/components/crm/workspace';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { identity } from '@/server/access';
import { DomainError } from '@/lib/domain';
export const dynamic = 'force-dynamic';
export default async function CrmLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const incoming = await headers();
  try {
    await identity(
      new Request('http://' + (incoming.get('host') || 'localhost') + '/crm', {
        headers: incoming,
      }),
    );
  } catch (error) {
    if (error instanceof DomainError && error.status === 401)
      redirect('/login');
    throw error;
  }
  return <WorkspaceProvider>{children}</WorkspaceProvider>;
}
