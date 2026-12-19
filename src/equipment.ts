import { ITEMS, type EquipSlot, type ItemId, type Slot } from "./inventory.ts";

export const EQUIP_SLOTS: Array<{ id: EquipSlot; label: string; group: "tool" | "body" }> = [
  { id: "axe", label: "Axe", group: "tool" },
  { id: "pickaxe", label: "Pickaxe", group: "tool" },
  { id: "rod", label: "Fishing Rod", group: "tool" },
  { id: "weapon", label: "Weapon", group: "body" },
  { id: "shield", label: "Shield", group: "body" },
  { id: "helmet", label: "Helmet", group: "body" },
  { id: "chest", label: "Chestplate", group: "body" },
  { id: "legs", label: "Leggings", group: "body" },
  { id: "boots", label: "Boots", group: "body" },
  { id: "gloves", label: "Gloves", group: "body" },
  { id: "bracers", label: "Bracers", group: "body" },
  { id: "cape", label: "Cape", group: "body" },
  { id: "necklace", label: "Necklace", group: "body" },
  { id: "ammo", label: "Ammo", group: "body" },
];

export type Equipment = Record<EquipSlot, Slot>;

export function createEquipment(): Equipment {
  return {
    axe: null,
    pickaxe: null,
    rod: null,
    weapon: null,
    shield: null,
    helmet: null,
    chest: null,
    legs: null,
    boots: null,
    gloves: null,
    bracers: null,
    cape: null,
    necklace: null,
    ammo: null,
  };
}

export function equipmentTotals(equipment: Equipment): { damage: number; defense: number } {
  let damage = 0;
  let defense = 0;
  for (const slot of EQUIP_SLOTS) {
    const item = equipment[slot.id];
    if (!item) {
      continue;
    }
    const def = ITEMS[item.id];
    damage += (def.damage ?? 0) + (item.plus ?? 0);
    defense += def.defense ?? 0;
  }
  return { damage, defense };
}

export function readEquipment(raw: unknown): Equipment {
  const equipment = createEquipment();
  if (!raw || typeof raw !== "object") {
    return equipment;
  }
  const data = raw as Partial<Record<EquipSlot, { id?: string; count?: number } | null>>;
  for (const slot of EQUIP_SLOTS) {
    const entry = data[slot.id];
    if (entry && entry.id && entry.id in ITEMS && typeof entry.count === "number" && entry.count > 0) {
      const plus = typeof (entry as { plus?: number }).plus === "number" ? Math.max(0, Math.min(15, Math.floor((entry as { plus?: number }).plus ?? 0))) : 0;
      equipment[slot.id] = plus > 0 ? { id: entry.id as ItemId, count: entry.count, plus } : { id: entry.id as ItemId, count: entry.count };
    }
  }
  return equipment;
}
