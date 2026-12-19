import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createNpc, npcObstacle, TOWN_NPCS } from "./npc.ts";
import {
  makeCobbleTexture,
  makePlasterTexture,
  makeStripeTexture,
} from "./textures.ts";
import { contactDisc } from "./polish.ts";
import { createNameTag } from "./nametag.ts";
import {
  GATE_HALF_WIDTH,
  GATE_Z,
  TOWN_HALF,
  WEST_GATE_HALF,
  WEST_GATE_X,
  type Obstacle,
  type TownBuild,
} from "./world.ts";

const materialCache = new Map<string, THREE.MeshStandardMaterial>();
const unitBox = new THREE.BoxGeometry(1, 1, 1);

function std(color: number, roughness = 0.7, metalness = 0.04): THREE.MeshStandardMaterial {
  const key = `${color}:${roughness}:${metalness}`;
  const cached = materialCache.get(key);
  if (cached) {
    return cached;
  }
  const material = new THREE.MeshStandardMaterial({ color, roughness, metalness });
  materialCache.set(key, material);
  return material;
}

function box(
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const mesh = new THREE.Mesh(unitBox, material);
  mesh.scale.set(w, h, d);
  mesh.position.set(x, y, z);
  mesh.castShadow = w * h * d > 0.2;
  mesh.receiveShadow = true;
  return mesh;
}

function instanceBoxes(
  material: THREE.Material,
  items: Array<[number, number, number, number, number, number]>,
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(unitBox, material, items.length);
  const dummy = new THREE.Object3D();
  items.forEach((item, index) => {
    dummy.position.set(item[0], item[1], item[2]);
    dummy.scale.set(item[3], item[4], item[5]);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function pitchedRoof(
  width: number,
  depth: number,
  height: number,
  color: number,
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
  });
  geometry.translate(0, 0, -depth / 2);
  const mesh = new THREE.Mesh(geometry, std(color, 0.68));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function addAabb(
  obstacles: Obstacle[],
  x: number,
  z: number,
  w: number,
  d: number,
): void {
  obstacles.push({
    kind: "aabb",
    minX: x - w / 2,
    maxX: x + w / 2,
    minZ: z - d / 2,
    maxZ: z + d / 2,
  });
}

let sharedPlaster: THREE.CanvasTexture | null = null;
let sharedWindow: THREE.MeshStandardMaterial | null = null;
const plasterByColor = new Map<number, THREE.MeshStandardMaterial>();

function plasterMaterial(color: number): THREE.MeshStandardMaterial {
  const cached = plasterByColor.get(color);
  if (cached) {
    return cached;
  }
  if (!sharedPlaster) {
    sharedPlaster = makePlasterTexture("#f0dcb8", "#c9a57a");
  }
  const material = new THREE.MeshStandardMaterial({
    map: sharedPlaster,
    color,
    roughness: 0.82,
  });
  plasterByColor.set(color, material);
  return material;
}

function windowMaterial(): THREE.MeshStandardMaterial {
  if (!sharedWindow) {
    sharedWindow = new THREE.MeshStandardMaterial({
      color: 0xffd7a0,
      emissive: 0xffb15a,
      emissiveIntensity: 0.85,
      roughness: 0.35,
    });
  }
  return sharedWindow;
}

function makeBuilding(
  x: number,
  z: number,
  w: number,
  d: number,
  wallH: number,
  wallColor: number,
  roofColor: number,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.add(box(w, wallH, d, plasterMaterial(wallColor), 0, wallH / 2, 0));
  const roof = pitchedRoof(w + 0.8, d + 0.8, 2.1, roofColor);
  roof.position.y = wallH;
  group.add(roof);
  group.add(box(0.9, 1.6, 0.12, std(0x6a3d24), 0, 0.8, d / 2 + 0.02));
  group.add(box(0.7, 0.7, 0.08, windowMaterial(), -w * 0.28, 1.7, d / 2 + 0.03));
  group.add(box(0.7, 0.7, 0.08, windowMaterial(), w * 0.28, 1.7, d / 2 + 0.03));
  const ridge = box(0.16, 0.16, d + 0.9, std(roofColor, 0.6), 0, wallH + 2.05, 0);
  group.add(ridge);
  group.add(contactDisc(Math.max(w, d) * 0.72, 0.7));
  return group;
}

function makeBanner(color: number): THREE.Mesh {
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 1.5, 1, 6),
    new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.7 }),
  );
  banner.castShadow = true;
  banner.userData.dynamic = true;
  return banner;
}

