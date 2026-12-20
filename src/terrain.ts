import * as THREE from "three";

export const FOOTHILL_Z = 118;
export const CAVE_MOUTH = { x: 8, z: 186 };

export const SWITCHBACK: Array<[number, number]> = [
  [0, 118],
  [6, 128],
  [-8, 138],
  [10, 148],
  [-6, 158],
  [12, 168],
  [2, 176],
  [8, 186],
];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function smooth(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function pathDistance(x: number, z: number): number {
  let best = Number.POSITIVE_INFINITY;
  for (let i = 0; i < SWITCHBACK.length - 1; i += 1) {
    const a = SWITCHBACK[i];
    const b = SWITCHBACK[i + 1];
    if (!a || !b) {
      continue;
    }
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = dx * dx + dz * dz || 1;
    const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / len, 0, 1);
    const px = a[0] + dx * t;
    const pz = a[1] + dz * t;
    best = Math.min(best, Math.hypot(x - px, z - pz));
  }
  return best;
}

export function onMountainPath(x: number, z: number): boolean {
  return z >= FOOTHILL_Z - 2 && pathDistance(x, z) < 5.6;
}

function baseRise(z: number): number {
  if (z < FOOTHILL_Z) {
    return 0;
  }
  const t = smooth((z - FOOTHILL_Z) / 78);
  const terrace = Math.floor(t * 7) / 7;
  const blend = t * 0.55 + terrace * 0.45;
  return blend * 13.5;
}

function peakLift(x: number, z: number): number {
  const peaks: Array<[number, number, number, number]> = [
    [-36, 158, 12, 6],
    [42, 156, 13, 7],
    [-62, 196, 14, 8],
    [52, 186, 14, 7],
    [78, 198, 15, 8],
    [-48, 176, 12, 5],
  ];
  let lift = 0;
  for (const [px, pz, radius, height] of peaks) {
    const d = Math.hypot(x - px, z - pz);
    if (d < radius) {
      lift = Math.max(lift, (1 - d / radius) ** 1.35 * height);
    }
  }
  return lift;
}

export function inCaveFootprint(x: number, z: number): boolean {
  return x > -4 && x < 20 && z > 186 && z < 226;
}

export function heightAt(x: number, z: number): number {
  if (z < FOOTHILL_Z) {
    return 0;
  }
  if (inCaveFootprint(x, z)) {
    return 11.2;
  }
  const rise = baseRise(z);
  const path = pathDistance(x, z);
  if (path < 5.6) {
    const along = clamp((z - FOOTHILL_Z) / (CAVE_MOUTH.z - FOOTHILL_Z), 0, 1);
    return along * 11.2;
  }
  const shoulder = path < 9 ? (path - 5.6) / 3.4 : 1;
  return rise + peakLift(x, z) * shoulder + Math.sin(x * 0.17 + z * 0.11) * 0.18;
}

export function slopeAt(x: number, z: number): number {
  const step = 0.8;
  const dx = heightAt(x + step, z) - heightAt(x - step, z);
  const dz = heightAt(x, z + step) - heightAt(x, z - step);
  return Math.hypot(dx, dz) / (step * 2);
}

export function tooSteep(x: number, z: number): boolean {
  if (z < FOOTHILL_Z || onMountainPath(x, z)) {
    return false;
  }
  if (inCaveFootprint(x, z) || Math.hypot(x - CAVE_MOUTH.x, z - CAVE_MOUTH.z) < 8) {
    return false;
  }
  return slopeAt(x, z) > 0.95 || heightAt(x, z) > 16.5;
}

export function buildTerrainMesh(): THREE.Mesh {
  const width = 180;
  const depth = 140;
  const geo = new THREE.PlaneGeometry(width, depth, 120, 96);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  if (!pos) {
    throw new Error("Terrain geometry missing positions");
  }
  const colors: number[] = [];
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i) + 188;
    const y = heightAt(x, z);
    pos.setY(i, y);
    const snow = y > 14 ? 1 : y > 11 ? (y - 11) / 3 : 0;
    const rock = y > 4 ? 0.55 : 0.2;
    colors.push(
      0.42 + snow * 0.5 - rock * 0.05,
      0.46 + snow * 0.46 - rock * 0.04,
      0.34 + snow * 0.55,
    );
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0.02 }),
  );
  mesh.position.set(0, 0.01, 188);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}

export function buildSwitchbackPath(): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x8a7a62, roughness: 0.95 });
  const edge = new THREE.MeshStandardMaterial({ color: 0x6f675f, roughness: 0.9 });
  for (let i = 0; i < SWITCHBACK.length - 1; i += 1) {
    const a = SWITCHBACK[i];
    const b = SWITCHBACK[i + 1];
    if (!a || !b) {
      continue;
    }
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    const steps = Math.max(2, Math.ceil(len / 1.6));
    const yaw = Math.atan2(dx, dz);
    for (let step = 0; step < steps; step += 1) {
      const t0 = step / steps;
      const t1 = (step + 1) / steps;
      const x0 = a[0] + dx * t0;
      const z0 = a[1] + dz * t0;
      const x1 = a[0] + dx * t1;
      const z1 = a[1] + dz * t1;
      const midX = (x0 + x1) / 2;
      const midZ = (z0 + z1) / 2;
      const y0 = heightAt(x0, z0);
      const y1 = heightAt(x1, z1);
      const road = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, len / steps + 0.15), mat);
      road.position.set(midX, (y0 + y1) / 2 + 0.08, midZ);
      road.rotation.y = yaw;
      road.rotation.x = -Math.atan2(y1 - y0, len / steps);
      road.receiveShadow = true;
      group.add(road);
      for (const side of [-1.95, 1.95]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.5, len / steps + 0.1), edge);
        const ox = Math.cos(yaw) * side;
        const oz = -Math.sin(yaw) * side;
        wall.position.set(midX + ox, (y0 + y1) / 2 + 0.28, midZ + oz);
        wall.rotation.y = yaw;
        group.add(wall);
      }
    }
  }
  return group;
}
