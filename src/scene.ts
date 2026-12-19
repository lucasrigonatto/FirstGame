import * as THREE from "three";
import { CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { buildField } from "./field.ts";
import { createPlayer } from "./player.ts";
import { buildTown } from "./town.ts";
import type { Obstacle } from "./world.ts";

const YAW = Math.PI / 4;
const PITCH = 0.58;
const CAMERA_DISTANCE = 42;

export function startGame(root: HTMLElement): void {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fd4f5);
  scene.fog = new THREE.Fog(0x8fd4f5, 70, 140);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(root.clientWidth, root.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  root.appendChild(renderer.domElement);

  const labels = new CSS2DRenderer();
  labels.setSize(root.clientWidth, root.clientHeight);
  labels.domElement.style.position = "absolute";
  labels.domElement.style.inset = "0";
  labels.domElement.style.pointerEvents = "none";
  root.appendChild(labels.domElement);

  const hud = document.createElement("div");
  hud.className = "hud";
  hud.innerHTML = `
    <div class="hud-banner">
      <h1>Lumenvale</h1>
      <p>Vila de Havenbrook · campo além do portão</p>
    </div>
    <div class="hud-help">
      WASD ou clique no chão para andar<br />
      Roda do mouse para zoom
    </div>
  `;
  root.appendChild(hud);

  let viewSize = 15;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 220);
  const look = new THREE.Vector3(0, 1.1, 11.5);
  const offset = new THREE.Vector3();

  const hemi = new THREE.HemisphereLight(0xbfe7ff, 0x6aa34a, 1.05);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d0, 1.55);
  sun.position.set(28, 42, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 120;
  sun.shadow.camera.left = -50;
  sun.shadow.camera.right = 50;
  sun.shadow.camera.top = 50;
  sun.shadow.camera.bottom = -50;
  scene.add(sun);

  const town = buildTown();
  const field = buildField();
  scene.add(town.group, field.group);

  const player = createPlayer();
  scene.add(player.group);

  const obstacles: Obstacle[] = [...town.obstacles, ...field.obstacles];

  const marker = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.42, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfff1a8,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    }),
  );
  marker.rotation.x = -Math.PI / 2;
  marker.visible = false;
  scene.add(marker);

  const keys = { x: 0, z: 0 };
  const pressed = new Set<string>();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();

  const syncKeys = (): void => {
    keys.x = Number(pressed.has("KeyD")) - Number(pressed.has("KeyA"));
    keys.z = Number(pressed.has("KeyW")) - Number(pressed.has("KeyS"));
  };

  window.addEventListener("keydown", (event) => {
    pressed.add(event.code);
    syncKeys();
  });
  window.addEventListener("keyup", (event) => {
    pressed.delete(event.code);
    syncKeys();
  });

  renderer.domElement.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) {
      return;
    }
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.ray.intersectPlane(ground, hit)) {
      player.setMoveTarget(hit);
      marker.position.set(hit.x, 0.06, hit.z);
      marker.visible = true;
    }
  });

  renderer.domElement.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      viewSize *= event.deltaY > 0 ? 1.08 : 0.92;
      viewSize = THREE.MathUtils.clamp(viewSize, 9, 30);
      updateFrustum();
    },
    { passive: false },
  );

  const updateFrustum = (): void => {
    const aspect = root.clientWidth / Math.max(root.clientHeight, 1);
    camera.left = -viewSize * aspect;
    camera.right = viewSize * aspect;
    camera.top = viewSize;
    camera.bottom = -viewSize;
    camera.updateProjectionMatrix();
  };

  const resize = (): void => {
    const width = root.clientWidth;
    const height = root.clientHeight;
    renderer.setSize(width, height);
    labels.setSize(width, height);
    updateFrustum();
  };
  window.addEventListener("resize", resize);
  updateFrustum();

  const clock = new THREE.Clock();
  const follow = new THREE.Vector3();

  const tick = (): void => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;
    player.update(dt, keys, camera, obstacles);
    town.update(time, dt);
    field.update(time, dt);

    follow.set(player.position.x, 1.1, player.position.z);
    look.lerp(follow, 1 - Math.exp(-6 * dt));

    offset.set(
      Math.sin(YAW) * Math.cos(PITCH) * CAMERA_DISTANCE,
      Math.sin(PITCH) * CAMERA_DISTANCE,
      Math.cos(YAW) * Math.cos(PITCH) * CAMERA_DISTANCE,
    );
    camera.position.copy(look).add(offset);
    camera.lookAt(look);
    camera.updateMatrixWorld();

    if (marker.visible) {
      marker.rotation.z = time * 1.5;
      const dx = player.position.x - marker.position.x;
      const dz = player.position.z - marker.position.z;
      if (dx * dx + dz * dz < 0.2) {
        marker.visible = false;
      }
    }

    renderer.render(scene, camera);
    labels.render(scene, camera);
    requestAnimationFrame(tick);
  };

  resize();
  tick();
}
