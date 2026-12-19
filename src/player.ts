import * as THREE from "three";
import { resolveMove } from "./collision.ts";
import { createNameTag } from "./nametag.ts";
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
  setMoveTarget: (point: THREE.Vector3 | null) => void;
};

export type PlayerInput = {
  x: number;
  z: number;
};

export function createPlayer(): PlayerActor {
  const group = new THREE.Group();
  group.position.set(0, 0, 11.5);

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.38, 0.86, 6, 12),
    new THREE.MeshStandardMaterial({
      color: 0x2f9e78,
      roughness: 0.5,
      metalness: 0.05,
    }),
  );
  body.position.y = 0.84;
  body.castShadow = true;

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xf3c9a4, roughness: 0.55 }),
  );
  head.position.y = 1.62;
  head.castShadow = true;

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x3b261c, roughness: 0.7 }),
  );
  hair.position.y = 1.68;

  group.add(body, head, hair, createNameTag("Você", { player: true }));

  let moveTarget: THREE.Vector3 | null = null;
  const facing = new THREE.Vector3(0, 0, -1);
  const camForward = new THREE.Vector3();
  const camRight = new THREE.Vector3();
  const wish = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  return {
    group,
    position: group.position,
    setMoveTarget: (point) => {
      moveTarget = point ? point.clone() : null;
    },
    update: (dt, input, camera, obstacles) => {
      wish.set(0, 0, 0);
      const usingKeys = input.x !== 0 || input.z !== 0;
      if (usingKeys) {
        moveTarget = null;
        camera.getWorldDirection(camForward);
        camForward.y = 0;
        camForward.normalize();
        camRight.crossVectors(camForward, up).normalize();
        wish.addScaledVector(camRight, input.x);
        wish.addScaledVector(camForward, input.z);
      } else if (moveTarget) {
        wish.set(moveTarget.x - group.position.x, 0, moveTarget.z - group.position.z);
        if (wish.length() < 0.18) {
          moveTarget = null;
          wish.set(0, 0, 0);
        }
      }

      if (wish.lengthSq() > 0) {
        wish.normalize();
        facing.copy(wish);
        group.rotation.y = Math.atan2(facing.x, facing.z);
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
        const bob = Math.sin(performance.now() * 0.012) * 0.04;
        body.position.y = 0.84 + bob;
        head.position.y = 1.62 + bob;
        hair.position.y = 1.68 + bob;
      } else {
        body.position.y = 0.84;
        head.position.y = 1.62;
        hair.position.y = 1.68;
      }
    },
  };
}
