import * as THREE from "three";
import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { iconImg } from "./icons.ts";
import type { ItemId } from "./inventory.ts";
import type { InteractRegistry } from "./interact.ts";

export type DropRoll =
  | { kind: "gold"; amount: number; chance: number }
  | { kind: "item"; id: ItemId; amount: number; chance: number };

export const DROP_TABLES: Record<string, DropRoll[]> = {
  Murklet: [
    { kind: "gold", amount: 3, chance: 1 },
    { kind: "item", id: "minor-health-potion", amount: 1, chance: 0.08 },
  ],
  "Grey Wolf": [
    { kind: "gold", amount: 6, chance: 1 },
    { kind: "item", id: "wolf-pelt", amount: 1, chance: 1 },
    { kind: "item", id: "minor-health-potion", amount: 1, chance: 0.12 },
  ],
  "Alpha Wolf": [
    { kind: "gold", amount: 12, chance: 1 },
    { kind: "item", id: "wolf-pelt", amount: 2, chance: 1 },
    { kind: "item", id: "minor-health-potion", amount: 1, chance: 0.2 },
  ],
};

export type GroundLoot = {
  id: string;
  name: string;
  gold: number;
  item: ItemId | null;
  count: number;
  x: number;
  z: number;
  born: number;
  group: THREE.Group;
};

export type LootField = {
  root: THREE.Group;
  spawnFromKill: (enemyName: string, x: number, z: number, now: number) => void;
  update: (now: number, playerX: number, playerZ: number, takeGold: (amount: number) => void) => void;
  get: (id: string) => GroundLoot | undefined;
  remove: (id: string) => void;
  list: () => GroundLoot[];
};

function lootLabel(name: string, icon: string): CSS2DObject {
  const root = document.createElement("div");
  root.className = "loot-tag";
  root.innerHTML = `${icon}<span>${name}</span>`;
  const tag = new CSS2DObject(root);
  tag.position.set(0, 1.15, 0);
  return tag;
}

export function createLootField(registry: InteractRegistry): LootField {
  const root = new THREE.Group();
  const drops: GroundLoot[] = [];
  let serial = 0;

  const remove = (id: string): void => {
    const index = drops.findIndex((drop) => drop.id === id);
    if (index < 0) {
      return;
    }
    const drop = drops[index];
    if (!drop) {
      return;
    }
    root.remove(drop.group);
    registry.remove(id);
    drops.splice(index, 1);
  };

  const addDrop = (
    name: string,
    x: number,
    z: number,
    now: number,
    gold: number,
    item: ItemId | null,
    count: number,
    icon: string,
  ): void => {
    const id = `loot-${serial}`;
    serial += 1;
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const mesh = new THREE.Mesh(
      gold > 0 ? new THREE.CylinderGeometry(0.28, 0.34, 0.16, 10) : new THREE.BoxGeometry(0.42, 0.18, 0.32),
      new THREE.MeshStandardMaterial({
        color: gold > 0 ? 0xe0b13a : 0xc4b49a,
        roughness: 0.55,
        metalness: gold > 0 ? 0.35 : 0.04,
      }),
    );
    mesh.position.y = 0.12;
    mesh.castShadow = true;
    group.add(mesh);
    group.add(lootLabel(name, icon));
    root.add(group);
    const drop: GroundLoot = { id, name, gold, item, count, x, z, born: now, group };
    drops.push(drop);
    registry.add({
      id,
      kind: "loot",
      name,
      object: group,
      radius: 0.7,
      getPosition: () => ({ x: drop.x, z: drop.z }),
    });
  };

  return {
    root,
    spawnFromKill: (enemyName, x, z, now) => {
      const table = DROP_TABLES[enemyName] ?? DROP_TABLES.Murklet ?? [];
      let offset = 0;
      for (const roll of table) {
        if (Math.random() > roll.chance) {
          continue;
        }
        const px = x + (offset - 0.5) * 0.7;
        const pz = z + (offset % 2) * 0.45;
        offset += 1;
        if (roll.kind === "gold") {
          addDrop(`${roll.amount} Gold`, px, pz, now, roll.amount, null, roll.amount, `<span class="loot-gold">G</span>`);
        } else {
          addDrop(
            roll.amount > 1 ? `${roll.amount} ${roll.id === "wolf-pelt" ? "Wolf Pelt" : roll.id}` : roll.id === "wolf-pelt" ? "Wolf Pelt" : "Minor Health Potion",
            px,
            pz,
            now,
            0,
            roll.id,
            roll.amount,
            iconImg(roll.id, 18),
          );
        }
      }
    },
    update: (now, playerX, playerZ, takeGold) => {
      for (const drop of [...drops]) {
        const age = now - drop.born;
        const blink = age > 50;
        drop.group.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.visible = !blink || Math.floor(age * 6) % 2 === 0;
          }
        });
        if (age >= 60) {
          remove(drop.id);
          continue;
        }
        if (drop.gold > 0 && Math.hypot(playerX - drop.x, playerZ - drop.z) <= 1.5) {
          takeGold(drop.gold);
          remove(drop.id);
        }
      }
    },
    get: (id) => drops.find((drop) => drop.id === id),
    remove,
    list: () => drops.map((drop) => ({ ...drop })),
  };
}
