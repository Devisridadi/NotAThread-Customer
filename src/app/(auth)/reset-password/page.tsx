import type { Metadata } from 'next';
import { AuthCard, getAuthPanel, ResetPasswordForm } from '@/modules/identity';

export const metadata: Metadata = { title: 'Reset password' };

export default async function ResetPasswordPage() {
  const panel = await getAuthPanel();

  return (
    <AuthCard title="Reset password" description="Choose a new password for your account." panel={panel}>
      <ResetPasswordForm />
    </AuthCard>
  );
}
