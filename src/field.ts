import * as THREE from "three";
import { contactDisc, createWaterMaterial, makeRoadTexture } from "./polish.ts";
import { createNameTag } from "./nametag.ts";
import { makeGrassTexture } from "./textures.ts";
import type { Obstacle, WorldBuild } from "./world.ts";
import { FIELD_OAKS, FIELD_PINES } from "./gathering.ts";
import {
  BRIDGE_DECK_LENGTH,
  BRIDGE_ROAD_WIDTH,
  BRIDGE_X,
  bridgeCenter,
  bridgeDeckEnds,
  distToRiver,
  fordCenter,
  makeRiverRibbon,
  riverObstacles,
  riverPointAtX,
  sampleRiver,
} from "./river.ts";

const fieldMaterials = new Map<string, THREE.MeshStandardMaterial>();

function std(color: number, roughness = 0.75): THREE.MeshStandardMaterial {
  const key = `${color}:${roughness}`;
  const cached = fieldMaterials.get(key);
  if (cached) {
    return cached;
  }
  const material = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.03 });
  fieldMaterials.set(key, material);
  return material;
}

function makePine(x: number, z: number, scale: number): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);
  group.userData.baseScale = scale;
  group.add(contactDisc(0.85));
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 2.0, 8), std(0x6b4226, 0.9));
  trunk.position.y = 1.0;
  trunk.castShadow = true;
  group.add(trunk);
  const greens = [0x246b32, 0x3d9a48, 0x62b85a];
  const foliage = new THREE.Group();
  foliage.position.y = 2.0;
  for (let i = 0; i < 4; i += 1) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.45 - i * 0.24, 1.8, 8), std(greens[i % 3] ?? 0x2f7d3a, 0.8));
    cone.position.y = 0.2 + i * 0.95;
    cone.castShadow = i === 0;
    foliage.add(cone);
  }
  group.add(foliage);
  group.userData.foliage = foliage;
  group.userData.phase = x * 0.3 + z * 0.2;
  group.userData.pine = true;
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.28, 8), std(0x6b4226, 0.9));
  stump.position.y = 0.14;
  stump.visible = false;
  group.add(stump);
  group.userData.stump = stump;
  return group;
}

function makeOak(x: number, z: number, scale: number): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);
  group.userData.baseScale = scale;
  group.userData.pine = true;
  group.add(contactDisc(1.1));
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 2.4, 8), std(0x6a4328, 0.88));
  trunk.position.y = 1.2;
  trunk.castShadow = true;
  group.add(trunk);
  const foliage = new THREE.Group();
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.7, 10, 8), std(0x3f8a3a, 0.78));
  canopy.position.y = 3.1;
  canopy.scale.set(1.15, 0.85, 1.1);
  canopy.castShadow = true;
  const side = canopy.clone();
  side.position.set(0.8, 2.7, 0.2);
  side.scale.setScalar(0.7);
  foliage.add(canopy, side);
  group.add(foliage);
  group.userData.foliage = foliage;
  group.userData.phase = x * 0.2 + z * 0.15;
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.32, 8), std(0x6a4328, 0.9));
  stump.position.y = 0.16;
  stump.visible = false;
  group.add(stump);
  group.userData.stump = stump;
  return group;
}

function scatter(
  count: number,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  place: (index: number) => { x: number; z: number; s: number; yaw: number },
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i += 1) {
    const spot = place(i);
    dummy.position.set(spot.x, 0.02, spot.z);
    dummy.rotation.set(0, spot.yaw, 0);
    dummy.scale.setScalar(spot.s);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  return mesh;
}

function blocked(x: number, z: number): boolean {
  if (z < 36 && Math.abs(x) < 35) return true;
  if (Math.abs(x) < 3.2 && z > 32 && z < 140) return true;
  if (Math.abs(x - 14) < 3 && z > 48 && z < 80) return true;
  if (Math.abs(z) < 3 && x < -32 && x > -70) return true;
  if (Math.abs(x) < 3 && z < -32 && z > -110) return true;
  if (distToRiver(x, z) < 4.4) return true;
  if (Math.hypot(x - 16.5, z - 64) < 6.1) return true;
  if (Math.abs(x) < 36 && Math.abs(z) < 36) return true;
  return false;
}

