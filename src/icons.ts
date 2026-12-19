import type { ItemId } from "./inventory.ts";

const cache = new Map<string, string>();

function canvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D unavailable");
  }
  ctx.clearRect(0, 0, 64, 64);
  ctx.shadowColor = "rgba(40, 24, 8, 0.35)";
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 2;
  return { canvas, ctx };
}

function shade(ctx: CanvasRenderingContext2D, fill: string, stroke = "#3a2414"): void {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
}

function logs(ctx: CanvasRenderingContext2D): void {
  shade(ctx, "#8a5a32");
  for (const y of [22, 34, 46]) {
    ctx.beginPath();
    ctx.ellipse(32, y, 20, 7, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#c4a46a";
    ctx.beginPath();
    ctx.ellipse(48, y - 1, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8a5a32";
  }
}

function plank(ctx: CanvasRenderingContext2D): void {
  shade(ctx, "#d2a15a");
  ctx.beginPath();
  ctx.moveTo(12, 40);
  ctx.lineTo(46, 18);
  ctx.lineTo(54, 26);
  ctx.lineTo(20, 48);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function ore(ctx: CanvasRenderingContext2D, color: string): void {
  shade(ctx, color);
  ctx.beginPath();
  ctx.moveTo(18, 40);
  ctx.lineTo(26, 18);
  ctx.lineTo(44, 16);
  ctx.lineTo(50, 36);
  ctx.lineTo(36, 50);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(30, 24, 8, 6);
}

function fish(ctx: CanvasRenderingContext2D, body: string, belly: string): void {
  shade(ctx, body);
  ctx.beginPath();
  ctx.ellipse(30, 34, 18, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(46, 30);
  ctx.lineTo(58, 22);
  ctx.lineTo(56, 40);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(28, 37, 10, 4, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1c140c";
  ctx.beginPath();
  ctx.arc(18, 31, 2, 0, Math.PI * 2);
  ctx.fill();
}

function potion(ctx: CanvasRenderingContext2D, liquid: string): void {
  shade(ctx, "#d9e7f2", "#4a5a68");
  ctx.fillRect(28, 10, 8, 10);
  ctx.strokeRect(28, 10, 8, 10);
  ctx.beginPath();
  ctx.moveTo(22, 24);
  ctx.quadraticCurveTo(32, 18, 42, 24);
  ctx.lineTo(44, 50);
  ctx.quadraticCurveTo(32, 58, 20, 50);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = liquid;
  ctx.beginPath();
  ctx.moveTo(23, 34);
  ctx.lineTo(41, 34);
  ctx.lineTo(42, 49);
  ctx.quadraticCurveTo(32, 55, 22, 49);
  ctx.closePath();
  ctx.fill();
}

function sword(ctx: CanvasRenderingContext2D, blade: string): void {
  shade(ctx, blade, "#3a4450");
  ctx.beginPath();
  ctx.moveTo(30, 8);
  ctx.lineTo(38, 12);
  ctx.lineTo(34, 40);
  ctx.lineTo(26, 38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  shade(ctx, "#c4a46a");
  ctx.fillRect(20, 38, 22, 5);
  ctx.strokeRect(20, 38, 22, 5);
  ctx.fillRect(29, 43, 6, 12);
  ctx.strokeRect(29, 43, 6, 12);
}

function shield(ctx: CanvasRenderingContext2D, fill: string): void {
  shade(ctx, fill);
  ctx.beginPath();
  ctx.moveTo(32, 10);
  ctx.lineTo(50, 18);
  ctx.lineTo(46, 40);
  ctx.lineTo(32, 54);
  ctx.lineTo(18, 40);
  ctx.lineTo(14, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#f0c14a";
  ctx.beginPath();
  ctx.moveTo(32, 18);
  ctx.lineTo(32, 44);
  ctx.moveTo(22, 28);
  ctx.lineTo(42, 28);
  ctx.stroke();
}

function tool(ctx: CanvasRenderingContext2D, head: string, kind: "axe" | "pick" | "rod"): void {
  shade(ctx, "#8a5a32");
  ctx.save();
  ctx.translate(32, 34);
  ctx.rotate(-0.6);
  ctx.fillRect(-3, -22, 6, 44);
  ctx.strokeRect(-3, -22, 6, 44);
  ctx.restore();
  shade(ctx, head, "#3a4450");
  if (kind === "axe") {
    ctx.beginPath();
    ctx.moveTo(34, 14);
    ctx.lineTo(52, 20);
    ctx.lineTo(48, 32);
    ctx.lineTo(32, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === "pick") {
    ctx.beginPath();
    ctx.moveTo(16, 22);
    ctx.lineTo(50, 14);
    ctx.lineTo(48, 22);
    ctx.lineTo(18, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = head;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(40, 16);
    ctx.quadraticCurveTo(54, 28, 42, 46);
    ctx.stroke();
  }
}

function armor(ctx: CanvasRenderingContext2D, fill: string, kind: string): void {
  shade(ctx, fill);
  if (kind === "helmet") {
    ctx.beginPath();
    ctx.arc(32, 30, 16, Math.PI, 0);
    ctx.lineTo(48, 42);
    ctx.lineTo(16, 42);
    ctx.closePath();
  } else if (kind === "chest") {
    ctx.beginPath();
    ctx.moveTo(18, 18);
    ctx.lineTo(46, 18);
    ctx.lineTo(50, 50);
    ctx.lineTo(14, 50);
    ctx.closePath();
  } else if (kind === "legs") {
    ctx.fillRect(20, 16, 10, 36);
    ctx.fillRect(34, 16, 10, 36);
    ctx.strokeRect(20, 16, 10, 36);
    ctx.strokeRect(34, 16, 10, 36);
    return;
  } else if (kind === "boots") {
    ctx.fillRect(16, 28, 14, 22);
    ctx.fillRect(34, 28, 14, 22);
    ctx.strokeRect(16, 28, 14, 22);
    ctx.strokeRect(34, 28, 14, 22);
    return;
  } else if (kind === "gloves") {
    ctx.beginPath();
    ctx.ellipse(32, 34, 14, 16, 0, 0, Math.PI * 2);
  } else if (kind === "bracers") {
    ctx.fillRect(22, 16, 20, 34);
    ctx.strokeRect(22, 16, 20, 34);
    return;
  } else if (kind === "cape") {
    ctx.beginPath();
    ctx.moveTo(22, 12);
    ctx.lineTo(42, 12);
    ctx.lineTo(50, 52);
    ctx.lineTo(14, 52);
    ctx.closePath();
  } else {
    ctx.beginPath();
    ctx.arc(32, 28, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(32, 44, 5, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.stroke();
}

function ammo(ctx: CanvasRenderingContext2D, kind: "arrow" | "knife"): void {
  shade(ctx, kind === "arrow" ? "#d8c08a" : "#cfd6dc", "#3a4450");
  ctx.save();
  ctx.translate(32, 32);
  ctx.rotate(-0.7);
  if (kind === "arrow") {
    ctx.fillRect(-2, -22, 4, 36);
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(6, -16);
    ctx.lineTo(-6, -16);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(6, 8);
    ctx.lineTo(-6, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#8a5a32";
    ctx.fillRect(-3, 8, 6, 14);
  }
  ctx.restore();
}

function coin(ctx: CanvasRenderingContext2D): void {
  shade(ctx, "#f0c14a", "#8a6410");
  ctx.beginPath();
  ctx.arc(32, 32, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffe9a0";
  ctx.beginPath();
  ctx.arc(28, 28, 5, 0, Math.PI * 2);
  ctx.fill();
}

const DRAW: Record<string, (ctx: CanvasRenderingContext2D) => void> = {
  logs,
  plank,
  "copper-ore": (ctx) => ore(ctx, "#c4843a"),
  crystal: (ctx) => ore(ctx, "#7ec8f0"),
  "lake-trout": (ctx) => fish(ctx, "#7aa0b8", "#e7f2f8"),
  "river-salmon": (ctx) => fish(ctx, "#e08a6a", "#f6d2c4"),
  "cooked-lake-trout": (ctx) => fish(ctx, "#c4843a", "#f0d2a0"),
  "cooked-river-salmon": (ctx) => fish(ctx, "#c45a3a", "#f0c0a0"),
  "burnt-fish": (ctx) => fish(ctx, "#3a3028", "#5a4a40"),
  "minor-health-potion": (ctx) => potion(ctx, "#d64545"),
  "minor-mana-potion": (ctx) => potion(ctx, "#3d6fd6"),
  "wooden-sword": (ctx) => sword(ctx, "#c4a46a"),
  "iron-sword": (ctx) => sword(ctx, "#d5dde6"),
  "wooden-shield": (ctx) => shield(ctx, "#c4a46a"),
  "iron-shield": (ctx) => shield(ctx, "#9aa7b5"),
  "wooden-boomerang": (ctx) => {
    shade(ctx, "#c4a46a");
    ctx.beginPath();
    ctx.arc(32, 32, 16, 0.4, 4.2);
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#c4a46a";
    ctx.stroke();
  },
  "bronze-axe": (ctx) => tool(ctx, "#c4843a", "axe"),
  "iron-axe": (ctx) => tool(ctx, "#c5ced6", "axe"),
  "bronze-pickaxe": (ctx) => tool(ctx, "#c4843a", "pick"),
  "iron-pickaxe": (ctx) => tool(ctx, "#c5ced6", "pick"),
  "fishing-rod": (ctx) => tool(ctx, "#d8c08a", "rod"),
  "iron-fishing-rod": (ctx) => tool(ctx, "#c5ced6", "rod"),
  "cloth-cap": (ctx) => armor(ctx, "#d8c08a", "helmet"),
  "cloth-tunic": (ctx) => armor(ctx, "#d8c08a", "chest"),
  "leather-chest": (ctx) => armor(ctx, "#8a5a32", "chest"),
  "cloth-leggings": (ctx) => armor(ctx, "#c4b08a", "legs"),
  "leather-leggings": (ctx) => armor(ctx, "#6d4a2c", "legs"),
  "leather-boots": (ctx) => armor(ctx, "#6d4a2c", "boots"),
  "cloth-gloves": (ctx) => armor(ctx, "#d8c08a", "gloves"),
  "leather-bracers": (ctx) => armor(ctx, "#8a5a32", "bracers"),
  "traveler-cape": (ctx) => armor(ctx, "#7a3b32", "cape"),
  "copper-necklace": (ctx) => armor(ctx, "#d0a24a", "necklace"),
  arrows: (ctx) => ammo(ctx, "arrow"),
  "throwing-knives": (ctx) => ammo(ctx, "knife"),
  "wolf-pelt": (ctx) => {
    shade(ctx, "#8a847c");
    ctx.beginPath();
    ctx.ellipse(32, 34, 18, 14, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#d9d2c5";
    ctx.beginPath();
    ctx.ellipse(32, 36, 10, 7, 0.2, 0, Math.PI * 2);
    ctx.fill();
  },
  gold: coin,
};

export function iconUrl(id: ItemId | "gold" | "crystal"): string {
  const hit = cache.get(id);
  if (hit) {
    return hit;
  }
  const { canvas: surface, ctx } = canvas();
  (DRAW[id] ?? logs)(ctx);
  const url = surface.toDataURL("image/png");
  cache.set(id, url);
  return url;
}

export function iconImg(id: ItemId | "gold" | "crystal", size = 28): string {
  return `<img class="item-icon" src="${iconUrl(id)}" width="${size}" height="${size}" alt="">`;
}
