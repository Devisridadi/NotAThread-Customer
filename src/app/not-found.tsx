import { routes } from '@nat/contracts/routes';
import Link from 'next/link';
import { GalaxyMessage } from '@/shared/ui/galaxy-message';
import { BUTTON_LINE, BUTTON_SAND } from '@/shared/ui/theme';

export default function NotFound() {
  return (
    <GalaxyMessage title="Page not found" description="The page you are looking for does not exist.">
      <Link href={routes.landing()} className={BUTTON_SAND}>
        Back to home
      </Link>
      <Link href={routes.products.list()} className={BUTTON_LINE}>
        Go to the shop
      </Link>
    </GalaxyMessage>
  );
}
