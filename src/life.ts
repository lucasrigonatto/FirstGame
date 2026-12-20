import * as THREE from "three";
import type { WorldBuild } from "./world.ts";
import { keepDry } from "./river.ts";

function std(color: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
}

export function buildLife(): WorldBuild {
  const group = new THREE.Group();
  const rabbits: THREE.Group[] = [];
  for (let i = 0; i < 6; i += 1) {
    const rabbit = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), std(0xc4b49a));
    body.position.y = 0.22;
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.04), std(0xc4b49a));
    ear.position.set(-0.06, 0.42, 0);
    const earB = ear.clone();
    earB.position.x = 0.06;
    rabbit.add(body, ear, earB);
    rabbit.position.set(-16 + i * 6, 0, 36 + (i % 3) * 8);
    rabbit.userData.home = rabbit.position.clone();
    group.add(rabbit);
    rabbits.push(rabbit);
  }

  const birds: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i += 1) {
    const bird = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 4), std(0x3a3a42));
    bird.rotation.z = Math.PI / 2;
    group.add(bird);
    birds.push(bird);
  }

  const ducks: THREE.Group[] = [];
  for (let i = 0; i < 3; i += 1) {
    const duck = new THREE.Group();
    duck.add(new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), std(0xf0e2b0)));
    duck.position.set(15.2 + i * 0.8, 0.16, 63.2 + (i % 2) * 0.6);
    group.add(duck);
    ducks.push(duck);
  }

  const clouds: THREE.Mesh[] = [];
  const shadows: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i += 1) {
    const cloud = new THREE.Mesh(
      new THREE.SphereGeometry(4.5, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xfff6ea, transparent: true, opacity: 0.35, depthWrite: false }),
    );
    cloud.scale.set(1.6, 0.35, 1);
    cloud.position.set(-40 + i * 28, 16, 20 + i * 18);
    group.add(cloud);
    clouds.push(cloud);
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(5.5, 12),
      new THREE.MeshBasicMaterial({ color: 0x3a4a28, transparent: true, opacity: 0.12, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(cloud.position.x, 0.04, cloud.position.z);
    group.add(shadow);
    shadows.push(shadow);
  }

  const windmill = new THREE.Group();
  windmill.position.set(-42, 0, 118);
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 6, 8), std(0xd9c7a4));
  tower.position.y = 3;
  const sails = new THREE.Group();
  sails.position.y = 5.4;
  for (let i = 0; i < 4; i += 1) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.2, 0.08), std(0xf4efe4));
    blade.position.y = 1.5;
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2;
    arm.add(blade);
    sails.add(arm);
  }
  windmill.add(tower, sails);
  group.add(windmill);

  for (let i = 0; i < 7; i += 1) {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.8, 0.45), std(0x8d8680));
    const angle = (i / 7) * Math.PI * 2;
    stone.position.set(72 + Math.cos(angle) * 3.2, 0.9, 92 + Math.sin(angle) * 3.2);
    group.add(stone);
  }

  const towerRuin = new THREE.Group();
  towerRuin.position.set(-24, 0, 104);
  towerRuin.add(new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 5.5, 8), std(0x8a8178)));
  towerRuin.children[0].position.y = 2.4;
  group.add(towerRuin);

  return {
    group,
    obstacles: [
      { kind: "circle", x: -42, z: 118, r: 1.8 },
      { kind: "circle", x: -24, z: 104, r: 2.1 },
    ],
    update: (time, dt) => {
      sails.rotation.z = time * 0.6;
      for (const rabbit of rabbits) {
        rabbit.position.y = Math.abs(Math.sin(time * 6 + rabbit.position.x)) * 0.12;
      }
      birds.forEach((bird, index) => {
        const angle = time * 0.4 + index;
        bird.position.set(Math.cos(angle) * 10, 8, 4 + Math.sin(angle) * 10);
      });
      ducks.forEach((duck, index) => {
        duck.position.x = 15.2 + index * 0.8 + Math.sin(time * 0.6 + index) * 0.4;
      });
      clouds.forEach((cloud, index) => {
        cloud.position.x += dt * 1.4;
        if (cloud.position.x > 80) cloud.position.x = -80;
        const shadow = shadows[index];
        if (shadow) {
          shadow.position.x = cloud.position.x;
          shadow.position.z = cloud.position.z;
        }
      });
      void rabbits;
    },
  };
}

export function scareRabbits(life: WorldBuild, playerX: number, playerZ: number): void {
  life.group.children.forEach((child) => {
    if (!(child instanceof THREE.Group) || !child.userData.home) return;
    const dx = child.position.x - playerX;
    const dz = child.position.z - playerZ;
    const dist = Math.hypot(dx, dz);
    if (dist < 5 && dist > 0.01) {
      const next = keepDry(child.position.x, child.position.z, child.position.x + (dx / dist) * 0.08, child.position.z + (dz / dist) * 0.08);
      child.position.x = next.x;
      child.position.z = next.z;
    }
  });
}
