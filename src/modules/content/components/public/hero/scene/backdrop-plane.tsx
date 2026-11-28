import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { ShaderMaterial, Vector2, Vector4, type Texture } from 'three';
import { backdropRect, type SceneLayout } from '../orbit-layout';
import type { MotionRef, Palette } from './motion';

const vertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

/* The photograph, with its disc slowly swirling in its own inclined plane around the core. */
const fragmentShader = /* glsl */ `
uniform sampler2D uMap;
uniform vec2 uSize;
uniform vec4 uRect;
uniform vec2 uCore;
uniform vec2 uShift;
uniform vec3 uGlow;
uniform vec3 uShade;
uniform float uSwirl;
uniform float uPulse;
uniform float uZoom;
uniform float uDim;
varying vec2 vUv;

const float TILT = -0.50;
const float RATIO = 0.42;

mat2 turn(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}

void main() {
  vec2 screen = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  vec2 core = uRect.xy + uCore * uRect.zw;
  vec2 offset = (screen - core - uShift) / uZoom;

  vec2 disc = turn(-TILT) * offset;
  disc.y /= RATIO;
  float radius = length(disc) / uRect.z;
  disc = turn(uSwirl * (1.0 - smoothstep(0.03, 0.44, radius))) * disc;
  disc.y *= RATIO;

  vec2 uv = (core + turn(TILT) * disc - uRect.xy) / uRect.zw;
  vec3 color = texture2D(uMap, vec2(uv.x, 1.0 - uv.y)).rgb;
  color += uGlow * exp(-radius * radius * 170.0) * uPulse;
  gl_FragColor = vec4(mix(color, uShade, uDim), 1.0);
}
`;

interface BackdropPlaneProps {
  texture: Texture;
  layout: SceneLayout;
  focus: { x: number; y: number };
  palette: Palette;
  motion: MotionRef;
}

export function BackdropPlane({ texture, layout, focus, palette, motion }: BackdropPlaneProps) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uMap: { value: texture },
          uSize: { value: new Vector2(1, 1) },
          uRect: { value: new Vector4(0, 0, 1, 1) },
          uCore: { value: new Vector2(0.5, 0.5) },
          uShift: { value: new Vector2() },
          uGlow: { value: palette.gold },
          uShade: { value: palette.black },
          uSwirl: { value: 0 },
          uPulse: { value: 0 },
          uZoom: { value: 1 },
          uDim: { value: 0 },
        },
      }),
    [texture, palette],
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    const { time, parallaxX, parallaxY, scroll } = motion.current;
    const { size } = layout;
    const image = texture.image as HTMLImageElement;
    const rect = backdropRect(size, image.naturalWidth / image.naturalHeight, focus);
    const u = material.uniforms;
    u.uSize!.value.set(size.width, size.height);
    u.uRect!.value.set(rect.left, rect.top, rect.width, rect.height);
    u.uCore!.value.set(focus.x, focus.y);
    u.uShift!.value.set(parallaxX * -7, parallaxY * -5);
    // Everything starts at zero, so the first frame matches the still photograph beneath.
    u.uSwirl!.value = 0.13 * Math.sin((time * Math.PI * 2) / 64);
    u.uPulse!.value = 0.07 * (1 - Math.cos(time * 0.5));
    u.uZoom!.value = 1 + 0.016 * (1 - Math.cos((time * Math.PI * 2) / 52)) + scroll * 0.12;
    u.uDim!.value = scroll * 0.55;
  });

  return (
    <mesh material={material} renderOrder={0} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}
