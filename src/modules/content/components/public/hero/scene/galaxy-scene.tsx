'use client';

import type { HeroScenery } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LinearFilter, LinearMipmapLinearFilter, Texture, type PerspectiveCamera } from 'three';
import { CAMERA_DISTANCE, type SceneLayout } from '../orbit-layout';
import { pixelRatio, QUALITY, type Tier } from '../performance';
import { BackdropPlane } from './backdrop-plane';
import { readPalette, type Motion, type MotionRef, type Palette } from './motion';
import { OrbitSystem } from './orbit-system';
import { Pacer, SpeedWatch, Warmup } from './pacing';
import { Scenery } from './scenery';
import { StarField } from './star-field';

interface GalaxySceneProps {
  layout: SceneLayout;
  orbiters: FileRef[];
  scenery: HeroScenery[];
  horizon: FileRef;
  scrollRef: { current: number };
  /** Where the scene starts. It steps down by itself if the device cannot keep up. */
  tier: Tier;
  /** False pauses every movement. */
  running: boolean;
  onReady: () => void;
  onError: () => void;
  /** Called when even the lightest setting is too heavy. */
}

interface Assets {
  backdrop: Texture;
  horizon: Texture;
  orbiters: Texture[];
  scenery: Texture[];
  all: Texture[];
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
    // Decoding before the upload keeps that work off the main thread. Pieces drawn smaller than
    // their file get mipmaps and angled filtering, so they shrink cleanly instead of shimmering.
    // The backdrop is drawn at about its own size, so it skips them and its upload stays quick.
    const fetchTexture = async (url: string, shrinks = true) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      const texture = new Texture(image);
      texture.minFilter = shrinks ? LinearMipmapLinearFilter : LinearFilter;
      texture.generateMipmaps = shrinks;
      texture.anisotropy = shrinks ? 8 : 1;
      texture.needsUpdate = true;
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
        fetchTexture(poster.currentSrc, false),
        fetchTexture(horizon.url),
        Promise.all(orbiters.map((image) => fetchTexture(image.url))),
        Promise.all(scenery.map((item) => fetchTexture(item.image.url))),
      ]);
      if (!cancelled) {
        setAssets({
          backdrop,
          horizon: ground,
          orbiters: pieces,
          scenery: bodies,
          all: [backdrop, ground, ...pieces, ...bodies],
          palette: readPalette(poster),
        });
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
  const pointer = useRef({ x: 0, y: 0, mouse: false });

  useEffect(() => {
    camera.fov = (2 * Math.atan(height / 2 / CAMERA_DISTANCE) * 180) / Math.PI;
    camera.updateProjectionMatrix();
  }, [camera, height]);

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
  }, -1);

  return null;
}

/** Draws the first frame and reports it. */
function Ready({ onReady }: { onReady: () => void }) {
  const advance = useThree((state) => state.advance);
  useEffect(() => {
    const frame = window.requestAnimationFrame((now) => {
      advance(now / 1000);
      onReady();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [advance, onReady]);
  return null;
}

export function GalaxyScene({
  layout,
  orbiters,
  scenery,
  horizon,
  scrollRef,
  tier,
  running,
  onReady,
  onError,
}: GalaxySceneProps) {
  const motion = useRef<Motion>({ time: 0, parallaxX: 0, parallaxY: 0, scroll: 0 });
  const assets = useAssets(orbiters, scenery, horizon, onError);
  const [warm, setWarm] = useState(false);
  // 0: the device's own setting, 1: light, 2: the floor. It only steps down, and never stops.
  const [step, setStep] = useState(0);
  const quality = step === 0 ? QUALITY[tier] : step === 1 ? QUALITY.lite : QUALITY.floor;
  // Stars are built once, so stepping down never rebuilds them mid-animation.
  const sparse = QUALITY[tier].sparse;
  const { width, height } = layout.size;
  const dpr = useMemo(() => pixelRatio(quality, width, height), [quality, width, height]);

  const markWarm = useCallback(() => setWarm(true), []);
  // A slow device draws fewer, smaller frames rather than freezing the pieces.
  const stepDown = useCallback(() => {
    setStep((current) => (current === 0 && tier === 'lite' ? 2 : Math.min(2, current + 1)));
  }, [tier]);

  if (!assets) return null;

  return (
    <Canvas
      flat
      linear
      legacy
      // Nothing draws until the graphics are prepared. After that, Pacer draws every frame.
      frameloop="never"
      dpr={dpr}
      camera={{ position: [0, 0, CAMERA_DISTANCE], near: 10, far: 4000 }}
      // Every edge here is a soft texture or a shader glow, so antialiasing would only cost speed.
      gl={{ antialias: false, depth: false, stencil: false, powerPreference: 'default' }}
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
      <Driver motion={motion} running={running} scrollRef={scrollRef} height={height} />
      <BackdropPlane texture={assets.backdrop} layout={layout} palette={assets.palette} motion={motion} />
      <StarField layout={layout} palette={assets.palette} motion={motion} sparse={sparse} />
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
      <Warmup textures={assets.all} onDone={markWarm} />
      {warm && (
        <>
          <Ready onReady={onReady} />
          <Pacer running={running} fps={quality.fps} redrawFor={layout} />
          <SpeedWatch running={running} fps={quality.fps} onSlow={stepDown} />
        </>
      )}
    </Canvas>
  );
}
