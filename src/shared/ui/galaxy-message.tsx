import Image from 'next/image';
import type { ReactNode } from 'react';
import { Wordmark } from '@/shared/layout/wordmark';
import { BrandStar } from './brand-star';
import { SERIF } from './theme';

/**
 * A full screen in the galaxy look with the logo, for the "not found" and error pages, which have
 * no header of their own. Hero palette only.
 */
export function GalaxyMessage({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="relative isolate flex min-h-svh flex-col items-center bg-hero-black px-5 py-6 text-hero-sand [--color-focus-ring:var(--color-hero-peach)]">
      <Image src="/images/hero/galaxy-nebula-hd.jpg" alt="" fill sizes="100vw" loading="eager" className="-z-10 object-cover" />
      {/* Darkens the picture so the words stay readable. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-hero-black/65" />
      <Wordmark className="h-16" sizes="8rem" eager />
      <main id="main" className="flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 py-12 text-center">
        <BrandStar className="h-10 w-9 text-hero-peach" />
        <h1 className={`${SERIF} text-balance text-5xl leading-tight`}>{title}</h1>
        <p className="leading-relaxed text-hero-sand/90">{description}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">{children}</div>
      </main>
    </div>
  );
}
