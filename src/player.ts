import * as THREE from "three";
import { resolveMove } from "./collision.ts";
import { createNameTag } from "./nametag.ts";
import { contactDisc } from "./polish.ts";
import type { PathPoint } from "./pathfinding.ts";
import type { Equipment } from "./equipment.ts";
import { PLAYER_RADIUS, PLAYER_SPEED, type Obstacle } from "./world.ts";

export type PlayerActor = {
  group: THREE.Group;
  position: THREE.Vector3;
  update: (
    dt: number,
    input: PlayerInput,
    camera: THREE.Camera,
    obstacles: Obstacle[],
  ) => void;
  setPath: (points: PathPoint[]) => void;
  clearPath: () => void;
  isPathing: () => boolean;
  playAttack: () => void;
  face: (x: number, z: number) => void;
  setFishing: (on: boolean) => void;
  setCrafting: (on: boolean) => void;
  setGatherTool: (tool: "axe" | "pickaxe" | "rod" | null) => void;
  applyGear: (equipment: Equipment) => void;
  rodTip: (target: THREE.Vector3) => THREE.Vector3;
};

export type PlayerInput = {
  x: number;
  z: number;
};

function mat(color: number, roughness = 0.58): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.04 });
}

function lerpAngle(current: number, target: number, t: number): number {
  let delta = target - current;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return current + delta * t;
}

