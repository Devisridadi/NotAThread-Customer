'use client';

import type { HeroScenery } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { LinearFilter, TextureLoader, type PerspectiveCamera, type Texture } from 'three';
import { CAMERA_DISTANCE, type SceneLayout } from '../orbit-layout';
import { BackdropPlane } from './backdrop-plane';
import { readPalette, type Motion, type MotionRef, type Palette } from './motion';
import { OrbitSystem } from './orbit-system';
import { Scenery } from './scenery';
import { StarField } from './star-field';

interface GalaxySceneProps {
  layout: SceneLayout;
  orbiters: FileRef[];
  scenery: HeroScenery[];
  horizon: FileRef;
  scrollRef: { current: number };
  /** False pauses every movement. */
  running: boolean;
  onReady: () => void;
  onError: () => void;
}

interface Assets {
  backdrop: Texture;
  horizon: Texture;
  orbiters: Texture[];
  scenery: Texture[];
  palette: Palette;
}

/** Loads the artwork, reusing the images the page has already downloaded. */
function useAssets(
  orbiters: FileRef[],
  scenery: HeroScenery[],
  horizon: FileRef,
  onError: () => void,
): Assets | null {
  const [assets, setAssets] = useState<Assets | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loaded: Texture[] = [];
    const loader = new TextureLoader();
    const fetchTexture = async (url: string) => {
      const texture = await loader.loadAsync(url);
      texture.minFilter = LinearFilter;
      texture.generateMipmaps = false;
      loaded.push(texture);
      return texture;
    };

    const load = async () => {
      const poster = document.querySelector<HTMLImageElement>('[data-hero-backdrop]');
      if (!poster) throw new Error('The hero backdrop is missing');
      await poster.decode();
      // The same address comes from the cache. A detached image reports its pixel size, whereas
      // the one on the page reports its layout size, which WebGL cannot upload correctly.
      const [backdrop, ground, pieces, bodies] = await Promise.all([
        fetchTexture(poster.currentSrc),
        fetchTexture(horizon.url),
        Promise.all(orbiters.map((image) => fetchTexture(image.url))),
        Promise.all(scenery.map((item) => fetchTexture(item.image.url))),
      ]);
      if (!cancelled) {
        setAssets({ backdrop, horizon: ground, orbiters: pieces, scenery: bodies, palette: readPalette(poster) });
      }
    };

    load().catch(() => {
      if (!cancelled) onError();
    });

    return () => {
      cancelled = true;
      loaded.forEach((texture) => texture.dispose());
    };
  }, [orbiters, scenery, horizon, onError]);

  return assets;
}

/** Advances the shared clock and parallax, and keeps one scene unit equal to one CSS pixel. */
function Driver({
  motion,
  running,
  scrollRef,
  height,
}: {
  motion: MotionRef;
  running: boolean;
  scrollRef: { current: number };
  height: number;
}) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const invalidate = useThree((state) => state.invalidate);
  const setDpr = useThree((state) => state.setDpr);
  const pointer = useRef({ x: 0, y: 0, mouse: false });
  const speed = useRef({ frames: 0, seconds: 0, lowered: false });

  useEffect(() => {
    camera.fov = (2 * Math.atan(height / 2 / CAMERA_DISTANCE) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, height, invalidate]);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
        mouse: true,
      };
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useFrame((_, delta) => {
    const state = motion.current;
    state.scroll = scrollRef.current;
    if (!running) return;
    // Capped so that returning to a hidden tab never makes the scene jump.
    const step = Math.min(delta, 1 / 20);
    state.time += step;

    // Without a mouse, drift slowly on its own.
    const { x, y, mouse } = pointer.current;
    const targetX = mouse ? x : Math.sin(state.time * 0.21) * 0.6;
    const targetY = mouse ? y : Math.sin(state.time * 0.16) * 0.45;
    const ease = 1 - Math.exp(-step * 2.4);
    state.parallaxX += (targetX - state.parallaxX) * ease;
    state.parallaxY += (targetY - state.parallaxY) * ease;

    // Drop to one pixel per point if the device cannot keep up.
    const sample = speed.current;
    if (sample.lowered || delta > 0.25) return;
    sample.frames += 1;
    sample.seconds += delta;
    if (sample.frames === 120) {
      if (sample.seconds / sample.frames > 1 / 42) {
        sample.lowered = true;
        setDpr(1);
      }
      sample.frames = 0;
      sample.seconds = 0;
    }
  }, -1);

  return null;
}

/** Reports once the first frames are on screen. */
function Ready({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 2) onReady();
    else if (frames.current < 2) invalidate();
  });
  return null;
}

export function GalaxyScene({
  layout,
  orbiters,
  scenery,
  horizon,
  scrollRef,
  running,
  onReady,
  onError,
}: GalaxySceneProps) {
  const motion = useRef<Motion>({ time: 0, parallaxX: 0, parallaxY: 0, scroll: 0 });
  const assets = useAssets(orbiters, scenery, horizon, onError);
  if (!assets) return null;

  return (
    <Canvas
      flat
      linear
      legacy
      frameloop={running ? 'always' : 'demand'}
      dpr={[1, layout.size.width < 768 ? 1.5 : 1.75]}
      camera={{ position: [0, 0, CAMERA_DISTANCE], near: 10, far: 4000 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          'webglcontextlost',
          () => {
            // Unmounting also loses the context, after the canvas has left the page.
            if (gl.domElement.isConnected) onError();
          },
          { once: true },
        );
      }}
    >
      <Driver motion={motion} running={running} scrollRef={scrollRef} height={layout.size.height} />
      <BackdropPlane texture={assets.backdrop} layout={layout} palette={assets.palette} motion={motion} />
      <StarField layout={layout} palette={assets.palette} motion={motion} />
      <Scenery
        scenery={scenery}
        textures={assets.scenery}
        horizon={{ image: horizon, texture: assets.horizon }}
        layout={layout}
        motion={motion}
      />
      <OrbitSystem
        orbiters={orbiters}
        textures={assets.orbiters}
        layout={layout}
        palette={assets.palette}
        motion={motion}
      />
      <Ready onReady={onReady} />
    </Canvas>
  );
}
