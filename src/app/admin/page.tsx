import { redirect } from 'next/navigation';
import { sessionFor } from '@/lib/cms/auth';
import { AdminDashboard } from '@/components/admin/dashboard';
export default async function AdminPage() {
  if (!(await sessionFor())) redirect('/admin/login');
  return <AdminDashboard />;
}
