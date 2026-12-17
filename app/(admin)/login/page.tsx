import { AdminLogin } from '@/components/crm/admin-login';
export const metadata = {
  title: 'Login administrativo | Gobime',
  robots: { index: false, follow: false },
};
export default function LoginPage() {
  return <AdminLogin />;
}
