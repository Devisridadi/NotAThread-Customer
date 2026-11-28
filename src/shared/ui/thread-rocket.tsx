'use client';

import { useEffect, useRef } from 'react';

/**
 * A small rocket, nose down, with a little flickering flame behind it. It rides the tip of the
 * landing page's thread while it draws (globals.css).
 */
export function Rocket({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 44"
      fill="none"
      className={`h-16 w-9 drop-shadow-[0_0_8px_color-mix(in_srgb,var(--thread)_70%,transparent)] ${className}`}
    >
      <g data-rocket-flame="">
        <path d="M8.5 13 Q12 -1 15.5 13 Z" fill="var(--color-hero-peach)" fillOpacity="0.85" />
        <path d="M10.3 13 Q12 5 13.7 13 Z" fill="var(--color-hero-sand)" />
      </g>
      <path d="M7 19 L2 13 L2 22 L7 27 Z M17 19 L22 13 L22 22 L17 27 Z" fill="var(--thread)" />
      <rect x="9" y="12" width="6" height="4" rx="1" fill="color-mix(in srgb, var(--thread) 60%, var(--color-hero-black))" />
      <path d="M12 44 C6 38 6.5 26 7 16 L17 16 C17.5 26 18 38 12 44 Z" fill="var(--color-hero-sand)" />
      <path d="M12 44 C9.5 41.5 8.5 39 8 36.5 L16 36.5 C15.5 39 14.5 41.5 12 44 Z" fill="var(--thread)" />
      <circle cx="12" cy="27" r="2.8" fill="var(--color-hero-lavender)" stroke="var(--thread)" strokeWidth="1" />
    </svg>
  );
}

/**
 * Scales a path drawn in a `1000 x viewHeight` box to the real box, flipping it when mirrored.
 * The thread's paths use only absolute commands, so every number pair is an x, y point.
 */
function fitPath(d: string, width: number, height: number, viewHeight: number, mirrored: boolean) {
  let isX = true;
  return d.replace(/-?\d*\.?\d+/g, (token) => {
    const value = Number(token);
    const scaled = isX ? (mirrored ? width - (value * width) / 1000 : (value * width) / 1000) : (value * height) / viewHeight;
    isX = !isX;
    return scaled.toFixed(1);
  });
}

interface SeamRocketProps {
  /** The seam's path, in its 1000-wide view box. */
  d: string;
  viewHeight: number;
  mirrored: boolean;
  /** The same box as the seam, so the rocket and the drawn line share one scroll timeline. */
  className: string;
}

/**
 * The rocket along a seam. CSS moves it along a motion path as the page scrolls; this only
 * rewrites that path when the seam's box changes size, since the seam stretches to the page width.
 */
export function SeamRocket({ d, viewHeight, mirrored, className }: SeamRocketProps) {
  const track = useRef<HTMLSpanElement>(null);
  const rocket = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = track.current;
    const body = rocket.current;
    if (!box || !body) return;
    const fit = () => {
      const { width, height } = box.getBoundingClientRect();
      body.style.offsetPath = `path('${fitPath(d, width, height, viewHeight, mirrored)}')`;
    };
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  }, [d, viewHeight, mirrored]);

  return (
    <span ref={track} data-seam-track="" className={className}>
      <span ref={rocket} data-seam-rocket="" className="absolute left-0 top-0">
        <Rocket className="block" />
      </span>
    </span>
  );
}
