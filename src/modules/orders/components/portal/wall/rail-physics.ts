/*
 * Movement of the frames on the picture rail. Each frame swings from its hook like a pendulum and can
 * slide along the rail, pushing its neighbours. Only `transform` changes, and the animation frame
 * loop runs only while something is moving.
 */

/** Smallest space between two frames, in pixels. */
const GAP = 12;
/** Largest swing, in degrees. */
const MAX_ANGLE = 10;
/** Higher values swing faster. */
const STIFFNESS = 2800;
/** Higher values come to rest sooner. */
const DAMPING = 1.5;

interface Frame {
  /** Stays on the rail and slides along it. */
  slot: HTMLElement;
  /** Hangs below the hook and swings. */
  body: HTMLElement;
  angle: number;
  speed: number;
  /** The angle the frame rests at while the pointer is on it. */
  lean: number;
  shift: number;
}

export interface Rail {
  /** Sets a frame swinging. */
  nudge: (index: number, speed: number) => void;
  /** Leans a frame towards the pointer. `position` runs from -1 (left edge) to 1 (right edge). */
  lean: (index: number, position: number) => void;
  /** Moves a frame to an offset from its hook's first place. */
  slide: (index: number, shift: number) => void;
  shiftOf: (index: number) => number;
  destroy: () => void;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** `list` must be positioned, and each of its children must hold the swinging element first. */
export function createRail(list: HTMLElement): Rail {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const frames: Frame[] = [...list.children].map((slot) => ({
    slot: slot as HTMLElement,
    body: slot.firstElementChild as HTMLElement,
    angle: 0,
    speed: 0,
    lean: 0,
    shift: 0,
  }));
  let request = 0;
  let before = 0;

  const step = (now: number) => {
    const seconds = Math.min((now - before) / 1000, 0.032);
    before = now;
    let moving = false;
    for (const frame of frames) {
      const stiffness = STIFFNESS / Math.max(frame.body.offsetHeight * 0.7, 80);
      frame.speed += (-stiffness * (frame.angle - frame.lean) - DAMPING * frame.speed) * seconds;
      frame.angle = clamp(frame.angle + frame.speed * seconds, -MAX_ANGLE, MAX_ANGLE);
      if (Math.abs(frame.speed) > 0.08 || Math.abs(frame.angle - frame.lean) > 0.04) moving = true;
      else {
        frame.speed = 0;
        frame.angle = frame.lean;
      }
      frame.body.style.transform = frame.angle ? `rotate(${frame.angle.toFixed(3)}deg)` : '';
    }
    request = moving ? requestAnimationFrame(step) : 0;
  };

  const wake = () => {
    if (request) return;
    before = performance.now();
    request = requestAnimationFrame(step);
  };

  const nudge = (index: number, speed: number) => {
    const frame = frames[index];
    if (!frame || still.matches) return;
    frame.speed = clamp(frame.speed + speed, -40, 40);
    wake();
  };

  const place = (frame: Frame, shift: number) => {
    const moved = shift - frame.shift;
    frame.shift = shift;
    frame.slot.style.transform = shift ? `translateX(${shift.toFixed(1)}px)` : '';
    return moved;
  };

  const slide = (index: number, wanted: number) => {
    const frame = frames[index];
    if (!frame) return;
    const left = (entry: Frame) => entry.slot.offsetLeft + entry.shift;
    const room = (group: Frame[]) => group.reduce((sum, entry) => sum + entry.slot.offsetWidth + GAP, 0);
    // The frame stops where the frames beyond it would run off the end of the rail.
    const lowest = room(frames.slice(0, index));
    const highest = list.offsetWidth - room(frames.slice(index)) + GAP;
    const target = clamp(frame.slot.offsetLeft + wanted, Math.min(lowest, left(frame)), Math.max(highest, left(frame)));
    place(frame, target - frame.slot.offsetLeft);

    // Push the neighbours out of the way, and let each one swing from the bump.
    for (let i = index + 1; i < frames.length; i++) {
      const previous = frames[i - 1]!;
      const edge = left(previous) + previous.slot.offsetWidth + GAP;
      const next = frames[i]!;
      if (left(next) >= edge) break;
      nudge(i, place(next, edge - next.slot.offsetLeft) * 0.5);
    }
    for (let i = index - 1; i >= 0; i--) {
      const next = frames[i + 1]!;
      const previous = frames[i]!;
      const edge = left(next) - previous.slot.offsetWidth - GAP;
      if (left(previous) <= edge) break;
      nudge(i, place(previous, edge - previous.slot.offsetLeft) * 0.5);
    }
  };

  // A new rail width moves the hooks, so every frame returns to its own place.
  let width = list.offsetWidth;
  const resize = new ResizeObserver(() => {
    if (list.offsetWidth === width) return;
    width = list.offsetWidth;
    frames.forEach((frame) => place(frame, 0));
  });
  resize.observe(list);

  return {
    nudge,
    slide,
    shiftOf: (index) => frames[index]?.shift ?? 0,
    lean: (index, position) => {
      const frame = frames[index];
      if (!frame || still.matches) return;
      // Turning clockwise moves the bottom of the frame to the left.
      frame.lean = clamp(position, -1, 1) * -2.2;
      wake();
    },
    destroy: () => {
      cancelAnimationFrame(request);
      resize.disconnect();
    },
  };
}
