import type { CraftFrame, StoryContent } from '@nat/contracts/content/landing';
import { BrandStar } from '@/shared/ui/brand-star';
import { PhotoFrame } from '@/shared/ui/photo-frame';
import { Reveal } from '@/shared/ui/reveal';
import { SECTION_SPACE, SERIF, SHELL } from '@/shared/ui/theme';

/** The three small pictures: an arch, a lowered rectangle and a circle. */
const FRAMES = [
  { item: '', box: 'h-[clamp(18rem,52vh,26rem)] rounded-b-md rounded-t-full', image: '' },
  { item: 'md:pt-20', box: 'h-[clamp(16rem,44vh,21rem)] rounded-md', image: 'object-left' },
  { item: '', box: 'mx-auto aspect-square w-full max-w-[26rem] rounded-full', image: '' },
];

/** Distance from the list's edge to the middle of its outer column, with `gap-10` between columns. */
const centreOfEdgeColumn = (columns: number) => `calc(${50 / columns}% - ${(2.5 * (columns - 1)) / (2 * columns)}rem)`;

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

/** A knot on the thread: the star sits on the line, its label underneath, clear of it. */
function Chapter({ index }: { index: number }) {
  return (
    <p className="flex flex-col items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-hero-peach">
      <BrandStar className="h-6 w-6 drop-shadow-[0_0_8px_var(--color-hero-peach)]" />
      Chapter {NUMERALS[index] ?? index + 1}
    </p>
  );
}

function Caption({ frame }: { frame: CraftFrame }) {
  return (
    <figcaption className="text-sm leading-relaxed text-hero-sand/90">
      <strong className="font-semibold text-hero-peach">{frame.title}.</strong> {frame.caption}
    </figcaption>
  );
}

export function StorySection({ story }: { story: StoryContent }) {
  const [first, ...rest] = story.frames;

  return (
    <section id="story" aria-labelledby="story-title" className={SECTION_SPACE}>
      <div className={SHELL}>
        <div className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-[5fr_7fr]">
          <div className="flex flex-col gap-5">
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-hero-peach">{story.eyebrow}</p>
            <h2 id="story-title" className={`${SERIF} text-balance text-[clamp(2.5rem,min(4.8vw,9vh),4.25rem)] leading-[1.05]`}>
              {story.title}
            </h2>
            {/* The text unfolds a paragraph at a time, like the opening of a story. */}
            {story.paragraphs.map((paragraph, index) => (
              <Reveal key={paragraph} delayMs={index * 120}>
                <p className="leading-loose text-hero-sand/90">{paragraph}</p>
              </Reveal>
            ))}
            <Reveal delayMs={story.paragraphs.length * 120}>
              <p className={`${SERIF} mt-4 text-3xl italic leading-snug text-hero-peach`}>{story.pullQuote}</p>
            </Reveal>
          </div>
          {first && (
            <Reveal>
              <figure className="space-y-4">
                <Chapter index={0} />
                <PhotoFrame
                  image={first.image}
                  sizes="(min-width: 1024px) 46rem, 100vw"
                  className="h-72 w-full rounded-md sm:h-[clamp(18rem,64vh,34rem)]"
                />
                <Caption frame={first} />
              </figure>
            </Reveal>
          )}
        </div>

        <ul className="relative mt-16 grid items-start gap-10 md:grid-cols-3">
          {/* On wider screens the thread links the chapter stars, drawn in as the row scrolls in. */}
          {rest.length > 1 && (
            <li aria-hidden="true" className="pointer-events-none absolute top-0 hidden h-6 md:block" style={{ left: centreOfEdgeColumn(rest.length), right: centreOfEdgeColumn(rest.length) }}>
              <div data-thread-seam="on" className="absolute inset-0">
                <svg viewBox="0 0 1000 24" preserveAspectRatio="none" fill="none" className="absolute inset-0 size-full overflow-visible">
                  <path d="M0 12C250 2 750 22 1000 12" stroke="var(--thread)" strokeWidth="6" strokeOpacity="0.12" vectorEffect="non-scaling-stroke" />
                  <path d="M0 12C250 2 750 22 1000 12" stroke="var(--thread)" strokeWidth="2" strokeOpacity="0.85" vectorEffect="non-scaling-stroke" />
                </svg>
              </div>
            </li>
          )}
          {rest.map((frame, index) => {
            const style = FRAMES[index % FRAMES.length]!;
            return (
              <li key={frame.title} className="min-w-0">
                <Chapter index={index + 1} />
                <Reveal delayMs={index * 120} className={`mt-5 ${style.item}`}>
                  <figure className="space-y-4">
                    <PhotoFrame
                      image={frame.image}
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className={`w-full ${style.box}`}
                      imageClassName={style.image}
                    />
                    <Caption frame={frame} />
                  </figure>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