function makeStall(
  x: number,
  z: number,
  stripeA: string,
  stripeB: string,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const wood = std(0x8a5a32);
  group.add(box(3.4, 0.9, 1.6, wood, 0, 0.45, 0));
  group.add(instanceBoxes(wood, [
    [-1.5, 1.1, -0.7, 0.12, 2.2, 0.12],
    [1.5, 1.1, -0.7, 0.12, 2.2, 0.12],
    [-1.5, 1.1, 0.7, 0.12, 2.2, 0.12],
    [1.5, 1.1, 0.7, 0.12, 2.2, 0.12],
  ]));
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.08, 2.2),
    new THREE.MeshStandardMaterial({
      map: makeStripeTexture(stripeA, stripeB),
      roughness: 0.7,
    }),
  );
  awning.position.set(0, 2.25, 0);
  awning.rotation.x = -0.12;
  awning.castShadow = true;
  group.add(awning);
  const goods = [0xd94b4b, 0x3f9b4a, 0xe0b13a, 0x6a4ad0, 0xe07a3a, 0x3aa0c8];
  const goodsMesh = new THREE.InstancedMesh(unitBox, std(0xd9c7a4), goods.length);
  const goodsDummy = new THREE.Object3D();
  goods.forEach((color, i) => {
    goodsDummy.position.set(-1.1 + i * 0.42, 1.08, (i % 2) * 0.25 - 0.1);
    goodsDummy.scale.set(0.32, 0.28 + (i % 3) * 0.08, 0.3);
    goodsDummy.updateMatrix();
    goodsMesh.setMatrixAt(i, goodsDummy.matrix);
    goodsMesh.setColorAt(i, new THREE.Color(color));
  });
  goodsMesh.instanceMatrix.needsUpdate = true;
  if (goodsMesh.instanceColor) {
    goodsMesh.instanceColor.needsUpdate = true;
  }
  group.add(goodsMesh);
  group.add(contactDisc(1.8));
  return group;
}

function makeFountain(): { group: THREE.Group; update: (time: number) => void } {
  const group = new THREE.Group();
  const stone = std(0xcfc3b0, 0.78);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.55, 24), stone);
  basin.position.y = 0.28;
  basin.castShadow = true;
  basin.receiveShadow = true;
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(2.05, 2.05, 0.12, 24),
    new THREE.MeshStandardMaterial({
      color: 0x4eb4e6,
      roughness: 0.18,
      metalness: 0.12,
      transparent: true,
      opacity: 0.86,
    }),
  );
  water.position.y = 0.5;
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 1.6, 12), stone);
  column.position.y = 1.2;
  column.castShadow = true;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 0.22, 16), stone);
  bowl.position.y = 2.05;
  group.add(basin, water, column, bowl);

  const dropMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.07, 8, 8),
    new THREE.MeshStandardMaterial({
      color: 0xbfe9ff,
      transparent: true,
      opacity: 0.8,
    }),
    10,
  );
  group.add(dropMesh);
  const dropDummy = new THREE.Object3D();

  return {
    group,
    update: (time: number) => {
      water.rotation.y = time * 0.25;
      for (let i = 0; i < 10; i += 1) {
        const t = (time * 0.8 + i * 0.17) % 1;
        const angle = i * 0.9;
        dropDummy.position.set(Math.cos(angle) * 0.35, 2.15 - t * 1.5, Math.sin(angle) * 0.35);
        dropDummy.scale.setScalar(1 - t * 0.4);
        dropDummy.updateMatrix();
        dropMesh.setMatrixAt(i, dropDummy.matrix);
      }
      dropMesh.instanceMatrix.needsUpdate = true;
    },
  };
}

