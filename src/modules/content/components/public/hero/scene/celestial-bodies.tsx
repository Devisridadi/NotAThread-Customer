import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  IcosahedronGeometry,
  MeshStandardMaterial,
  Object3D,
  ShaderMaterial,
  Vector2,
  type InstancedMesh,
} from 'three';
import { CAMERA_DISTANCE, type SceneLayout, type Size } from '../orbit-layout';
import { seeded, TO_CLIP, type MotionRef, type Palette } from './motion';

const planetVertex = /* glsl */ `
${TO_CLIP}
uniform vec2 uSize;
uniform vec2 uCentre;
uniform float uRadius;
varying vec2 vDisc;
void main() {
  vDisc = position.xy * 1.2;
  vec2 px = uCentre + vec2(vDisc.x, -vDisc.y) * uRadius;
  gl_Position = toClip(px, uSize);
}
`;

/* A sphere drawn on a flat square: slowly turning surface, lit rim and thin atmosphere. */
const planetFragment = /* glsl */ `
uniform vec3 uDeep;
uniform vec3 uSurface;
uniform vec3 uRim;
uniform vec3 uSun;
uniform vec3 uLight;
uniform float uRadius;
uniform float uTime;
uniform float uSeed;
uniform float uOpacity;
varying vec2 vDisc;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p) {
  float value = 0.0;
  float weight = 0.5;
  for (int i = 0; i < 5; i++) {
    value += weight * noise(p);
    p *= 2.15;
    weight *= 0.52;
  }
  return value;
}

void main() {
  float d = length(vDisc);
  float edge = 1.5 / uRadius;
  vec3 light = normalize(uLight);
  float facing = clamp(dot(vDisc / max(d, 0.001), normalize(light.xy)) * 0.5 + 0.5, 0.0, 1.0);
  float halo = exp(-max(d - 1.0, 0.0) * 26.0) * pow(facing, 2.4);
  vec3 haloColor = mix(uRim, uSun, pow(facing, 4.0));

  float inside = 1.0 - smoothstep(1.0 - edge, 1.0 + edge, d);
  vec3 n = vec3(vDisc, sqrt(max(0.0, 1.0 - d * d)));
  float spin = uTime * 0.012;
  vec3 p = vec3(n.x * cos(spin) + n.z * sin(spin), n.y, n.z * cos(spin) - n.x * sin(spin));
  float land = fbm(p * 4.2 + uSeed);
  float detail = fbm(p * 13.0 - uSeed);
  float diffuse = smoothstep(-0.12, 0.85, dot(n, light));
  vec3 surface = mix(uDeep, uSurface, smoothstep(0.34, 0.72, land)) * (0.75 + detail * 0.55);
  vec3 body = surface * (0.34 + diffuse * 1.35);
  float rim = pow(1.0 - n.z, 3.0) * pow(facing, 1.6);
  body += haloColor * (rim * 1.25 + pow(diffuse, 3.0) * smoothstep(0.55, 0.8, detail) * 0.35);

  float glow = halo * 0.8 * (1.0 - inside);
  float alpha = (inside + glow) * uOpacity;
  if (alpha < 0.002) discard;
  gl_FragColor = vec4(mix(haloColor, body, inside / max(inside + glow, 0.001)), alpha);
}
`;

interface Planet {
  /** Position of the centre and radius, from the size of the hero. */
  place: (size: Size) => [x: number, y: number, radius: number];
  parallax: number;
  bob: number;
  seed: number;
  onNarrow: boolean;
}

const PLANETS: Planet[] = [
  // The lit horizon in the lower left.
  {
    place: ({ width, height }) => {
      const radius = Math.min(height * 0.78, width * 0.86);
      return [-width * 0.03, height + radius * 0.7, radius];
    },
    parallax: 12,
    bob: 0,
    seed: 3.1,
    onNarrow: true,
  },
  { place: (s) => [s.width * 0.915, s.height * 0.19, Math.max(10, s.height * 0.032)], parallax: 24, bob: 5, seed: 11.4, onNarrow: true },
  { place: (s) => [s.width * 0.065, s.height * 0.27, s.height * 0.015], parallax: 16, bob: 3, seed: 23.7, onNarrow: false },
  { place: (s) => [s.width * 0.965, s.height * 0.66, s.height * 0.045], parallax: 32, bob: 7, seed: 5.9, onNarrow: false },
];

