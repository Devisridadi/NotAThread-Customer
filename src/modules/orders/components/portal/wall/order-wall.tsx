'use client';

import type { FileRef, Order, Uuid } from '@nat/contracts/entities';
import { routes } from '@nat/contracts/routes';
import { Pause, Play } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { formatDate, formatInr } from '@/shared/lib/format';
import { Media } from '@/shared/ui/media';
import { OrderStatusBadge } from '../order-status-badge';
import { OrderLabelDialog } from './order-label-dialog';
import styles from './order-wall.module.css';
import { createRail, type Rail } from './rail-physics';

/** Wire lengths in pixels, so the frames hang at different heights. */
const DROPS = [40, 88, 28, 104, 56, 72];
/** Shapes for frames that have no photograph. */
const SHAPES = [0.8, 1, 1.25];
/** How long each frame stays lit while the wall moves by itself. */
const TOUR_MS = 4000;

const finish = (order: Order) =>
  order.status === 'delivered' ? 'delivered' : order.status === 'cancelled' ? 'cancelled' : 'active';

const aspectOf = (image: FileRef | null, index: number) =>
  image?.width && image.height ? Math.min(Math.max(image.width / image.height, 0.75), 1.4) : SHAPES[index % 3]!;

const slotOf = (target: EventTarget) => {
  const slot = (target as HTMLElement).closest<HTMLElement>('[data-index]');
  return slot ? { element: slot, index: Number(slot.dataset.index) } : null;
};

interface OrderWallProps {
  orders: Order[];
  /** Product pictures, by product id. */
  images: Record<Uuid, FileRef>;
}

/**
 * Orders as framed pictures on a rail. Each one is a link to its order; with scripts, selecting it
 * lifts the frame and turns it over. Give the component a new `key` when the orders change.
 */
