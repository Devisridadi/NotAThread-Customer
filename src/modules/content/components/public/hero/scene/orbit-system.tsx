import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector4,
  type Group,
  type Texture,
} from 'three';
import {
  CAMERA_DISTANCE,
  clearance,
  cutoutOpacity,
  fitCutout,
  orbitPoint,
  orbitTilt,
  type OrbitItem,
  type SceneLayout,
} from '../orbit-layout';
import { TO_CLIP, type MotionRef, type Palette } from './motion';

const SEGMENTS = 220;

const ringVertex = /* glsl */ `
${TO_CLIP}
attribute float aAngle;
attribute float aSide;
uniform vec2 uSize;
uniform vec2 uCentre;
uniform vec2 uAxes;
uniform float uTilt;
uniform float uWidth;
varying float vSide;
varying float vAngle;
varying vec2 vScreen;

vec2 pointAt(float a) {
  vec2 p = vec2(cos(a), sin(a)) * uAxes;
  float c = cos(uTilt);
  float s = sin(uTilt);
  return uCentre + vec2(p.x * c - p.y * s, p.x * s + p.y * c);
}

void main() {
  vec2 tangent = pointAt(aAngle + 0.01) - pointAt(aAngle - 0.01);
  vec2 normal = normalize(vec2(-tangent.y, tangent.x));
  vec2 px = pointAt(aAngle) + normal * aSide * uWidth * (1.0 + 0.3 * sin(aAngle));
  vSide = aSide;
  vAngle = aAngle;
  vScreen = px;
  gl_Position = toClip(px, uSize);
}
`;

/* A thin golden line with a soft halo, a trail behind its cut-out and a slow travelling glint. */
const ringFragment = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uHot;
uniform vec4 uFocus;
uniform float uHead;
uniform float uGlint;
uniform float uOpacity;
varying float vSide;
varying float vAngle;
varying vec2 vScreen;

void main() {
  float d = abs(vSide);
  float line = exp(-d * d * 70.0) + exp(-d * d * 5.0) * 0.2;
  float trail = exp(-mod(uHead - vAngle, 6.2831853) * 1.35);
  float glint = pow(max(0.0, cos(vAngle - uGlint)), 40.0);
  float near = 0.62 + 0.38 * sin(vAngle);
  vec2 q = abs(vScreen - uFocus.xy) / uFocus.zw;
  float clear = smoothstep(0.7, 1.3, pow(pow(q.x, 4.0) + pow(q.y, 4.0), 0.25));
  float alpha = line * (0.3 + 0.9 * trail + 0.55 * glint) * near * mix(0.2, 1.0, clear) * uOpacity;
  gl_FragColor = vec4(mix(uColor, uHot, max(trail * 0.65, glint)), alpha);
}
`;

const spriteVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/* The tufted piece, shaded by distance and rim lit from the side facing the galaxy core. */
const cutoutFragment = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uRim;
uniform vec3 uTint;
uniform vec2 uLight;
uniform float uBrightness;
uniform float uOpacity;
uniform float uEdge;
varying vec2 vUv;

void main() {
  vec4 texel = texture2D(uMap, vUv);
  if (texel.a < 0.02) discard;
  float rim = clamp(texel.a - texture2D(uMap, vUv + uLight * 0.028).a, 0.0, 1.0);
  vec3 face = texel.rgb * uBrightness * (0.94 + 0.12 * dot(vUv - 0.5, uLight));
  vec3 color = mix(face + uRim * rim * 0.75, uTint * (0.35 + texel.r * 0.35), uEdge);
  gl_FragColor = vec4(color, texel.a * uOpacity);
}
`;

const glowFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  gl_FragColor = vec4(uColor, pow(max(0.0, 1.0 - d), 2.2) * uOpacity);
}
`;

function ringGeometry(): BufferGeometry {
  const angles = new Float32Array((SEGMENTS + 1) * 2);
  const sides = new Float32Array((SEGMENTS + 1) * 2);
  const index: number[] = [];
  for (let i = 0; i <= SEGMENTS; i += 1) {
    const angle = (i / SEGMENTS) * Math.PI * 2;
    angles.set([angle, angle], i * 2);
    sides.set([-1, 1], i * 2);
    if (i < SEGMENTS) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array((SEGMENTS + 1) * 6), 3));
  geometry.setAttribute('aAngle', new BufferAttribute(angles, 1));
  geometry.setAttribute('aSide', new BufferAttribute(sides, 1));
  geometry.setIndex(index);
  return geometry;
}

/* Copies stacked behind the front face give each piece the thickness of its pile. */
const LAYERS = [-9, -6, -3, 0] as const;

interface BodyProps {
  index: number;
  item: OrbitItem;
  texture: Texture;
  layout: SceneLayout;
  palette: Palette;
  motion: MotionRef;
  ring: BufferGeometry;
  plane: PlaneGeometry;
}

function OrbitBody({ index, item, texture, layout, palette, motion, ring, plane }: BodyProps) {
  const group = useRef<Group>(null);
  const piece = useRef<Group>(null);

  const materials = useMemo(() => {
    const flat = { transparent: true, depthTest: false, depthWrite: false } as const;
    const track = new ShaderMaterial({
      ...flat,
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
      blending: AdditiveBlending,
      uniforms: {
        uSize: { value: new Vector2(1, 1) },
        uCentre: { value: new Vector2() },
        uAxes: { value: new Vector2(1, 1) },
        uFocus: { value: new Vector4(0, 0, 1, 1) },
        uColor: { value: palette.gold },
        uHot: { value: palette.sand },
        uTilt: { value: 0 },
        uWidth: { value: 7 },
        uHead: { value: 0 },
        uGlint: { value: 0 },
        uOpacity: { value: 1 },
      },
    });
    const glow = new ShaderMaterial({
      ...flat,
      vertexShader: spriteVertex,
      fragmentShader: glowFragment,
      blending: AdditiveBlending,
      uniforms: {
        uColor: { value: index % 2 === 0 ? palette.lavender : palette.gold },
        uOpacity: { value: 0 },
      },
    });
    const layers = LAYERS.map(
      (offset) =>
        new ShaderMaterial({
          ...flat,
          vertexShader: spriteVertex,
          fragmentShader: cutoutFragment,
          uniforms: {
            uMap: { value: texture },
            uRim: { value: palette.gold },
            uTint: { value: palette.lavender },
            uLight: { value: new Vector2(0, 1) },
            uBrightness: { value: 1 },
            uOpacity: { value: 1 },
            uEdge: { value: offset === 0 ? 0 : 1 },
          },
        }),
    );
    return { track, glow, layers };
  }, [index, texture, palette]);

  useEffect(
    () => () => {
      materials.track.dispose();
      materials.glow.dispose();
      materials.layers.forEach((layer) => layer.dispose());
    },
    [materials],
  );

  useFrame(() => {
    if (!group.current || !piece.current) return;
    const orbit = layout.orbits[index];
    if (!orbit) return;
    const { time, parallaxX, parallaxY, scroll } = motion.current;
    const { size, focus, productSize } = layout;

    // The whole system leans with the pointer and widens as the page scrolls away.
    const spread = 1 + scroll * 0.3;
    const centre = {
      x: layout.centre.x - parallaxX * (9 + index * 3),
      y: layout.centre.y - parallaxY * (6 + index * 2) - scroll * 60,
    };
    const live = { ...orbit, rx: orbit.rx * spread, ry: orbit.ry * spread };
    const tilt = orbitTilt(orbit, time);
    const angle = orbit.phase + time * orbit.speed;
    const point = orbitPoint(live, centre, angle, tilt);
    const visible = clearance(point.x, point.y, layout);
    const nearness = (Math.sin(angle) + 1) / 2;
    const fade = 1 - Math.min(1, scroll * 1.2);

    const track = materials.track.uniforms;
    track.uSize!.value.set(size.width, size.height);
    track.uCentre!.value.set(centre.x, centre.y);
    track.uAxes!.value.set(live.rx, live.ry);
    track.uFocus!.value.set(focus.cx, focus.cy, focus.halfWidth, focus.halfHeight);
    track.uTilt!.value = tilt;
    track.uWidth!.value = layout.narrow ? 5 : 7;
    track.uHead!.value = angle;
    track.uGlint!.value = (index % 2 === 0 ? 1 : -1) * time * 0.16 + index * 1.7;
    track.uOpacity!.value = fade * (layout.narrow ? 0.75 : 0.9);

    // Counter the perspective so the piece sits exactly on its ring; its size still follows depth.
    const k = (CAMERA_DISTANCE - point.z) / CAMERA_DISTANCE;
    group.current.position.set((point.x - size.width / 2) * k, (size.height / 2 - point.y) * k, point.z);
    const scale = 0.74 + 0.26 * visible;
    group.current.scale.setScalar(scale);

    // Gentle turning, never far enough to hide the face.
    const seed = index * 1.9;
    piece.current.rotation.set(
      0.14 * Math.sin(time * 0.31 + seed * 2),
      0.46 * Math.sin(time * 0.42 + seed),
      0.09 * Math.sin(time * 0.23 + seed) + (index % 2 === 0 ? -0.07 : 0.07),
    );

    const lightX = focus.cx - point.x;
    const lightY = point.y - focus.cy;
    const length = Math.hypot(lightX, lightY) || 1;
    const opacity = cutoutOpacity(visible, layout.narrow) * fade;
    // Nearer pieces paint over farther ones.
    const order = 100 + Math.round(nearness * 100) * 10;
    group.current.children[0]!.renderOrder = order;
    piece.current.children.forEach((mesh, layer) => {
      mesh.renderOrder = order + 1 + layer;
    });
    materials.glow.uniforms.uOpacity!.value = 0.34 * opacity;
    materials.layers.forEach((material) => {
      material.uniforms.uOpacity!.value = opacity;
      material.uniforms.uBrightness!.value = 0.82 + 0.24 * nearness;
      material.uniforms.uLight!.value.set(lightX / length, lightY / length);
    });
  });

  const box = fitCutout(item.image, layout.productSize);

  return (
    <>
      <mesh geometry={ring} material={materials.track} renderOrder={10 + index} frustumCulled={false} />
      <group ref={group}>
        <mesh geometry={plane} material={materials.glow} scale={[box.width * 2, box.height * 1.8, 1]} />
        <group ref={piece}>
          {LAYERS.map((offset, layer) => (
            <mesh
              key={offset}
              geometry={plane}
              material={materials.layers[layer]}
              position={[0, 0, offset * (layout.narrow ? 0.6 : 1)]}
              scale={[box.width, box.height, 1]}
            />
          ))}
        </group>
      </group>
    </>
  );
}

interface OrbitSystemProps {
  items: OrbitItem[];
  textures: Texture[];
  layout: SceneLayout;
  palette: Palette;
  motion: MotionRef;
}

export function OrbitSystem({ items, textures, ...shared }: OrbitSystemProps) {
  const geometry = useMemo(() => ({ ring: ringGeometry(), plane: new PlaneGeometry(1, 1) }), []);
  useEffect(
    () => () => {
      geometry.ring.dispose();
      geometry.plane.dispose();
    },
    [geometry],
  );

  return (
    <>
      {items.map((item, index) => (
        <OrbitBody key={item.slug} index={index} item={item} texture={textures[index]!} {...geometry} {...shared} />
      ))}
    </>
  );
}
