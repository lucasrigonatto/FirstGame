import * as THREE from "three";
import { createNameTag } from "./nametag.ts";
import { TOWN_HALF } from "./world.ts";
import { dryChaseTarget, keepDry } from "./river.ts";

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
  [-12, 38],
  [10, 36],
  [-6, 62],
  [8, 72],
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
  group.add(body, belly, createNameTag("Murklet", { level: 2 }));

  const hpBar = document.createElement("div");
  hpBar.className = "enemy-hp";
  hpBar.innerHTML = `<div></div>`;
  group.userData.hpBar = hpBar;

  let wanderAngle = index;
  let bumpReady = 0;
  let dyingUntil = 0;
  let fadeIn = 0;
  const setOpacity = (opacity: number): void => {
    group.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        child.material.transparent = opacity < 1;
        child.material.opacity = opacity;
      }
    });
  };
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
      const next = keepDry(group.position.x, group.position.z, group.position.x + (dx / dist) * 0.35, group.position.z + (dz / dist) * 0.35);
      group.position.x = next.x;
      group.position.z = next.z;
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
        dyingUntil = now + 2;
        actor.respawnAt = now + 10;
        return true;
      }
      return false;
    },
    update: (time, dt, player, now) => {
      if (!actor.alive) {
        if (dyingUntil > 0 && now < dyingUntil) {
          const t = 1 - (dyingUntil - now) / 2;
          group.scale.setScalar(1 - t * 0.55);
          group.rotation.z = Math.sin(now * 14) * 0.25 * (1 - t);
          setOpacity(1 - t);
          return;
        }
        if (dyingUntil > 0) {
          dyingUntil = 0;
          group.visible = false;
          group.scale.setScalar(1);
          group.rotation.z = 0;
        }
        if (now >= actor.respawnAt) {
          actor.alive = true;
          actor.hp = actor.maxHp;
          group.visible = true;
          group.position.set(actor.home.x, 0, actor.home.z);
          fadeIn = 0.7;
          group.scale.setScalar(0.2);
          setOpacity(0.2);
          const fill = hpBar.querySelector("div");
          if (fill instanceof HTMLElement) {
            fill.style.width = "100%";
          }
        }
        return;
      }
      if (fadeIn > 0) {
        fadeIn -= dt;
        const t = 1 - Math.max(0, fadeIn) / 0.7;
        group.scale.setScalar(0.2 + t * 0.8);
        setOpacity(0.2 + t * 0.8);
      }
      const hop = Math.abs(Math.sin(time * 6 + index));
      body.scale.set(1 + hop * 0.12, 1 - hop * 0.16, 1 + hop * 0.12);
      body.position.y = 0.42 + hop * 0.28;
      if (now < actor.rootedUntil) {
        return;
      }
      const chase = dryChaseTarget(group.position.x, group.position.z, player.x, player.z);
      const dx = chase.x - group.position.x;
      const dz = chase.z - group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 7 && dist > 0.9) {
        const next = keepDry(group.position.x, group.position.z, group.position.x + (dx / dist) * 2.4 * dt, group.position.z + (dz / dist) * 2.4 * dt);
        group.position.x = next.x;
        group.position.z = next.z;
      } else if (dist >= 7) {
        wanderAngle += dt * 0.7;
        group.position.x = actor.home.x + Math.cos(wanderAngle) * 1.6;
        group.position.z = actor.home.z + Math.sin(wanderAngle * 0.8) * 1.6;
      }
      if (Math.abs(group.position.x) < TOWN_HALF + 0.6 && Math.abs(group.position.z) < TOWN_HALF + 0.6) {
        group.position.z = TOWN_HALF + 1.2;
      }
      void bumpReady;
    },
  };
  return actor;
}

const WOLF_SPAWNS: Array<[number, number, boolean]> = [
  [5.2, 193, false],
  [11.6, 198, false],
  [4.4, 204, false],
  [12.4, 207, false],
  [6.2, 211, false],
  [10.4, 213, false],
  [8.4, 219, true],
];

const DEN = { x: 8, z: 206 };
const LEASH = 25;

type WolfPack = {
  wolves: EnemyActor[];
};

function inDenChamber(x: number, z: number): boolean {
  return x > -2.2 && x < 18.2 && z > 189.5 && z < 223.2;
}

