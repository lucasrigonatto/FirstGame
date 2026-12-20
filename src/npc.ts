import * as THREE from "three";
import { createNameTag } from "./nametag.ts";
import { contactDisc } from "./polish.ts";
import type { Obstacle } from "./world.ts";

export type NpcRole = "elder" | "innkeeper" | "smith" | "merchant" | "guard" | "baker" | "stable" | "chapel" | "child";

export type NpcDef = {
  name: string;
  x: number;
  z: number;
  yaw: number;
  tunic: number;
  role: NpcRole;
  quest?: boolean;
  patrol?: Array<[number, number]>;
};

export type NpcActor = {
  id: string;
  def: NpcDef;
  group: THREE.Group;
  update: (time: number) => void;
  setQuestMarker: (visible: boolean) => void;
};

const npcMaterials = new Map<number, THREE.MeshStandardMaterial>();

function npcMaterial(color: number): THREE.MeshStandardMaterial {
  const cached = npcMaterials.get(color);
  if (cached) {
    return cached;
  }
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.62,
    metalness: 0.04,
  });
  npcMaterials.set(color, material);
  return material;
}

function addHat(group: THREE.Group, role: NpcRole, tunic: number): void {
  if (role === "elder") {
    const hood = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
      npcMaterial(0x4a3470),
    );
    hood.position.y = 1.62;
    group.add(hood);
    return;
  }
  if (role === "guard") {
    const helmet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.26, 0.22, 10),
      npcMaterial(0x8a93a3),
    );
    helmet.position.y = 1.74;
    helmet.castShadow = true;
    group.add(helmet);
    return;
  }
  if (role === "smith") {
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.1, 0.34),
      npcMaterial(0x3a2a1c),
    );
    cap.position.y = 1.74;
    group.add(cap);
    return;
  }
  if (role === "innkeeper") {
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.05, 8, 14),
      npcMaterial(0xf0d0dc),
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.42;
    group.add(scarf);
    return;
  }
  const brim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 0.05, 12),
    npcMaterial(tunic),
  );
  brim.position.y = 1.72;
  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.2, 0.16, 10),
    npcMaterial(tunic),
  );
  crown.position.y = 1.82;
  group.add(brim, crown);
}

export function createNpc(def: NpcDef): NpcActor {
  const group = new THREE.Group();
  group.position.set(def.x, 0, def.z);
  group.rotation.y = def.yaw;

  const visual = new THREE.Group();
  group.add(visual);

  const skin = npcMaterial(0xf0c7a0);
  const cloth = npcMaterial(def.tunic);
  const pants = npcMaterial(def.role === "innkeeper" ? def.tunic : 0x3d4454);
  const boot = npcMaterial(0x3a2a1c);

  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.36, 4, 8), pants);
  const rightLeg = leftLeg.clone();
  leftLeg.position.set(-0.12, 0.4, 0);
  rightLeg.position.set(0.12, 0.4, 0);
  leftLeg.castShadow = false;
  rightLeg.castShadow = false;

  const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.22), boot);
  const rightBoot = leftBoot.clone();
  leftBoot.position.set(-0.12, 0.08, 0.03);
  rightBoot.position.set(0.12, 0.08, 0.03);

  const torsoH = def.role === "innkeeper" ? 0.7 : 0.5;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, torsoH, 0.28), cloth);
  torso.position.y = def.role === "innkeeper" ? 0.95 : 1.02;
  torso.castShadow = true;

  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.07, 0.3),
    npcMaterial(def.role === "smith" ? 0x5a3a22 : 0x6a4324),
  );
  belt.position.y = 0.8;

  if (def.role === "smith") {
    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.46, 0.06),
      npcMaterial(0x7a4a28),
    );
    apron.position.set(0, 0.92, 0.16);
    visual.add(apron);
  }

  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.36, 4, 8), cloth);
  const rightArm = leftArm.clone();
  leftArm.position.set(-0.3, 1.05, 0);
  rightArm.position.set(0.3, 1.05, 0);
  leftArm.castShadow = false;
  rightArm.castShadow = false;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), skin);
  head.position.y = 1.54;
  head.castShadow = true;
  const eyeMat = npcMaterial(0x2a2118);
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
  const rightEye = leftEye.clone();
  leftEye.position.set(-0.08, 1.58, 0.24);
  rightEye.position.set(0.08, 1.58, 0.24);

  visual.add(leftLeg, rightLeg, leftBoot, rightBoot, torso, belt, leftArm, rightArm, head, leftEye, rightEye);
  addHat(visual, def.role, def.tunic);
  const tag = createNameTag(def.name, { quest: def.quest });
  group.add(contactDisc(0.5), tag);
  const bubble = new THREE.Group();
  for (let i = 0; i < 3; i += 1) {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xfff6ea }),
    );
    dot.position.set(i * 0.12 - 0.12, 2.15, 0);
    bubble.add(dot);
  }
  bubble.visible = false;
  group.userData.bubble = bubble;
  group.add(bubble);

  const baseYaw = def.yaw;
  let lookTimer = 1.5 + Math.abs(def.x) * 0.2;
  let lookTarget = baseYaw;

  return {
    id: def.name.toLowerCase().replace(/\s+/g, "-"),
    def,
    group,
    setQuestMarker: (visible: boolean) => {
      const marker = tag.element.querySelector(".quest-marker");
      if (marker instanceof HTMLElement) {
        marker.style.display = visible ? "" : "none";
      }
    },
    update: (time: number) => {
      if (def.patrol && def.patrol.length > 1) {
        const span = def.patrol.length;
        const travel = (time * 0.18) % span;
        const index = Math.floor(travel);
        const next = (index + 1) % span;
        const t = travel - index;
        const from = def.patrol[index] ?? def.patrol[0];
        const to = def.patrol[next] ?? def.patrol[0];
        if (from && to) {
          group.position.x = from[0] + (to[0] - from[0]) * t;
          group.position.z = from[1] + (to[1] - from[1]) * t;
          group.rotation.y = Math.atan2(to[0] - from[0], to[1] - from[1]);
        }
        visual.position.y = Math.abs(Math.sin(time * 8)) * 0.06;
        return;
      }
      visual.position.y = Math.sin(time * 2.1 + def.x) * 0.025;
      visual.rotation.z = Math.sin(time * 1.3 + def.z) * 0.03;
      lookTimer -= 0.016;
      if (lookTimer <= 0) {
        lookTarget = baseYaw + (Math.random() - 0.5) * 0.9;
        lookTimer = 2.4 + Math.random() * 2.2;
      }
      group.rotation.y += (lookTarget - group.rotation.y) * 0.04;
      const bubble = group.userData.bubble as THREE.Object3D | undefined;
      if (bubble) {
        bubble.visible = Math.sin(time * 0.7 + def.x) > 0.72;
      }
    },
  };
}

