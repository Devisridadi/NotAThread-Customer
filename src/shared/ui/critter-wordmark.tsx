'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';

/*
 * The footer's sign-off: six tufted yarn creatures. They drop in when the footer comes into view,
 * bounce and blink on their own, watch the cursor, and the one under it leans its way.
 * Motion is CSS (globals.css); the script only aims them and notices the footer arriving.
 * With reduced motion they simply sit there.
 */

interface Critter {
  /** Left edge, as a share of the width. */
  left: number;
  /** Size, as a share of the width. */
  size: number;
  /** How far up from the bottom, as a share of the width. */
  lift: number;
  light: string;
  dark: string;
  shape: ReactNode;
  /** Eye centres in the 120 x 120 view box. */
  eyes: [number, number][];
}

const CRITTERS: Critter[] = [
  {
    left: 0.02, size: 0.15, lift: 0.02, light: '#f7d6c4', dark: '#d9957c',
    shape: <circle cx="60" cy="64" r="48" />, eyes: [[46, 60], [72, 60]],
  },
  {
    left: 0.17, size: 0.12, lift: 0.01, light: '#e9a6b1', dark: '#a85d6c',
    shape: (
      <g>
        {[0, 72, 144, 216, 288].map((turn) => (
          <circle key={turn} cx={60 + 28 * Math.sin((turn * Math.PI) / 180)} cy={62 - 28 * Math.cos((turn * Math.PI) / 180)} r="24" />
        ))}
        <circle cx="60" cy="62" r="30" />
      </g>
    ),
    eyes: [[50, 62], [70, 62]],
  },
  {
    left: 0.33, size: 0.16, lift: 0.035, light: '#c9b0cc', dark: '#7d5f86',
    shape: <rect x="12" y="18" width="96" height="92" rx="30" />, eyes: [[46, 58], [74, 58]],
  },
  {
    left: 0.51, size: 0.14, lift: 0.01, light: '#efe6d8', dark: '#b9a98f',
    shape: <path d="M60 10 C66 10 70 14 73 20 L108 92 C112 100 107 108 98 108 L22 108 C13 108 8 100 12 92 L47 20 C50 14 54 10 60 10 Z" />,
    eyes: [[50, 78], [70, 78]],
  },
  {
    left: 0.66, size: 0.15, lift: 0.025, light: '#e7b7a1', dark: '#b76e79',
    shape: (
      <g>
        <circle cx="38" cy="70" r="30" />
        <circle cx="62" cy="50" r="34" />
        <circle cx="86" cy="72" r="28" />
        <rect x="20" y="66" width="80" height="40" rx="20" />
      </g>
    ),
    eyes: [[50, 68], [74, 68]],
  },
  {
    left: 0.83, size: 0.14, lift: 0.015, light: '#b99cc4', dark: '#5e4470',
    shape: <ellipse cx="60" cy="66" rx="52" ry="42" />, eyes: [[46, 62], [72, 62]],
  },
];

/** Size of every creature against its share in CRITTERS. */
const SCALE = 1.05;

