import * as THREE from "three";
import type { Obstacle } from "./world.ts";

export const RIVER_HALF = 3.15;
export const FORD_HALF = 3.3;
export const BRIDGE_HALF = 3.5;
export const BRIDGE_X = 14;
export const BRIDGE_ROAD_WIDTH = 4.6;
export const BRIDGE_DECK_LENGTH = 11.6;

const CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(-46, 0, 49.2),
    new THREE.Vector3(-32, 0, 44.6),
    new THREE.Vector3(-18, 0, 53.4),
    new THREE.Vector3(-6, 0, 50.2),
    new THREE.Vector3(0, 0, 48),
    new THREE.Vector3(7.2, 0, 43.4),
    new THREE.Vector3(14, 0, 51.2),
    new THREE.Vector3(22.5, 0, 55.2),
    new THREE.Vector3(34, 0, 50.6),
    new THREE.Vector3(46, 0, 47.2),
  ],
  false,
  "catmullrom",
  0.28,
);

export type RiverSample = {
  x: number;
  z: number;
  tx: number;
  tz: number;
  nx: number;
  nz: number;
};

export function sampleRiver(count: number): RiverSample[] {
  const samples: RiverSample[] = [];
  for (let i = 0; i <= count; i += 1) {
    const t = i / count;
    const point = CURVE.getPointAt(t);
    const tangent = CURVE.getTangentAt(t);
    const length = Math.hypot(tangent.x, tangent.z) || 1;
    const tx = tangent.x / length;
    const tz = tangent.z / length;
    samples.push({
      x: point.x,
      z: point.z,
      tx,
      tz,
      nx: -tz,
      nz: tx,
    });
  }
  return samples;
}

export function riverPointAtX(x: number): RiverSample {
  const samples = sampleRiver(80);
  let best = samples[0] ?? { x, z: 48, tx: 1, tz: 0, nx: 0, nz: 1 };
  let bestDist = Math.abs(best.x - x);
  for (const sample of samples) {
    const dist = Math.abs(sample.x - x);
    if (dist < bestDist) {
      best = sample;
      bestDist = dist;
    }
  }
  return best;
}

export function distToRiver(x: number, z: number): number {
  const samples = sampleRiver(64);
  let best = Number.POSITIVE_INFINITY;
  for (const sample of samples) {
    const dist = Math.hypot(sample.x - x, sample.z - z);
    if (dist < best) {
      best = dist;
    }
  }
  return best;
}

export function bridgeCenter(): RiverSample {
  return riverPointAtX(BRIDGE_X);
}

export function bridgeDeckEnds(): { north: number; south: number } {
  const center = bridgeCenter();
  return {
    north: center.z - BRIDGE_DECK_LENGTH / 2,
    south: center.z + BRIDGE_DECK_LENGTH / 2,
  };
}

export function fordCenter(): RiverSample {
  return riverPointAtX(0);
}

export function riverObstacles(): Obstacle[] {
  const bridge = bridgeCenter();
  const obstacles: Obstacle[] = [];
  for (const sample of sampleRiver(42)) {
    if (Math.abs(sample.x) < FORD_HALF) {
      continue;
    }
    if (Math.hypot(sample.x - bridge.x, sample.z - bridge.z) < BRIDGE_HALF) {
      continue;
    }
    obstacles.push({ kind: "circle", x: sample.x, z: sample.z, r: 2.55 });
  }
  return obstacles;
}

export function makeRiverRibbon(
  halfWidth: number,
  y: number,
  material: THREE.Material,
  offset = 0,
): THREE.Mesh {
  const samples = sampleRiver(220);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let prevNx = samples[0]?.nx ?? 0;
  let prevNz = samples[0]?.nz ?? 1;
  samples.forEach((sample, index) => {
    let nx = sample.nx;
    let nz = sample.nz;
    if (nx * prevNx + nz * prevNz < 0) {
      nx = -nx;
      nz = -nz;
    }
    prevNx = nx;
    prevNz = nz;
    const cx = sample.x + nx * offset;
    const cz = sample.z + nz * offset;
    positions.push(cx + nx * halfWidth, y, cz + nz * halfWidth);
    positions.push(cx - nx * halfWidth, y, cz - nz * halfWidth);
    const u = index / (samples.length - 1);
    uvs.push(u, 1, u, 0);
    if (index < samples.length - 1) {
      const a = index * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  if (material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshBasicMaterial || material instanceof THREE.ShaderMaterial) {
    material.side = THREE.DoubleSide;
  }
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}
