import { routes } from '@nat/contracts/routes';
import { redirect } from 'next/navigation';

/* PHASE 2: there are no customer accounts for now. The form is commented out below; restore it
 * together with the redirects in next.config.ts. */
export default function Page() {
  redirect(routes.landing());
}

// import { safeInternalPath } from '@nat/contracts/safe-path';
// import type { Metadata } from 'next';
// import { AddMobileForm, AuthCard, LinkGoogleForm, LoginForm } from '@/modules/identity';
//
// export const metadata: Metadata = { title: 'Sign in' };
//
// /** `?step=` shows the two screens a Google sign-in can lead to. */
// const STEPS = {
//   'link-google': {
//     title: 'Link your Google account',
//     description: 'An account with this email already exists. Enter its password to link Google to it.',
//     Form: LinkGoogleForm,
//   },
//   'add-mobile': {
//     title: 'Add your mobile number',
//     description: 'We need it before your first order.',
//     Form: AddMobileForm,
//   },
// };
//
// /** Why the visitor was sent back here: `?google=` after Google, `?problem=` from a private page. */
// const PROBLEMS: Record<string, string> = {
//   'google:unavailable': 'Google sign-in is not available yet. Use your mobile number and password.',
//   'google:cancelled': 'Google sign-in was cancelled.',
//   'google:failed': 'Google sign-in did not work. Try again, or use your mobile number and password.',
//   'google:reset-password':
//     'An account with this email already exists. Use "Forgot password" to set a password, then try Google again.',
//   'problem:unavailable': 'We cannot reach the server right now. Please try again in a moment.',
// };
//
// type Params = { step?: string | string[]; next?: string | string[]; google?: string; problem?: string };
// type Props = { searchParams: Promise<Params> };
//
// export default async function LoginPage({ searchParams }: Props) {
//   const { step, next: asked, google, problem } = await searchParams;
//   const next = safeInternalPath(asked);
//
//   if (step === 'link-google' || step === 'add-mobile') {
//     const { title, description, Form } = STEPS[step];
//     return (
//       <AuthCard title={title} description={description}>
//         <Form next={next} />
//       </AuthCard>
//     );
//   }
//
//   return (
//     <AuthCard title="Welcome back" description="Use your mobile number and password, or Google." tab="sign-in" next={next}>
//       <LoginForm next={next} problem={PROBLEMS[`google:${google}`] ?? PROBLEMS[`problem:${problem}`] ?? null} />
//     </AuthCard>
//   );
// }
