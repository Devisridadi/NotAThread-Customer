import type { HeroScenery } from '@nat/contracts/content/landing';
import type { FileRef } from '@nat/contracts/entities';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Mesh, Texture } from 'three';
import { horizonBox, sceneryBox, type SceneLayout } from '../orbit-layout';
import { seeded, type MotionRef } from './motion';

interface BodyProps {
  index: number;
  item: HeroScenery;
  texture: Texture;
  layout: SceneLayout;
  motion: MotionRef;
}

/** A planet or asteroid cut from the artwork, drifting around its place. */
function Body({ index, item, texture, layout, motion }: BodyProps) {
  const ref = useRef<Mesh>(null);
  const random = seeded(index + 5);
  const drift = 3 + random() * 7;
  const rate = 0.12 + random() * 0.16;
  // Only the rocks turn; the first body is the planet.
  const spin = index === 0 ? 0 : (random() - 0.5) * 0.12;
  const depth = 8 + random() * 22;

  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const { time, parallaxX, parallaxY, scroll } = motion.current;
    const { size } = layout;
    const box = sceneryBox(size, item);
    // Sines starting at zero keep the first frame identical to the still picture.
    const x = box.x + Math.sin(time * rate) * drift - parallaxX * depth;
    const y = box.y + Math.sin(time * rate * 0.8) * drift - parallaxY * depth * 0.6 - scroll * depth * 4;
    mesh.position.set(x - size.width / 2, size.height / 2 - y, 0);
    mesh.scale.set(box.width, box.height, 1);
    mesh.rotation.z = time * spin;
  });

  return (
    <mesh ref={ref} renderOrder={3}>
      <planeGeometry />
      <meshBasicMaterial map={texture} transparent depthTest={false} depthWrite={false} />
    </mesh>
  );
}

interface SceneryProps {
  scenery: HeroScenery[];
  textures: Texture[];
  horizon: { image: FileRef; texture: Texture };
  layout: SceneLayout;
  motion: MotionRef;
}

export function Scenery({ scenery, textures, horizon, layout, motion }: SceneryProps) {
  const ground = horizonBox(layout.size, horizon.image);

  return (
    <>
      {layout.tall && (
        <mesh
          position={[ground.x - layout.size.width / 2, layout.size.height / 2 - ground.y, 0]}
          scale={[ground.width, ground.height, 1]}
          renderOrder={2.5}
        >
          <planeGeometry />
          <meshBasicMaterial map={horizon.texture} transparent depthTest={false} depthWrite={false} />
        </mesh>
      )}
      {scenery.map((item, index) => (
        <Body
          key={item.image.id}
          index={index}
          item={item}
          texture={textures[index]!}
          layout={layout}
          motion={motion}
        />
      ))}
    </>
  );
}
