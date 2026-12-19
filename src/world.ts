export const TOWN_HALF = 22;
export const GATE_Z = 22;
export const GATE_HALF_WIDTH = 3.4;
export const PLAYER_RADIUS = 0.42;
export const PLAYER_SPEED = 7.4;
export const WORLD_BOUNDS = {
  minX: -68,
  maxX: 68,
  minZ: -30,
  maxZ: 96,
};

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
};
