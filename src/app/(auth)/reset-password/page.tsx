import type { Metadata } from 'next';
import { AuthCard, ResetPasswordForm } from '@/modules/identity';

export const metadata: Metadata = { title: 'Reset password' };

export default function ResetPasswordPage() {
  return (
    <AuthCard title="Reset password" description="Choose a new password for your account.">
      <ResetPasswordForm />
    </AuthCard>
  );
}