export function OrderWall({ orders, images }: OrderWallProps) {
  const wallRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const rail = useRef<Rail | null>(null);
  const drag = useRef<{ index: number; startX: number; startShift: number; moved: boolean } | null>(null);
  /** True just after a drag, so that letting go does not open the frame. */
  const dragged = useRef(false);

  const [ready, setReady] = useState(false);
  const [pointed, setPointed] = useState<number | null>(null);
  const [toured, setToured] = useState<number | null>(null);
  const [playing, setPlaying] = useState(true);
  /** The pointer or the keyboard is on the wall. */
  const [engaged, setEngaged] = useState(false);
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  const lit = open === null ? (pointed ?? toured) : null;
  const opened = open === null ? null : orders[open];
  const imageOf = (order: Order) => images[order.items[0]?.productId ?? ''] ?? null;

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const created = createRail(list);
    rail.current = created;
    setReady(true);
    // The frames settle after being hung.
    const timers = [...list.children].map((_, index) =>
      window.setTimeout(() => created.nudge(index, index % 2 ? -9 : 9), 150 + index * 90),
    );
    const watcher = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)));
    watcher.observe(list);
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      watcher.disconnect();
      created.destroy();
      rail.current = null;
    };
  }, []);

  // While nobody is using the wall, the light moves from frame to frame.
  const touring = playing && visible && !engaged && open === null;
  useEffect(() => {
    if (!touring || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let turn = -1;
    const timer = window.setInterval(() => {
      const wall = wallRef.current?.getBoundingClientRect();
      const list = listRef.current;
      if (document.hidden || !wall || !list) return;
      // Only frames that can be seen take a turn.
      const seen = [...list.children].flatMap((slot, index) => {
        const box = slot.getBoundingClientRect();
        return box.left >= wall.left && box.right <= wall.right ? [index] : [];
      });
      if (!seen.length) return;
      turn = (turn + 1) % seen.length;
      const next = seen[turn]!;
      setToured(next);
      rail.current?.nudge(next, turn % 2 ? -7 : 7);
    }, TOUR_MS);
    return () => {
      window.clearInterval(timer);
      setToured(null);
    };
  }, [touring]);

  const onPointerDown = (event: PointerEvent) => {
    dragged.current = false;
    const slot = slotOf(event.target);
    // A finger scrolls the rail; a mouse or pen drags the frames along it.
    if (!slot || event.button !== 0 || event.pointerType === 'touch') return;
    drag.current = {
      index: slot.index,
      startX: event.clientX,
      startShift: rail.current?.shiftOf(slot.index) ?? 0,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent) => {
    const held = drag.current;
    if (held) {
      const distance = event.clientX - held.startX;
      if (!held.moved && Math.abs(distance) > 6) {
        held.moved = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      if (held.moved) {
        rail.current?.slide(held.index, held.startShift + distance);
        rail.current?.nudge(held.index, event.movementX * 0.4);
      }
      return;
    }
    const slot = slotOf(event.target);
    if (!slot || event.pointerType !== 'mouse') return;
    const box = slot.element.getBoundingClientRect();
    rail.current?.lean(slot.index, ((event.clientX - box.left) / box.width) * 2 - 1);
    rail.current?.nudge(slot.index, event.movementX * 0.08);
  };

  const release = () => {
    if (drag.current?.moved) dragged.current = true;
    drag.current = null;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    dragged.current = false;
    const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    const slot = direction ? slotOf(event.target) : null;
    if (!slot) return;
    event.preventDefault();
    if (event.shiftKey) {
      rail.current?.slide(slot.index, rail.current.shiftOf(slot.index) + direction * 32);
      rail.current?.nudge(slot.index, direction * 6);
    } else {
      listRef.current?.children[slot.index + direction]?.querySelector('a')?.focus();
    }
  };

  return (
    <div
      ref={wallRef}
      data-lit={lit === null ? undefined : true}
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setEngaged(false)}
      className={`${styles.wall} rounded-3xl border border-border`}
    >
      <div className="relative flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 pb-3 pt-4 sm:px-6">
        <p className="max-w-[70ch] text-sm text-text-muted">
          Select a frame to turn it over and read its label.
          <span className="pointer-coarse:hidden"> You can also drag a frame along the rail.</span>
        </p>
        {ready && (
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brand bg-surface px-4 text-sm font-semibold text-brand hover:bg-brand hover:text-brand-contrast motion-reduce:hidden"
          >
            {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
            {playing ? 'Pause motion' : 'Play motion'}
          </button>
        )}
      </div>
      <div className={styles.scroller}>
        <ul
          ref={listRef}
          aria-label="Your orders on the picture rail"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={release}
          onPointerCancel={release}
          onKeyDown={onKeyDown}
          // The browser's own dragging of the picture would take the pointer away.
          onDragStart={(event) => event.preventDefault()}
          className={styles.rail}
        >
          {orders.map((order, index) => {
            const image = imageOf(order);
            return (
              <li
                key={order.id}
                data-index={index}
                data-lit={lit === index || undefined}
                onPointerEnter={(event) => event.pointerType === 'mouse' && setPointed(index)}
                onPointerLeave={() => {
                  setPointed(null);
                  rail.current?.lean(index, 0);
                  // A drag that has not started yet ends when the pointer leaves the frame.
                  if (drag.current && !drag.current.moved) drag.current = null;
                }}
                className={styles.slot}
                style={
                  { '--drop': `${DROPS[index % DROPS.length]}px`, '--aspect': aspectOf(image, index) } as CSSProperties
                }
              >
                <div className={styles.body}>
                  <span aria-hidden="true" className={styles.hook} />
                  <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className={styles.wires}>
                    <path d="M0 100 L50 0 L100 100" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <Link
                    href={routes.orders.detail(order.ref)}
                    aria-haspopup="dialog"
                    draggable={false}
                    onFocus={(event) => event.currentTarget.matches(':focus-visible') && setPointed(index)}
                    onBlur={() => setPointed(null)}
                    onClick={(event) => {
                      // Opening in a new tab keeps working as for any link.
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      if (!dragged.current) setOpen(index);
                      dragged.current = false;
                    }}
                    className={styles.link}
                  >
                    <span className={styles.frame} data-finish={finish(order)}>
                      <span aria-hidden="true" className={styles.lamp} />
                      <span aria-hidden="true" className={styles.glow} />
                      <span className={styles.mat}>
                        <Media image={image} tone={index} sizes="22rem" className={styles.print!} decorative eager={index < 6} />
                      </span>
                    </span>
                    <span className={styles.tag}>
                      <span className="whitespace-nowrap text-sm font-semibold">{order.ref}</span>
                      <OrderStatusBadge status={order.status} />
                      <span className="text-xs text-text-muted">
                        <span className="font-semibold text-text">{formatInr(order.pricing.totalPaise)}</span> ·{' '}
                        {formatDate(order.placedAt)}
                      </span>
                      <span className="sr-only">
                        {order.items.map((item) => `${item.nameSnapshot} × ${item.quantity}`).join(', ')}
                      </span>
                    </span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      {opened && (
        <OrderLabelDialog order={opened} image={imageOf(opened)} tone={open!} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}
