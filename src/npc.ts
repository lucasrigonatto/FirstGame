import * as THREE from "three";
import { createNameTag } from "./nametag.ts";
import type { Obstacle } from "./world.ts";

export type NpcDef = {
  name: string;
  x: number;
  z: number;
  yaw: number;
  tunic: number;
  quest?: boolean;
};

export type NpcActor = {
  group: THREE.Group;
  update: (time: number) => void;
};

function npcMaterial(color: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.62,
    metalness: 0.04,
  });
}

export function createNpc(def: NpcDef): NpcActor {
  const group = new THREE.Group();
  group.position.set(def.x, 0, def.z);
  group.rotation.y = def.yaw;

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.34, 0.78, 6, 12),
    npcMaterial(def.tunic),
  );
  body.position.y = 0.78;
  body.castShadow = true;

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 12),
    npcMaterial(0xf0c7a0),
  );
  head.position.y = 1.52;
  head.castShadow = true;

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    npcMaterial(0x4a2f22),
  );
  hair.position.y = 1.58;

  group.add(body, head, hair, createNameTag(def.name, { quest: def.quest }));

  return {
    group,
    update: (time: number) => {
      group.position.y = Math.sin(time * 2.1 + def.x) * 0.03;
    },
  };
}

export function npcObstacle(def: NpcDef): Obstacle {
  return { kind: "circle", x: def.x, z: def.z, r: 0.55 };
}

export const TOWN_NPCS: NpcDef[] = [
  { name: "Anciã Rowan", x: 0, z: 5.4, yaw: Math.PI, tunic: 0x6b4ea3, quest: true },
  { name: "Mira", x: -11.2, z: -6.4, yaw: 0.6, tunic: 0xd46a8a },
  { name: "Torren", x: 10.6, z: -4.8, yaw: -0.7, tunic: 0x8a4b2a, quest: true },
  { name: "Lila", x: -4.6, z: -11.4, yaw: 0.2, tunic: 0x2f8f8a },
  { name: "Pim", x: 4.8, z: -11.6, yaw: -0.15, tunic: 0xd0892a },
  { name: "Guarda Bren", x: 2.8, z: 19.4, yaw: Math.PI, tunic: 0x3d5f8a },
];
