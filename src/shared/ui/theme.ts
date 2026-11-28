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

/**
 * The colour at the very top of the landing sky. The hero fades into exactly this, so the two meet
 * with no dark band between them.
 */
export const SPACE_TOP = 'color-mix(in srgb, var(--color-hero-plum) 30%, var(--color-hero-black))';

/**
 * Glass panels on the landing page: translucent plum with a light sheen at the top and a
 * rose-gold edge. No backdrop blur, which makes scrolling stutter on weak graphics chips.
 * `--thread` (rose gold) is set on the landing frame in globals.css.
 */
export const GLASS_PANEL =
  'rounded-lg border border-[color-mix(in_srgb,var(--thread)_65%,transparent)] ' +
  'bg-[linear-gradient(160deg,color-mix(in_srgb,var(--color-hero-sand)_7%,transparent),transparent_45%),linear-gradient(color-mix(in_srgb,var(--color-hero-plum)_55%,transparent),color-mix(in_srgb,var(--color-hero-black)_60%,transparent))] ' +
  'shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-hero-sand)_14%,transparent),0_20px_50px_-30px_var(--thread)]';

/** A small star sitting on a glass panel's top edge. The panel must be `relative`. */
export const PANEL_STAR = 'absolute -top-3 right-8 h-6 w-6 text-hero-peach drop-shadow-[0_0_8px_var(--color-hero-peach)]';
