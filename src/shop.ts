import { ITEMS, sellPrice, type ItemId } from "./inventory.ts";

export type ShopId = "pim" | "lila";

export type ShopDef = {
  id: ShopId;
  title: string;
  stock: ItemId[];
};

export const SHOPS: Record<ShopId, ShopDef> = {
  pim: {
    id: "pim",
    title: "Pim's Combat Goods",
    stock: [
      "wooden-sword",
      "iron-sword",
      "wooden-shield",
      "iron-shield",
      "leather-chest",
      "leather-leggings",
      "leather-boots",
      "cloth-gloves",
      "leather-bracers",
      "traveler-cape",
      "copper-necklace",
      "arrows",
      "throwing-knives",
      "minor-health-potion",
      "minor-mana-potion",
    ],
  },
  lila: {
    id: "lila",
    title: "Lila's Gathering Supplies",
    stock: [
      "bronze-axe",
      "iron-axe",
      "bronze-pickaxe",
      "iron-pickaxe",
      "fishing-rod",
      "iron-fishing-rod",
      "logs",
      "plank",
      "copper-ore",
      "lake-trout",
      "river-salmon",
      "cooked-lake-trout",
      "cooked-river-salmon",
    ],
  },
};

export function shopForNpc(id: string): ShopDef | null {
  if (id === "pim" || id === "lila") {
    return SHOPS[id];
  }
  return null;
}

export function renderShop(
  shop: ShopDef,
  tab: "buy" | "sell",
  gold: number,
  inventory: Array<{ id: ItemId; count: number } | null>,
): string {
  const buyRows = shop.stock
    .map((id) => {
      const item = ITEMS[id];
      return `<button class="shop-item" data-buy="${id}" type="button"><span class="shop-icon">${item.icon}</span><span>${item.name}</span><strong>${item.value}g</strong></button>`;
    })
    .join("");
  const sellRows = inventory
    .map((slot, index) => {
      if (!slot) {
        return "";
      }
      const item = ITEMS[slot.id];
      return `<button class="shop-item" data-sell="${index}" type="button"><span class="shop-icon">${item.icon}</span><span>${item.name} x${slot.count}</span><strong>${sellPrice(slot.id)}g</strong></button>`;
    })
    .join("");
  return `
    <h2>${shop.title}</h2>
    <div class="shop-gold">Gold ${gold}</div>
    <div class="shop-tabs">
      <button data-tab="buy" type="button" class="${tab === "buy" ? "active" : ""}">Buy</button>
      <button data-tab="sell" type="button" class="${tab === "sell" ? "active" : ""}">Sell</button>
    </div>
    <div class="shop-list">${tab === "buy" ? buyRows : sellRows || "<p>Nothing to sell.</p>"}</div>
  `;
}