export function npcObstacle(def: NpcDef): Obstacle | null {
  if (def.role === "child") {
    return null;
  }
  return { kind: "circle", x: def.x, z: def.z, r: 0.55 };
}

export const TOWN_NPCS: NpcDef[] = [
  { name: "Elder Rowan", x: 0, z: 5.4, yaw: Math.PI, tunic: 0x6b4ea3, role: "elder", quest: true, patrol: [[0, 5.4], [2.2, 2.2], [-1.6, 1.4], [0, 5.4]] },
  { name: "Mira", x: -11.2, z: -6.4, yaw: 0.6, tunic: 0xd46a8a, role: "innkeeper", patrol: [[-11.2, -6.4], [-6.4, -2.2], [-11.2, -6.4]] },
  { name: "Torren", x: 10.6, z: -4.8, yaw: -0.7, tunic: 0x8a4b2a, role: "smith", quest: true },
  { name: "Lila", x: -4.6, z: -11.4, yaw: 0.2, tunic: 0x2f8f8a, role: "merchant", patrol: [[-4.6, -11.4], [-2.4, -8.4], [-4.6, -11.4]] },
  { name: "Pim", x: 4.8, z: -11.6, yaw: -0.15, tunic: 0xd0892a, role: "merchant", patrol: [[4.8, -11.6], [2.2, -8.2], [4.8, -11.6]] },
  { name: "Guard Bren", x: 2.8, z: 31.2, yaw: Math.PI, tunic: 0x3d5f8a, role: "guard" },
  { name: "Baker Sefa", x: -20.5, z: 8.2, yaw: 0.4, tunic: 0xe8d7b0, role: "baker" },
  { name: "Stable Hand Oren", x: 24.2, z: -16.4, yaw: -0.5, tunic: 0x6d4a2c, role: "stable" },
  { name: "Keeper Hilda", x: 0.8, z: -24.2, yaw: Math.PI, tunic: 0xd9d2c5, role: "chapel" },
  {
    name: "Pip",
    x: 3.2,
    z: 3.4,
    yaw: 0,
    tunic: 0xf0c14a,
    role: "child",
    patrol: [
      [3.2, 3.4],
      [4.6, 0.2],
      [2.4, -3.2],
      [-2.8, -2.6],
      [-3.6, 1.8],
      [0.4, 4.2],
    ],
  },
];