function Face({ eyes }: { eyes: [number, number][] }) {
  const [[x1, y], [x2]] = eyes as [[number, number], [number, number]];
  const mid = (x1 + x2) / 2;
  return (
    <g data-critter-look="">
      <g data-critter-eyes="">
        {eyes.map(([x, eyeY]) => (
          <g key={x}>
            <ellipse cx={x} cy={eyeY} rx="5.6" ry="7.2" fill="#231b2b" />
            <circle cx={x + 1.9} cy={eyeY - 2.6} r="2.1" fill="#fff" />
            <circle cx={x - 1.6} cy={eyeY + 2.6} r="0.95" fill="#fff" fillOpacity="0.8" />
          </g>
        ))}
      </g>
      <ellipse cx={x1 - 7} cy={y + 11} rx="6" ry="3.4" fill="#ff8fa3" fillOpacity="0.45" />
      <ellipse cx={x2 + 7} cy={y + 11} rx="6" ry="3.4" fill="#ff8fa3" fillOpacity="0.45" />
      <path d={`M${mid - 4} ${y + 8} Q${mid} ${y + 12.5} ${mid + 4} ${y + 8}`} stroke="#231b2b" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Creature({ critter, index, prefix }: { critter: Critter; index: number; prefix: string }) {
  const body = `${prefix}-b${index}`;
  const shine = `${prefix}-s${index}`;
  const clip = `${prefix}-c${index}`;
  const style = {
    left: `${critter.left * 100}%`,
    bottom: `${critter.lift * 100}vw`,
    width: `${critter.size * SCALE * 100}%`,
    '--drop-delay': `${index * 0.09}s`,
    '--bob-time': `${2.1 + (index % 3) * 0.35}s`,
    '--bob-delay': `${-index * 0.4}s`,
    '--blink-delay': `${index * 0.9}s`,
  } as CSSProperties;

  return (
    <span data-critter="" style={style} className="absolute aspect-square">
      <span data-critter-lean="" className="block size-full">
        <span data-critter-bob="" className="block size-full">
          <svg viewBox="0 0 120 120" className="size-full overflow-visible drop-shadow-[0_12px_12px_rgb(0_0_0/0.45)]">
            <defs>
              <radialGradient id={body} cx="0.36" cy="0.3" r="0.8">
                <stop offset="0" stopColor={critter.light} />
                <stop offset="0.55" stopColor={critter.light} stopOpacity="0.92" />
                <stop offset="1" stopColor={critter.dark} />
              </radialGradient>
              <radialGradient id={shine} cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
              <clipPath id={clip}>{critter.shape}</clipPath>
            </defs>
            {/* A tufted body: a soft shadow, a scalloped tufted rim, the body and a pile of yarn loops. */}
            <g fill={critter.dark} transform="translate(0 2.5)" opacity="0.55">
              {critter.shape}
            </g>
            {/* Under the body, so only the outer half of each tuft shows, and never across the middle. */}
            <g fill="none" stroke={`url(#${body})`} strokeWidth="6.5" strokeDasharray="0.1 6.2" strokeLinecap="round">
              {critter.shape}
            </g>
            <g fill={`url(#${body})`}>{critter.shape}</g>
            <rect width="120" height="120" fill={`url(#${prefix}-pile)`} clipPath={`url(#${clip})`} />
            <ellipse cx="42" cy="36" rx="17" ry="10" transform="rotate(-25 42 36)" fill={`url(#${shine})`} opacity="0.5" clipPath={`url(#${clip})`} />
            <Face eyes={critter.eyes} />
          </svg>
        </span>
      </span>
    </span>
  );
}

export function CritterWordmark() {
  const prefix = `critter${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const stage = useRef<HTMLDivElement>(null);
  const [round, setRound] = useState(0);
  const [arrived, setArrived] = useState(false);

  // Drop them in the first time the footer comes into view.
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setArrived(true);
        observer.disconnect();
      }
    }, { threshold: 0.2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Faces follow the cursor while the creatures are on screen; the one under it leans its way.
  useEffect(() => {
    const node = stage.current;
    if (!node || !arrived || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let point = { x: 0, y: 0 };
    const aim = () => {
      frame = 0;
      node.querySelectorAll<HTMLElement>('[data-critter]').forEach((critter) => {
        const box = critter.getBoundingClientRect();
        const dx = point.x - (box.left + box.width / 2);
        const dy = point.y - (box.top + box.height / 2);
        const length = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, length / 220);
        critter.style.setProperty('--look-x', ((dx / length) * reach).toFixed(2));
        critter.style.setProperty('--look-y', ((dy / length) * reach).toFixed(2));
        critter.toggleAttribute('data-near', length < box.width * 0.6);
      });
    };
    const onMove = (event: PointerEvent) => {
      point = { x: event.clientX, y: event.clientY };
      frame ||= window.requestAnimationFrame(aim);
    };
    let listening = false;
    const observer = new IntersectionObserver(([entry]) => {
      const visible = Boolean(entry?.isIntersecting);
      if (visible && !listening) window.addEventListener('pointermove', onMove, { passive: true });
      if (!visible && listening) window.removeEventListener('pointermove', onMove);
      listening = visible;
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.cancelAnimationFrame(frame);
    };
  }, [arrived]);

  return (
    <div className="relative">
      <div className="absolute right-0 top-0 z-20 sm:right-2">
        <button
          type="button"
          onClick={() => setRound((value) => value + 1)}
          className="inline-flex min-h-11 items-center text-sm text-hero-sand/90 underline decoration-hero-sand/40 underline-offset-4 hover:text-hero-peach"
        >
          Drop them again
        </button>
      </div>
      <div ref={stage} aria-hidden="true" className="relative overflow-x-clip pb-[1vw]">
        {/* The tufted pile every creature shares: rows of small yarn loops, lit from the top left. */}
        <svg className="absolute size-0">
          <defs>
            <radialGradient id={`${prefix}-loop`} cx="0.38" cy="0.32" r="0.7">
              <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
              <stop offset="0.55" stopColor="#fff" stopOpacity="0.05" />
              <stop offset="1" stopColor="#2a1830" stopOpacity="0.32" />
            </radialGradient>
            <pattern id={`${prefix}-pile`} width="6" height="5.2" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="2.6" r="2.7" fill={`url(#${prefix}-loop)`} />
              {[[0, 0], [6, 0], [0, 5.2], [6, 5.2]].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="2.7" fill={`url(#${prefix}-loop)`} />
              ))}
            </pattern>
          </defs>
        </svg>
        {/* The creatures' row is as tall as the tallest one, so no empty band sits above them. */}
        <div key={round} data-critters={arrived ? 'in' : 'waiting'} className="pointer-events-none relative z-10 h-[20.5vw]">
          {CRITTERS.map((critter, index) => (
            <Creature key={index} critter={critter} index={index} prefix={prefix} />
          ))}
        </div>
      </div>
    </div>
  );
}
