import type { HeroScenery } from "@nat/contracts/content/landing";
import type { FileRef } from "@nat/contracts/entities";
import Image from "next/image";
import {
  clearance,
  cutoutOpacity,
  orbitPoint,
  sceneryBox,
  type SceneLayout,
} from "./orbit-layout";

interface StaticOrbitsProps {
  layout: SceneLayout;
  orbiters: FileRef[];
  scenery: HeroScenery[];
}

const GLOW =
  "drop-shadow-[0_0_18px_color-mix(in_srgb,var(--color-hero-peach)_45%,transparent)]";
const degrees = (radians: number) => (radians * 180) / Math.PI;

/**
 * A still picture of the scene at its first frame. It shows while the 3D scene loads, and stays for
 * reduced motion and browsers without WebGL. Unoptimised images share the scene's downloads.
 */
export function StaticOrbits({ layout, orbiters, scenery }: StaticOrbitsProps) {
  const { size, focus, tall, orbits } = layout;
  const pieces = orbiters.map((image, index) => {
    const orbit = orbits[index]!;
    return {
      image,
      orbit,
      point: orbitPoint(orbit, orbit.centre, orbit.phase, orbit.tilt),
    };
  });

  return (
    <>
      {scenery.map((item) => {
        const box = sceneryBox(size, item);
        return (
          <Image
            key={item.image.id}
            src={item.image.url}
            alt=""
            width={Math.round(box.width)}
            height={Math.round(box.height)}
            unoptimized
            loading="eager"
            className="absolute max-w-none"
            style={{
              left: box.x - box.width / 2,
              top: box.y - box.height / 2,
              width: box.width,
              height: box.height,
            }}
          />
        );
      })}
      <svg
        className="absolute inset-0 text-hero-peach"
        width={size.width}
        height={size.height}
        fill="none"
      >
        {pieces.map(({ image, orbit, point }) => (
          <g key={image.id} stroke="currentColor">
            {orbit.drawsPath && (
              <ellipse
                cx={orbit.centre.x}
                cy={orbit.centre.y}
                rx={orbit.rx}
                ry={orbit.ry}
                transform={`rotate(${degrees(orbit.tilt)} ${orbit.centre.x} ${orbit.centre.y})`}
                strokeOpacity={0.42 * orbit.glow}
              />
            )}
            {orbit.halo && (
              <ellipse
                cx={point.x + orbit.halo.dx}
                cy={point.y + orbit.halo.dy}
                rx={orbit.halo.rx}
                ry={orbit.halo.ry}
                transform={`rotate(${degrees(orbit.halo.tilt)} ${point.x + orbit.halo.dx} ${point.y + orbit.halo.dy})`}
                strokeOpacity={0.45}
              />
            )}
          </g>
        ))}
      </svg>
      {pieces.map(({ image, orbit, point }) => (
        <Image
          key={image.id}
          src={image.url}
          alt=""
          width={Math.round(orbit.width)}
          height={Math.round(orbit.height)}
          unoptimized
          loading="eager"
          className={`absolute max-w-none ${GLOW}`}
          style={{
            left: point.x - orbit.width / 2,
            top: point.y - orbit.height / 2,
            width: orbit.width,
            height: orbit.height,
            opacity: cutoutOpacity(
              clearance(point.x, point.y, orbit, focus, tall),
              tall,
            ),
          }}
        />
      ))}
    </>
  );
}