export function createPlayer(): PlayerActor {
  const group = new THREE.Group();
  group.position.set(0, 0, 11.5);

  const visual = new THREE.Group();
  group.add(visual);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.48, 20),
    new THREE.MeshBasicMaterial({
      color: 0x1a140e,
      transparent: true,
      opacity: 0.28,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.52, 0.64, 28),
    new THREE.MeshBasicMaterial({
      color: 0xf0d36a,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  group.add(ring);

  const skin = mat(0xf3c9a4, 0.55);
  const tunic = mat(0x2f9e78);
  const pants = mat(0x3d4d6b);
  const boot = mat(0x3a2a1c, 0.8);
  const beltMat = mat(0x6a4324, 0.7);
  const hairMat = mat(0x3b261c, 0.72);

  const leftLeg = new THREE.Group();
  const rightLeg = new THREE.Group();
  leftLeg.position.set(-0.14, 0.72, 0);
  rightLeg.position.set(0.14, 0.72, 0);
  for (const leg of [leftLeg, rightLeg]) {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.38, 4, 8), pants);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.26), boot);
    shoe.position.set(0, -0.52, 0.04);
    shoe.castShadow = false;
    leg.add(thigh, shoe);
  }

  const hips = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.26), pants);
  hips.position.y = 0.74;
  hips.castShadow = true;

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.52, 0.3), tunic);
  torso.position.y = 1.08;
  torso.castShadow = true;

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.32), beltMat);
  belt.position.y = 0.84;
  belt.castShadow = false;

  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  leftArm.position.set(-0.34, 1.28, 0);
  rightArm.position.set(0.34, 1.28, 0);
  for (const arm of [leftArm, rightArm]) {
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.4, 4, 8), tunic);
    limb.position.y = -0.24;
    limb.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), skin);
    hand.position.y = -0.5;
    arm.add(limb, hand);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), skin);
  head.position.y = 1.6;
  head.castShadow = true;
  const eyeMat = mat(0x2a2118, 0.4);
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), eyeMat);
  const rightEye = leftEye.clone();
  leftEye.position.set(-0.09, 1.64, 0.26);
  rightEye.position.set(0.09, 1.64, 0.26);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.33, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat,
  );
  hair.position.y = 1.68;

  visual.add(
    leftLeg,
    rightLeg,
    hips,
    torso,
    belt,
    leftArm,
    rightArm,
    head,
    leftEye,
    rightEye,
    hair,
  );
  group.add(contactDisc(0.55));
  group.add(createNameTag("You", { player: true, level: 1 }));
  const rod = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.05, 1.7, 6),
    new THREE.MeshStandardMaterial({ color: 0x8a5a32, roughness: 0.7 }),
  );
  shaft.position.set(0, 0.25, 0.55);
  shaft.rotation.x = 1.05;
  rod.add(shaft);
  rod.visible = false;
  rightArm.add(rod);
  const tip = new THREE.Object3D();
  tip.position.set(0, 0.2, 1.35);
  rod.add(tip);
  let fishing = false;
  let crafting = false;
  let gatherTool: "axe" | "pickaxe" | "rod" | null = null;
  const sword = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.85), mat(0xcfd6dc, 0.35));
  sword.position.set(0, -0.45, 0.35);
  sword.visible = false;
  rightArm.add(sword);
  const boomerang = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 6, 12, Math.PI * 1.2), mat(0xc4a46a, 0.6));
  boomerang.position.set(0, -0.48, 0.2);
  boomerang.rotation.x = Math.PI / 2;
  boomerang.visible = false;
  rightArm.add(boomerang);
  const axe = new THREE.Group();
  axe.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), mat(0x8a5a32)));
  const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.06), mat(0x8d99a6, 0.4));
  axeHead.position.y = 0.28;
  axe.add(axeHead);
  axe.position.set(0, -0.35, 0.15);
  axe.visible = false;
  rightArm.add(axe);
  const pick = new THREE.Group();
  pick.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), mat(0x8a5a32)));
  const pickHead = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.08), mat(0x8d99a6, 0.4));
  pickHead.position.y = 0.28;
  pick.add(pickHead);
  pick.position.set(0, -0.35, 0.15);
  pick.visible = false;
  rightArm.add(pick);
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 12), mat(0xc4a46a, 0.7));
  shield.rotation.z = Math.PI / 2;
  shield.position.set(-0.12, -0.28, 0.12);
  shield.visible = false;
  leftArm.add(shield);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.29, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(0xb08958, 0.7));
  helmet.position.y = 1.64;
  helmet.visible = false;
  visual.add(helmet);
  const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.85), new THREE.MeshStandardMaterial({ color: 0x7a3b32, side: THREE.DoubleSide, roughness: 0.75 }));
  cape.position.set(0, 0.95, -0.22);
  cape.visible = false;
  visual.add(cape);
  let weaponId: string | null = null;
  const refreshHands = (): void => {
    const showWeapon = gatherTool === null && !fishing;
    sword.visible = showWeapon && (weaponId === "wooden-sword" || weaponId === "iron-sword");
    boomerang.visible = showWeapon && weaponId === "wooden-boomerang";
    axe.visible = gatherTool === "axe";
    pick.visible = gatherTool === "pickaxe";
    rod.visible = fishing || gatherTool === "rod";
  };

  let path: PathPoint[] = [];
  const camForward = new THREE.Vector3();
  const camRight = new THREE.Vector3();
  const wish = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  let walkCycle = 0;
  let swing = 0;
  let attackTime = 0;

  const clearPath = (): void => {
    path = [];
  };

  return {
    group,
    position: group.position,
    setPath: (points) => {
      path = points.map((point) => ({ x: point.x, z: point.z }));
    },
    clearPath,
    isPathing: () => path.length > 0,
    playAttack: () => {
      attackTime = 0.28;
    },
    face: (x, z) => {
      group.rotation.y = Math.atan2(x - group.position.x, z - group.position.z);
    },
    setFishing: (on) => {
      fishing = on;
      refreshHands();
    },
    setCrafting: (on) => {
      crafting = on;
    },
    setGatherTool: (tool) => {
      gatherTool = tool;
      refreshHands();
    },
    applyGear: (equipment) => {
      weaponId = equipment.weapon?.id ?? null;
      const plus = equipment.weapon?.plus ?? 0;
      const swordMat = sword.material as THREE.MeshStandardMaterial;
      if (plus >= 4) {
        swordMat.emissive.setHex(0x4aa3ff);
        swordMat.emissiveIntensity = 0.85;
      } else if (plus >= 1) {
        swordMat.emissive.setHex(0xf4f1e4);
        swordMat.emissiveIntensity = 0.55;
      } else {
        swordMat.emissive.setHex(0x000000);
        swordMat.emissiveIntensity = 0;
      }
      shield.visible = equipment.shield !== null;
      helmet.visible = equipment.helmet !== null;
      cape.visible = equipment.cape !== null;
      tunic.color.setHex(equipment.chest ? 0xc4a46a : 0x2f9e78);
      pants.color.setHex(equipment.legs ? 0x6a5340 : 0x3d4d6b);
      refreshHands();
    },
    rodTip: (target) => tip.getWorldPosition(target),
    update: (dt, input, camera, obstacles) => {
      wish.set(0, 0, 0);
      const usingKeys = input.x !== 0 || input.z !== 0;
      if (usingKeys) {
        clearPath();
        camera.getWorldDirection(camForward);
        camForward.y = 0;
        camForward.normalize();
        camRight.crossVectors(camForward, up).normalize();
        wish.addScaledVector(camRight, input.x);
        wish.addScaledVector(camForward, input.z);
      } else if (path.length > 0) {
        const waypoint = path[0];
        wish.set(waypoint.x - group.position.x, 0, waypoint.z - group.position.z);
        if (wish.length() < 0.22) {
          path.shift();
          if (path.length > 0) {
            const next = path[0];
            wish.set(next.x - group.position.x, 0, next.z - group.position.z);
          } else {
            wish.set(0, 0, 0);
          }
        }
      }

      const moving = wish.lengthSq() > 0.0001;
      if (moving) {
        wish.normalize();
        const targetYaw = Math.atan2(wish.x, wish.z);
        group.rotation.y = lerpAngle(group.rotation.y, targetYaw, 1 - Math.exp(-12 * dt));
        const step = PLAYER_SPEED * dt;
        const next = resolveMove(
          group.position.x,
          group.position.z,
          wish.x * step,
          wish.z * step,
          PLAYER_RADIUS,
          obstacles,
        );
        group.position.x = next.x;
        group.position.z = next.z;
        walkCycle += dt * 10;
        swing = Math.sin(walkCycle) * 0.7;
        visual.rotation.x = 0.08;
      } else {
        swing *= Math.max(0, 1 - dt * 8);
        visual.rotation.x *= Math.max(0, 1 - dt * 8);
        walkCycle += dt * 2.2;
      }

      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing;
      rightArm.rotation.x = swing;
      if (attackTime > 0) {
        attackTime -= dt;
        const slash = 1 - attackTime / 0.28;
        rightArm.rotation.x = -1.4 + slash * 2.2;
        rightArm.rotation.z = -0.6 + slash * 1.1;
      } else if (fishing) {
        rightArm.rotation.x = -0.9;
        rightArm.rotation.z = -0.25;
      } else if (crafting) {
        rightArm.rotation.x = -0.4 + Math.sin(performance.now() * 0.02) * 0.7;
        leftArm.rotation.x = 0.3 + Math.sin(performance.now() * 0.02 + 1) * 0.35;
      } else {
        rightArm.rotation.z *= Math.max(0, 1 - dt * 10);
      }
      const breath = moving ? 0 : Math.sin(walkCycle) * 0.025;
      visual.position.y = breath;
      if (cape.visible) {
        cape.rotation.x = 0.15 + Math.sin(performance.now() * 0.004) * 0.08;
      }
      ring.scale.setScalar(1 + Math.sin(performance.now() * 0.004) * 0.06);
      const ringMat = ring.material as THREE.MeshBasicMaterial;
      ringMat.opacity = 0.62 + Math.sin(performance.now() * 0.004) * 0.18;
    },
  };
}
