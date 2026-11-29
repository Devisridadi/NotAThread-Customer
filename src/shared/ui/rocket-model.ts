import {
  ACESFilmicToneMapping,
  AmbientLight,
  AnimationMixer,
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  OrthographicCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/*
 * The cosmonaut on a rocket that flies down the landing page, drawn into one small canvas.
 * Model: "Cosmonaut on a rocket" by Yury Misiyuk, CC BY 4.0 (public/models/cosmonaut/license.txt).
 * Compressed with meshopt by _tools/slim-landing-assets.mjs. Loaded only when needed
 * (flight-craft.tsx imports this file on demand).
 */

const MODEL = '/models/cosmonaut/rocket.glb';

/** How much room the canvas leaves around the rocket, as a share of the rocket's length. */
export const FRAME = 1.45;

/** How the rocket is held, in radians, plus its flame strength and animation pace. */
export interface Pose {
  /** Turn about the upright axis. 0 points the nose right (left when mirrored); ∓π/2 at the viewer. */
  yaw: number;
  /** Nose up (positive) or down, whichever way it faces. */
  pitch: number;
  /** Roll about the rocket's length. */
  roll: number;
  /** Small rise and fall, in rocket lengths. */
  lift: number;
  /** 1 is the model's own flames; more stretches them. */
  thrust: number;
  /** Mirrored left to right, so the nose points left while the rider still faces the viewer. */
  mirror: boolean;
}

export interface RocketView {
  /** Sets the canvas size in CSS pixels. */
  resize: (size: number) => void;
  /** Advances the model's own animation by `seconds` and draws one frame. */
  draw: (seconds: number, pose: Pose) => void;
  dispose: () => void;
}

export async function createRocket(canvas: HTMLCanvasElement): Promise<RocketView> {
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(MODEL);

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.55;
  room.dispose();
  pmrem.dispose();
  // Lit in the page's colours: warm peach from above, a lavender rim from behind, plum below.
  scene.add(new HemisphereLight(0xe8dfd1, 0x30243f, 0.9));
  scene.add(new AmbientLight(0xffffff, 0.25));
  const key = new DirectionalLight(0xf2c4ae, 2.2);
  key.position.set(-1.5, 2.5, 3);
  const rim = new DirectionalLight(0xac8dae, 2.4);
  rim.position.set(1, 1.2, -3);
  scene.add(key, rim);

  // Centred and scaled so the rocket is one unit long.
  const model = gltf.scene;
  const bounds = new Box3().setFromObject(model, true);
  const size = bounds.getSize(new Vector3());
  model.position.sub(bounds.getCenter(new Vector3()));
  const lift = new Group();
  lift.add(model);
  const unit = 1 / size.x;
  lift.scale.setScalar(unit);
  const body = new Group();
  // Yaw, then pitch about the rocket's own side, then roll about its length.
  body.rotation.order = 'YZX';
  body.add(lift);
  scene.add(body);
  model.traverse((part) => {
    part.frustumCulled = false;
  });

  // The four flame holders, at the nozzles. Scaling them stretches the flames backwards.
  const flames: Object3D[] = [];
  model.traverse((part) => {
    if (/^Dummy00[2-5]/.test(part.name)) flames.push(part);
  });
  const mixer = new AnimationMixer(model);
  for (const clip of gltf.animations) mixer.clipAction(clip).play();

  const camera = new OrthographicCamera(-FRAME / 2, FRAME / 2, FRAME / 2, -FRAME / 2, 0.1, 10);
  camera.position.set(0, 0, 4);

  return {
    resize: (pixels) => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(pixels, pixels, false);
    },
    draw: (seconds, pose) => {
      mixer.update(seconds);
      for (const flame of flames) flame.scale.multiplyScalar(pose.thrust);
      lift.scale.x = pose.mirror ? -unit : unit;
      body.rotation.set(pose.roll, pose.yaw, pose.mirror ? -pose.pitch : pose.pitch);
      lift.position.y = pose.lift;
      renderer.render(scene, camera);
    },
    dispose: () => {
      mixer.stopAllAction();
      scene.environment?.dispose();
      scene.traverse((part) => {
        const mesh = part as Partial<{ geometry: { dispose: () => void }; material: unknown }>;
        mesh.geometry?.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        for (const material of materials as { dispose: () => void; [key: string]: unknown }[]) {
          for (const value of Object.values(material)) {
            if (value instanceof Texture) value.dispose();
          }
          material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
