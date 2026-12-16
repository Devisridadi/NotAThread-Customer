import { routes } from '@nat/contracts/routes';
import { redirect } from 'next/navigation';

/* PHASE 2: there are no customer accounts for now. The form is commented out below; restore it
 * together with the redirects in next.config.ts. */
export default function Page() {
  redirect(routes.landing());
}

// import type { Metadata } from 'next';
// import { AuthCard, ResetPasswordForm } from '@/modules/identity';
//
// export const metadata: Metadata = { title: 'Reset password' };
//
// export default function ResetPasswordPage() {
//   return (
//     <AuthCard title="Reset password" description="Choose a new password for your account.">
//       <ResetPasswordForm />
//     </AuthCard>
//   );
// }
