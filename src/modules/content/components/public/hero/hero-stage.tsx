'use client';

import type { HeroScenery } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import { Pause, Play } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { SPACE_TOP } from '@/shared/ui/theme';
import { computeLayout, type SceneLayout } from './orbit-layout';
import { pickTier, type Tier } from './performance';
import { SceneBoundary } from './scene-boundary';
import { StaticOrbits } from './static-orbits';

const GalaxyScene = dynamic(() => import('./scene/galaxy-scene').then((module) => module.GalaxyScene), {
  ssr: false,
});

interface HeroStageProps {
  labelledBy: string;
  orbiters: FileRef[];
  scenery: HeroScenery[];
  horizon: FileRef;
  backdrop: ReactNode;
  children: ReactNode;
}

/** `still` covers reduced motion, data saving, weak or missing graphics and scene failures. */
type Mode = 'pending' | 'scene' | 'still';

/** Runs `task` when the browser is free. Safari lacks requestIdleCallback. */
function whenIdle(task: () => void): () => void {
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(task, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(task, 300);
  return () => clearTimeout(id);
}

/** The hero shell. Owns measuring, scroll exit, pausing and the choice between 3D and still. */
export function HeroStage({ labelledBy, orbiters, scenery, horizon, backdrop, children }: HeroStageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef(0);
  const failedRef = useRef(false);
  const [layout, setLayout] = useState<SceneLayout | null>(null);
  const [mode, setMode] = useState<Mode>('pending');
  const [tier, setTier] = useState<Tier>('lite');
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  const fail = useCallback(() => {
    failedRef.current = true;
    setReady(false);
    setMode('still');
  }, []);
  const markReady = useCallback(() => setReady(true), []);

  // Pick a mode after the page has loaded, so the 3D download never delays the first paint.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cancelIdle = () => {};
    const choose = () => {
      cancelIdle();
      const next = reduced.matches || failedRef.current ? null : pickTier();
      if (!next) {
        setReady(false);
        setMode('still');
        return;
      }
      setTier(next);
      cancelIdle = whenIdle(() => setMode('scene'));
    };
    if (document.readyState === 'complete') choose();
    else window.addEventListener('load', choose, { once: true });
    reduced.addEventListener('change', choose);
    return () => {
      cancelIdle();
      window.removeEventListener('load', choose);
      reduced.removeEventListener('change', choose);
    };
  }, []);

  // Measure the hero and the brand block that the orbits circle.
  useEffect(() => {
    const section = sectionRef.current;
    const focus = section?.querySelector('[data-hero-focus]');
    if (!section || !focus) return;
    const measure = () => {
      const outer = section.getBoundingClientRect();
      const inner = focus.getBoundingClientRect();
      const box = (rect: DOMRect, dx = 0, dy = 0) => ({
        cx: rect.left + dx - outer.left + rect.width / 2,
        cy: rect.top + dy - outer.top + rect.height / 2,
        halfWidth: rect.width / 2,
        halfHeight: rect.height / 2,
      });
      // The star, logo, tagline and button. Their wrapper lifts as the page scrolls, so each is
      // placed by its position inside that wrapper.
      const lifted = focus.firstElementChild;
      const from = lifted?.getBoundingClientRect();
      const parts =
        lifted && from
          ? Array.from(lifted.children, (part) => box(part.getBoundingClientRect(), inner.left - from.left, inner.top - from.top))
          : undefined;
      setLayout(computeLayout({ width: outer.width, height: outer.height }, box(inner), orbiters.length, parts));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    observer.observe(focus);
    return () => observer.disconnect();
  }, [orbiters.length]);

  // Stop rendering while the hero or the tab is hidden.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    // A sliver of the hero is not worth drawing while the visitor reads below it.
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen((entry?.intersectionRatio ?? 1) >= 0.14),
      { threshold: 0.15 },
    );
    observer.observe(section);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Scroll exit. Only reads the scroll position; native scrolling is untouched.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = reduced.matches
        ? 0
        : Math.min(1, Math.max(0, -section.getBoundingClientRect().top / section.offsetHeight));
      // Further down the page nothing changes, so no styles are recalculated.
      if (progress === scrollRef.current) return;
      scrollRef.current = progress;
      section.style.setProperty('--hero-exit', progress.toFixed(3));
    };
    const schedule = () => {
      frame ||= window.requestAnimationFrame(update);
    };
    // Listens only while some of the hero is on screen, so reading further down costs nothing.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) window.addEventListener('scroll', schedule, { passive: true });
      else window.removeEventListener('scroll', schedule);
      schedule();
    });
    observer.observe(section);
    reduced.addEventListener('change', schedule);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      reduced.removeEventListener('change', schedule);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      data-hero=""
      aria-labelledby={labelledBy}
      className="relative isolate flex min-h-[max(100svh,30rem)] flex-col overflow-hidden bg-hero-black text-hero-sand"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/*
          Underneath the canvas: the first frame while it loads, and the picture if it cannot run.
          Once the canvas covers it, it is hidden so the browser stops compositing it.
        */}
        <div className={`absolute inset-0 ${ready ? 'invisible transition-[visibility] duration-700' : ''}`}>
          {backdrop}
          {layout && <StaticOrbits layout={layout} orbiters={orbiters} scenery={scenery} />}
        </div>
        {mode === 'scene' && layout && (
          <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
            <SceneBoundary onError={fail}>
              <GalaxyScene
                layout={layout}
                orbiters={orbiters}
                scenery={scenery}
                horizon={horizon}
                scrollRef={scrollRef}
                tier={tier}
                running={!paused && onScreen && tabVisible && ready}
                onReady={markReady}
                onError={fail}
              />
            </SceneBoundary>
          </div>
        )}
        {/* Leads the artwork into the sky below, ending on its exact colour so no band shows. */}
        <div
          className="absolute inset-x-0 bottom-0 h-40"
          style={{ backgroundImage: `linear-gradient(to bottom, transparent, ${SPACE_TOP})` }}
        />
      </div>

      {children}

      {mode === 'scene' && ready && (
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? 'Play background animation' : 'Pause background animation'}
          className="absolute right-3 top-[4.5rem] z-20 lg:bottom-4 lg:left-4 lg:right-auto lg:top-auto flex size-11 items-center justify-center rounded-full border border-hero-lavender/45 bg-hero-black/55 text-hero-sand hover:border-hero-peach hover:text-hero-peach"
        >
          {paused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
        </button>
      )}
    </section>
  );
}
