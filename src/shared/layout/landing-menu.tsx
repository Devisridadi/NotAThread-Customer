'use client';

import Link from 'next/link';
import { useState } from 'react';
import { MobileNav } from './mobile-nav';
import { NavDropdown } from './nav-dropdown';
import type { LandingNavLink, NavKey, NavLink } from './nav-links';
import { useCurrentSection } from './use-current-section';

/* One underline, which draws itself in under the current item. Hovering only changes the colour. */
const ITEM =
  'relative hover:text-brand-hover after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300';
const MARKED = 'after:scale-x-100';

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

  const item = (link: LandingNavLink) => (
    <li key={link.href}>
      <Link
        href={link.href}
        aria-current={marked === link.key ? (link.key === 'home' ? 'page' : 'location') : undefined}
        onClick={() => link.key && choose(link.key)}
        className={`${ITEM} inline-flex min-h-11 items-center ${marked === link.key ? MARKED : ''}`}
      >
        {link.label}
      </Link>
    </li>
  );

  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul className="flex items-center gap-6 text-[0.95rem] xl:gap-12 xl:text-base">
        {item(home)}
        <li>
          <NavDropdown
            label="Collections"
            links={menuLinks}
            className={`${ITEM} ${marked === 'collections' ? MARKED : ''}`}
            current={marked === 'collections'}
            onOpenChange={setMenuOpen}
          />
        </li>
        {links.map(item)}
      </ul>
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