function fieldSpot(index: number, salt: number): { x: number; z: number } {
  for (let step = 0; step < 8; step += 1) {
    const x = -40 + ((index * 17 + salt * 13 + step * 11) % 80);
    const z = 26 + ((index * 29 + salt * 7 + step * 5) % 58);
    if (!blocked(x, z)) {
      return { x, z };
    }
  }
  return { x: -30, z: 34 };
}

export function buildField(): WorldBuild {
  const group = new THREE.Group();
  const obstacles: Obstacle[] = [];
  const ripples: THREE.Mesh[] = [];
  const pines: THREE.Group[] = [];
  const riverMat = createWaterMaterial(0.018, 0.003);
  const pondMat = createWaterMaterial(0.006, 0.008, true);

  const grassMap = makeGrassTexture();
  grassMap.repeat.set(72, 72);
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 380),
    new THREE.MeshStandardMaterial({ map: grassMap, roughness: 0.95 }),
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.set(0, 0, 80);
  grass.receiveShadow = true;
  group.add(grass);

  const roadMap = makeRoadTexture();
  const addRoad = (x: number, z: number, w: number, d: number, yaw = 0): void => {
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({ map: roadMap, roughness: 0.92 }),
    );
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = yaw;
    road.position.set(x, 0.032, z);
    road.receiveShadow = true;
    group.add(road);
  };
  const fordAtRoad = fordCenter();
  const fordGap = 5.6;
  const northFordEnd = fordAtRoad.z - fordGap;
  const southFordEnd = fordAtRoad.z + fordGap;
  addRoad(0, (34 + northFordEnd) / 2, 5.4, Math.max(2, northFordEnd - 34));
  addRoad(0, (southFordEnd + 90) / 2, 5.4, Math.max(2, 90 - southFordEnd));
  const deckEnds = bridgeDeckEnds();
  addRoad(BRIDGE_X, (34 + deckEnds.north) / 2, BRIDGE_ROAD_WIDTH, Math.max(2, deckEnds.north - 34));
  addRoad(BRIDGE_X, (deckEnds.south + 78) / 2, BRIDGE_ROAD_WIDTH, Math.max(2, 78 - deckEnds.south));
  addRoad(-52, 0, 36, 4.6);
  addRoad(0, -70, 4.6, 70);
  addRoad(0, 110, 5.2, 48);
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0x6f675f, roughness: 0.9 });
  for (const x of [-2.9, 2.9]) {
    const northEdge = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, Math.max(2, northFordEnd - 34)), edgeMat);
    northEdge.position.set(x, 0.06, (34 + northFordEnd) / 2);
    group.add(northEdge);
    const southEdge = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, Math.max(2, 90 - southFordEnd)), edgeMat);
    southEdge.position.set(x, 0.06, (southFordEnd + 90) / 2);
    group.add(southEdge);
  }
  const sign = (x: number, z: number, label: string): void => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.8, 6), new THREE.MeshStandardMaterial({ color: 0x6b4226 }));
    post.position.set(x, 0.9, z);
    group.add(post);
    const tag = createNameTag(label);
    tag.position.set(x, 2.2, z);
    group.add(tag);
  };
  sign(4.2, 38, "South Fields");
  sign(17.2, 40.5, "Bridge");
  sign(-38, 3.2, "West Cliffs");
  sign(3.2, -40, "North Mountains");
  for (const z of [40, 70, 100]) {
    const mile = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.7, 6), edgeMat);
    mile.position.set(-3.6, 0.35, z);
    group.add(mile);
  }

  const bankMat = new THREE.MeshStandardMaterial({ color: 0xc2b48a, roughness: 0.92 });
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xd8c49a, roughness: 0.95 });
  const foamMat = new THREE.MeshBasicMaterial({
    color: 0xe8f7ff,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  group.add(makeRiverRibbon(5.35, 0.028, sandMat));
  group.add(makeRiverRibbon(4.35, 0.034, bankMat));
  group.add(makeRiverRibbon(3.42, 0.04, foamMat));
  const pebbleGeo = new THREE.DodecahedronGeometry(0.12, 0);
  const pebbles = new THREE.InstancedMesh(pebbleGeo, new THREE.MeshStandardMaterial({ color: 0xb7aa98, roughness: 0.92 }), 80);
  const pebbleDummy = new THREE.Object3D();
  const pebbleSamples = sampleRiver(40);
  for (let i = 0; i < 80; i += 1) {
    const sample = pebbleSamples[i % pebbleSamples.length];
    const side = i < 40 ? 4.7 : -4.7;
    pebbleDummy.position.set((sample?.x ?? 0) + (sample?.nx ?? 0) * side, 0.06, (sample?.z ?? 48) + (sample?.nz ?? 1) * side);
    pebbleDummy.rotation.set(i, i * 0.4, 0);
    pebbleDummy.scale.setScalar(0.7 + (i % 4) * 0.15);
    pebbleDummy.updateMatrix();
    pebbles.setMatrixAt(i, pebbleDummy.matrix);
  }
  group.add(pebbles);
  const river = makeRiverRibbon(3.15, 0.048, riverMat);
  group.add(river);
  const fordAt = fordCenter();
  const ford = new THREE.Mesh(
    new THREE.PlaneGeometry(5.4, 7.2),
    new THREE.MeshStandardMaterial({ color: 0xcbb892, roughness: 0.9 }),
  );
  ford.rotation.x = -Math.PI / 2;
  ford.position.set(fordAt.x, 0.05, fordAt.z);
  ford.receiveShadow = true;
  group.add(ford);
  for (const side of [-2.5, 2.5]) {
    const fordFoam = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 6.2), foamMat);
    fordFoam.rotation.x = -Math.PI / 2;
    fordFoam.position.set(fordAt.x + side, 0.062, fordAt.z);
    group.add(fordFoam);
  }
  const lilyGeo = new THREE.CircleGeometry(0.28, 8);
  lilyGeo.rotateX(-Math.PI / 2);
  const lilies = new THREE.InstancedMesh(lilyGeo, new THREE.MeshStandardMaterial({ color: 0x3f8f46, roughness: 0.7 }), 24);
  const lilyDummy = new THREE.Object3D();
  const riverSamples = sampleRiver(24);
  for (let i = 0; i < 24; i += 1) {
    const sample = riverSamples[i] ?? riverSamples[0];
    const side = i % 2 === 0 ? 2.2 : -2.2;
    lilyDummy.position.set((sample?.x ?? 0) + (sample?.nx ?? 0) * side, 0.07, (sample?.z ?? 48) + (sample?.nz ?? 1) * side);
    lilyDummy.rotation.y = i;
    lilyDummy.updateMatrix();
    lilies.setMatrixAt(i, lilyDummy.matrix);
  }
  group.add(lilies);
  const reedGeo = new THREE.ConeGeometry(0.08, 0.7, 5);
  const reeds = new THREE.InstancedMesh(reedGeo, new THREE.MeshStandardMaterial({ color: 0x4f7a38, roughness: 0.85 }), 36);
  const reedDummy = new THREE.Object3D();
  const reedSamples = sampleRiver(18);
  for (let i = 0; i < 36; i += 1) {
    const sample = reedSamples[i % reedSamples.length];
    const side = i < 18 ? 4.1 : -4.1;
    reedDummy.position.set((sample?.x ?? 0) + (sample?.nx ?? 0) * side, 0.35, (sample?.z ?? 48) + (sample?.nz ?? 1) * side);
    reedDummy.rotation.y = i;
    reedDummy.updateMatrix();
    reeds.setMatrixAt(i, reedDummy.matrix);
  }
  group.add(reeds);
  const stepMat = new THREE.MeshStandardMaterial({ color: 0x9a9186, roughness: 0.9 });
  for (let i = 0; i < 7; i += 1) {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.14, 7), stepMat);
    step.position.set(fordAt.x - 1.5 + (i % 3) * 1.4, 0.07, fordAt.z - 2.2 + i * 0.75);
    group.add(step);
  }
  const fishShadow = new THREE.MeshStandardMaterial({ color: 0x1d4f66, transparent: true, opacity: 0.45, roughness: 0.4 });
  for (const x of [-14, -7, 9, 24]) {
    const spot = riverPointAtX(x);
    const silhouette = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), fishShadow);
    silhouette.scale.set(1.8, 0.25, 0.7);
    silhouette.position.set(spot.x + 0.4, 0.06, spot.z + 0.3);
    group.add(silhouette);
  }
  for (const [x, z] of [[16.5, 61.2], [18.8, 65.4]] as Array<[number, number]>) {
    const silhouette = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), fishShadow);
    silhouette.scale.set(1.8, 0.25, 0.7);
    silhouette.position.set(x + 0.4, 0.06, z + 0.3);
    group.add(silhouette);
  }
  const pondLily = lilies.clone();
  pondLily.position.set(16.5, 0, 64);
  pondLily.scale.setScalar(0.7);
  group.add(pondLily);

  obstacles.push(...riverObstacles());

  const bridgeAt = bridgeCenter();
  const bridge = new THREE.Group();
  bridge.position.set(BRIDGE_X, 0, bridgeAt.z);
  const stone = new THREE.MeshStandardMaterial({ color: 0xb7aa98, roughness: 0.86 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_ROAD_WIDTH, 0.22, BRIDGE_DECK_LENGTH), stone);
  deck.position.y = 0.16;
  deck.receiveShadow = true;
  deck.castShadow = true;
  bridge.add(deck);
  const railX = BRIDGE_ROAD_WIDTH / 2 - 0.12;
  for (const x of [-railX, railX]) {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, BRIDGE_DECK_LENGTH), stone);
    parapet.position.set(x, 0.52, 0);
    parapet.castShadow = true;
    bridge.add(parapet);
  }
  for (const z of [-2.4, 2.4]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 1.15, 8), stone);
    pillar.position.set(0, 0.12, z);
    bridge.add(pillar);
    const foam = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 0.85, 12),
      new THREE.MeshBasicMaterial({ color: 0xe8f7ff, transparent: true, opacity: 0.55, depthWrite: false }),
    );
    foam.rotation.x = -Math.PI / 2;
    foam.position.set(0, 0.08, z);
    bridge.add(foam);
  }
  const moss = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_ROAD_WIDTH - 0.3, 0.06, 0.28), new THREE.MeshStandardMaterial({ color: 0x4f7a3a, roughness: 0.9 }));
  moss.position.set(0, 0.28, BRIDGE_DECK_LENGTH / 2 - 0.3);
  bridge.add(moss);
  group.add(bridge);

  const pond = new THREE.Mesh(new THREE.CircleGeometry(5.4, 48), pondMat);
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(16.5, 0.05, 64);
  group.add(pond);
  const pondFoam = new THREE.Mesh(new THREE.RingGeometry(5.15, 5.55, 32), foamMat);
  pondFoam.rotation.x = -Math.PI / 2;
  pondFoam.position.set(16.5, 0.06, 64);
  group.add(pondFoam);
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

  for (const [x, z] of FIELD_PINES) {
    const pine = makePine(x, z, 1.55);
    pines.push(pine);
    group.add(pine);
    obstacles.push({ kind: "circle", x, z, r: 0.7 });
  }
  for (const [x, z] of FIELD_OAKS) {
    const oak = makeOak(x, z, 1.45);
    pines.push(oak);
    group.add(oak);
    obstacles.push({ kind: "circle", x, z, r: 0.85 });
  }

  const forestCount = 70;
  const trunkMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.3, 2.2, 6), std(0x6a4328, 0.9), forestCount);
  const crownMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1.5, 8, 6), std(0x3a7d38, 0.8), forestCount);
  const forestDummy = new THREE.Object3D();
  let planted = 0;
  for (let i = 0; i < 120 && planted < forestCount; i += 1) {
    const x = 50 + ((i * 17) % 90);
    const z = 36 + ((i * 23) % 80);
    if (blocked(x, z)) continue;
    forestDummy.position.set(x, 1.1, z);
    forestDummy.scale.setScalar(1);
    forestDummy.updateMatrix();
    trunkMesh.setMatrixAt(planted, forestDummy.matrix);
    forestDummy.position.y = 3.0;
    forestDummy.updateMatrix();
    crownMesh.setMatrixAt(planted, forestDummy.matrix);
    obstacles.push({ kind: "circle", x, z, r: 0.7 });
    planted += 1;
  }
  trunkMesh.count = planted;
  crownMesh.count = planted;
  trunkMesh.castShadow = true;
  crownMesh.castShadow = true;
  group.add(trunkMesh, crownMesh);

  const tuftGeo = new THREE.ConeGeometry(0.12, 0.38, 5);
  group.add(
    scatter(180, tuftGeo, std(0x3f8f34, 0.9), (i) => {
      const spot = fieldSpot(i, 1);
      return { x: spot.x, z: spot.z, s: 0.7 + (i % 5) * 0.12, yaw: i * 0.7 };
    }),
  );
  group.add(
    scatter(70, new THREE.SphereGeometry(0.07, 6, 6), std(0xf0d36a, 0.6), (i) => {
      const spot = fieldSpot(i, 4);
      return { x: spot.x + 0.4, z: spot.z - 0.3, s: 0.8 + (i % 3) * 0.15, yaw: 0 };
    }),
  );
  group.add(
    scatter(50, new THREE.DodecahedronGeometry(0.09, 0), std(0x8d8680, 0.95), (i) => {
      const spot = fieldSpot(i, 9);
      return { x: spot.x - 0.5, z: spot.z + 0.2, s: 0.7 + (i % 4) * 0.12, yaw: i };
    }),
  );
  group.add(
    scatter(28, new THREE.CircleGeometry(0.7, 10).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8a6840, roughness: 1 }), (i) => {
      const spot = fieldSpot(i, 12);
      return { x: spot.x, z: spot.z, s: 0.8 + (i % 3) * 0.2, yaw: i };
    }),
  );
  group.add(
    scatter(22, new THREE.SphereGeometry(0.28, 8, 6), std(0x2f7a38, 0.85), (i) => {
      const spot = fieldSpot(i, 15);
      return { x: spot.x, z: spot.z, s: 0.8 + (i % 4) * 0.1, yaw: i * 0.4 };
    }),
  );
  group.add(
    scatter(22, new THREE.SphereGeometry(0.06, 6, 6), std(0xc43b4a, 0.5), (i) => {
      const spot = fieldSpot(i, 15);
      return { x: spot.x + 0.12, z: spot.z + 0.1, s: 1, yaw: 0 };
    }),
  );
  group.add(
    scatter(18, new THREE.SphereGeometry(0.08, 6, 6), std(0xd9c4a0, 0.7), (i) => {
      const spot = fieldSpot(i, 18);
      return { x: spot.x, z: spot.z, s: 0.9, yaw: 0 };
    }),
  );
  group.add(
    scatter(36, new THREE.ConeGeometry(0.05, 0.7, 5), std(0x6f9a45, 0.8), (i) => {
      const side = i % 2 === 0 ? 43.6 : 52.4;
      const x = -28 + (i * 3.1) % 56;
      const pond = i > 27;
      return {
        x: pond ? 16.5 + Math.cos(i) * 6.3 : x,
        z: pond ? 64 + Math.sin(i) * 6.3 : side,
        s: 0.8 + (i % 3) * 0.15,
        yaw: i,
      };
    }),
  );

  const cliff = new THREE.Group();
  cliff.position.set(-42, 0, 62);
  const strata = [0x7d756c, 0x94897c, 0x6f675f, 0x8a8178];
  for (let i = 0; i < 4; i += 1) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.05, 14), std(strata[i] ?? 0x8a8178, 0.92));
    band.position.y = 0.52 + i * 1.05;
    band.castShadow = true;
    band.receiveShadow = true;
    cliff.add(band);
  }
  cliff.add(contactDisc(2.4));
  group.add(cliff);
  obstacles.push({ kind: "aabb", minX: -43.4, maxX: -40.6, minZ: 55, maxZ: 69 });

  const veinZs = [57.2, 60.4, 63.6, 66.6];
  for (const z of veinZs) {
    const vein = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.8, 1.1),
      new THREE.MeshStandardMaterial({
        color: 0xc4843a,
        emissive: 0x6a3a10,
        emissiveIntensity: 0.25,
      }),
    );
    vein.position.set(-40.7, 1.6, z);
    group.add(vein);
  }

  return {
    group,
    obstacles,
    update: (time) => {
      riverMat.uniforms.uTime.value = time;
      pondMat.uniforms.uTime.value = time;
      river.position.y = Math.sin(time * 1.4) * 0.012;
      for (const pine of pines) {
        const foliage = pine.userData.foliage as THREE.Group;
        foliage.rotation.z = Math.sin(time * 1.3 + (pine.userData.phase as number)) * 0.045;
        foliage.rotation.x = Math.cos(time * 1.1 + (pine.userData.phase as number)) * 0.03;
      }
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