function makeForge(): { group: THREE.Group; update: (time: number, dt: number) => void } {
  const group = makeBuilding(12.4, -7.2, 7.2, 6.2, 3.1, 0xffffff, 0x5a463c);
  const chimney = box(0.8, 2.4, 0.8, std(0x6d6258), 2.2, 4.6, -1.6);
  group.add(chimney);
  const fire = new THREE.PointLight(0xff8a3a, 8, 10, 2);
  fire.position.set(0.2, 1.3, 1.6);
  group.add(fire);
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xffb347,
      emissive: 0xff6a1a,
      emissiveIntensity: 1.4,
    }),
  );
  glow.position.set(0.2, 0.7, 1.5);
  group.add(glow);
  group.add(box(1.1, 0.45, 0.5, std(0x4a4a4e, 0.4, 0.5), -1.4, 0.55, 1.7));

  const smoke = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.34, 8, 8),
    new THREE.MeshStandardMaterial({
      color: 0xd9d3cc,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    }),
    14,
  );
  group.add(smoke);
  const smokeDummy = new THREE.Object3D();

  return {
    group,
    update: (time: number) => {
      glow.scale.setScalar(1 + Math.sin(time * 9) * 0.08);
      fire.intensity = 7 + Math.sin(time * 11) * 1.6;
      for (let i = 0; i < 14; i += 1) {
        const t = (time * 0.35 + i / 14) % 1;
        smokeDummy.position.set(2.2 + Math.sin(time + i) * 0.15, 5.6 + t * 3.2, -1.6);
        smokeDummy.scale.setScalar(0.7 + t * 1.6);
        smokeDummy.updateMatrix();
        smoke.setMatrixAt(i, smokeDummy.matrix);
      }
      smoke.instanceMatrix.needsUpdate = true;
    },
  };
}

