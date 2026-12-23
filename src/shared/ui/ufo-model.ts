import {
  ACESFilmicToneMapping,
  AmbientLight,
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { breathe } from './breathe';

/*
 * The flying saucer over the collections, drawn into one small canvas.
 * Model: "UFO Flying Saucer Spaceship OVNI" by BlackHawk0512, Sketchfab Standard licence
 * (public/models/ufo/license.txt). Slimmed from 26 MB to 0.4 MB by _tools/slim-ufo.mjs (gltf-transform:
 * no normal maps or clearcoat, simplified mesh, 512px WebP, meshopt). Loaded once the page is idle.
 */

const MODEL = '/models/ufo/ufo.glb';

export interface UfoView {
  resize: (width: number, height: number) => void;
  /** Draws one frame at `time` seconds. */
  draw: (time: number) => void;
  dispose: () => void;
}

export async function createUfo(canvas: HTMLCanvasElement): Promise<UfoView> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(MODEL);

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;

  await breathe();
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 1.15;
  room.dispose();
  pmrem.dispose();
  await breathe();
  // the page's colours: peach from above, lavender rim behind, plum below
  scene.add(new HemisphereLight(0xe8dfd1, 0x30243f, 1));
  scene.add(new AmbientLight(0xffffff, 0.3));
  const key = new DirectionalLight(0xf2c4ae, 2.4);
  key.position.set(-2, 3, 3);
  const rim = new DirectionalLight(0xac8dae, 2.6);
  rim.position.set(1.5, 1, -3);
  scene.add(key, rim);

  // centred and scaled to one unit across
  const model = gltf.scene;
  const bounds = new Box3().setFromObject(model, true);
  const size = bounds.getSize(new Vector3());
  model.position.sub(bounds.getCenter(new Vector3()));
  const spin = new Group();
  spin.add(model);
  spin.scale.setScalar(1 / Math.max(size.x, size.z));
  const body = new Group();
  body.add(spin);
  scene.add(body);

  const camera = new PerspectiveCamera(30, 2, 0.1, 20);
  camera.position.set(0, 0.42, 1.45);
  camera.lookAt(0, 0, 0);

  // the graphics card compiles the shaders in the background, before the first visible frame
  await renderer.compileAsync(scene, camera);
  await breathe();

  return {
    resize: (width, height) => {
      // the saucer is small; 1.5x is sharp enough and much cheaper than 2x
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
    },
    draw: (time) => {
      // slow spin, a gentle hover and a little wobble
      spin.rotation.y = time * 0.6;
      body.position.y = Math.sin(time * 1.6) * 0.04;
      body.rotation.z = Math.sin(time * 1.1) * 0.06;
      body.rotation.x = Math.cos(time * 0.9) * 0.05;
      renderer.render(scene, camera);
    },
    dispose: () => {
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
