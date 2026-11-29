'use client';

import type { SectionHeading as Heading } from '@nat/contracts/content/landing';
import type { Collection, FileRef } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { isCutout } from '@/shared/lib/photos';
import { SectionHeading } from '@/shared/ui/section-heading';
import { GLASS_PANEL, SECTION_SPACE, SERIF, SHELL } from '@/shared/ui/theme';
import type { UfoView } from '@/shared/ui/ufo-model';

/** Specks of light drifting up the beam: [left %, seconds, delay, rise in rem]. */
const MOTES: [number, number, number, number][] = [
  [44, 2.4, 0, 6.5], [52, 2.9, 0.4, 7.5], [48, 2.2, 0.9, 5.5], [56, 3.1, 1.3, 8],
  [41, 2.7, 1.7, 6], [59, 2.5, 0.2, 7], [50, 3.3, 2.1, 8.5], [46, 2.6, 2.6, 6.5],
];

/** When each step starts after the section comes into view, in ms. */
const ARRIVE = 0;
const BEAM_ON = 900;
const FIRST_CARD = 1150;
const CARD_GAP = 450;

function Card({ collection, planet }: { collection: Collection; planet: FileRef }) {
  const image = collection.image ?? planet;
  return (
    <Link
      href={routes.collections.detail(collection.slug)}
      className={`group relative flex h-full flex-col overflow-hidden ${GLASS_PANEL} transition-transform duration-300 hover:-translate-y-1.5`}
    >
      <span className="relative block aspect-[4/3] bg-[radial-gradient(circle_at_50%_60%,color-mix(in_srgb,var(--color-hero-lavender)_35%,transparent),transparent_70%)]">
        {isCutout(image) ? (
          <Image
            src={image.url}
            alt={image.alt ?? ''}
            fill
            sizes="(min-width: 1024px) 15rem, 45vw"
            className="object-contain p-4 drop-shadow-[0_10px_18px_rgb(0_0_0/0.5)] transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="absolute inset-3 overflow-hidden rounded-md">
            <Image
              src={image.url}
              alt={image.alt ?? ''}
              fill
              sizes="(min-width: 1024px) 15rem, 45vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-1.5 p-4 pt-2">
        <span className={`${SERIF} text-xl leading-tight`}>{collection.name}</span>
        <span className="line-clamp-2 text-xs leading-relaxed text-hero-sand/80">{collection.description}</span>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-hero-peach">
          Explore <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  );
}

interface CollectionUfoProps {
  collections: Collection[];
  heading: Heading;
  /** Stands in for a collection that has no photograph yet. */
  planet: FileRef;
}

/**
 * A small flying saucer drifts in over the collections and beams the cards down one after another.
 * It plays once, when the section first comes into view; nothing is tied to the scroll position.
 */
export function CollectionUfo({ collections, heading, planet }: CollectionUfoProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const ufoRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [arrived, setArrived] = useState(false);
  const [beam, setBeam] = useState(false);
  const [out, setOut] = useState(0);
  const [modelReady, setModelReady] = useState(false);

  // the sequence: arrive, beam on, cards out one by one, beam off
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setArrived(true);
      setOut(collections.length);
      return;
    }
    const timers: number[] = [];
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        // each card starts at the saucer's beam and flies to its own place
        // measured on the saucer's untransformed holder, so it is where the saucer will hover, not where it starts
        const ufo = ufoRef.current?.parentElement?.getBoundingClientRect();
        if (ufo) {
          const fromX = ufo.left + ufo.width / 2, fromY = ufo.top + ufo.height * 0.75;
          cardRefs.current.forEach((card) => {
            if (!card) return;
            const r = card.getBoundingClientRect();
            card.style.setProperty('--from-x', `${fromX - (r.left + r.width / 2)}px`);
            card.style.setProperty('--from-y', `${fromY - (r.top + r.height / 2)}px`);
          });
        }
        timers.push(window.setTimeout(() => setArrived(true), ARRIVE));
        timers.push(window.setTimeout(() => setBeam(true), BEAM_ON));
        collections.forEach((_, i) => {
          timers.push(window.setTimeout(() => setOut(i + 1), FIRST_CARD + i * CARD_GAP));
        });
      },
      { threshold: 0.3 },
    );
    io.observe(section);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [collections]);

  // the 3D saucer: loaded when the section is near, drawn only while it is on screen
  useEffect(() => {
    const canvas = canvasRef.current, section = sectionRef.current;
    if (!canvas || !section) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let view: UfoView | null = null, raf = 0, visible = false, cancelled = false, loading = false;
    const start = performance.now();

    const size = () => {
      const r = canvas.getBoundingClientRect();
      view?.resize(Math.max(1, r.width), Math.max(1, r.height));
    };
    // a slow spin needs no more than 30 frames a second; this halves the GPU work while scrolling
    let lastDraw = 0;
    const frame = (now: number) => {
      raf = 0;
      if (now - lastDraw >= 32) {
        lastDraw = now;
        view?.draw((now - start) / 1000);
      }
      if (visible && !reduced) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && view) raf = requestAnimationFrame(frame); };
    const load = async () => {
      if (loading) return;
      loading = true;
      try {
        const { createUfo } = await import('@/shared/ui/ufo-model');
        const made = await createUfo(canvas);
        if (cancelled) { made.dispose(); return; }
        view = made;
        size();
        // draw once straight away, so the GPU work of the first frame happens now (while the
        // visitor is still above), not in the middle of the cards coming out
        made.draw(0);
        setModelReady(true);
        kick();
      } catch {
        // no WebGL or the model failed: the cards still arrive, just without the saucer
      }
    };

    // fetch it as soon as the page is idle, so it is ready long before the visitor scrolls here
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => void load(), { timeout: 2500 })
      : window.setTimeout(() => void load(), 1200);
    const near = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { near.disconnect(); void load(); }
    }, { rootMargin: '900px 0px' });
    near.observe(section);
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) kick();
    });
    io.observe(canvas);
    const offscreen = new IntersectionObserver((entries) => {
      section.toggleAttribute('data-paused', !entries.some((e) => e.isIntersecting));
    });
    offscreen.observe(section);
    const ro = new ResizeObserver(() => { size(); kick(); });
    ro.observe(canvas);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      near.disconnect();
      io.disconnect();
      offscreen.disconnect();
      ro.disconnect();
      view?.dispose();
    };
  }, []);

  return (
    <section ref={sectionRef} id="collections" aria-labelledby="collections-title" className={`relative overflow-clip ${SECTION_SPACE}`}>
      <div className={SHELL}>
        <SectionHeading id="collections-title" heading={heading} centred />

        {/* the saucer, with its beam */}
        <div className="relative mx-auto mt-6 flex justify-center">
          <div
            ref={ufoRef}
            className={`relative h-[clamp(8rem,13vw,11rem)] w-[clamp(15rem,27vw,21rem)] transition-[translate,scale,opacity] duration-[1100ms] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${
              arrived ? 'translate-x-0 translate-y-0 scale-100 opacity-100' : 'translate-x-[40vw] -translate-y-24 scale-50 opacity-0'
            }`}
          >
            {/* a faint lavender glow around the saucer */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-[-20%] rounded-[50%] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-hero-lavender)_30%,transparent),transparent)]" />
            {/* the beam: layered light, styled in globals.css ([data-beam]) */}
            <span aria-hidden="true" data-beam="" data-on={beam ? '' : undefined}>
              <span data-beam-halo="" />
              <span data-beam-cone=""><i /></span>
              <span data-beam-rays="" />
              <span data-beam-core=""><i /></span>
              {[0, 0.85, 1.7].map((delay) => (
                <span key={delay} data-beam-ring="" style={{ '--delay': `${delay}s` } as CSSProperties} />
              ))}
              {MOTES.map(([x, d, delay, rise]) => (
                <span
                  key={x}
                  data-beam-mote=""
                  style={{ '--x': `${x}%`, '--d': `${d}s`, '--delay': `${delay}s`, '--rise': `${rise}rem` } as CSSProperties}
                />
              ))}
              <span data-beam-source="" />
            </span>
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${modelReady ? 'opacity-100' : 'opacity-0'}`}
            />
          </div>
        </div>

        {/* the five collections, beamed down one after another */}
        <ul className="mt-[clamp(3rem,7vw,5rem)] flex flex-wrap justify-center gap-4">
          {collections.map((collection, i) => (
            <li
              key={collection.id}
              ref={(el) => { cardRefs.current[i] = el; }}
              data-ufo-card=""
              data-out={i < out ? '' : undefined}
              className={`relative isolate w-[calc(50%-0.5rem)] transition-[translate,scale,opacity,filter] duration-[1300ms] ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none sm:w-[calc(33.333%-0.7rem)] lg:w-[calc(20%-0.8rem)] ${
                i < out
                  ? 'translate-x-0 translate-y-0 scale-100 opacity-100 blur-none'
                  : 'translate-x-(--from-x) translate-y-(--from-y) scale-[0.12] opacity-0 blur-[6px]'
              }`}
            >
              <span aria-hidden="true" data-card-glow="" />
              <Card collection={collection} planet={planet} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
