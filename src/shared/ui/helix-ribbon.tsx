'use client';

import { useEffect, useRef, useState } from 'react';

/*
 * A scroll story, adapted from "HelixRibbonHero" (21st.dev) to the landing page's galaxy. Its two
 * headline lines land letter by letter beside a small photograph; scrolling pulls the lines apart
 * while a ribbon of photographs, bent around a helix, rises through the screen and spins past.
 * The ribbon starts rising as the section scrolls into view; as it leaves, six of its photographs
 * land in a captioned grid, sized to fit the screen, which stays still until the section lets go.
 *
 * The section holds its stage for three screen heights of scroll. The stage is see-through,
 * so the page's sky shows behind it, and it starts below the fixed 64px header. Reduced motion
 * swaps the movement for simple fades. Everything moves through `transform`, `opacity` and
 * `filter` on a single animation loop, which sleeps while the section is off screen.
 */

export interface HelixPicture {
  /** About 3:2. */
  src: string;
  /** The caption in the closing grid, and the picture's description. */
  title: string;
}

interface HelixRibbonProps {
  /** The section's id, for links such as /#story. */
  id: string;
  /** The heading's id, for the section's label. */
  titleId: string;
  /** The heading in two lines; the second is set under the first, from its second word. */
  headline: [string, string];
  portrait: { src: string; alt: string };
  /** Up to twelve ride the ribbon; the first six land in the closing grid. */
  pictures: HelixPicture[];
  /** A small label beside the heading. */
  label: string;
  bio: string;
  scrollHint: string;
}

/** Screen heights the stage is held for. */
const SCREENS = 3;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** 0 before a, 1 after b, linear between. */
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Scroll windows of the story. 0 is the section's top entering at the bottom of the screen, 0.25 is
 * the stage filling the screen and being held, 1 is the stage letting go.
 */
const PHASE = {
  /** The ribbon rises from the moment the section shows. */
  helix: [0.04, 0.88],
  bio: [0.34, 0.42],
  split: [0.3, 0.62],
  /** The six cards land one after another as the ribbon leaves, and stay put until the end. */
  grid: [0.64, 0.76],
  gridStagger: 0.025,
  /** Reduced motion: the heading fades, then the cards fade in, without moving. */
  calmOut: [0.45, 0.55],
  calmIn: [0.55, 0.65],
} as const;

/** Landing progress of card `i`. */
const gridCard = (p: number, i: number) => {
  const a = PHASE.grid[0] + i * PHASE.gridStagger;
  return easeOut(seg(p, a, a + (PHASE.grid[1] - PHASE.grid[0])));
};

/** Pictures per helix turn, slices per picture, and a turn's rise in picture heights. */
const HELIX = { perTurn: 7, slices: 4, pitch: 1.34, tiltZ: -17, tiltX: -9 };

/** The fixed header above the stage. */
const HEADER = 64;

const headlineAt = (p: number) => {
  const t = easeInOut(seg(p, PHASE.split[0], PHASE.split[1]));
  return { l1: t, l2: -t, gone: t >= 1 };
};
const helixAt = (p: number) => {
  const t = seg(p, PHASE.helix[0], PHASE.helix[1]);
  return { rise: easeSine(t) * 0.35 + t * 0.65, spin: -0.85 * Math.PI + t * 2.1 * Math.PI, t };
};
const px = (v: number) => v.toFixed(2) + 'px';

