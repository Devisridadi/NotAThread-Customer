'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SlideTabs, type SlideTab } from '@/shared/ui/slide-tabs';
import { MobileNav } from './mobile-nav';
import { NavDropdown } from './nav-dropdown';
import type { LandingNavLink, NavKey, NavLink } from './nav-links';
import { useCurrentSection } from './use-current-section';

/* Each tab fills its slot in the track, so the sliding pill lines up with it. */
const ITEM = 'inline-flex min-h-9 items-center rounded-full px-4 text-sm font-medium xl:px-5';

interface LandingMenuProps {
  home: LandingNavLink;
  /** The links after the Collections menu. */
  links: LandingNavLink[];
  menuLinks: NavLink[];
}

/** The landing header's menu on wide screens. */
export function LandingMenu({ home, links, menuLinks }: LandingMenuProps) {
  const [current, choose] = useCurrentSection();
  const [menuOpen, setMenuOpen] = useState(false);
  // While the Collections menu is open, it alone is marked.
  const marked: NavKey = menuOpen ? 'collections' : current;

  const item = (link: LandingNavLink): SlideTab => ({
    id: link.href,
    content: (
      <Link
        href={link.href}
        aria-current={marked === link.key ? (link.key === 'home' ? 'page' : 'location') : undefined}
        onClick={() => link.key && choose(link.key)}
        className={ITEM}
      >
        {link.label}
      </Link>
    ),
  });

  const tabs: SlideTab[] = [
    item(home),
    {
      id: 'collections',
      content: (
        <NavDropdown
          label="Collections"
          links={menuLinks}
          className={`${ITEM} gap-1`}
          current={marked === 'collections'}
          onOpenChange={setMenuOpen}
        />
      ),
    },
    ...links.map(item),
  ];
  const keys: (NavKey | undefined)[] = [home.key, 'collections', ...links.map((link) => link.key)];

  return (
    <nav aria-label="Main" className="hidden lg:block">
      <SlideTabs tabs={tabs} selected={Math.max(0, keys.indexOf(marked))} />
    </nav>
  );
}

/** The same menu behind the button on small screens. */
export function LandingMobileMenu({ links }: { links: LandingNavLink[] }) {
  const [current, choose] = useCurrentSection();

  return (
    <MobileNav
      links={links}
      currentHref={links.find((link) => link.key === current)?.href}
      onSelect={(href) => {
        const key = links.find((link) => link.href === href)?.key;
        if (key) choose(key);
      }}
    />
  );
}
