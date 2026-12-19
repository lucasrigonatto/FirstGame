export type ItemId =
  | "logs"
  | "plank"
  | "wooden-shield"
  | "wooden-boomerang"
  | "lake-trout"
  | "river-salmon"
  | "cooked-lake-trout"
  | "cooked-river-salmon"
  | "burnt-fish"
  | "copper-ore"
  | "minor-health-potion"
  | "fishing-rod"
  | "bronze-axe"
  | "bronze-pickaxe"
  | "wooden-sword"
  | "cloth-cap"
  | "cloth-tunic"
  | "cloth-leggings"
  | "leather-boots"
  | "cloth-gloves"
  | "leather-bracers"
  | "traveler-cape"
  | "copper-necklace"
  | "throwing-knives"
  | "iron-sword"
  | "iron-shield"
  | "leather-chest"
  | "leather-leggings"
  | "arrows"
  | "minor-mana-potion"
  | "iron-axe"
  | "iron-pickaxe"
  | "iron-fishing-rod"
  | "wolf-pelt";

export type ItemDef = {
  id: ItemId;
  name: string;
  icon: string;
  stack: number;
  type: "material" | "food" | "potion" | "equipment";
  slot?: EquipSlot;
  damage?: number;
  defense?: number;
  skill?: string;
  value: number;
  gatherScale?: number;
  manaHeal?: number;
  healTicks?: number;
  healPerTick?: number;
  instantHeal?: number;
  buff?: string;
  buffSeconds?: number;
};

export type EquipSlot =
  | "axe"
  | "pickaxe"
  | "rod"
  | "weapon"
  | "shield"
  | "helmet"
  | "chest"
  | "legs"
  | "boots"
  | "gloves"
  | "bracers"
  | "cape"
  | "necklace"
  | "ammo";

export const ITEMS: Record<ItemId, ItemDef> = {
  logs: { id: "logs", name: "Logs", icon: "L", stack: 99, type: "material", value: 8 },
  plank: { id: "plank", name: "Plank", icon: "P", stack: 99, type: "material", value: 16 },
  "wooden-shield": { id: "wooden-shield", name: "Wooden Shield", icon: "S", stack: 1, type: "equipment", slot: "shield", defense: 2, skill: "tank", value: 40 },
  "wooden-boomerang": { id: "wooden-boomerang", name: "Wooden Boomerang", icon: "B", stack: 1, type: "equipment", slot: "weapon", damage: 3, skill: "hunter", value: 36 },
  "lake-trout": { id: "lake-trout", name: "Lake Trout", icon: "T", stack: 99, type: "food", value: 6 },
  "river-salmon": { id: "river-salmon", name: "River Salmon", icon: "R", stack: 99, type: "food", value: 8 },
  "cooked-lake-trout": { id: "cooked-lake-trout", name: "Cooked Lake Trout", icon: "T", stack: 99, type: "food", healTicks: 4, healPerTick: 3, buff: "+Defense", buffSeconds: 60, value: 10 },
  "cooked-river-salmon": { id: "cooked-river-salmon", name: "Cooked River Salmon", icon: "R", stack: 99, type: "food", healTicks: 5, healPerTick: 3, buff: "+Damage", buffSeconds: 60, value: 12 },
  "burnt-fish": { id: "burnt-fish", name: "Burnt Fish", icon: "X", stack: 99, type: "food", value: 1 },
  "copper-ore": { id: "copper-ore", name: "Copper Ore", icon: "O", stack: 99, type: "material", value: 12 },
  "minor-health-potion": { id: "minor-health-potion", name: "Minor Health Potion", icon: "+", stack: 99, type: "potion", instantHeal: 30, value: 10 },
  "minor-mana-potion": { id: "minor-mana-potion", name: "Minor Mana Potion", icon: "*", stack: 99, type: "potion", manaHeal: 12, value: 10 },
  "fishing-rod": { id: "fishing-rod", name: "Fishing Rod", icon: "F", stack: 1, type: "equipment", slot: "rod", value: 20, gatherScale: 1 },
  "iron-fishing-rod": { id: "iron-fishing-rod", name: "Iron Fishing Rod", icon: "F", stack: 1, type: "equipment", slot: "rod", value: 40, gatherScale: 0.55 },
  "bronze-axe": { id: "bronze-axe", name: "Bronze Axe", icon: "A", stack: 1, type: "equipment", slot: "axe", value: 25, gatherScale: 1 },
  "iron-axe": { id: "iron-axe", name: "Iron Axe", icon: "A", stack: 1, type: "equipment", slot: "axe", value: 45, gatherScale: 0.55 },
  "bronze-pickaxe": { id: "bronze-pickaxe", name: "Bronze Pickaxe", icon: "M", stack: 1, type: "equipment", slot: "pickaxe", value: 25, gatherScale: 1 },
  "iron-pickaxe": { id: "iron-pickaxe", name: "Iron Pickaxe", icon: "M", stack: 1, type: "equipment", slot: "pickaxe", value: 45, gatherScale: 0.55 },
  "wooden-sword": { id: "wooden-sword", name: "Wooden Sword", icon: "W", stack: 1, type: "equipment", slot: "weapon", damage: 2, skill: "swordsman", value: 50 },
  "iron-sword": { id: "iron-sword", name: "Iron Sword", icon: "W", stack: 1, type: "equipment", slot: "weapon", damage: 5, skill: "swordsman", value: 120 },
  "iron-shield": { id: "iron-shield", name: "Iron Shield", icon: "S", stack: 1, type: "equipment", slot: "shield", defense: 4, skill: "tank", value: 90 },
  "cloth-cap": { id: "cloth-cap", name: "Cloth Cap", icon: "H", stack: 1, type: "equipment", slot: "helmet", defense: 1, value: 12 },
  "cloth-tunic": { id: "cloth-tunic", name: "Cloth Tunic", icon: "C", stack: 1, type: "equipment", slot: "chest", defense: 1, value: 16 },
  "leather-chest": { id: "leather-chest", name: "Leather Chest", icon: "C", stack: 1, type: "equipment", slot: "chest", defense: 3, value: 45 },
  "cloth-leggings": { id: "cloth-leggings", name: "Cloth Leggings", icon: "L", stack: 1, type: "equipment", slot: "legs", defense: 1, value: 14 },
  "leather-leggings": { id: "leather-leggings", name: "Leather Leggings", icon: "L", stack: 1, type: "equipment", slot: "legs", defense: 2, value: 35 },
  "leather-boots": { id: "leather-boots", name: "Leather Boots", icon: "O", stack: 1, type: "equipment", slot: "boots", defense: 1, value: 20 },
  "cloth-gloves": { id: "cloth-gloves", name: "Cloth Gloves", icon: "G", stack: 1, type: "equipment", slot: "gloves", defense: 1, value: 15 },
  "leather-bracers": { id: "leather-bracers", name: "Leather Bracers", icon: "R", stack: 1, type: "equipment", slot: "bracers", defense: 1, value: 15 },
  "traveler-cape": { id: "traveler-cape", name: "Traveler Cape", icon: "P", stack: 1, type: "equipment", slot: "cape", defense: 1, value: 25 },
  "copper-necklace": { id: "copper-necklace", name: "Copper Necklace", icon: "N", stack: 1, type: "equipment", slot: "necklace", defense: 1, value: 30 },
  arrows: { id: "arrows", name: "Arrows", icon: ">", stack: 99, type: "equipment", slot: "ammo", damage: 1, skill: "archer", value: 1 },
  "throwing-knives": { id: "throwing-knives", name: "Throwing Knives", icon: "K", stack: 99, type: "equipment", slot: "ammo", damage: 1, skill: "ninja", value: 2 },
  "wolf-pelt": { id: "wolf-pelt", name: "Wolf Pelt", icon: "P", stack: 99, type: "material", value: 18 },
};