const CSS = [
  '.hrh-root{position:relative;width:100%;isolation:isolate}',
  '.hrh-root img{max-width:none;display:block}',
  ".hrh-stage{position:sticky;top:0;height:100svh;overflow:hidden;color:var(--color-hero-sand);--hrh-g:clamp(16px,2.2vw,32px);font-family:var(--font-sans)}",
  '.hrh-view{position:absolute;inset:0;perspective-origin:50% 50%}',
  '.hrh-scene{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}',
  '.hrh-screw,.hrh-group{position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d}',
  '.hrh-slice{position:absolute;left:0;top:0;transform-origin:0 0;background-repeat:no-repeat;backface-visibility:hidden}',
  ".hrh-line{position:absolute;left:0;top:0;margin:0;white-space:nowrap;font-family:var(--font-anton),Impact,'Arial Narrow',sans-serif;font-weight:400;line-height:1;letter-spacing:-0.005em;text-transform:uppercase;text-shadow:0 0 40px color-mix(in srgb,var(--color-hero-lavender) 35%,transparent)}",
  '.hrh-line2{color:var(--color-hero-peach)}',
  '.hrh-ch{display:inline-block}',
  '.hrh-port{position:absolute;left:0;top:0;overflow:hidden;border-radius:6px;background:var(--color-hero-plum);box-shadow:0 0 0 1px color-mix(in srgb,var(--thread) 60%,transparent),0 18px 40px -18px var(--thread)}',
  '.hrh-root:not([data-ready=true]) .hrh-view,.hrh-root:not([data-ready=true]) .hrh-count,.hrh-root:not([data-ready=true]) .hrh-fade{visibility:hidden}',
  '.hrh-root[data-ready=true] .hrh-ch{animation:hrh-rise .7s cubic-bezier(.2,.75,.2,1) both}',
  '.hrh-root[data-ready=true] .hrh-port{animation:hrh-port .8s cubic-bezier(.2,.75,.2,1) .32s both}',
  '.hrh-port img{width:100%;height:100%;object-fit:cover}',
  '.hrh-root[data-ready=true] .hrh-fade{animation:hrh-fade .7s ease-out .55s both}',
  // The ribbon rises behind the story text, so a nearly solid shade keeps the words clear of it.
  '.hrh-foot{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;padding:var(--hrh-g);padding-top:72px;background:linear-gradient(to bottom,transparent,color-mix(in srgb,var(--color-hero-black) 94%,transparent) 72px)}',
  '@media (max-width:719px){.hrh-foot{flex-direction:column;align-items:stretch;gap:16px}.hrh-hint{align-self:flex-end}}',
  '.hrh-bio{margin:0;max-width:26em;font-size:clamp(14px,1.2vw,18px);font-weight:500;line-height:1.45;color:color-mix(in srgb,var(--color-hero-sand) 90%,transparent)}',
  '.hrh-hint{font-size:12px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;line-height:1;white-space:nowrap;color:var(--color-hero-peach)}',
  '.hrh-count{position:absolute;left:0;top:0;z-index:3;font-size:12px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;line-height:1;white-space:nowrap;color:var(--color-hero-peach)}',
  '.hrh-grid{position:absolute;inset:0;z-index:5;pointer-events:none}',
  '.hrh-card{position:absolute;left:0;top:0;margin:0;opacity:0}',
  '.hrh-card-img{position:relative;overflow:hidden;border-radius:6px;background:var(--color-hero-plum);box-shadow:0 0 0 1px color-mix(in srgb,var(--color-hero-lavender) 35%,transparent),0 24px 50px -28px var(--thread)}',
  '.hrh-card-img img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}',
  '.hrh-cap{display:flex;justify-content:space-between;padding-top:10px;font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;line-height:1}',
  '.hrh-cap span:last-child{color:var(--color-hero-peach)}',
  '@keyframes hrh-rise{from{transform:translateY(60%);filter:blur(12px);opacity:0}60%{opacity:1}to{transform:none;filter:blur(0);opacity:1}}',
  '@keyframes hrh-port{from{clip-path:inset(0 0 100% 0);filter:blur(8px)}to{clip-path:inset(0 0 0 0);filter:blur(0)}}',
  '@keyframes hrh-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
  '@media (prefers-reduced-motion:reduce){.hrh-root[data-ready=true] .hrh-ch,.hrh-root[data-ready=true] .hrh-port,.hrh-root[data-ready=true] .hrh-fade{animation:none}}',
].join('\n');

