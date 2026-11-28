import type { Metadata } from 'next';
import { AuthCard, getAuthPanel, LoginForm } from '@/modules/identity';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage() {
  const panel = await getAuthPanel();

  return (
    <AuthCard title="Sign in" description="Use your mobile number and password, or Google." panel={panel}>
      <LoginForm />
    </AuthCard>
  );
}
