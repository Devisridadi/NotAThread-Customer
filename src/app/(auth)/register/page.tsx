import type { Metadata } from 'next';
import { AuthCard, getAuthPanel, RegisterForm } from '@/modules/identity';

export const metadata: Metadata = { title: 'Create account' };

export default async function RegisterPage() {
  const panel = await getAuthPanel();

  return (
    <AuthCard title="Create account" description="Order, save pieces and follow your requests." panel={panel}>
      <RegisterForm />
    </AuthCard>
  );
}
