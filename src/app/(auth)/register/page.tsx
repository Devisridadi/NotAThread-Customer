import { routes } from '@nat/contracts/routes';
import { redirect } from 'next/navigation';

/* PHASE 2: there are no customer accounts for now. The form is commented out below; restore it
 * together with the redirects in next.config.ts. */
export default function Page() {
  redirect(routes.landing());
}

// import { safeInternalPath } from '@nat/contracts/safe-path';
// import type { Metadata } from 'next';
// import { AuthCard, RegisterForm } from '@/modules/identity';
//
// export const metadata: Metadata = { title: 'Create account' };
//
// type Props = { searchParams: Promise<{ next?: string | string[] }> };
//
// export default async function RegisterPage({ searchParams }: Props) {
//   const next = safeInternalPath((await searchParams).next);
//
//   return (
//     <AuthCard
//       title="Create account"
//       description="Order, save pieces and follow your requests."
//       tab="register"
//       next={next}
//       wide
//     >
//       <RegisterForm next={next} />
//     </AuthCard>
//   );
// }
