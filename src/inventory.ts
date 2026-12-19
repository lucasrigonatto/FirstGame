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
  | "wooden-sword";

export type ItemDef = {
  id: ItemId;
  name: string;
  icon: string;
  stack: number;
  type: "material" | "food" | "potion" | "equipment";
  healTicks?: number;
  healPerTick?: number;
  instantHeal?: number;
  buff?: string;
  buffSeconds?: number;
};

export const ITEMS: Record<ItemId, ItemDef> = {
  logs: { id: "logs", name: "Logs", icon: "L", stack: 99, type: "material" },
  plank: { id: "plank", name: "Plank", icon: "P", stack: 99, type: "material" },
  "wooden-shield": { id: "wooden-shield", name: "Wooden Shield", icon: "S", stack: 1, type: "equipment" },
  "wooden-boomerang": { id: "wooden-boomerang", name: "Wooden Boomerang", icon: "B", stack: 1, type: "equipment" },
  "lake-trout": { id: "lake-trout", name: "Lake Trout", icon: "T", stack: 99, type: "food" },
  "river-salmon": { id: "river-salmon", name: "River Salmon", icon: "R", stack: 99, type: "food" },
  "cooked-lake-trout": { id: "cooked-lake-trout", name: "Lake Trout", icon: "T", stack: 99, type: "food", healTicks: 4, healPerTick: 3, buff: "+Defense", buffSeconds: 60 },
  "cooked-river-salmon": { id: "cooked-river-salmon", name: "River Salmon", icon: "R", stack: 99, type: "food", healTicks: 5, healPerTick: 3, buff: "+Damage", buffSeconds: 60 },
  "burnt-fish": { id: "burnt-fish", name: "Burnt Fish", icon: "X", stack: 99, type: "food" },
  "copper-ore": { id: "copper-ore", name: "Copper Ore", icon: "O", stack: 99, type: "material" },
  "minor-health-potion": { id: "minor-health-potion", name: "Minor Health Potion", icon: "+", stack: 99, type: "potion", instantHeal: 30 },
  "fishing-rod": { id: "fishing-rod", name: "Fishing Rod", icon: "F", stack: 1, type: "equipment" },
  "bronze-axe": { id: "bronze-axe", name: "Bronze Axe", icon: "A", stack: 1, type: "equipment" },
  "bronze-pickaxe": { id: "bronze-pickaxe", name: "Bronze Pickaxe", icon: "M", stack: 1, type: "equipment" },
  "wooden-sword": { id: "wooden-sword", name: "Wooden Sword", icon: "W", stack: 1, type: "equipment" },
};

export type Slot = { id: ItemId; count: number } | null;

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
