/*
 * How much 3D this device should attempt. The orbits move slowly, so a weaker machine can draw
 * them less often and less sharply with little visible difference.
 */

/** `lite` is for modest laptops and phones. */
export type Tier = 'full' | 'lite';

export interface Quality {
  /** Frames drawn each second. */
  fps: number;
  /** The most pixels the canvas may draw per frame. */
  pixels: number;
  /** Fewer stars and dust. */
  sparse: boolean;
}

/*
 * Pixel budgets let even a modest laptop draw a 1920x1080 hero at full sharpness: the scene is
 * mostly one textured plane, so its cost is in pixels filled, which any graphics chip of the last
 * decade handles at this size. Only struggling devices drop below the screen's own resolution.
 */
export const QUALITY: Record<Tier | 'floor', Quality> = {
  full: { fps: 60, pixels: 4_200_000, sparse: false },
  lite: { fps: 30, pixels: 2_400_000, sparse: true },
  /** Where a struggling device ends up: the pieces still move, just less often and less sharply. */
  floor: { fps: 20, pixels: 1_000_000, sparse: true },
};

/** Canvas pixels per CSS pixel: never more than the screen shows, nor more than the budget. */
export function pixelRatio(quality: Quality, width: number, height: number): number {
  const budget = Math.sqrt(quality.pixels / Math.max(1, width * height));
  return Math.max(0.75, Math.min(window.devicePixelRatio || 1, 2, budget));
}

/**
 * Returns null when the still picture serves better: no hardware graphics, data saving, or a
 * very small machine.
 */
export function pickTier(): Tier | null {
  const device = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  const cores = device.hardwareConcurrency || 4;
  const memory = device.deviceMemory ?? 8;
  if (device.connection?.saveData || cores <= 2 || memory <= 2) return null;

  try {
    // The browser refuses this context when it would have to draw 3D without a graphics chip.
    const context = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!context) return null;
    const info = context.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(context.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : context.RENDERER));
    context.getExtension('WEBGL_lose_context')?.loseContext();
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) return null;
  } catch {
    return null;
  }

  const phone = window.matchMedia('(pointer: coarse)').matches;
  return phone || cores <= 4 || memory <= 4 ? 'lite' : 'full';
}
