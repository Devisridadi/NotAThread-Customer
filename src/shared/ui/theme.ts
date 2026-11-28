/*
 * The galaxy look of the landing page: one set of classes, in the hero palette only
 * (black, plum, lavender, sand and the peach of the orbit lines).
 */

/** Page width shared by the landing sections. */
export const SHELL = 'mx-auto w-full max-w-[81rem] px-5 sm:px-8 xl:px-6';

/** Vertical rhythm. It follows the screen height, so short laptop screens are not mostly padding. */
export const SECTION_SPACE = 'py-[clamp(4rem,11vh,6.5rem)]';

export const SERIF = 'font-display font-medium';

export const BUTTON_SAND =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-hero-sand px-7 text-sm font-semibold text-hero-black transition-colors hover:bg-hero-peach';

export const BUTTON_LINE =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-hero-sand/50 px-7 text-sm font-semibold text-hero-sand transition-colors hover:border-hero-peach hover:text-hero-peach';

export const TEXT_LINK =
  'inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-hero-peach underline decoration-hero-peach/40 underline-offset-8 hover:decoration-hero-peach';