export function sellPrice(id: ItemId): number {
  return Math.max(1, Math.floor(ITEMS[id].value * 0.4));
}

export function isAxe(id: ItemId | undefined): boolean {
  return id === "bronze-axe" || id === "iron-axe";
}

export function isPickaxe(id: ItemId | undefined): boolean {
  return id === "bronze-pickaxe" || id === "iron-pickaxe";
}

export function isRod(id: ItemId | undefined): boolean {
  return id === "fishing-rod" || id === "iron-fishing-rod";
}

export type Slot = { id: ItemId; count: number; plus?: number } | null;

export class Inventory {
  slots: Slot[] = Array.from({ length: 30 }, () => null);
  gold = 0;

  count(id: ItemId): number {
    return this.slots.reduce((sum, slot) => sum + (slot?.id === id ? slot.count : 0), 0);
  }

  canAdd(id: ItemId, count: number): boolean {
    const def = ITEMS[id];
    let left = count;
    for (const slot of this.slots) {
      if (slot?.id === id) {
        left -= Math.max(0, def.stack - slot.count);
      }
    }
    const empty = this.slots.filter((slot) => !slot).length;
    return left <= empty * def.stack;
  }

  add(id: ItemId, count: number): boolean {
    if (!this.canAdd(id, count)) {
      return false;
    }
    const def = ITEMS[id];
    let left = count;
    for (const slot of this.slots) {
      if (slot?.id === id && slot.count < def.stack) {
        const take = Math.min(left, def.stack - slot.count);
        slot.count += take;
        left -= take;
      }
    }
    for (let i = 0; i < this.slots.length && left > 0; i += 1) {
      if (!this.slots[i]) {
        const take = Math.min(left, def.stack);
        this.slots[i] = { id, count: take };
        left -= take;
      }
    }
    return true;
  }

  remove(id: ItemId, count: number): boolean {
    if (this.count(id) < count) {
      return false;
    }
    let left = count;
    for (let i = 0; i < this.slots.length && left > 0; i += 1) {
      const slot = this.slots[i];
      if (slot?.id === id) {
        const take = Math.min(left, slot.count);
        slot.count -= take;
        left -= take;
        if (slot.count <= 0) {
          this.slots[i] = null;
        }
      }
    }
    return true;
  }

  addGold(amount: number): void {
    this.gold = Math.min(999, this.gold + amount);
  }
}
