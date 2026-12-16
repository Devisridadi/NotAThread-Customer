import { routes } from '@nat/contracts/routes';
import { redirect } from 'next/navigation';

/* PHASE 2: there are no customer accounts for now. The form is commented out below; restore it
 * together with the redirects in next.config.ts. */
export default function Page() {
  redirect(routes.landing());
}

// import type { Metadata } from 'next';
// import { AuthCard, ForgotPasswordForm } from '@/modules/identity';
//
// export const metadata: Metadata = { title: 'Forgot password' };
//
// export default function ForgotPasswordPage() {
//   return (
//     <AuthCard title="Forgot password" description="Enter your account email to get a reset link.">
//       <ForgotPasswordForm />
//     </AuthCard>
//   );
// }
