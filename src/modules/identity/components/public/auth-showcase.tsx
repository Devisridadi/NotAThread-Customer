import Image from 'next/image';
import { Wordmark } from '@/shared/layout/wordmark';
import { BrandStar } from '@/shared/ui/brand-star';
import { SERIF } from '@/shared/ui/theme';
import type { AuthPanelContent } from '../../services/identity.service';

/** Places of the four pieces around the orbit, in the order the service lists them. */
const PLACES = [
  'left-[4%] top-[8%] w-[19%]',
  'right-[3%] top-[5%] w-[21%]',
  'bottom-[7%] left-[6%] w-[17%]',
  'bottom-[9%] right-[5%] w-[20%]',
];

/** The picture side of the sign-in pages on large screens: the logo inside an orbit of pieces. */
export function AuthShowcase({ panel }: { panel: AuthPanelContent }) {
  return (
    // Stays in view while a long form scrolls beside it.
    <div className="sticky top-0 hidden h-[calc(100dvh-4rem)] items-center self-start px-[3vw] lg:flex">
      <div className="relative mx-auto flex h-full max-h-[48rem] w-full max-w-[58rem] flex-col items-center justify-center text-center">
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-[76%] w-[92%] -translate-x-1/2 -translate-y-1/2 -rotate-6 rounded-[50%] border border-hero-peach/25"
        />
        {/* A soft shade, so the words stay readable over the planet. */}
        <div aria-hidden="true" className="absolute inset-x-[10%] inset-y-[14%] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-hero-black)_88%,transparent)_45%,transparent)]" />
        {panel.pieces.map((piece, index) => (
          <Image
            key={piece.id}
            src={piece.url}
            alt=""
            width={piece.width ?? 600}
            height={piece.height ?? 450}
            sizes="(min-width: 1024px) 12vw, 1px"
            loading="eager"
            className={`nat-auth-float absolute h-auto drop-shadow-[0_0_18px_color-mix(in_srgb,var(--color-hero-peach)_45%,transparent)] ${PLACES[index % PLACES.length]}`}
            style={{ animationDelay: `${index * -1.6}s` }}
          />
        ))}
        <BrandStar className="nat-auth-twinkle relative mb-1 h-9 w-8 text-hero-sand drop-shadow-[0_0_10px_var(--color-hero-peach)]" />
        <div className="relative">
          <Wordmark className="h-32 xl:h-44" sizes="(min-width: 1280px) 20rem, 14rem" eager />
        </div>
        <p className={`${SERIF} relative mt-4 max-w-[14em] text-balance text-3xl xl:text-4xl`}>{panel.title}</p>
        <ul className="relative mt-3 space-y-1 text-sm xl:text-base">
          {panel.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