function makeWalls(obstacles: Obstacle[]): THREE.Group {
  const group = new THREE.Group();
  const stone = std(0xb7aa98, 0.86);
  const wallH = 4.2;
  const thick = 0.9;
  const half = TOWN_HALF;

  const segments: Array<[number, number, number, number]> = [
    [-((half + 2.6) / 2), -half, half - 2.6, thick],
    [(half + 2.6) / 2, -half, half - 2.6, thick],
    [half, 0, thick, half * 2 + thick],
    [-(half + GATE_HALF_WIDTH) / 2, GATE_Z, half - GATE_HALF_WIDTH, thick],
    [(half + GATE_HALF_WIDTH) / 2, GATE_Z, half - GATE_HALF_WIDTH, thick],
    [WEST_GATE_X, -(half + WEST_GATE_HALF) / 2, thick, half - WEST_GATE_HALF],
    [WEST_GATE_X, (half + WEST_GATE_HALF) / 2, thick, half - WEST_GATE_HALF],
  ];

  for (const [x, z, w, d] of segments) {
    group.add(box(w, wallH, d, stone, x, wallH / 2, z));
    group.add(box(w * 0.98, 0.18, Math.max(d, 1.1), std(0x9a8f80), x, wallH + 0.05, z));
    addAabb(obstacles, x, z, w, d);
  }

  const merlonGeo = new THREE.BoxGeometry(0.55, 0.7, 0.55);
  const merlons = new THREE.InstancedMesh(merlonGeo, stone, 180);
  const dummy = new THREE.Object3D();
  let merlonCount = 0;
  const placeMerlon = (x: number, z: number): void => {
    if (merlonCount >= 180) return;
    dummy.position.set(x, wallH + 0.45, z);
    dummy.updateMatrix();
    merlons.setMatrixAt(merlonCount, dummy.matrix);
    merlonCount += 1;
  };
  for (let x = -half; x <= half; x += 2.2) {
    placeMerlon(x, -half);
    if (Math.abs(x) > GATE_HALF_WIDTH + 0.6) placeMerlon(x, half);
  }
  for (let z = -half; z <= half; z += 2.2) {
    placeMerlon(half, z);
    if (Math.abs(z) > WEST_GATE_HALF + 0.6) placeMerlon(-half, z);
  }
  merlons.count = merlonCount;
  merlons.instanceMatrix.needsUpdate = true;
  merlons.castShadow = true;
  group.add(merlons);

  const tower = (x: number, z: number): void => {
    group.add(box(2.4, 6.2, 2.4, stone, x, 3.1, z));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.8, 8), std(0x6d4a32, 0.7));
    roof.position.set(x, 7.1, z);
    roof.castShadow = true;
    group.add(roof);
    addAabb(obstacles, x, z, 2.4, 2.4);
  };
  tower(-half, -half);
  tower(half, -half);
  tower(-half, half);
  tower(half, half);

  const gateFrame = (x: number, z: number, alongX: boolean): void => {
    if (alongX) {
      group.add(box(0.7, 5.2, 0.7, stone, x - GATE_HALF_WIDTH - 0.2, 2.6, z));
      group.add(box(0.7, 5.2, 0.7, stone, x + GATE_HALF_WIDTH + 0.2, 2.6, z));
      group.add(box(GATE_HALF_WIDTH * 2 + 1.4, 0.45, 0.7, stone, x, 5.1, z));
      for (let i = -2; i <= 2; i += 1) {
        group.add(box(0.08, 1.6, 0.08, std(0x4a4038), x + i * 0.7, 4.1, z));
      }
    } else {
      group.add(box(0.7, 5.2, 0.7, stone, x, 2.6, z - WEST_GATE_HALF - 0.2));
      group.add(box(0.7, 5.2, 0.7, stone, x, 2.6, z + WEST_GATE_HALF + 0.2));
      group.add(box(0.7, 0.45, WEST_GATE_HALF * 2 + 1.4, stone, x, 5.1, z));
    }
  };
  gateFrame(0, GATE_Z, true);
  gateFrame(WEST_GATE_X, 0, false);

  const torch = (x: number, z: number): void => {
    group.add(box(0.1, 1.4, 0.1, std(0x4a3424), x, 2.4, z));
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xffc56a, emissive: 0xff9a3a, emissiveIntensity: 1.2 }),
    );
    flame.position.set(x, 3.2, z);
    group.add(flame);
  };
  torch(-GATE_HALF_WIDTH - 0.2, GATE_Z - 0.8);
  torch(GATE_HALF_WIDTH + 0.2, GATE_Z - 0.8);
  torch(WEST_GATE_X + 0.8, -WEST_GATE_HALF - 0.2);
  torch(WEST_GATE_X + 0.8, WEST_GATE_HALF + 0.2);

  const banner = makeBanner(0x3d5f8a);
  banner.position.set(-2.2, 4.6, GATE_Z - 0.2);
  group.add(banner);
  const bannerB = makeBanner(0xc44536);
  bannerB.position.set(2.2, 4.6, GATE_Z - 0.2);
  group.add(bannerB);

  group.add(box(2.6, 2.2, 2.2, std(0x8a5a32), 6.4, 1.1, GATE_Z - 2.2));
  addAabb(obstacles, 6.4, GATE_Z - 2.2, 2.6, 2.2);
  return group;
}

