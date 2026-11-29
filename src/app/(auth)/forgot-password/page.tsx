import type { Metadata } from 'next';
import { AuthCard, ForgotPasswordForm } from '@/modules/identity';

export const metadata: Metadata = { title: 'Forgot password' };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Forgot password" description="Enter your account email to get a reset link.">
      <ForgotPasswordForm />
    </AuthCard>
  );
}
