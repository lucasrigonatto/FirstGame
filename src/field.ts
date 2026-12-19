import * as THREE from "three";
import { makeDirtTexture, makeGrassTexture } from "./textures.ts";
import type { Obstacle, WorldBuild } from "./world.ts";

function std(color: number, roughness = 0.75): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.03 });
}

function makePine(x: number, z: number, scale: number): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 1.1, 8),
    std(0x6b4226, 0.9),
  );
  trunk.position.y = 0.55;
  trunk.castShadow = true;
  group.add(trunk);
  const greens = [0x2f7d3a, 0x3b9144, 0x49a34e];
  for (let i = 0; i < 3; i += 1) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(1.15 - i * 0.22, 1.5, 8),
      std(greens[i] ?? 0x2f7d3a, 0.8),
    );
    cone.position.y = 1.35 + i * 0.85;
    cone.castShadow = true;
    group.add(cone);
  }
  return group;
}

function makeRock(x: number, z: number, scale: number, ore: boolean): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.7 * scale, 0),
    std(ore ? 0x7d7468 : 0x8b8680, 0.92),
  );
  rock.position.y = 0.45 * scale;
  rock.rotation.set(0.3, x, 0.2);
  rock.castShadow = true;
  rock.receiveShadow = true;
  group.add(rock);
  if (ore) {
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18 * scale, 0),
      new THREE.MeshStandardMaterial({
        color: 0xd08a3a,
        emissive: 0x8a4a12,
        emissiveIntensity: 0.35,
        roughness: 0.35,
        metalness: 0.4,
      }),
    );
    crystal.position.set(0.15, 0.7 * scale, 0.1);
    group.add(crystal);
  }
  return group;
}

export function buildField(): WorldBuild {
  const group = new THREE.Group();
  const obstacles: Obstacle[] = [];
  const ripples: THREE.Mesh[] = [];

  const grassMap = makeGrassTexture();
  grassMap.repeat.set(28, 28);
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ map: grassMap, roughness: 0.95 }),
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.set(0, 0, 30);
  grass.receiveShadow = true;
  group.add(grass);

  const dirtMap = makeDirtTexture();
  dirtMap.repeat.set(2, 10);
  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 52),
    new THREE.MeshStandardMaterial({ map: dirtMap, roughness: 0.95 }),
  );
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.03, 46);
  path.receiveShadow = true;
  group.add(path);

  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 6.2),
    new THREE.MeshStandardMaterial({
      color: 0x3aa0d0,
      roughness: 0.16,
      metalness: 0.18,
      transparent: true,
      opacity: 0.88,
    }),
  );
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, 0.04, 48);
  group.add(river);

  const ford = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 6.4),
    new THREE.MeshStandardMaterial({
      color: 0xc2b39a,
      roughness: 0.85,
    }),
  );
  ford.rotation.x = -Math.PI / 2;
  ford.position.set(0, 0.05, 48);
  ford.receiveShadow = true;
  group.add(ford);

  const bankMat = new THREE.MeshStandardMaterial({
    color: 0xc2b48a,
    roughness: 0.92,
  });
  for (const z of [44.7, 51.3]) {
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(90, 1.1), bankMat);
    bank.rotation.x = -Math.PI / 2;
    bank.position.set(0, 0.045, z);
    bank.receiveShadow = true;
    group.add(bank);
  }

  obstacles.push(
    { kind: "aabb", minX: -46, maxX: -3.3, minZ: 45.1, maxZ: 50.9 },
    { kind: "aabb", minX: 3.3, maxX: 46, minZ: 45.1, maxZ: 50.9 },
  );

  const pond = new THREE.Mesh(
    new THREE.CircleGeometry(5.4, 32),
    new THREE.MeshStandardMaterial({
      color: 0x3d9fd4,
      roughness: 0.14,
      metalness: 0.2,
      transparent: true,
      opacity: 0.9,
    }),
  );
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(16.5, 0.05, 64);
  group.add(pond);
  obstacles.push({ kind: "circle", x: 16.5, z: 64, r: 5.5 });

  for (let i = 0; i < 3; i += 1) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 0.78, 24),
      new THREE.MeshBasicMaterial({
        color: 0xd7f3ff,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(16.5, 0.07, 64);
    group.add(ring);
    ripples.push(ring);
  }

  const pines: Array<[number, number, number]> = [
    [-18, 30, 1.1],
    [-22, 36, 0.9],
    [-16, 40, 1.2],
    [-26, 58, 1],
    [-20, 70, 1.15],
    [-12, 78, 0.95],
    [22, 32, 1.05],
    [26, 38, 0.88],
    [20, 54, 1.2],
    [28, 60, 1],
    [24, 74, 1.1],
    [10, 82, 0.92],
    [-8, 86, 1.05],
    [32, 46, 0.8],
    [-32, 44, 0.85],
    [6, 28, 0.7],
    [-7, 27, 0.75],
  ];
  for (const [x, z, scale] of pines) {
    group.add(makePine(x, z, scale));
    obstacles.push({ kind: "circle", x, z, r: 0.55 * scale });
  }

  const rocks: Array<[number, number, number, boolean]> = [
    [-14, 58, 1.2, true],
    [-16.4, 60.2, 0.9, true],
    [-12.2, 61, 0.8, false],
    [-18, 66, 1.1, true],
    [8, 72, 1, false],
    [-4, 76, 0.85, true],
    [28, 68, 1.15, false],
  ];
  for (const [x, z, scale, ore] of rocks) {
    group.add(makeRock(x, z, scale, ore));
    obstacles.push({ kind: "circle", x, z, r: 0.7 * scale });
  }

  return {
    group,
    obstacles,
    update: (time) => {
      river.position.y = 0.04 + Math.sin(time * 1.4) * 0.01;
      ripples.forEach((ring, i) => {
        const t = (time * 0.45 + i / ripples.length) % 1;
        const scale = 0.6 + t * 4.4;
        ring.scale.setScalar(scale);
        const material = ring.material as THREE.MeshBasicMaterial;
        material.opacity = 0.55 * (1 - t);
      });
    },
  };
}
