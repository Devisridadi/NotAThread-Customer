import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { ShaderMaterial, Vector2, Vector4, type Texture } from 'three';
import { artworkRect, SPIRAL, type SceneLayout } from '../orbit-layout';
import type { MotionRef, Palette } from './motion';

const vertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

/* The artwork, with its spiral slowly swirling in its own inclined plane. */
const fragmentShader = /* glsl */ `
uniform sampler2D uMap;
uniform vec2 uSize;
uniform vec4 uRect;
uniform vec2 uCore;
uniform vec2 uShift;
uniform vec3 uShade;
uniform float uTilt;
uniform float uRatio;
uniform float uSwirl;
uniform float uPulse;
uniform float uZoom;
uniform float uDim;
varying vec2 vUv;

mat2 turn(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}

void main() {
  vec2 screen = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  vec2 core = uRect.xy + uCore * uRect.zw;
  vec2 offset = (screen - core - uShift) / uZoom;

  vec2 disc = turn(-uTilt) * offset;
  disc.y /= uRatio;
  float radius = length(disc) / uRect.z;
  disc = turn(uSwirl * (1.0 - smoothstep(0.04, 0.34, radius))) * disc;
  disc.y *= uRatio;

  vec2 uv = (core + turn(uTilt) * disc - uRect.xy) / uRect.zw;
  vec3 color = texture2D(uMap, vec2(uv.x, 1.0 - uv.y)).rgb;
  // The bright arms breathe a little.
  float bright = smoothstep(0.45, 0.95, dot(color, vec3(0.34, 0.5, 0.16)));
  color *= 1.0 + bright * uPulse * (1.0 - smoothstep(0.1, 0.4, radius));
  gl_FragColor = vec4(mix(color, uShade, uDim), 1.0);
}
`;

interface BackdropPlaneProps {
  texture: Texture;
  layout: SceneLayout;
  palette: Palette;
  motion: MotionRef;
}

export function BackdropPlane({ texture, layout, palette, motion }: BackdropPlaneProps) {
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
          uCore: { value: new Vector2(SPIRAL.x, SPIRAL.y) },
          uShift: { value: new Vector2() },
          uShade: { value: palette.black },
          uTilt: { value: SPIRAL.tilt },
          uRatio: { value: SPIRAL.ratio },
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
    const rect = artworkRect(size);
    const u = material.uniforms;
    u.uSize!.value.set(size.width, size.height);
    u.uRect!.value.set(rect.left, rect.top, rect.width, rect.height);
    u.uShift!.value.set(parallaxX * -6, parallaxY * -4);
    // Everything starts at zero, so the first frame matches the still picture beneath.
    u.uSwirl!.value = 0.12 * Math.sin((time * Math.PI * 2) / 60);
    u.uPulse!.value = 0.12 * Math.sin(time * 0.5);
    u.uZoom!.value = 1 + 0.012 * (1 - Math.cos((time * Math.PI * 2) / 52)) + scroll * 0.12;
    u.uDim!.value = scroll * 0.55;
  });

  return (
    <mesh material={material} renderOrder={0} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}
