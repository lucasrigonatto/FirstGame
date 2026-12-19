import * as THREE from "three";
import { CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { buildField } from "./field.ts";
import { createGameState } from "./game-state.ts";
import { HOTBAR_SKILLS } from "./hotbar.ts";
import { InteractRegistry, makeHoverRing, type Interactable } from "./interact.ts";
import { WalkGrid } from "./pathfinding.ts";
import { createPlayer } from "./player.ts";
import { buildTown } from "./town.ts";
import { createUi } from "./ui.ts";
import { createDialog, DIALOGS } from "./dialog.ts";
import type { Obstacle } from "./world.ts";

const YAW = Math.PI / 4;
const PITCH = 0.58;
const CAMERA_DISTANCE = 42;
const TALK_RANGE = 2.4;

type DebugApi = {
  x: number;
  z: number;
  pathing: boolean;
  lastPathMs: number;
  target: string | null;
  armedSlot: number | null;
  clickWorld: (x: number, z: number) => void;
  clickNpc: (name: string) => void;
  holdKey: (code: string, down: boolean) => void;
  pressSkill: (slot: number) => void;
};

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

  const state = createGameState();
  const ui = createUi(root, state);
  const dialog = createDialog(root);
  const talked = new Set<string>();
  dialog.onClosed((id, completed) => {
    if (!completed) {
      return;
    }
    talked.add(id);
    const npc = town.npcs.find((entry) => entry.id === id);
    npc?.setQuestMarker(false);
  });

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
  const grid = new WalkGrid();
  grid.rebuild(obstacles);

  const registry = new InteractRegistry();
  for (const npc of town.npcs) {
    registry.add({
      id: npc.id,
      kind: "npc",
      name: npc.def.name,
      object: npc.group,
      radius: 0.7,
      getPosition: () => ({ x: npc.group.position.x, z: npc.group.position.z }),
    });
  }

  const hoverRing = makeHoverRing(0xf0c14a);
  scene.add(hoverRing);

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

  const trail = new THREE.Group();
  scene.add(trail);
  let trailAge = 1;

  const showTrail = (points: Array<{ x: number; z: number }>): void => {
    while (trail.children.length > 0) {
      const child = trail.children[0];
      trail.remove(child);
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        const material = child.material;
        if (Array.isArray(material)) {
          material.forEach((entry) => entry.dispose());
        } else {
          material.dispose();
        }
      }
    }
    const route = [{ x: player.position.x, z: player.position.z }, ...points];
    for (let i = 0; i < route.length; i += 1) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 8, 8),
        new THREE.MeshBasicMaterial({
          color: 0xfff1a8,
          transparent: true,
          opacity: 0.9,
        }),
      );
      dot.position.set(route[i].x, 0.16, route[i].z);
      trail.add(dot);
      if (i < route.length - 1) {
        const next = route[i + 1];
        const dx = next.x - route[i].x;
        const dz = next.z - route[i].z;
        const length = Math.hypot(dx, dz);
        const segment = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.04, Math.max(length, 0.01)),
          new THREE.MeshBasicMaterial({
            color: 0xffe08a,
            transparent: true,
            opacity: 0.75,
          }),
        );
        segment.position.set(route[i].x + dx / 2, 0.12, route[i].z + dz / 2);
        segment.rotation.y = Math.atan2(dx, dz);
        trail.add(segment);
      }
    }
    trail.visible = true;
    trailAge = 0;
  };

  const keys = { x: 0, z: 0 };
  const pressed = new Set<string>();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  let lastPathMs = 0;
  let currentTarget: Interactable | null = null;
  let armedSlot: number | null = null;
  let pendingNpc: Interactable | null = null;
  let pendingSkill: number | null = null;

  const syncKeys = (): void => {
    keys.x = Number(pressed.has("KeyD")) - Number(pressed.has("KeyA"));
    keys.z = Number(pressed.has("KeyW")) - Number(pressed.has("KeyS"));
  };

  const setCursor = (kind: Interactable["kind"] | "armed" | null): void => {
    renderer.domElement.classList.remove("cursor-hostile", "cursor-npc", "cursor-node", "cursor-armed");
    if (kind === "hostile") renderer.domElement.classList.add("cursor-hostile");
    if (kind === "npc") renderer.domElement.classList.add("cursor-npc");
    if (kind === "node") renderer.domElement.classList.add("cursor-node");
    if (kind === "armed") renderer.domElement.classList.add("cursor-armed");
  };

  const clearTarget = (): void => {
    currentTarget = null;
    pendingSkill = null;
    ui.setTarget(null);
  };

  const disarm = (): void => {
    armedSlot = null;
    ui.setArmedSlot(null);
  };

  const issueMove = (x: number, z: number): void => {
    const result = grid.findPath(player.position.x, player.position.z, x, z);
    lastPathMs = result.ms;
    debug.lastPathMs = result.ms;
    player.setPath(result.points);
    marker.position.set(result.destination.x, 0.06, result.destination.z);
    marker.visible = true;
    showTrail(result.points);
  };

  const pathToInteractable = (item: Interactable, range: number): void => {
    const pos = item.getPosition();
    const dx = player.position.x - pos.x;
    const dz = player.position.z - pos.z;
    const dist = Math.hypot(dx, dz) || 1;
    const standX = pos.x + (dx / dist) * Math.max(0.8, range * 0.7);
    const standZ = pos.z + (dz / dist) * Math.max(0.8, range * 0.7);
    issueMove(standX, standZ);
  };

  const inRange = (item: Interactable, range: number): boolean => {
    const pos = item.getPosition();
    return Math.hypot(player.position.x - pos.x, player.position.z - pos.z) <= range;
  };

  const selectTarget = (item: Interactable): void => {
    currentTarget = item;
    ui.setTarget({
      name: item.name,
      hp: item.hp,
      maxHp: item.maxHp,
    });
  };

  const tryCast = (slot: number, target: Interactable | null): void => {
    const skill = HOTBAR_SKILLS.find((entry) => entry.slot === slot);
    if (!skill) {
      return;
    }
    if (!target || target.kind !== "hostile") {
      armedSlot = slot;
      ui.setArmedSlot(slot);
      return;
    }
    selectTarget(target);
    disarm();
    if (!inRange(target, skill.range)) {
      pendingSkill = slot;
      pathToInteractable(target, skill.range);
      return;
    }
    pendingSkill = null;
  };

  const handleSkill = (slot: number): void => {
    if (currentTarget?.kind === "hostile") {
      tryCast(slot, currentTarget);
      return;
    }
    armedSlot = slot;
    ui.setArmedSlot(slot);
  };

  ui.onSkillClick(handleSkill);

  const handleInteract = (item: Interactable): void => {
    if (armedSlot !== null) {
      if (item.kind === "hostile") {
        tryCast(armedSlot, item);
      } else {
        disarm();
      }
      return;
    }
    if (item.kind === "npc") {
      clearTarget();
      pendingNpc = item;
      selectTarget(item);
      if (inRange(item, TALK_RANGE)) {
        pendingNpc = null;
      } else {
        pathToInteractable(item, TALK_RANGE);
      }
      return;
    }
    if (item.kind === "hostile") {
      pendingNpc = null;
      selectTarget(item);
      pathToInteractable(item, 2.4);
    }
  };

  window.addEventListener("keydown", (event) => {
    if (event.code === "KeyK" && !event.repeat) {
      ui.toggleSkills();
    }
    if (event.code === "Escape") {
      disarm();
      clearTarget();
      pendingNpc = null;
      dialog.close();
    }
    if ((event.code === "Space" || event.code === "Enter") && dialog.isOpen()) {
      event.preventDefault();
      dialog.advance();
    }
    if (event.code === "Digit1") handleSkill(1);
    if (event.code === "Digit2") handleSkill(2);
    if (event.code === "Digit3") handleSkill(3);
    if (event.code === "Digit4") handleSkill(4);
    pressed.add(event.code);
    syncKeys();
  });
  window.addEventListener("keyup", (event) => {
    pressed.delete(event.code);
    syncKeys();
  });

  const setPointerFromEvent = (event: PointerEvent): void => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
  };

  renderer.domElement.addEventListener("pointermove", (event) => {
    setPointerFromEvent(event);
    const picked = registry.pick(raycaster, [town.group, field.group]);
    if (!picked) {
      hoverRing.visible = false;
      setCursor(armedSlot !== null ? "armed" : null);
      return;
    }
    const pos = picked.getPosition();
    hoverRing.visible = true;
    hoverRing.position.x = pos.x;
    hoverRing.position.z = pos.z;
    const material = hoverRing.material as THREE.MeshBasicMaterial;
    material.color.set(picked.kind === "hostile" ? 0xd64545 : picked.kind === "npc" ? 0xf0c14a : 0x5dbe6a);
    setCursor(armedSlot !== null && picked.kind === "hostile" ? "armed" : picked.kind);
  });

  renderer.domElement.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) {
      return;
    }
    setPointerFromEvent(event);
    const picked = registry.pick(raycaster, [town.group, field.group]);
    if (picked) {
      handleInteract(picked);
      return;
    }
    if (raycaster.ray.intersectPlane(ground, hit)) {
      disarm();
      clearTarget();
      pendingNpc = null;
      dialog.close();
      issueMove(hit.x, hit.z);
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

  const debug: DebugApi = {
    x: player.position.x,
    z: player.position.z,
    pathing: false,
    lastPathMs: 0,
    target: null,
    armedSlot: null,
    clickWorld: (x, z) => issueMove(x, z),
    clickNpc: (name) => {
      const npc = registry.all().find((item) => item.name === name);
      if (npc) {
        handleInteract(npc);
      }
    },
    holdKey: (code, down) => {
      if (down) {
        pressed.add(code);
      } else {
        pressed.delete(code);
      }
      syncKeys();
    },
    pressSkill: (slot) => handleSkill(slot),
  };
  (window as Window & { __lv?: DebugApi }).__lv = debug;

  const clock = new THREE.Clock();
  const follow = new THREE.Vector3();

  const tick = (): void => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;
    player.update(dt, keys, camera, obstacles);
    town.update(time, dt);
    field.update(time, dt);
    ui.update(player.position.x, player.position.z);

    if (pendingNpc && inRange(pendingNpc, TALK_RANGE) && !player.isPathing()) {
      const script = DIALOGS[pendingNpc.id];
      if (script) {
        dialog.open(script, !talked.has(script.id));
      }
      pendingNpc = null;
    }
    if (dialog.isOpen() && currentTarget?.kind === "npc" && !inRange(currentTarget, TALK_RANGE + 1.2)) {
      dialog.close();
    }
    if (pendingSkill !== null && currentTarget && inRange(currentTarget, HOTBAR_SKILLS[pendingSkill - 1]?.range ?? 2.4)) {
      pendingSkill = null;
    }
    if (currentTarget) {
      ui.setTarget({
        name: currentTarget.name,
        hp: currentTarget.hp,
        maxHp: currentTarget.maxHp,
      });
    }

    debug.x = player.position.x;
    debug.z = player.position.z;
    debug.pathing = player.isPathing();
    debug.lastPathMs = lastPathMs;
    debug.target = currentTarget?.name ?? null;
    debug.armedSlot = armedSlot;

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
      if (!player.isPathing()) {
        const dx = player.position.x - marker.position.x;
        const dz = player.position.z - marker.position.z;
        if (dx * dx + dz * dz < 0.35) {
          marker.visible = false;
        }
      }
    }

    if (trail.visible) {
      if (player.isPathing()) {
        trailAge = 0;
      } else {
        trailAge += dt;
      }
      const fade = player.isPathing() ? 1 : Math.max(0, 1 - trailAge / 0.6);
      trail.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const material = child.material as THREE.MeshBasicMaterial;
          material.opacity = fade * 0.85;
        }
      });
      if (!player.isPathing() && trailAge >= 0.6) {
        trail.visible = false;
      }
    }

    if (keys.x !== 0 || keys.z !== 0) {
      marker.visible = false;
      trail.visible = false;
      pendingNpc = null;
      pendingSkill = null;
      clearTarget();
      disarm();
      dialog.close();
    }

    renderer.render(scene, camera);
    labels.render(scene, camera);
    requestAnimationFrame(tick);
  };

  resize();
  tick();
}