function makeWorkshop(obstacles: Obstacle[]): THREE.Group {
  const group = new THREE.Group();
  group.position.set(18.6, 0, -7.4);
  const wood = std(0x8a5a32, 0.78);
  const plaster = new THREE.MeshStandardMaterial({
    map: makePlasterTexture("#e7d3ae", "#c4a078"),
    roughness: 0.84,
  });
  group.add(box(6.4, 2.8, 0.28, plaster, 0, 1.4, -2.5));
  group.add(box(0.28, 2.8, 5.2, plaster, -3.1, 1.4, 0));
  group.add(box(0.28, 2.8, 5.2, plaster, 3.1, 1.4, 0));
  const roof = pitchedRoof(7.1, 5.8, 1.8, 0x6d4a32);
  roof.position.y = 2.8;
  group.add(roof);
  group.add(box(0.16, 0.16, 5.9, std(0x6d4a32, 0.6), 0, 4.55, 0));
  group.add(box(2.4, 0.18, 1.1, wood, 0, 0.95, 0.4));
  group.add(box(0.12, 0.9, 0.12, wood, -1.0, 0.45, 0.0));
  group.add(box(0.12, 0.9, 0.12, wood, 1.0, 0.45, 0.0));
  const saw = box(1.1, 0.06, 0.18, std(0xcfd6dc, 0.35, 0.6), 0.2, 1.12, 0.35);
  saw.rotation.z = 0.2;
  group.add(saw);
  for (let i = 0; i < 4; i += 1) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.3, 8), wood);
    log.rotation.z = Math.PI / 2;
    log.position.set(-2.1, 0.2 + (i % 2) * 0.28, -1.4 + Math.floor(i / 2) * 0.4);
    log.castShadow = true;
    group.add(log);
  }
  group.add(box(0.08, 0.7, 0.18, std(0x8d99a6, 0.4, 0.5), -2.9, 1.7, -0.4));
  group.add(box(0.08, 0.55, 0.18, std(0x8d99a6, 0.4, 0.5), -2.9, 1.6, 0.3));
  const sign = box(1.8, 0.45, 0.08, std(0xf0c14a), 0, 2.35, 2.55);
  group.add(sign);
  const tag = createNameTag("Workshop");
  tag.position.set(0, 3.3, 2.2);
  group.add(tag);
  group.add(contactDisc(3.4));
  addAabb(obstacles, 18.6, -9.7, 6.2, 0.5);
  addAabb(obstacles, 15.6, -7.4, 0.5, 5.0);
  addAabb(obstacles, 21.6, -7.4, 0.5, 5.0);
  return group;
}

function addLanterns(group: THREE.Group, spots: Array<[number, number]>): void {
  const posts = spots.map(([x, z]) => [x, 1.1, z, 0.12, 2.2, 0.12] as [number, number, number, number, number, number]);
  group.add(instanceBoxes(std(0x4a3424), posts));
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xffe2a1,
    emissive: 0xffc56a,
    emissiveIntensity: 1.1,
  });
  const lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 10, 10), lampMat, spots.length);
  const dummy = new THREE.Object3D();
  spots.forEach(([x, z], index) => {
    dummy.position.set(x, 2.25, z);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    lamps.setMatrixAt(index, dummy.matrix);
    const light = new THREE.PointLight(0xffc56a, 3.2, 8, 2);
    light.position.set(x, 2.25, z);
    group.add(light);
  });
  lamps.instanceMatrix.needsUpdate = true;
  group.add(lamps);
}

