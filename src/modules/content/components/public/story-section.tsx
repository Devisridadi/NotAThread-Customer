import type { StoryContent } from '@nat/contracts/content/landing';
import { Media } from '@/shared/ui/media';
import { Reveal } from '@/shared/ui/reveal';
import { Section } from '@/shared/ui/section';

export function StorySection({ story }: { story: StoryContent }) {
  return (
    <Section id="story" eyebrow={story.eyebrow} title={story.title} muted>
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <Media
            image={story.image}
            tone={3}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="aspect-[4/3] w-full rounded-3xl"
          />
        </Reveal>
        <Reveal delayMs={80}>
          <div className="space-y-4">
            {story.paragraphs.map((paragraph) => (
              <p key={paragraph} className="leading-relaxed text-text-muted">
                {paragraph}
              </p>
            ))}
          </div>
          <dl className="mt-8 grid gap-5 sm:grid-cols-3">
            {story.highlights.map((item) => (
              <div key={item.title} className="border-t-2 border-accent pt-3">
                <dt className="font-display text-xl font-semibold text-brand">{item.title}</dt>
                <dd className="mt-1 text-sm text-text-muted">{item.body}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </Section>
  );
}
