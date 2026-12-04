import { redirect } from 'next/navigation';
import { sessionFor } from '@/lib/cms/auth';
import { AdminLogin } from '@/components/admin/login';
export default async function LoginPage() {
  if (await sessionFor()) redirect('/admin');
  return <AdminLogin />;
}