function PlanetMesh({ planet, layout, palette, motion }: { planet: Planet } & BodiesProps) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: planetVertex,
        fragmentShader: planetFragment,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uSize: { value: new Vector2(1, 1) },
          uCentre: { value: new Vector2() },
          uRadius: { value: 1 },
          uTime: { value: 0 },
          uSeed: { value: planet.seed },
          uOpacity: { value: 1 },
          uDeep: { value: palette.black },
          uSurface: { value: palette.plum.clone().lerp(palette.lavender, 0.22) },
          uRim: { value: palette.lavender },
          uSun: { value: palette.gold },
          uLight: { value: [0.62, 0.7, 0.05] },
        },
      }),
    [planet, palette],
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    const { time, parallaxX, parallaxY, scroll } = motion.current;
    const { size, focus } = layout;
    const [x, y, radius] = planet.place(size);
    const u = material.uniforms;
    const px = x - parallaxX * planet.parallax;
    const py = y - parallaxY * planet.parallax * 0.6 + Math.sin(time * 0.23 + planet.seed) * planet.bob - scroll * planet.parallax * 3;
    u.uSize!.value.set(size.width, size.height);
    u.uCentre!.value.set(px, py);
    u.uRadius!.value = radius;
    u.uTime!.value = time;
    u.uOpacity!.value = 1 - scroll * 0.4;
    // Light comes from the galaxy core.
    const dx = focus.cx - px;
    const dy = py - focus.cy;
    const length = Math.hypot(dx, dy) || 1;
    // The horizon is grazed from behind; the small planets show more of their lit face.
    u.uLight!.value = [dx / length, dy / length, planet.bob === 0 ? -0.02 : 0.42];
  });

  return (
    <mesh material={material} renderOrder={3} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

/* Where asteroid clusters sit, as fractions of the hero: x, y, spread. */
const CLUSTERS = [
  [0.93, 0.33, 0.06],
  [0.88, 0.78, 0.08],
  [0.07, 0.55, 0.05],
  [0.24, 0.88, 0.1],
] as const;

function Asteroids({ layout, palette, motion }: BodiesProps) {
  const ref = useRef<InstancedMesh>(null);
  const count = layout.narrow ? 9 : 24;

  const { geometry, material } = useMemo(() => {
    const rock = new IcosahedronGeometry(1, 1);
    const points = rock.getAttribute('position');
    for (let i = 0; i < points.count; i += 1) {
      const x = points.getX(i);
      const y = points.getY(i);
      const z = points.getZ(i);
      // Derived from the position, so corners shared between faces move together.
      const bump = 1 + 0.32 * Math.sin(x * 5.1 + y * 3.3) * Math.cos(z * 4.7 - x * 2.2);
      points.setXYZ(i, x * bump, y * bump * 0.78, z * bump);
    }
    rock.computeVertexNormals();
    return {
      geometry: rock,
      material: new MeshStandardMaterial({
        color: palette.lavender.clone().lerp(palette.black, 0.55),
        roughness: 0.95,
        flatShading: true,
        transparent: true,
      }),
    };
  }, [palette]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  const rocks = useMemo(() => {
    const random = seeded(99);
    return Array.from({ length: count }, (_, i) => {
      const [cx, cy, spread] = CLUSTERS[i % CLUSTERS.length]!;
      return {
        x: cx + (random() - 0.5) * spread * 2,
        y: cy + (random() - 0.5) * spread * 1.6,
        size: 1.8 + random() ** 3 * 9,
        spin: (random() - 0.5) * 0.5,
        phase: random() * Math.PI * 2,
        depth: random(),
      };
    });
  }, [count]);

  const dummy = useMemo(() => new Object3D(), []);

  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const { time, parallaxX, parallaxY, scroll } = motion.current;
    const { size } = layout;
    material.opacity = 1 - scroll * 0.7;
    rocks.forEach((rock, i) => {
      const x = rock.x * size.width + Math.sin(time * 0.07 + rock.phase) * 16 - parallaxX * (10 + rock.depth * 26);
      const y = rock.y * size.height + Math.cos(time * 0.09 + rock.phase) * 11 - parallaxY * (8 + rock.depth * 18) - scroll * rock.depth * 140;
      const z = (rock.depth - 0.5) * 260;
      const k = (CAMERA_DISTANCE - z) / CAMERA_DISTANCE;
      dummy.position.set((x - size.width / 2) * k, (size.height / 2 - y) * k, z);
      dummy.rotation.set(rock.phase + time * rock.spin, rock.phase * 2 + time * rock.spin * 0.7, 0);
      dummy.scale.setScalar(rock.size * (layout.narrow ? 0.75 : 1));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <ambientLight color={palette.lavender} intensity={1.1} />
      <directionalLight color={palette.gold} intensity={3.2} position={[0.2, 0.5, 0.6]} />
      <instancedMesh key={count} ref={ref} args={[geometry, material, count]} renderOrder={4} frustumCulled={false} />
    </>
  );
}

interface BodiesProps {
  layout: SceneLayout;
  palette: Palette;
  motion: MotionRef;
}

export function CelestialBodies(props: BodiesProps) {
  return (
    <>
      {PLANETS.filter((planet) => planet.onNarrow || !props.layout.narrow).map((planet) => (
        <PlanetMesh key={planet.seed} planet={planet} {...props} />
      ))}
      <Asteroids {...props} />
    </>
  );
}
