import * as THREE from "three";
import { center, DICE_MESHES } from "./diceGeometry";
import { dieRadius, STEP, ARENA, type DiceMotion } from "./dicePhysics";
import type { DiceSymbols } from "./diceSymbols";
import { paintDieFace } from "./diceArtwork";

/** All GPU resources, observers and animation frames belong to this instance. */
export function replayDice(
  host: HTMLElement,
  motion: DiceMotion,
  animate: boolean,
  finished: () => void,
  failed: () => void,
  symbols: DiceSymbols,
) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, 0.1, 60);
  camera.position.set(0, 24, 0);
  camera.up.set(0, 0, -1);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x777060, 2.4));
  const light = new THREE.DirectionalLight(0xffffff, 3);
  light.position.set(-5, 16, 6);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  Object.assign(light.shadow.camera, {
    left: -10,
    right: 10,
    top: 8,
    bottom: -8,
    near: 0.1,
    far: 40,
  });
  light.shadow.bias = -0.001;
  scene.add(light);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA.x * 2, ARENA.z * 2),
    new THREE.ShadowMaterial({ opacity: 0.24 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const resources: { dispose(): void }[] = [ground.geometry, ground.material];
  let groups: THREE.Group[];
  try {
    groups = motion.dice.map((die, index) => {
      const source = DICE_MESHES[die.kind],
        r = dieRadius(die.kind);
      const group = new THREE.Group();
      source.faces.forEach((indices, face) => {
        const points = indices.map((i) =>
          new THREE.Vector3(...source.vertices[i]).multiplyScalar(r),
        );
        const c = new THREE.Vector3(
          ...center(indices.map((i) => source.vertices[i])),
        ).multiplyScalar(r);
        const normal = c.clone().normalize();
        const x = points[0].clone().sub(c).normalize(),
          y = normal.clone().cross(x);
        const radius = points[0].distanceTo(c);
        const positions: number[] = [],
          uv: number[] = [];
        // Face texture is aligned to the face's first vertex; all polygon vertices
        // receive UVs from the same local basis (no projected floating labels).
        for (let i = 1; i < points.length - 1; i++) {
          for (const p of [points[0], points[i], points[i + 1]]) {
            positions.push(p.x, p.y, p.z);
            const d = p.clone().sub(c);
            uv.push(
              0.5 + d.dot(x) / (radius * 2.1),
              0.5 + d.dot(y) / (radius * 2.1),
            );
          }
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(positions, 3),
        );
        geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
        geometry.computeVertexNormals();
        resources.push(geometry);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 256;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Keine Texturdarstellung verfügbar.");
        paintDieFace(ctx, die.kind, motion.labels[index][face], symbols);
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        const material = new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.48,
          metalness: 0.03,
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = mesh.receiveShadow = true;
        group.add(mesh);
        resources.push(material, texture);
      });
      scene.add(group);
      return group;
    });
  } catch (error) {
    resources.forEach((resource) => resource.dispose());
    renderer.dispose();
    renderer.domElement.remove();
    throw error;
  }
  let frame = 0,
    stopped = false;
  let started = 0;
  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (width < 1 || height < 1) return;
    renderer.setSize(width, height);
    const halfHeight = Math.max(5.1, (8.5 * height) / width);
    camera.left = (-halfHeight * width) / height;
    camera.right = -camera.left;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  const contextLost = (event: Event) => {
    event.preventDefault();
    stopped = true;
    cancelAnimationFrame(frame);
    failed();
  };
  renderer.domElement.addEventListener("webglcontextlost", contextLost);
  const draw = (now: number) => {
    if (stopped) return;
    if (!started) started = now;
    // Compress the physical timeline into at most 3 seconds without dropping
    // collision poses or altering the final orientation.
    const duration = Math.min(3, motion.frames.length * STEP);
    const progress = animate
      ? Math.min(1, (now - started) / (duration * 1000))
      : 1;
    const cursor = progress * (motion.frames.length - 1),
      a = Math.floor(cursor),
      b = Math.ceil(cursor);
    groups.forEach((group, i) => {
      const pa = motion.frames[a][i],
        pb = motion.frames[b][i];
      group.position
        .fromArray(pa.position)
        .lerp(new THREE.Vector3(...pb.position), cursor - a);
      group.quaternion
        .fromArray(pa.rotation)
        .slerp(new THREE.Quaternion(...pb.rotation), cursor - a);
    });
    try {
      renderer.render(scene, camera);
    } catch {
      failed();
      return;
    }
    if (progress < 1) frame = requestAnimationFrame(draw);
    else finished();
  };
  frame = requestAnimationFrame(draw);
  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    renderer.domElement.removeEventListener("webglcontextlost", contextLost);
    resources.forEach((resource) => resource.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}
