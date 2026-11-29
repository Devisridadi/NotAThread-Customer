import type { FileRef } from '@nat/contracts/entities';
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
  type Mesh,
  type Texture,
} from 'three';
import { CAMERA_DISTANCE, clearance, cutoutOpacity, orbitPoint, orbitTilt, type SceneLayout } from '../orbit-layout';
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

/*
 * A fine glowing line with a soft halo, a brighter trail behind its piece and a travelling glint.
 * `uHalf` draws only the far (-1) or near (1) half, so a small ring can pass around its piece.
 */
const ringFragment = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uHot;
uniform vec4 uFocus;
uniform float uHead;
uniform float uGlint;
uniform float uOpacity;
uniform float uHalf;
varying float vSide;
varying float vAngle;
varying vec2 vScreen;

void main() {
  if (uHalf * sin(vAngle) < 0.0) discard;
  float d = abs(vSide);
  float line = exp(-d * d * 60.0) + exp(-d * d * 5.0) * 0.18;
  float trail = exp(-mod(uHead - vAngle, 6.2831853) * 1.2);
  float facing = max(0.0, cos(vAngle - uGlint));
  float glint = pow(facing, 120.0) + 0.3 * pow(facing, 18.0);
  // The ends of the ellipse catch the light, as in the artwork.
  float ends = pow(abs(cos(vAngle)), 10.0);
  float near = 0.7 + 0.3 * sin(vAngle);
  vec2 q = abs(vScreen - uFocus.xy) / uFocus.zw;
  float clear = smoothstep(0.7, 1.3, pow(pow(q.x, 4.0) + pow(q.y, 4.0), 0.25));
  float alpha = line * (0.4 + 0.75 * trail + 0.5 * ends + 1.1 * glint) * near * mix(0.15, 1.0, clear) * uOpacity;
  gl_FragColor = vec4(mix(uColor, uHot, clamp(max(trail * 0.5, glint), 0.0, 1.0)), alpha);
}
`;

const spriteVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/* The tufted piece as photographed, with a soft shadow copy behind it for thickness. */
const cutoutFragment = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uTint;
uniform float uBrightness;
uniform float uOpacity;
uniform float uEdge;
varying vec2 vUv;

void main() {
  vec4 texel = texture2D(uMap, vUv);
  if (texel.a < 0.02) discard;
  vec3 color = mix(texel.rgb * uBrightness, uTint * (0.18 + texel.r * 0.3), uEdge);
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

function ringMaterial(palette: Palette, half: -1 | 0 | 1) {
  return new ShaderMaterial({
    vertexShader: ringVertex,
    fragmentShader: ringFragment,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uSize: { value: new Vector2(1, 1) },
      uCentre: { value: new Vector2() },
      uAxes: { value: new Vector2(1, 1) },
      // Small rings travel with their piece and need no shading behind the text.
      uFocus: { value: new Vector4(-1e5, -1e5, 1, 1) },
      uColor: { value: palette.peach },
      uHot: { value: palette.sand },
      uTilt: { value: 0 },
      uWidth: { value: 6 },
      uHead: { value: 0 },
      uGlint: { value: 0 },
      uOpacity: { value: 1 },
      uHalf: { value: half },
    },
  });
}

interface PieceProps {
  index: number;
  texture: Texture;
  layout: SceneLayout;
  palette: Palette;
  motion: MotionRef;
  ring: BufferGeometry;
  plane: PlaneGeometry;
}

function OrbitPiece({ index, texture, layout, palette, motion, ring, plane }: PieceProps) {
  const group = useRef<Group>(null);
  const piece = useRef<Group>(null);
  const haloBack = useRef<Mesh>(null);
  const haloFront = useRef<Mesh>(null);

  const materials = useMemo(() => {
    const flat = { transparent: true, depthTest: false, depthWrite: false } as const;
    const glow = new ShaderMaterial({
      ...flat,
      vertexShader: spriteVertex,
      fragmentShader: glowFragment,
      blending: AdditiveBlending,
      uniforms: { uColor: { value: palette.peach }, uOpacity: { value: 0 } },
    });
    // A darkened copy a little behind, then the piece itself.
    const layers = [1, 0].map(
      (edge) =>
        new ShaderMaterial({
          ...flat,
          vertexShader: spriteVertex,
          fragmentShader: cutoutFragment,
          uniforms: {
            uMap: { value: texture },
            uTint: { value: palette.lavender },
            uBrightness: { value: 1 },
            uOpacity: { value: 1 },
            uEdge: { value: edge },
          },
        }),
    );
    return {
      glow,
      layers,
      track: ringMaterial(palette, 0),
      back: ringMaterial(palette, -1),
      front: ringMaterial(palette, 1),
    };
  }, [texture, palette]);

  useEffect(
    () => () => {
      [materials.glow, materials.track, materials.back, materials.front, ...materials.layers].forEach((material) =>
        material.dispose(),
      );
    },
    [materials],
  );

  useFrame(() => {
    if (!group.current || !piece.current) return;
    const orbit = layout.orbits[index];
    if (!orbit) return;
    const { time, parallaxX, parallaxY, scroll } = motion.current;
    const { size, focus, tall } = layout;

    // The whole system leans with the pointer and widens as the page scrolls away.
    const spread = 1 + scroll * 0.3;
    const centre = {
      x: orbit.centre.x - parallaxX * (9 + orbit.ring * 3),
      y: orbit.centre.y - parallaxY * (6 + orbit.ring * 2) - scroll * 60,
    };
    const live = { ...orbit, rx: orbit.rx * spread, ry: orbit.ry * spread };
    const tilt = orbitTilt(orbit, time);
    const angle = orbit.phase + time * orbit.speed;
    const point = orbitPoint(live, centre, angle, tilt);
    const visible = clearance(point.x, point.y, orbit, focus, tall);
    const fade = 1 - Math.min(1, scroll * 1.2);
    const opacity = cutoutOpacity(visible, tall) * fade;

    const track = materials.track.uniforms;
    track.uSize!.value.set(size.width, size.height);
    track.uCentre!.value.set(centre.x, centre.y);
    track.uAxes!.value.set(live.rx, live.ry);
    track.uFocus!.value.set(focus.cx, focus.cy, focus.halfWidth, focus.halfHeight);
    track.uTilt!.value = tilt;
    track.uWidth!.value = tall ? 5 : 6;
    track.uHead!.value = angle;
    track.uGlint!.value = (orbit.ring % 2 === 0 ? 1 : -1) * time * 0.14 + orbit.ring * 1.7;
    track.uOpacity!.value = fade * orbit.glow * (tall ? 0.8 : 1);

    // Counter the perspective so the piece sits exactly on its path. Its size follows depth,
    // measured from the starting point so the first frame matches the artwork.
    const k = (CAMERA_DISTANCE - point.z) / CAMERA_DISTANCE;
    group.current.position.set((point.x - size.width / 2) * k, (size.height / 2 - point.y) * k, point.z);
    const startDepth = Math.sin(orbit.phase) * orbit.depth;
    const shrink = 0.76 + 0.24 * visible;
    group.current.scale.setScalar(((CAMERA_DISTANCE - startDepth) / CAMERA_DISTANCE) * shrink);

    // Gentle turning, never far enough to hide the face. All of it starts from zero.
    piece.current.rotation.set(
      0.13 * Math.sin(time * (0.29 + index * 0.02)),
      0.3 * Math.sin(time * (0.37 + index * 0.03)) * (index % 2 === 0 ? 1 : -1),
      0.07 * Math.sin(time * (0.21 + index * 0.02)),
    );

    // Nearer pieces paint over farther ones.
    const order = 100 + Math.round((Math.sin(angle) + 1) * 50) * 10;
    group.current.children[0]!.renderOrder = order + 1;
    piece.current.children.forEach((mesh, layer) => {
      mesh.renderOrder = order + 2 + layer;
    });
    materials.glow.uniforms.uOpacity!.value = 0.2 * opacity;
    const brightness = 1 + 0.1 * (Math.sin(angle) - Math.sin(orbit.phase));
    materials.layers.forEach((material) => {
      material.uniforms.uOpacity!.value = opacity;
      material.uniforms.uBrightness!.value = Math.min(1.08, Math.max(0.82, brightness));
    });

    const halo = orbit.halo;
    if (!halo || !haloBack.current || !haloFront.current) return;
    haloBack.current.renderOrder = order;
    haloFront.current.renderOrder = order + 8;
    for (const material of [materials.back, materials.front]) {
      const u = material.uniforms;
      u.uSize!.value.set(size.width, size.height);
      u.uCentre!.value.set(point.x + halo.dx * shrink, point.y + halo.dy * shrink);
      u.uAxes!.value.set(halo.rx * shrink, halo.ry * shrink);
      u.uTilt!.value = halo.tilt + 0.09 * Math.sin(time * 0.19 + index) - 0.09 * Math.sin(index);
      u.uWidth!.value = tall ? 4 : 5;
      u.uHead!.value = time * 0.7 + index * 2;
      u.uGlint!.value = time * 0.45 + index;
      u.uOpacity!.value = opacity * 0.9;
    }
  });

  const orbit = layout.orbits[index]!;

  return (
    <>
      {orbit.drawsPath && (
        <mesh geometry={ring} material={materials.track} renderOrder={10 + index} frustumCulled={false} />
      )}
      {orbit.halo && (
        <>
          <mesh ref={haloBack} geometry={ring} material={materials.back} frustumCulled={false} />
          <mesh ref={haloFront} geometry={ring} material={materials.front} frustumCulled={false} />
        </>
      )}
      <group ref={group}>
        <mesh geometry={plane} material={materials.glow} scale={[orbit.width * 1.7, orbit.height * 1.9, 1]} />
        <group ref={piece}>
          {materials.layers.map((material, layer) => (
            <mesh
              key={layer}
              geometry={plane}
              material={material}
              position={[0, 0, layer === 0 ? -7 : 0]}
              scale={[orbit.width, orbit.height, 1]}
            />
          ))}
        </group>
      </group>
    </>
  );
}

interface OrbitSystemProps {
  orbiters: FileRef[];
  textures: Texture[];
  layout: SceneLayout;
  palette: Palette;
  motion: MotionRef;
}

export function OrbitSystem({ orbiters, textures, ...shared }: OrbitSystemProps) {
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
      {orbiters.map((image, index) => (
        <OrbitPiece key={image.id} index={index} texture={textures[index]!} {...geometry} {...shared} />
      ))}
    </>
  );
}
