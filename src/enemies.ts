import * as THREE from "three";
import { createNameTag } from "./nametag.ts";

export type EnemyActor = {
  id: string;
  name: string;
  group: THREE.Group;
  hp: number;
  maxHp: number;
  alive: boolean;
  rootedUntil: number;
  respawnAt: number;
  home: { x: number; z: number };
  update: (time: number, dt: number, player: { x: number; z: number }, now: number) => void;
  hurt: (amount: number, now: number) => boolean;
  root: (until: number) => void;
  lunge: (x: number, z: number) => void;
};

const SPAWNS: Array<[number, number]> = [
  [-8, 32],
  [8, 34],
  [-12, 40],
  [10, 42],
  [-6, 58],
  [8, 70],
];

export function createMurklets(): EnemyActor[] {
  return SPAWNS.map((spawn, index) => createMurklet(index, spawn[0], spawn[1]));
}

function createMurklet(index: number, x: number, z: number): EnemyActor {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0x4f8f62, roughness: 0.45 }),
  );
  body.position.y = 0.5;
  body.castShadow = true;
  const belly = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xd7f0c8, roughness: 0.5 }),
  );
  belly.position.set(0, 0.38, 0.28);
  group.add(body, belly, createNameTag("Murklet"));

  const hpBar = document.createElement("div");
  hpBar.className = "enemy-hp";
  hpBar.innerHTML = `<div></div>`;
  group.userData.hpBar = hpBar;

  let wanderAngle = index;
  let bumpReady = 0;
  const actor: EnemyActor = {
    id: `murklet-${index}`,
    name: "Murklet",
    group,
    hp: 28,
    maxHp: 28,
    alive: true,
    rootedUntil: 0,
    respawnAt: 0,
    home: { x, z },
    root: (until) => {
      actor.rootedUntil = until;
    },
    lunge: (x, z) => {
      const dx = x - group.position.x;
      const dz = z - group.position.z;
      const dist = Math.hypot(dx, dz) || 1;
      group.position.x += (dx / dist) * 0.35;
      group.position.z += (dz / dist) * 0.35;
    },
    hurt: (amount, now) => {
      if (!actor.alive) {
        return false;
      }
      actor.hp = Math.max(0, actor.hp - amount);
      const fill = hpBar.querySelector("div");
      if (fill instanceof HTMLElement) {
        fill.style.width = `${(actor.hp / actor.maxHp) * 100}%`;
      }
      if (actor.hp <= 0) {
        actor.alive = false;
        actor.respawnAt = now + 8;
        group.visible = false;
        return true;
      }
      return false;
    },
    update: (time, dt, player, now) => {
      if (!actor.alive) {
        if (now >= actor.respawnAt) {
          actor.alive = true;
          actor.hp = actor.maxHp;
          group.visible = true;
          group.position.set(actor.home.x, 0, actor.home.z);
        }
        return;
      }
      const hop = Math.abs(Math.sin(time * 6 + index));
      body.scale.set(1 + hop * 0.12, 1 - hop * 0.16, 1 + hop * 0.12);
      body.position.y = 0.42 + hop * 0.28;
      if (now < actor.rootedUntil) {
        return;
      }
      const dx = player.x - group.position.x;
      const dz = player.z - group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 7 && dist > 0.9) {
        group.position.x += (dx / dist) * 2.4 * dt;
        group.position.z += (dz / dist) * 2.4 * dt;
      } else if (dist >= 7) {
        wanderAngle += dt * 0.7;
        group.position.x = actor.home.x + Math.cos(wanderAngle) * 1.6;
        group.position.z = actor.home.z + Math.sin(wanderAngle * 0.8) * 1.6;
      }
      void bumpReady;
    },
  };
  return actor;
}

export function murkletBump(
  enemy: EnemyActor,
  player: { x: number; z: number },
  now: number,
  lastBump: { value: number },
): number {
  if (!enemy.alive) {
    return 0;
  }
  const dist = Math.hypot(player.x - enemy.group.position.x, player.z - enemy.group.position.z);
  if (dist < 1.05 && now >= lastBump.value) {
    lastBump.value = now + 1;
    return 4;
  }
  return 0;
}
