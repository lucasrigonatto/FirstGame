export const TOWN_HALF = 34;
export const GATE_Z = 34;
export const GATE_HALF_WIDTH = 3.4;
export const WEST_GATE_X = -34;
export const WEST_GATE_HALF = 2.8;
export const PLAYER_RADIUS = 0.42;
export const PLAYER_SPEED = 7.4;
export const WORLD_BOUNDS = {
  minX: -190,
  maxX: 190,
  minZ: -100,
  maxZ: 260,
};

export const MAP_AREA = (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX) * (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ);
export const PREVIOUS_MAP_AREA = 136 * 126;

export function clampToWorld(x: number, z: number): { x: number; z: number } {
  return {
    x: Math.max(WORLD_BOUNDS.minX + 1, Math.min(WORLD_BOUNDS.maxX - 1, x)),
    z: Math.max(WORLD_BOUNDS.minZ + 1, Math.min(WORLD_BOUNDS.maxZ - 1, z)),
  };
}

export type Obstacle =
  | { kind: "aabb"; minX: number; maxX: number; minZ: number; maxZ: number }
  | { kind: "circle"; x: number; z: number; r: number };

export type WorldBuild = {
  group: import("three").Group;
  obstacles: Obstacle[];
  update: (time: number, dt: number) => void;
};

export type TownBuild = WorldBuild & {
  npcs: import("./npc.ts").NpcActor[];
  bankChest: import("three").Group;
};
