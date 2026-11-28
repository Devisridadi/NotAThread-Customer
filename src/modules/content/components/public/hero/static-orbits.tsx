import Image from 'next/image';
import {
  CAMERA_DISTANCE,
  clearance,
  cutoutOpacity,
  fitCutout,
  orbitPoint,
  type OrbitItem,
  type SceneLayout,
} from './orbit-layout';

/** A still picture of the orbit system, for reduced motion and browsers without WebGL. */
export function StaticOrbits({ layout, items }: { layout: SceneLayout; items: OrbitItem[] }) {
  const { size, centre, productSize, orbits } = layout;

  return (
    <>
      <svg className="absolute inset-0 text-gold" width={size.width} height={size.height} fill="none">
        {orbits.map((orbit, index) => (
          <ellipse
            key={index}
            cx={centre.x}
            cy={centre.y}
            rx={orbit.rx}
            ry={orbit.ry}
            transform={`rotate(${(orbit.tilt * 180) / Math.PI} ${centre.x} ${centre.y})`}
            stroke="currentColor"
            strokeOpacity={0.22}
          />
        ))}
      </svg>
      {items.map((item, index) => {
        const orbit = orbits[index]!;
        const point = orbitPoint(orbit, centre, orbit.phase, orbit.tilt);
        const visible = clearance(point.x, point.y, layout);
        const scale = (CAMERA_DISTANCE / (CAMERA_DISTANCE - point.z)) * (0.74 + 0.26 * visible);
        const box = fitCutout(item.image, productSize * scale);
        return (
          <Image
            key={item.slug}
            src={item.image.url}
            alt=""
            width={Math.round(box.width)}
            height={Math.round(box.height)}
            className="absolute max-w-none drop-shadow-[0_0_22px_color-mix(in_srgb,var(--color-hero-lavender)_55%,transparent)]"
            style={{
              left: point.x - box.width / 2,
              top: point.y - box.height / 2,
              width: box.width,
              height: box.height,
              opacity: cutoutOpacity(visible, layout.narrow),
            }}
          />
        );
      })}
    </>
  );
}
