import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { Texture } from 'three';

interface PacerProps {
  running: boolean;
  fps: number;
  /** A new value means a paused scene must be drawn again. */
  redrawFor: unknown;
}

/**
 * Draws the scene at a steady rate while it runs. The canvas never schedules frames itself: asked
 * once per screen refresh, its on-demand mode would draw only every second one.
 */
export function Pacer({ running, fps, redrawFor }: PacerProps) {
  const advance = useThree((state) => state.advance);
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);

  useEffect(() => {
    if (!running) return;
    const interval = 1000 / fps;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      frame = window.requestAnimationFrame(tick);
      // The margin absorbs the small jitter between display refreshes.
      if (now - last < interval - 4) return;
      last = now;
      advance(now / 1000);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [running, fps, advance]);

  // A resized canvas is blank until drawn, even while paused.
  useEffect(() => {
    if (running) return;
    const frame = window.requestAnimationFrame((now) => advance(now / 1000));
    return () => window.cancelAnimationFrame(frame);
  }, [running, size, dpr, redrawFor, advance]);

  return null;
}

/** Calls `onSlow` when two samples in a row miss the target rate by more than a third. */
export function SpeedWatch({ running, fps, onSlow }: { running: boolean; fps: number; onSlow: () => void }) {
  const sample = useRef({ skip: 30, frames: 0, seconds: 0, misses: 0 });

  useEffect(() => {
    sample.current = { skip: 30, frames: 0, seconds: 0, misses: 0 };
  }, [running, fps]);

  useFrame((_, delta) => {
    const state = sample.current;
    // Long gaps come from pauses and hidden tabs, and the first frames are always uneven.
    if (!running || delta > 0.5) return;
    if (state.skip > 0) {
      state.skip -= 1;
      return;
    }
    state.frames += 1;
    state.seconds += delta;
    if (state.seconds < 2) return;
    state.misses = state.seconds / state.frames > 1.35 / fps ? state.misses + 1 : 0;
    state.frames = 0;
    state.seconds = 0;
    if (state.misses === 2) {
      state.misses = 0;
      onSlow();
    }
  });

  return null;
}

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/**
 * Prepares the graphics before the first frame: textures are sent one per task and shaders are
 * compiled in the background where the browser can, so the page stays responsive.
 */
export function Warmup({ textures, onDone }: { textures: Texture[]; onDone: () => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    let cancelled = false;
    const prepare = async () => {
      for (const texture of textures) {
        await nextTask();
        if (cancelled) return;
        gl.initTexture(texture);
      }
      await nextTask();
      // A failure here only means the first frame compiles instead.
      await gl.compileAsync(scene, camera).catch(() => undefined);
      if (!cancelled) onDone();
    };
    void prepare();
    return () => {
      cancelled = true;
    };
  }, [textures, gl, scene, camera, onDone]);

  return null;
}
