import type { Metadata } from 'next';
import { AuthCard, RegisterForm } from '@/modules/identity';

export const metadata: Metadata = { title: 'Create account' };

export default function RegisterPage() {
  return (
    <AuthCard title="Create account" description="Order, save pieces and follow your requests." tab="register" wide>
      <RegisterForm />
    </AuthCard>
  );
}
