import { routes } from '@nat/contracts/routes';
import Link from 'next/link';

export function BackToSignIn() {
  return (
    <p className="mt-4 text-center text-sm">
      <Link
        href={routes.auth.login()}
        className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
      >
        Back to sign in
      </Link>
    </p>
  );
}
