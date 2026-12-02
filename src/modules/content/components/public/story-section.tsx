import type { StoryContent } from '@nat/contracts/content/landing';
import { Anton } from 'next/font/google';
import { HelixRibbon } from '@/shared/ui/helix-ribbon';

/** The story's tall headline face, loaded only by this section. */
const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-anton', display: 'swap' });

/*
 * The About story: the heading lands beside a studio photograph; scrolling pulls it apart while a
 * ribbon of photographs spins up through the galaxy, then settles into a captioned grid of the craft.
 */
export function StorySection({ story }: { story: StoryContent }) {
  return (
    <div className={anton.variable}>
      <HelixRibbon
        id="story"
        titleId="story-title"
        headline={story.headline}
        portrait={story.portrait}
        pictures={story.pictures}
        label={`( ${story.eyebrow} )`}
        bio={story.paragraphs.join(' ')}
        scrollHint="Scroll to unravel"
      />
    </div>
  );
}