export function HelixRibbon({ id, titleId, headline, portrait, pictures, label, bio, scrollHint }: HelixRibbonProps) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const screwRef = useRef<HTMLDivElement>(null);
  const l1Ref = useRef<HTMLHeadingElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const portRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  // The ribbon's lower end leaves the screen last, while the cards land, so the six pictures that
  // become cards ride its upper end and are gone before their cards arrive.
  const ribbon = pictures.slice(0, 12).reverse();
  const tiles = pictures.slice(0, 6);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [line1, line2] = headline;

  // Lay out once the section is nearly on screen and the fonts are in (or 2.5 s have passed), so the
  // headline is measured once and its entrance plays as the visitor arrives, not on page load.
  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const root = rootRef.current;
    if (!root) return;
    let live = true;
    let timer = 0;
    const go = () => live && setReady(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(go, 2500);
        document.fonts.ready.then(go, go);
      },
      { rootMargin: '0px 0px 10% 0px' },
    );
    observer.observe(root);
    return () => {
      live = false;
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const view = viewRef.current;
    const group = groupRef.current;
    const screw = screwRef.current;
    const l1 = l1Ref.current;
    const l2 = l2Ref.current;
    const port = portRef.current;
    const countEl = countRef.current;
    const foot = footRef.current;
    const grid = gridRef.current;
    if (!ready || !root || !stage || !view || !group || !screw || !l1 || !l2 || !port || !countEl || !foot || !grid) return;
    const slices = Array.from(screw.children) as HTMLDivElement[];
    const cards = Array.from(grid.children) as HTMLElement[];
    const n = ribbon.length;
    const S = HELIX.slices;

    // ---- layout, redone on resize ----
    const L = {
      W: 0, H: 0, R: 0, cw: 0, ch: 0, pitch: 0, dTheta: 0, persp: 0, zHead: 0,
      cols: 3, slot: [] as { x: number; y: number }[], tw: 0, th: 0, gridY: 0,
    };
    const layout = () => {
      const W = stage.clientWidth;
      // The header covers the stage's top, so the story is centred in the rest.
      const H = stage.clientHeight;
      if (!W || !H) return;
      L.W = W;
      L.H = H;
      const mobile = W < 720;
      view.style.top = px(HEADER);

      // helix
      const room = H - HEADER;
      const U = Math.max(Math.min(W, room * 1.6), room * 0.62);
      L.cw = U * 0.4;
      L.ch = L.cw / 1.5;
      L.dTheta = (Math.PI * 2) / HELIX.perTurn;
      L.R = L.cw / L.dTheta;
      L.pitch = L.ch * HELIX.pitch;
      L.persp = U * 1.05;
      view.style.perspective = px(L.persp);
      const sw = 2 * L.R * Math.sin(L.dTheta / S / 2);
      const dy = (L.pitch * (L.dTheta / S)) / (Math.PI * 2);
      const skew = (Math.atan2(dy, sw) * 180) / Math.PI;
      // Two faces per slice, both readable: the back one is turned round and shows the mirror
      // segment, so the ribbon never shows a picture reversed.
      for (let k = 0; k < slices.length; k++) {
        const back = k % 2;
        const i = Math.floor(k / (2 * S));
        const j = Math.floor(k / 2) % S;
        const a = i * L.dTheta + (j + 0.5) * (L.dTheta / S);
        const y = -(L.pitch * a) / (Math.PI * 2);
        const el = slices[k]!;
        // 1px of overlap each side hides the hairline at every seam.
        el.style.width = px(sw + 2);
        el.style.height = px(L.ch);
        el.style.backgroundSize = px(sw * S) + ' ' + px(L.ch);
        el.style.backgroundPosition = px(1 - (back ? S - 1 - j : j) * sw) + ' 0px';
        el.style.transform =
          'rotateY(' + ((a * 180) / Math.PI).toFixed(3) + 'deg) translate3d(' + px(-sw / 2 - 1) + ',' + px(y - L.ch / 2 + dy / 2) + ',' + px(L.R) +
          ') skewY(' + (-skew).toFixed(3) + 'deg)' + (back ? ' translateX(' + px(sw + 2) + ') rotateY(180deg)' : '');
      }

      // Headline: measured at 100px, then fitted. It sits a little behind the ribbon's front so
      // the near pictures pass in front of it; its layout is enlarged by exactly what the
      // perspective takes away, so it renders at its true size.
      L.zHead = -L.R * 0.45;
      const s = L.persp / (L.persp - L.zHead);
      l1.style.fontSize = '100px';
      l2.style.fontSize = '100px';
      const w1 = l1.offsetWidth;
      const w2 = l2.offsetWidth;
      // Anton's cap height and its baseline in a line-height: 1 box, as fractions of its size.
      const cap = 0.86;
      const base = 0.925;
      const lead1 = l1.querySelector<HTMLElement>('[data-lead]');
      const o2 = lead1 ? lead1.offsetWidth / 100 : 0.5;
      const pw = cap * 0.8;
      const gap = 0.06;
      const lg = cap * 0.1;
      const bw = Math.max(w1 / 100 + gap + pw, o2 + w2 / 100);
      const bh = cap * 2 + lg;
      const f = Math.min(((mobile ? 0.9 : 0.8) * W) / bw, ((mobile ? 0.36 : 0.47) * room) / bh);
      const capH = cap * f;
      const left = -(bw * f) / 2 + (mobile ? 0 : W * 0.015);
      const topY = room * (mobile ? -0.08 : -0.06) - (bh * f) / 2;
      const place = (el: HTMLElement, x: number, capTop: number) => {
        el.style.fontSize = px(f / s);
        el.dataset.x = String(x / s);
        el.dataset.y = String((capTop - base * f + capH) / s);
      };
      place(l1, left, topY);
      place(l2, left + o2 * f, topY + capH + lg * f);
      port.style.width = px((pw * f) / s);
      port.style.height = px(capH / s);
      port.dataset.x = String((left + (w1 / 100 + gap) * f) / s);
      port.dataset.y = String(topY / s);
      // The label sits on the second line's baseline, left of it (under it on phones).
      const labelH = countEl.offsetHeight;
      const baseline2 = topY + capH * 2 + lg * f;
      countEl.style.left = px(W / 2 + left);
      countEl.style.top = px(HEADER + room / 2 + baseline2 + (mobile ? 22 : -labelH));

      // The cards: as large as fits both the width and the height below the header, centred, so
      // the whole grid is in view the moment it lands and never has to move again.
      const g = parseFloat(getComputedStyle(foot).paddingLeft) || 24;
      const cols = mobile ? 2 : 3;
      const rows = Math.ceil(tiles.length / cols);
      const gx = mobile ? 12 : Math.round(g * 0.9);
      const gy = mobile ? 20 : Math.round(g * 1.1);
      const capRow = 22;
      const free = room - 2 * g;
      const byWidth = Math.min((W - 2 * g - (cols - 1) * gx) / cols, 26 * 16);
      const byHeight = ((free - (rows - 1) * gy) / rows - capRow) * 1.5;
      L.cols = cols;
      L.tw = Math.max(80, Math.min(byWidth, byHeight));
      L.th = L.tw / 1.5;
      const gridH = rows * (L.th + capRow) + (rows - 1) * gy;
      const rowW = cols * L.tw + (cols - 1) * gx;
      L.gridY = HEADER + (room - gridH) / 2;
      L.slot = tiles.map((_, i) => ({
        x: (W - rowW) / 2 + (i % cols) * (L.tw + gx),
        y: Math.floor(i / cols) * (L.th + capRow + gy),
      }));
      cards.forEach((card) => {
        const img = card.firstElementChild as HTMLElement;
        img.style.width = px(L.tw);
        img.style.height = px(L.th);
        card.style.width = px(L.tw);
      });

      draw(true);
    };

    // ---- per frame ----
    let cur = 0;
    let goal = 0;
    const shade = new Float32Array(slices.length).fill(-1);
    const draw = (force?: boolean) => {
      const p = cur;
      const { W, H } = L;
      if (!W) return;
      // Reduced motion leaves the ribbon out and fades the heading and cards in place.
      const calm = reduced;
      const out = calm ? 1 - seg(p, PHASE.calmOut[0], PHASE.calmOut[1]) : 1;

      // headline and its surroundings
      const hd = headlineAt(p);
      const shift = W * 0.95;
      const z = L.zHead;
      const s = L.persp / (L.persp - z);
      const setHead = (el: HTMLElement, dx: number) => {
        const x = Number(el.dataset.x) + dx / s;
        const y = Number(el.dataset.y);
        el.style.transform = 'translate3d(' + px(x) + ',' + px(y) + ',' + px(z) + ')';
        el.style.opacity = calm ? String(out) : hd.gone ? '0' : '1';
      };
      setHead(l1, calm ? 0 : hd.l1 * shift);
      setHead(port, calm ? 0 : hd.l1 * shift);
      setHead(l2, calm ? 0 : hd.l2 * shift);
      const bioT = calm ? 1 - out : seg(p, PHASE.bio[0], PHASE.bio[1]);
      foot.style.opacity = String(1 - bioT);
      foot.style.transform = calm ? '' : 'translateY(' + px(bioT * 40) + ')';
      const cT = calm ? 1 - out : seg(p, PHASE.split[0], PHASE.split[0] + 0.08);
      countEl.style.opacity = String(1 - cT);
      countEl.style.transform = 'translateX(' + px(-cT * 30) + ')';

      // helix
      const hx = helixAt(p);
      if (calm || hx.t <= 0 || hx.t >= 1) {
        group.style.visibility = 'hidden';
      } else {
        group.style.visibility = 'visible';
        const span = (L.pitch * ((n - 1) * L.dTheta)) / (Math.PI * 2);
        const reach = H / 2 + span / 2 + L.ch * 1.6;
        const rise = reach - hx.rise * 2 * reach;
        const phi = hx.spin;
        const screwY = -(L.pitch * phi) / (Math.PI * 2);
        const centre = -(span / 2) + screwY;
        group.style.transform =
          'translate3d(' + px(-W * 0.04) + ',' + px(rise - centre) + ',' + px(-L.R) + ') rotateZ(' + HELIX.tiltZ + 'deg) rotateX(' + HELIX.tiltX + 'deg)';
        screw.style.transform = 'rotateY(' + ((phi * 180) / Math.PI).toFixed(3) + 'deg) translateY(' + px(screwY) + ')';
        for (let k = 0; k < slices.length; k++) {
          const i = Math.floor(k / (2 * S));
          const j = Math.floor(k / 2) % S;
          const a = i * L.dTheta + (j + 0.5) * (L.dTheta / S) + phi;
          const c = k % 2 ? -Math.cos(a) : Math.cos(a);
          if (c < -0.05) continue;
          // Pictures facing away dim towards the plum of the sky.
          const b = 0.6 + 0.4 * Math.max(0, c);
          if (force || Math.abs(b - shade[k]!) > 0.015) {
            shade[k] = b;
            slices[k]!.style.filter = 'brightness(' + b.toFixed(3) + ')';
          }
        }
      }

      // The cards. Each lands straight in its final place and stays there.
      for (let i = 0; i < cards.length; i++) {
        const el = cards[i]!;
        const slot = L.slot[i]!;
        const t = calm ? seg(p, PHASE.calmIn[0], PHASE.calmIn[1]) : gridCard(p, i);
        if (t <= 0) {
          el.style.opacity = '0';
          continue;
        }
        const img = el.firstElementChild as HTMLElement;
        const caption = el.lastElementChild as HTMLElement;
        const sy = L.gridY + slot.y;
        if (calm) {
          el.style.opacity = String(t);
          el.style.transform = 'translate(' + px(slot.x) + ',' + px(sy) + ')';
          caption.style.opacity = '1';
          continue;
        }
        // From where the ribbon left, larger and tipped back. Each card arrives from its own side,
        // so none crosses a landed one: the first row from the left, the top and the right,
        // later rows from below.
        const k = 1 - t;
        const grow = 1 + 0.4 * k;
        const w = L.tw * grow;
        const h = L.th * grow;
        const row = Math.floor(i / L.cols);
        const col = i % L.cols;
        const sx = slot.x - (w - L.tw) / 2;
        let fromX = sx;
        let fromY = sy;
        if (row > 0) fromY = H + h * 0.1;
        else if (col === 0) fromX = -w * 1.05;
        else if (col === L.cols - 1) fromX = W + w * 0.05;
        else fromY = -h * 1.05;
        img.style.width = px(w);
        img.style.height = px(h);
        el.style.width = px(w);
        el.style.opacity = String(Math.min(1, t * 3));
        img.style.filter = k > 0.01 ? 'blur(' + (k * 7).toFixed(2) + 'px)' : '';
        el.style.transform =
          'translate(' + px(sx + (fromX - sx) * k) + ',' + px(sy + (fromY - sy) * k) + ') perspective(' + px(L.persp) + ') rotateX(' + (k * 16).toFixed(2) + 'deg)';
        caption.style.opacity = String(seg(t, 0.8, 1));
      }
    };

    // ---- scroll and loop ----
    // From the section's top entering at the bottom of the screen to the stage letting go.
    const target = () => {
      const r = root.getBoundingClientRect();
      return r.height > 0 ? clamp01((window.innerHeight - r.top) / r.height) : 0;
    };
    let raf = 0;
    let last = performance.now();
    let visible = false;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      goal = target();
      if (reduced) cur = goal;
      else {
        // The page's own scrolling is already smoothed, so this only takes the edge off.
        const k = 1 - Math.exp(-dt / 70);
        cur += (goal - cur) * k;
        if (Math.abs(goal - cur) < 0.00005) cur = goal;
      }
      draw();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    // The loop sleeps while the section is off screen.
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]?.isIntersecting ?? false;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(root);
    const ro = new ResizeObserver(() => layout());
    ro.observe(stage);
    layout();
    cur = target();
    draw(true);
    root.setAttribute('data-ready', 'true');
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [ready, reduced, line1, line2, ribbon.length, tiles.length]);

  const letters = (text: string, delay0: number) =>
    Array.from(text).map((c, i) => (
      <span key={i} className="hrh-ch" style={{ animationDelay: delay0 + i * 0.045 + 's' }}>
        {c === ' ' ? <span style={{ display: 'inline-block', width: '0.12em' }} /> : c}
      </span>
    ));
  const firstWord = line1.split(' ')[0] ?? line1;
  const restWords = line1.slice(firstWord.length);

  return (
    <section ref={rootRef} id={id} aria-labelledby={titleId} className="hrh-root" style={{ height: `calc(100svh * ${SCREENS + 1})` }}>
      <style>{CSS}</style>
      <div ref={stageRef} className="hrh-stage">
        <div ref={viewRef} className="hrh-view" style={{ top: HEADER }}>
          <div className="hrh-scene">
            <h2 ref={l1Ref} id={titleId} className="hrh-line" aria-label={`${line1} ${line2}`}>
              <span data-lead="" style={{ display: 'inline-block' }}>
                {letters(firstWord + ' ', 0.08)}
              </span>
              {letters(restWords.trimStart(), 0.08 + (firstWord.length + 1) * 0.045)}
            </h2>
            <div ref={portRef} className="hrh-port">
              <img src={portrait.src} alt={portrait.alt} width={480} height={600} draggable={false} />
            </div>
            <div ref={l2Ref} className="hrh-line hrh-line2" aria-hidden="true">
              {letters(line2, 0.3)}
            </div>
            <div ref={groupRef} className="hrh-group" aria-hidden="true" style={{ visibility: 'hidden' }}>
              <div ref={screwRef} className="hrh-screw">
                {ribbon.flatMap((picture, i) =>
                  Array.from({ length: HELIX.slices * 2 }, (_, j) => (
                    <div key={i + '-' + j} className="hrh-slice" style={{ backgroundImage: 'url(' + JSON.stringify(picture.src) + ')' }} />
                  )),
                )}
              </div>
            </div>
          </div>
        </div>

        <div ref={countRef} className="hrh-count">
          <span className="hrh-fade" style={{ display: 'block' }}>
            {label}
          </span>
        </div>

        <div ref={gridRef} className="hrh-grid">
          {tiles.map((picture, i) => (
            <figure key={picture.src} className="hrh-card">
              <div className="hrh-card-img">
                <img src={picture.src} alt={picture.title} width={720} height={480} loading="lazy" draggable={false} />
              </div>
              <figcaption className="hrh-cap" style={{ opacity: 0 }}>
                <span>{picture.title}</span>
                <span>
                  {i + 1}/{tiles.length}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div ref={footRef} className="hrh-foot">
          <p className="hrh-bio hrh-fade">{bio}</p>
          <span className="hrh-hint hrh-fade">{scrollHint}</span>
        </div>
      </div>
    </section>
  );
}

