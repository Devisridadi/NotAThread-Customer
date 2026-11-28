import { routes } from '@nat/contracts/routes';
import { ButtonLink } from '@/shared/ui/button-link';

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-4xl text-brand">Page not found</h1>
      <p className="mt-3 mb-8 text-text-muted">The page you are looking for does not exist.</p>
      <ButtonLink href={routes.landing()}>Back to home</ButtonLink>
    </main>
  );
}
