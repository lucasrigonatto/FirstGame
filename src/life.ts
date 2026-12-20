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

  const critters: THREE.Object3D[] = [];
  const addCritter = (mesh: THREE.Object3D, x: number, z: number, kind: string): void => {
    mesh.position.set(x, 0, z);
    mesh.userData.kind = kind;
    mesh.userData.home = mesh.position.clone();
    group.add(mesh);
    critters.push(mesh);
  };
  for (let i = 0; i < 4; i += 1) {
    const chicken = new THREE.Group();
    chicken.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 6), std(0xf0e2b0)));
    chicken.children[0].position.y = 0.16;
    addCritter(chicken, -18 + i * 1.1, 10.5, "chicken");
  }
  const cat = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 6), std(0x6a5340));
  cat.scale.set(1.3, 0.6, 0.8);
  addCritter(cat, 20.2, -19.4, "cat");
  cat.position.y = 0.85;
  const dog = new THREE.Group();
  dog.add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.22), std(0x8a6a3a)));
  dog.children[0].position.y = 0.2;
  addCritter(dog, 3.4, 30.4, "dog");
  const horse = new THREE.Group();
  horse.add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.4), std(0x6a4a32)));
  horse.children[0].position.y = 0.7;
  addCritter(horse, 25.4, -17.2, "horse");
  for (let i = 0; i < 6; i += 1) {
    const fly = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), std(i % 2 ? 0xf0c14a : 0xd46a8a));
    addCritter(fly, -8 + i * 2.4, 8 + (i % 3), "butterfly");
  }
  for (let i = 0; i < 3; i += 1) {
    const dart = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.28, 5), std(0x3aa0c8));
    dart.rotation.z = Math.PI / 2;
    addCritter(dart, 15.4 + i * 0.5, 62.4, "dragonfly");
  }
  for (let i = 0; i < 3; i += 1) {
    const frog = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), std(0x3f8f46));
    addCritter(frog, -6 + i * 3, 44.2, "frog");
  }
  const deer = new THREE.Group();
  deer.add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 0.28), std(0x8a6238)));
  deer.children[0].position.y = 0.55;
  addCritter(deer, 50, 46, "deer");
  for (let i = 0; i < 3; i += 1) {
    const crow = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 4), std(0x2a2a30));
    crow.rotation.z = Math.PI / 2;
    addCritter(crow, -3.4, 40 + i * 8, "crow");
    crow.position.y = 0.85;
  }
  for (let i = 0; i < 2; i += 1) {
    const duckling = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), std(0xf0e2b0));
    addCritter(duckling, 15.0 + i * 0.35, 63.8, "duckling");
    duckling.position.y = 0.12;
  }
  const tufts: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i += 1) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35, 4), std(0x5a9a3a));
    tuft.position.set(-20 + (i * 7) % 40, 0.18, 30 + (i * 5) % 28);
    group.add(tuft);
    tufts.push(tuft);
  }
  const dirt = (x: number, z: number, r: number): void => {
    const patch = new THREE.Mesh(new THREE.CircleGeometry(r, 12), std(0x8a6a42));
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(x, 0.03, z);
    group.add(patch);
  };
  dirt(-2.4, -8.4, 1.6);
  dirt(10.2, -3.4, 1.8);
  dirt(18.6, -6.6, 1.7);
  for (let i = 0; i < 5; i += 1) {
    const grave = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.7, 0.12), std(0x8d8680));
    grave.position.set(-4 + i * 0.8, 0.35, -28.4);
    grave.rotation.z = (i - 2) * 0.08;
    group.add(grave);
  }
  for (let i = 0; i < 8; i += 1) {
    const track = new THREE.Mesh(new THREE.CircleGeometry(0.12, 6), std(0x6a5340));
    track.rotation.x = -Math.PI / 2;
    track.position.set(1.2 + (i % 2) * 0.5, 0.04, 100 + i * 2.2);
    group.add(track);
  }

  return {
    group,
    obstacles: [
      { kind: "circle", x: -42, z: 118, r: 1.8 },
      { kind: "circle", x: -24, z: 104, r: 2.1 },
    ],
    update: (time, _dt) => {
      sails.rotation.z = time * 0.6;
      const wind = Math.sin(time * 1.3) * 0.12;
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
      tufts.forEach((tuft, index) => {
        tuft.rotation.z = wind + Math.sin(time * 1.3 + index) * 0.04;
      });
      critters.forEach((critter, index) => {
        const kind = critter.userData.kind as string;
        if (kind === "butterfly" || kind === "dragonfly") {
          critter.position.y = 0.7 + Math.sin(time * 3 + index) * 0.25;
          critter.position.x += Math.sin(time + index) * 0.01;
        } else if (kind === "frog") {
          critter.position.y = Math.abs(Math.sin(time * 2 + index)) * 0.18;
        } else if (kind === "chicken") {
          critter.position.y = Math.abs(Math.sin(time * 5 + index)) * 0.04;
        } else if (kind === "duckling") {
          const lead = ducks[0];
          if (lead) {
            critter.position.x = lead.position.x - 0.4 - index * 0.3;
            critter.position.z = lead.position.z + 0.4;
          }
        }
      });
    },
  };
}

export function scareRabbits(life: WorldBuild, playerX: number, playerZ: number): void {
  life.group.children.forEach((child) => {
    if (!child.userData.home) return;
    const kind = child.userData.kind as string | undefined;
    const flee = kind === "deer" || kind === "crow" || kind === "chicken" || child instanceof THREE.Group;
    if (!flee) return;
    const dx = child.position.x - playerX;
    const dz = child.position.z - playerZ;
    const dist = Math.hypot(dx, dz);
    const reach = kind === "deer" ? 8 : kind === "crow" ? 6 : 5;
    if (dist < reach && dist > 0.01) {
      const next = keepDry(child.position.x, child.position.z, child.position.x + (dx / dist) * 0.08, child.position.z + (dz / dist) * 0.08);
      child.position.x = next.x;
      child.position.z = next.z;
      if (kind === "crow") {
        child.position.y = 0.85 + Math.min(2.2, (reach - dist) * 0.4);
      }
    }
  });
}
