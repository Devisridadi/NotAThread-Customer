import type { CraftFrame, StoryContent } from '@nat/contracts/content/landing';
import { PhotoFrame } from '@/shared/ui/photo-frame';
import { Reveal } from '@/shared/ui/reveal';
import { SECTION_SPACE, SERIF, SHELL } from '@/shared/ui/theme';

/** The three small pictures: an arch, a lowered rectangle and a circle. */
const FRAMES = [
  { item: '', box: 'h-[clamp(18rem,52vh,26rem)] rounded-b-md rounded-t-full', image: '' },
  { item: 'md:pt-20', box: 'h-[clamp(16rem,44vh,21rem)] rounded-md', image: 'object-left' },
  { item: '', box: 'mx-auto aspect-square w-full max-w-[26rem] rounded-full', image: '' },
];

function Caption({ frame }: { frame: CraftFrame }) {
  return (
    <figcaption className="text-sm leading-relaxed text-hero-sand/80">
      <strong className="font-semibold text-hero-peach">{frame.title}.</strong> {frame.caption}
    </figcaption>
  );
}

export function StorySection({ story }: { story: StoryContent }) {
  const [first, ...rest] = story.frames;

  return (
    <section id="story" aria-labelledby="story-title" className={`border-t border-hero-peach/25 bg-hero-plum ${SECTION_SPACE}`}>
      <div className={SHELL}>
        <div className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-[5fr_7fr]">
          <div className="flex flex-col gap-5">
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-hero-lavender">{story.eyebrow}</p>
            <h2 id="story-title" className={`${SERIF} text-balance text-[clamp(2.5rem,min(4.8vw,9vh),4.25rem)] leading-[1.05]`}>
              {story.title}
            </h2>
            {story.paragraphs.map((paragraph) => (
              <p key={paragraph} className="leading-loose text-hero-sand/85">
                {paragraph}
              </p>
            ))}
            <p className={`${SERIF} mt-4 text-3xl italic leading-snug text-hero-peach`}>{story.pullQuote}</p>
          </div>
          {first && (
            <Reveal>
              <figure className="space-y-4">
                <PhotoFrame
                  image={first.image}
                  sizes="(min-width: 1024px) 46rem, 100vw"
                  className="h-[clamp(18rem,64vh,34rem)] w-full rounded-md"
                />
                <Caption frame={first} />
              </figure>
            </Reveal>
          )}
        </div>

        <ul className="mt-16 grid items-start gap-10 md:grid-cols-3">
          {rest.map((frame, index) => {
            const style = FRAMES[index % FRAMES.length]!;
            return (
              <li key={frame.title} className={`min-w-0 ${style.item}`}>
                <Reveal delayMs={index * 80}>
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
