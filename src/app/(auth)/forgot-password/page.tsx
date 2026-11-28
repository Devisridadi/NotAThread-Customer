import type { Metadata } from 'next';
import { AuthCard, ForgotPasswordForm, getAuthPanel } from '@/modules/identity';

export const metadata: Metadata = { title: 'Forgot password' };

export default async function ForgotPasswordPage() {
  const panel = await getAuthPanel();

  return (
    <AuthCard title="Forgot password" description="Enter your account email to get a reset link." panel={panel}>
      <ForgotPasswordForm />
    </AuthCard>
  );
}
