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
  [22, 32], [26, 38], [20, 54], [28, 60], [24, 74], [10, 82],
  [-8, 86], [32, 46], [-32, 44], [6, 28], [-7, 27],
];

export function rollYield(): number {
  return 10 + Math.floor(Math.random() * 11);
}

export function createNodes(): GatherNode[] {
  const trees = FIELD_PINES.filter((pine) => pine[1] >= 26).map((pine, index) => ({
    id: `tree-${index}`,
    kind: "tree" as const,
    name: "Pine",
    x: pine[0],
    z: pine[1],
    yieldLeft: rollYield(),
    respawnAt: 0,
  }));
  const veins = [57.2, 60.4, 63.6, 66.6].map((z, index) => ({
    id: `vein-${index}`,
    kind: "vein" as const,
    name: "Copper Vein",
    x: 40.2,
    z,
    yieldLeft: 999,
    respawnAt: 0,
  }));
  return [
    ...trees,
    ...veins,
    { id: "pond-spot", kind: "fish-pond", name: "Fishing spot", x: 16.5, z: 58.2, yieldLeft: rollYield(), respawnAt: 0 },
    { id: "river-spot", kind: "fish-river", name: "Fishing spot", x: 8, z: 44.4, yieldLeft: rollYield(), respawnAt: 0 },
    { id: "campfire", kind: "campfire", name: "Campfire", x: -8.5, z: -4.5, yieldLeft: 999, respawnAt: 0 },
    { id: "workbench", kind: "workbench", name: "Workbench", x: 8.6, z: -3.2, yieldLeft: 999, respawnAt: 0 },
  ];
}
