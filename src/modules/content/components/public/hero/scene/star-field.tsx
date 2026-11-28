import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { AdditiveBlending, BufferAttribute, BufferGeometry, ShaderMaterial, Vector2 } from 'three';
import { artworkRect, SPIRAL, type SceneLayout } from '../orbit-layout';
import { seeded, TO_CLIP, type MotionRef, type Palette } from './motion';

const pointFragment = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = pow(max(0.0, 1.0 - d), 1.7);
  gl_FragColor = vec4(vColor, a * vAlpha);
}
`;

/* Foreground stars: three loose depths that drift, twinkle and shift with parallax. */
const starVertex = /* glsl */ `
${TO_CLIP}
attribute vec4 aStar;
attribute vec3 aColor;
uniform vec2 uSize;
uniform vec2 uShift;
uniform float uTime;
uniform float uRatio;
uniform float uFade;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float depth = aStar.z;
  float seed = aStar.w;
  vec2 px = vec2(fract(aStar.x + uTime * 0.0011 * depth), aStar.y) * uSize + uShift * depth;
  // Near stars twinkle more deeply than far ones, so the field sparkles without flickering.
  float wave = sin(uTime * (0.5 + seed * 1.4) + seed * 40.0);
  float twinkle = 1.0 - (0.28 + 0.3 * depth) * (0.5 - 0.5 * wave);
  vColor = aColor;
  vAlpha = (0.25 + 0.6 * depth * depth) * twinkle * uFade;
  gl_PointSize = (1.4 + depth * depth * 3.4 * (0.4 + seed)) * uRatio;
  gl_Position = toClip(px, uSize);
}
`;

/* Dust in two spiral arms, turning continuously in the galaxy's inclined plane. */
const dustVertex = /* glsl */ `
${TO_CLIP}
attribute vec3 aDust;
uniform vec2 uSize;
uniform vec2 uCentre;
uniform vec2 uShift;
uniform vec3 uInner;
uniform vec3 uOuter;
uniform float uReach;
uniform float uTime;
uniform float uRatio;
uniform float uFade;
uniform float uTilt;
uniform float uFlat;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float radius = aDust.x;
  float angle = aDust.y + uTime * 0.034;
  vec2 disc = vec2(cos(angle), sin(angle) * uFlat) * radius * uReach;
  float c = cos(uTilt);
  float s = sin(uTilt);
  vec2 px = uCentre + vec2(disc.x * c - disc.y * s, disc.x * s + disc.y * c) + uShift;
  vColor = mix(uInner, uOuter, smoothstep(0.15, 0.75, radius));
  // The middle stays clear behind the heading.
  vAlpha = (0.45 - 0.24 * radius) * smoothstep(0.28, 0.5, radius) * (0.8 + 0.2 * sin(uTime * 0.8 + aDust.z * 30.0)) * uFade;
  gl_PointSize = (1.0 + aDust.z * 1.8) * uRatio;
  gl_Position = toClip(px, uSize);
}
`;

function pointsMaterial(vertexShader: string, uniforms: ShaderMaterial['uniforms']) {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader: pointFragment,
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}

interface StarFieldProps {
  layout: SceneLayout;
  palette: Palette;
  motion: MotionRef;
  /** Fewer points for modest devices. */
  sparse: boolean;
}

export function StarField({ layout, palette, motion, sparse }: StarFieldProps) {
  const narrow = sparse || layout.size.width < 768;

  const stars = useMemo(() => {
    const count = narrow ? 120 : 320;
    const random = seeded(42);
    const tints = [palette.sand, palette.sand, palette.lavender, palette.peach];
    const data = new Float32Array(count * 4);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const depth = 0.25 + random() ** 2 * 0.75;
      data.set([random(), random(), depth, random()], i * 4);
      tints[Math.floor(random() * tints.length)]!.toArray(colors, i * 3);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute('aStar', new BufferAttribute(data, 4));
    geometry.setAttribute('aColor', new BufferAttribute(colors, 3));
    const material = pointsMaterial(starVertex, {
      uSize: { value: new Vector2(1, 1) },
      uShift: { value: new Vector2() },
      uTime: { value: 0 },
      uRatio: { value: 1 },
      uFade: { value: 1 },
    });
    return { geometry, material };
  }, [narrow, palette]);

  const dust = useMemo(() => {
    const count = narrow ? 500 : 1200;
    const random = seeded(7);
    const data = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 0.04 + random() ** 0.8 * 0.96;
      const scatter = (random() + random() + random() - 1.5) * 0.75;
      data.set([radius, (i % 2) * Math.PI + radius * 5.2 + scatter, random()], i * 3);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute('aDust', new BufferAttribute(data, 3));
    const material = pointsMaterial(dustVertex, {
      uSize: { value: new Vector2(1, 1) },
      uCentre: { value: new Vector2() },
      uShift: { value: new Vector2() },
      uInner: { value: palette.peach },
      uOuter: { value: palette.lavender },
      uReach: { value: 1 },
      uTime: { value: 0 },
      uRatio: { value: 1 },
      uFade: { value: 1 },
      uTilt: { value: SPIRAL.tilt },
      uFlat: { value: SPIRAL.ratio },
    });
    return { geometry, material };
  }, [narrow, palette]);

  useEffect(
    () => () => {
      for (const part of [stars, dust]) {
        part.geometry.dispose();
        part.material.dispose();
      }
    },
    [stars, dust],
  );

  useFrame(({ gl }) => {
    const { time, parallaxX, parallaxY, scroll } = motion.current;
    const { size } = layout;
    const rect = artworkRect(size);
    const ratio = gl.getPixelRatio();
    for (const { material } of [stars, dust]) {
      material.uniforms.uSize!.value.set(size.width, size.height);
      material.uniforms.uTime!.value = time;
      material.uniforms.uRatio!.value = ratio;
      material.uniforms.uFade!.value = 1 - scroll * 0.7;
    }
    stars.material.uniforms.uShift!.value.set(parallaxX * -20, parallaxY * -14 - scroll * 90);
    dust.material.uniforms.uShift!.value.set(parallaxX * -7, parallaxY * -5);
    dust.material.uniforms.uCentre!.value.set(rect.left + SPIRAL.x * rect.width, rect.top + SPIRAL.y * rect.height);
    dust.material.uniforms.uReach!.value = rect.width * 0.28 * (1 + scroll * 0.12);
  });

  return (
    <>
      <points geometry={dust.geometry} material={dust.material} renderOrder={1} frustumCulled={false} />
      <points geometry={stars.geometry} material={stars.material} renderOrder={2} frustumCulled={false} />
    </>
  );
}
