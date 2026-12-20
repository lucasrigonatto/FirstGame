import { WORLD_BOUNDS, type Obstacle } from "./world.ts";
import { tooSteep } from "./terrain.ts";

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function hitsCircle(
  x: number,
  z: number,
  radius: number,
  obstacle: Extract<Obstacle, { kind: "circle" }>,
): boolean {
  const dx = x - obstacle.x;
  const dz = z - obstacle.z;
  const reach = radius + obstacle.r;
  return dx * dx + dz * dz < reach * reach;
}

function hitsAabb(
  x: number,
  z: number,
  radius: number,
  obstacle: Extract<Obstacle, { kind: "aabb" }>,
): boolean {
  const closestX = clamp(x, obstacle.minX, obstacle.maxX);
  const closestZ = clamp(z, obstacle.minZ, obstacle.maxZ);
  const dx = x - closestX;
  const dz = z - closestZ;
  return dx * dx + dz * dz < radius * radius;
}

export function blocked(
  x: number,
  z: number,
  radius: number,
  obstacles: Obstacle[],
): boolean {
  if (
    x < WORLD_BOUNDS.minX + radius ||
    x > WORLD_BOUNDS.maxX - radius ||
    z < WORLD_BOUNDS.minZ + radius ||
    z > WORLD_BOUNDS.maxZ - radius
  ) {
    return true;
  }
  if (tooSteep(x, z)) {
    return true;
  }
  for (const obstacle of obstacles) {
    if (obstacle.kind === "circle" && hitsCircle(x, z, radius, obstacle)) {
      return true;
    }
    if (obstacle.kind === "aabb" && hitsAabb(x, z, radius, obstacle)) {
      return true;
    }
  }
  return false;
}

function slide(
  x: number,
  z: number,
  dx: number,
  dz: number,
  radius: number,
  obstacles: Obstacle[],
): { x: number; z: number } {
  let nextX = x;
  let nextZ = z;
  if (!blocked(x + dx, z, radius, obstacles)) {
    nextX = x + dx;
  }
  if (!blocked(nextX, z + dz, radius, obstacles)) {
    nextZ = z + dz;
  }
  return { x: nextX, z: nextZ };
}

export function resolveMove(
  x: number,
  z: number,
  dx: number,
  dz: number,
  radius: number,
  obstacles: Obstacle[],
): { x: number; z: number } {
  const direct = slide(x, z, dx, dz, radius, obstacles);
  if (direct.x !== x || direct.z !== z) {
    return direct;
  }

  const angles = [0.55, -0.55, 1.1, -1.1, 1.65, -1.65];
  for (const angle of angles) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const steered = slide(
      x,
      z,
      dx * cos - dz * sin,
      dx * sin + dz * cos,
      radius,
      obstacles,
    );
    if (steered.x !== x || steered.z !== z) {
      return steered;
    }
  }
  return { x, z };
}