function inBackChamber(x: number, z: number): boolean {
  return inDenChamber(x, z) && z >= 212;
}

export function createWolves(): EnemyActor[] {
  const pack: WolfPack = { wolves: [] };
  pack.wolves = WOLF_SPAWNS.map((spawn, index) => createWolf(index, spawn[0], spawn[1], spawn[2], pack));
  return pack.wolves;
}

function createWolf(index: number, x: number, z: number, alpha: boolean, pack: WolfPack): EnemyActor {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const scale = alpha ? 1.35 : 1;
  group.scale.setScalar(scale);
  const fur = new THREE.MeshStandardMaterial({ color: alpha ? 0x4a4038 : 0x8a847c, roughness: 0.78 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 1.15), fur);
  body.position.y = 0.48;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.42), fur);
  head.position.set(0, 0.62, 0.7);
  if (alpha) {
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb347, emissiveIntensity: 1.4 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), eyeMat);
    const eyeR = eyeL.clone();
    eyeL.position.set(-0.1, 0.66, 0.9);
    eyeR.position.set(0.1, 0.66, 0.9);
    group.add(eyeL, eyeR);
  }
  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 5), fur);
  earL.position.set(-0.12, 0.84, 0.68);
  const earR = earL.clone();
  earR.position.x = 0.12;
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.45), fur);
  tail.position.set(0, 0.52, -0.72);
  const legs: THREE.Mesh[] = [];
  for (const [lx, lz] of [[-0.22, 0.32], [0.22, 0.32], [-0.22, -0.32], [0.22, -0.32]] as Array<[number, number]>) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.12), fur);
    leg.position.set(lx, 0.18, lz);
    legs.push(leg);
    group.add(leg);
  }
  group.add(body, head, earL, earR, tail);
  const label = alpha ? "Alpha Wolf" : "Grey Wolf";
  group.add(createNameTag(label, { level: alpha ? 7 : 4 }));
  const howlRing = new THREE.Mesh(
    new THREE.RingGeometry(0.4, 0.7, 16),
    new THREE.MeshBasicMaterial({ color: 0xf0c14a, transparent: true, opacity: 0, side: THREE.DoubleSide }),
  );
  howlRing.rotation.x = -Math.PI / 2;
  howlRing.position.y = 0.08;
  group.add(howlRing);

  const hpBar = document.createElement("div");
  hpBar.className = "enemy-hp";
  hpBar.innerHTML = `<div></div>`;
  group.userData.hpBar = hpBar;

  let dyingUntil = 0;
  let fadeIn = 0;
  let howled = false;
  let howlUntil = 0;
  let provokedUntil = 0;
  let returning = false;
  const setOpacity = (opacity: number): void => {
    group.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        child.material.transparent = opacity < 1;
        child.material.opacity = opacity;
      }
    });
  };

  const actor: EnemyActor = {
    id: alpha ? "alpha-wolf" : `wolf-${index}`,
    name: label,
    group,
    hp: alpha ? 72 : 40,
    maxHp: alpha ? 72 : 40,
    alive: true,
    rootedUntil: 0,
    respawnAt: 0,
    home: { x, z },
    root: (until) => {
      actor.rootedUntil = until;
    },
    lunge: (tx, tz) => {
      const dx = tx - group.position.x;
      const dz = tz - group.position.z;
      const dist = Math.hypot(dx, dz) || 1;
      const next = keepDry(group.position.x, group.position.z, group.position.x + (dx / dist) * 0.45, group.position.z + (dz / dist) * 0.45);
      group.position.x = next.x;
      group.position.z = next.z;
    },
    hurt: (amount, now) => {
      if (!actor.alive) return false;
      provokedUntil = now + 8;
      actor.hp = Math.max(0, actor.hp - amount);
      const fill = hpBar.querySelector("div");
      if (fill instanceof HTMLElement) fill.style.width = `${(actor.hp / actor.maxHp) * 100}%`;
      if (actor.hp <= 0) {
        actor.alive = false;
        dyingUntil = now + 2;
        actor.respawnAt = now + 20;
        return true;
      }
      return false;
    },
    update: (time, dt, player, now) => {
      if (!actor.alive) {
        if (dyingUntil > 0 && now < dyingUntil) {
          const t = 1 - (dyingUntil - now) / 2;
          group.rotation.z = t * 1.2;
          setOpacity(1 - t);
          return;
        }
        if (dyingUntil > 0) {
          dyingUntil = 0;
          group.visible = false;
          group.rotation.z = 0;
        }
        if (now >= actor.respawnAt) {
          actor.alive = true;
          actor.hp = actor.maxHp;
          group.visible = true;
          group.position.set(actor.home.x, 0, actor.home.z);
          fadeIn = 0.7;
          howled = false;
          setOpacity(0.2);
        }
        return;
      }
      if (fadeIn > 0) {
        fadeIn -= dt;
        setOpacity(0.2 + (1 - Math.max(0, fadeIn) / 0.7) * 0.8);
      }
      const trot = Math.sin(time * 10 + index);
      legs.forEach((leg, legIndex) => {
        leg.rotation.x = trot * (legIndex % 2 === 0 ? 0.45 : -0.45);
      });
      tail.rotation.y = Math.sin(time * 4) * 0.3;
      if (now < actor.rootedUntil) return;
      const chase = dryChaseTarget(group.position.x, group.position.z, player.x, player.z);
      const dx = chase.x - group.position.x;
      const dz = chase.z - group.position.z;
      const dist = Math.hypot(dx, dz);
      const fromDen = Math.hypot(group.position.x - DEN.x, group.position.z - DEN.z);
      const playerFromDen = Math.hypot(player.x - DEN.x, player.z - DEN.z);
      const nearest = pack.wolves
        .filter((wolf) => wolf.alive && wolf.name !== "Alpha Wolf")
        .sort((a, b) => Math.hypot(a.group.position.x - player.x, a.group.position.z - player.z) - Math.hypot(b.group.position.x - player.x, b.group.position.z - player.z))[0];
      const packAggro = inDenChamber(player.x, player.z);
      const pulled = provokedUntil > now || nearest?.id === actor.id;
      const alphaHeld = alpha && !inBackChamber(player.x, player.z);
      if (fromDen > LEASH || playerFromDen > LEASH || alphaHeld || returning) {
        returning = true;
        const hx = actor.home.x - group.position.x;
        const hz = actor.home.z - group.position.z;
        const homeDist = Math.hypot(hx, hz);
        if (homeDist > 0.4) {
          const next = keepDry(group.position.x, group.position.z, group.position.x + (hx / homeDist) * 3.6 * dt, group.position.z + (hz / homeDist) * 3.6 * dt);
          group.position.x = next.x;
          group.position.z = next.z;
          group.rotation.y = Math.atan2(hx, hz);
        } else {
          returning = false;
          howled = false;
        }
        actor.hp = Math.min(actor.maxHp, actor.hp + 10 * dt);
        const fill = hpBar.querySelector("div");
        if (fill instanceof HTMLElement) fill.style.width = `${(actor.hp / actor.maxHp) * 100}%`;
        return;
      }
      if ((packAggro || pulled) && dist < (packAggro ? 18 : 11)) {
        if (!howled) {
          howled = true;
          howlUntil = now + 0.8;
        }
        if (now < howlUntil) {
          head.rotation.x = -0.7;
          const mat = howlRing.material as THREE.MeshBasicMaterial;
          mat.opacity = 0.7;
          howlRing.scale.setScalar(1 + (0.8 - (howlUntil - now)) * 2);
          return;
        }
        head.rotation.x = 0;
        (howlRing.material as THREE.MeshBasicMaterial).opacity = 0;
        if (dist > 1.15) {
          const next = keepDry(group.position.x, group.position.z, group.position.x + (dx / dist) * 3.4 * dt, group.position.z + (dz / dist) * 3.4 * dt);
          group.position.x = next.x;
          group.position.z = next.z;
          group.rotation.y = Math.atan2(dx, dz);
        }
      } else {
        group.position.x = actor.home.x + Math.cos(time * 0.4 + index) * 1.2;
        group.position.z = actor.home.z + Math.sin(time * 0.35 + index) * 1.2;
      }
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
  const reach = enemy.name.includes("Wolf") ? 1.25 : 1.05;
  const damage = enemy.name === "Alpha Wolf" ? 6 : enemy.name.includes("Wolf") ? 3 : 4;
  if (dist < reach && now >= lastBump.value) {
    lastBump.value = now + 1;
    return damage;
  }
  return 0;
}