export function buildTown(): TownBuild {
  const group = new THREE.Group();
  const obstacles: Obstacle[] = [];
  const updaters: Array<(time: number, dt: number) => void> = [];

  const cobble = new THREE.Mesh(
    new THREE.CircleGeometry(TOWN_HALF - 0.4, 48),
    new THREE.MeshStandardMaterial({
      map: makeCobbleTexture(),
      roughness: 0.9,
    }),
  );
  const cobbleRing = new THREE.Mesh(
    new THREE.RingGeometry(TOWN_HALF - 1.3, TOWN_HALF - 0.35, 48),
    std(0x8d8174, 0.88),
  );
  cobbleRing.rotation.x = -Math.PI / 2;
  cobbleRing.position.y = 0.03;
  cobbleRing.receiveShadow = true;
  group.add(cobbleRing);
  cobble.rotation.x = -Math.PI / 2;
  cobble.position.y = 0.02;
  cobble.receiveShadow = true;
  const cobbleMap = (cobble.material as THREE.MeshStandardMaterial).map;
  if (cobbleMap) {
    cobbleMap.repeat.set(8, 8);
  }
  group.add(cobble);

  group.add(makeWalls(obstacles));
  const inn = makeBuilding(-13.2, -8.4, 8.2, 6.6, 3.4, 0xffffff, 0xc44536);
  group.add(inn);
  addAabb(obstacles, -13.2, -8.4, 8.2, 6.6);
  const innBanner = makeBanner(0xc44536);
  innBanner.position.set(-13.2, 3.3, -4.9);
  group.add(innBanner);

  const forge = makeForge();
  group.add(forge.group);
  addAabb(obstacles, 12.4, -7.2, 7.2, 6.2);
  group.add(makeWorkshop(obstacles));
  const forgeBanner = makeBanner(0x3d5f8a);
  forgeBanner.position.set(12.4, 3.1, -3.9);
  group.add(forgeBanner);
  updaters.push(forge.update);
  updaters.push((time) => {
    innBanner.rotation.y = Math.sin(time * 1.6) * 0.18;
    forgeBanner.rotation.y = Math.sin(time * 1.4 + 1.2) * 0.16;
  });

  const dirt = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 16),
    new THREE.MeshStandardMaterial({ color: 0xa67a45, roughness: 0.95 }),
  );
  dirt.rotation.x = -Math.PI / 2;
  dirt.position.set(0, 0.025, 20.2);
  group.add(dirt);
  const forgeDirt = dirt.clone();
  forgeDirt.position.set(10.2, 0.025, -3.4);
  forgeDirt.scale.setScalar(0.8);
  group.add(forgeDirt);

  const wood = std(0x8a5a32);
  group.add(instanceBoxes(wood, [0, 1, 2, 3, 4].map((i) => [-18.5, 0.55, -2 + i * 1.3, 0.12, 1.1, 0.12])));
  group.add(box(0.12, 0.12, 5.4, wood, -18.5, 0.85, 0.6));
  group.add(box(0.7, 0.7, 0.7, wood, 8.6, 0.35, -3.2));
  group.add(box(0.55, 0.55, 0.55, wood, 9.4, 0.28, -2.6));
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.8, 10), std(0x6d4a2c, 0.8));
  barrel.position.set(15.4, 0.4, -3.6);
  barrel.castShadow = true;
  group.add(barrel);
  const barrelB = barrel.clone();
  barrelB.position.set(16.2, 0.4, -3.1);
  group.add(barrelB);

  group.add(makeStall(-5.2, -13.2, "#d64545", "#f4e3c1"));
  group.add(makeStall(5.4, -13.2, "#2f6fbf", "#f4e3c1"));
  addAabb(obstacles, -5.2, -13.2, 3.4, 1.6);
  addAabb(obstacles, 5.4, -13.2, 3.4, 1.6);

  const fountain = makeFountain();
  group.add(fountain.group);
  obstacles.push({ kind: "circle", x: 0, z: 0, r: 2.55 });
  updaters.push((time) => fountain.update(time));

  const lanternSpots: Array<[number, number]> = [
    [-8, 8], [8, 8], [-8, -2], [8, -2], [-3.2, 14], [3.2, 14],
  ];

  const npcs = TOWN_NPCS.map((def) => {
    const npc = createNpc(def);
    group.add(npc.group);
    const block = npcObstacle(def);
    if (block) {
      obstacles.push(block);
    }
    updaters.push((time) => npc.update(time));
    return npc;
  });
  const innSign = box(1.8, 0.5, 0.08, std(0xf0c14a), -13.2, 2.6, -5.05);
  group.add(innSign);
  const hang = (x: number, z: number, color: number): void => {
    group.add(box(0.08, 0.7, 0.08, wood, x, 2.5, z));
    group.add(box(0.9, 0.55, 0.08, std(color), x, 2.05, z));
  };
  hang(-11.2, -5.2, 0xd46a8a);
  hang(10.6, -3.2, 0x8a4b2a);
  hang(18.6, -4.6, 0xf0c14a);
  hang(-5.2, -11.6, 0x2f8f8a);
  hang(5.4, -11.6, 0xd0892a);
  const flowerBox = (x: number, z: number): void => {
    group.add(box(0.9, 0.22, 0.28, wood, x, 0.2, z));
    group.add(box(0.7, 0.16, 0.16, std(0xd46a8a), x, 0.36, z));
  };
  flowerBox(-12.4, -4.6);
  flowerBox(11.4, -3.4);
  const well = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.78, 0.7, 12), std(0x8d8680, 0.9));
  well.position.set(-2.4, 0.35, -8.4);
  well.castShadow = true;
  group.add(well);
  const wellShade = contactDisc(1.1, 0.65);
  wellShade.position.set(-2.4, 0.035, -8.4);
  group.add(wellShade);
  addAabb(obstacles, -2.4, -8.4, 1.5, 1.5);

  const streetMap = makeCobbleTexture();
  const streetMat = new THREE.MeshStandardMaterial({ map: streetMap, roughness: 0.92 });
  const street = (x: number, z: number, w: number, d: number): void => {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(w, d), streetMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(x, 0.028, z);
    road.receiveShadow = true;
    group.add(road);
  };
  street(0, 16, 5.2, 34);
  street(0, -8, 5.2, 28);
  street(-12, 2, 28, 4.4);
  street(12, 2, 28, 4.4);

  const houses: Array<[number, number, number, number, number]> = [
    [-23, 12, 6.2, 5.4, 0xb5523a],
    [23, 10, 6.4, 5.2, 0x3d6f9a],
    [-22, -16, 6.0, 5.6, 0x6d8a45],
    [10, -24, 6.2, 5.2, 0x8a5a32],
    [-22, 22, 5.8, 5.2, 0xc4a46a],
    [22, -8, 6.0, 5.4, 0x6a7380],
  ];
  for (const [x, z, w, d, roof] of houses) {
    group.add(makeBuilding(x, z, w, d, 3.1, 0xffffff, roof));
    addAabb(obstacles, x, z, w, d);
    street(x, z + d / 2 + 1.3, 2.4, 2.6);
  }
  group.add(instanceBoxes(std(0x8d8680), houses.map(([x, z, w, ,]) => [x + w * 0.28, 4.3, z - 0.4, 0.45, 1.3, 0.45])));

  const chapel = makeBuilding(0, -26.5, 8.4, 6.2, 3.8, 0xf4efe4, 0x6d675c);
  group.add(chapel);
  addAabb(obstacles, 0, -26.5, 8.4, 6.2);
  street(0, -21.5, 3.2, 6);

  group.add(instanceBoxes(wood, [0, 1, 2, 3, 4, 5].map((i) => [20.5, 0.5, -20 + i * 1.1, 0.12, 1.0, 0.12])));
  group.add(box(0.12, 0.12, 5.6, wood, 20.5, 0.8, -17.2));
  group.add(box(1.4, 0.5, 0.8, std(0xd8c07a), 26.2, 0.28, -18.4));
  addAabb(obstacles, 26.2, -18.4, 1.6, 1.0);

  group.add(makeStall(-11.5, -18.5, "#c47a2a", "#f4e3c1"));
  group.add(makeStall(11.8, -18.8, "#3d7a4a", "#f4e3c1"));
  addAabb(obstacles, -11.5, -18.5, 3.4, 1.6);
  addAabb(obstacles, 11.8, -18.8, 3.4, 1.6);

  group.add(box(1.6, 1.5, 0.12, wood, 4.6, 0.9, 6.4));
  group.add(box(1.3, 0.9, 0.04, std(0xf4efe4), 4.6, 1.05, 6.48));
  addAabb(obstacles, 4.6, 6.4, 1.6, 0.4);

  for (const z of [8, 14, 20, 26]) {
    lanternSpots.push([-3.4, z], [3.4, z]);
  }
  addLanterns(group, lanternSpots);
  flowerBox(-6.5, 7.2);
  flowerBox(6.8, 7.4);
  flowerBox(-18.5, 4.2);
  group.add(box(2.4, 0.04, 0.04, std(0xf4efe4), -16.5, 1.7, 14.5));
  group.add(box(0.5, 0.7, 0.04, std(0xd46a8a), -17.1, 1.3, 14.5));
  group.add(box(0.5, 0.6, 0.04, std(0x6aa0d4), -16.2, 1.35, 14.5));
  group.add(box(0.8, 0.7, 0.8, wood, -8.4, 0.35, 12.2));
  group.add(box(0.7, 0.55, 0.7, wood, -7.5, 0.28, 12.6));
  const cart = new THREE.Group();
  cart.position.set(7.6, 0, 11.4);
  cart.add(box(1.8, 0.35, 1.0, wood, 0, 0.55, 0));
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 10), std(0x3a2a1c));
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(-0.7, 0.32, 0.55);
  cart.add(wheel, wheel.clone());
  group.add(cart);
  addAabb(obstacles, 7.6, 11.4, 2.0, 1.2);

  const chest = new THREE.Group();
  chest.position.set(-7.4, 0, -12.6);
  chest.userData.dynamic = true;
  const chestBody = box(1.3, 0.7, 0.8, std(0x8a5a32), 0, 0.4, 0);
  const chestLid = box(1.34, 0.16, 0.84, std(0x6d4a2c), 0, 0.82, 0);
  const chestBand = box(1.36, 0.1, 0.86, std(0xc4a46a, 0.4, 0.4), 0, 0.55, 0);
  chest.add(chestBody, chestLid, chestBand);
  const chestTag = createNameTag("Bank");
  chestTag.position.set(0, 1.6, 0);
  chest.add(chestTag);
  group.add(chest);
  addAabb(obstacles, -7.4, -12.6, 1.4, 0.9);

  group.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || child instanceof THREE.InstancedMesh) {
      return;
    }
    const size = child.scale.x * child.scale.y * child.scale.z;
    if (size > 0 && size < 2.4) {
      child.castShadow = false;
    }
  });

  const batches = new Map<string, THREE.Mesh[]>();
  group.updateMatrixWorld(true);
  group.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || child instanceof THREE.InstancedMesh || child.userData.dynamic || child.parent?.userData.dynamic) {
      return;
    }
    if (Array.isArray(child.material) || child.material.transparent) {
      return;
    }
    const key = `${child.geometry.uuid}:${child.material.uuid}:${child.castShadow ? 1 : 0}`;
    const list = batches.get(key) ?? [];
    list.push(child);
    batches.set(key, list);
  });
  for (const list of batches.values()) {
    if (list.length < 2) {
      continue;
    }
    const baked = list.map((mesh) => {
      const geometry = mesh.geometry.clone();
      geometry.applyMatrix4(mesh.matrixWorld);
      return geometry;
    });
    const merged = mergeGeometries(baked, false);
    if (!merged) {
      continue;
    }
    const mesh = new THREE.Mesh(merged, list[0]?.material);
    mesh.castShadow = list[0]?.castShadow ?? false;
    mesh.receiveShadow = true;
    group.add(mesh);
    for (const old of list) {
      old.parent?.remove(old);
    }
  }

  return {
    group,
    obstacles,
    npcs,
    bankChest: chest,
    update: (time, dt) => {
      for (const update of updaters) {
        update(time, dt);
      }
    },
  };
}
