import { riverPointAtX, sampleRiver } from "./river.ts";

export type NodeKind = "tree" | "fish-pond" | "fish-river" | "vein" | "campfire" | "workbench";

export type GatherNode = {
  id: string;
  kind: NodeKind;
  name: string;
  x: number;
  z: number;
  yieldLeft: number;
  respawnAt: number;
};

export const FIELD_PINES: Array<[number, number]> = [
  [-18, 30], [-22, 36], [-16, 40], [-26, 58], [-20, 70], [-12, 78],
  [22, 32], [26, 38], [30, 66], [28, 60], [24, 74], [10, 82],
  [-8, 86], [32, 40], [-32, 38], [6, 28], [-7, 27],
];

export const FIELD_OAKS: Array<[number, number]> = [
  [58, 42], [66, 54], [74, 68], [52, 80], [62, 96], [80, 48],
];

export function rollYield(): number {
  return 10 + Math.floor(Math.random() * 11);
}

export function relocateFishSpot(node: GatherNode, nodes: GatherNode[]): void {
  for (let attempt = 0; attempt < 16; attempt += 1) {
    let x = node.x;
    let z = node.z;
    if (node.kind === "fish-pond") {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.2 + Math.random() * 2.6;
      x = 16.5 + Math.cos(angle) * radius;
      z = 64 + Math.sin(angle) * radius;
    } else {
      const samples = sampleRiver(40);
      const sample = samples[2 + Math.floor(Math.random() * (samples.length - 4))] ?? riverPointAtX(0);
      if (Math.abs(sample.x) < 4 || Math.abs(sample.x - 14) < 4) {
        continue;
      }
      const side = Math.random() < 0.5 ? -1 : 1;
      x = sample.x + sample.nx * side * 1.1;
      z = sample.z + sample.nz * side * 1.1;
    }
    const clash = nodes.some((other) => other.id !== node.id && (other.kind === "fish-pond" || other.kind === "fish-river") && Math.hypot(other.x - x, other.z - z) < 2.2);
    if (!clash) {
      node.x = x;
      node.z = z;
      return;
    }
  }
}

export function createNodes(): GatherNode[] {
  const pines = FIELD_PINES.filter((pine) => pine[1] >= 26).map((pine, index) => ({
    id: `tree-${index}`,
    kind: "tree" as const,
    name: "Pine",
    x: pine[0],
    z: pine[1],
    yieldLeft: rollYield(),
    respawnAt: 0,
  }));
  const oaks = FIELD_OAKS.map((oak, index) => ({
    id: `oak-${index}`,
    kind: "tree" as const,
    name: "Oak",
    x: oak[0],
    z: oak[1],
    yieldLeft: rollYield(),
    respawnAt: 0,
  }));
  const trees = [...pines, ...oaks];
  const veins = [57.2, 60.4, 63.6, 66.6].map((z, index) => ({
    id: `vein-${index}`,
    kind: "vein" as const,
    name: "Copper Vein",
    x: -40.2,
    z,
    yieldLeft: 999,
    respawnAt: 0,
  }));
  return [
    ...trees,
    ...veins,
    { id: "pond-spot-0", kind: "fish-pond", name: "Fishing spot", x: 16.5, z: 61.2, yieldLeft: rollYield(), respawnAt: 0 },
    { id: "pond-spot-1", kind: "fish-pond", name: "Fishing spot", x: 18.8, z: 65.4, yieldLeft: rollYield(), respawnAt: 0 },
    ...[-14, -7, 9, 24].map((x, index) => {
      const spot = riverPointAtX(x);
      return {
        id: `river-spot-${index}`,
        kind: "fish-river" as const,
        name: "Fishing spot",
        x: spot.x,
        z: spot.z,
        yieldLeft: rollYield(),
        respawnAt: 0,
      };
    }),
    { id: "campfire", kind: "campfire", name: "Campfire", x: -8.5, z: -4.5, yieldLeft: 999, respawnAt: 0 },
    { id: "workbench", kind: "workbench", name: "Workshop", x: 18.6, z: -6.6, yieldLeft: 999, respawnAt: 0 },
  ];
}
