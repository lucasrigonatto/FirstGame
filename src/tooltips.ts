import { levelFromXp, SKILL_DEFS, type GameState, type SkillId } from "./game-state.ts";
import { HOTBAR_SKILLS } from "./hotbar.ts";
import { ITEMS, sellPrice, type ItemId } from "./inventory.ts";
import { iconImg } from "./icons.ts";

export type TooltipHandle = {
  bind: (element: Element, html: () => string) => void;
  showWorld: (html: string, x: number, y: number) => void;
  hideWorld: () => void;
  move: (x: number, y: number) => void;
};

const SKILL_TIPS: Record<string, { trained: string; effect: string; skill: SkillId }> = {
  "power-slash": { trained: "Swordsman", effect: "Deals 8 damage in melee.", skill: "swordsman" },
  "flame-ritual": { trained: "Mage", effect: "Deals 16 damage to enemies within 3.2.", skill: "mage" },
  "ember-dart": { trained: "Warlock", effect: "Deals 12 damage to one target.", skill: "warlock" },
  "binding-roots": { trained: "Druid", effect: "Deals 4 damage and roots for 2s.", skill: "druid" },
};

export function skillTooltip(slot: number, state: GameState): string {
  const skill = HOTBAR_SKILLS[slot - 1];
  const tip = skill ? SKILL_TIPS[skill.id] : undefined;
  if (!skill || !tip) {
    return "";
  }
  const level = levelFromXp(state.skillXp[tip.skill]);
  return `<strong>${skill.name}</strong><p>Trained by ${tip.trained}.</p><p>${tip.effect}</p><p>Mana ${skill.mana} · Cooldown ${skill.cooldown}s · Cast ${skill.castTime}s</p><p>${tip.trained} Lv ${level}. Level bonus: none yet.</p>`;
}

export function lifeSkillTooltip(id: SkillId, state: GameState): string {
  const level = levelFromXp(state.skillXp[id]);
  const trained: Record<string, string> = {
    warrior: "Heavy hits and Power Slash.",
    tank: "Taking hits in combat. Each Tank level adds 4 max HP.",
    swordsman: "Sword attacks and Power Slash.",
    archer: "Bow attacks later.",
    hunter: "Boomerang throws.",
    ninja: "Throwing knives later.",
    mage: "Flame Ritual.",
    warlock: "Ember Dart.",
    druid: "Binding Roots.",
    woodcutting: "Chopping trees.",
    artisan: "Crafting at the workshop.",
    fishing: "Catching fish.",
    mining: "Mining cliff veins.",
    cooking: "Cooking fish at a campfire.",
  };
  const name = SKILL_DEFS.find((skill) => skill.id === id)?.name ?? id;
  return `<strong>${name}</strong><p>Lv ${level}</p><p>Trained by ${trained[id] ?? "use"}.</p>`;
}

export function itemTooltip(id: ItemId, count = 1): string {
  const item = ITEMS[id];
  const stats = [
    item.slot ? `Slot: ${item.slot}` : item.type,
    item.damage ? `Damage +${item.damage}` : "",
    item.defense ? `Defense +${item.defense}` : "",
    item.instantHeal ? `Heals ${item.instantHeal} HP at once` : "",
    item.manaHeal ? `Restores ${item.manaHeal} MP` : "",
    item.healTicks && item.healPerTick ? `Heals ${item.healPerTick} HP x${item.healTicks}` : "",
    item.gatherScale && item.gatherScale < 1 ? "Gathers faster" : "",
    item.skill ? `Requires ${item.skill}` : "",
  ].filter(Boolean);
  return `${iconImg(id, 32)}<strong>${item.name}</strong><p>${stats.join(" · ")}</p><p>Stack ${count}/${item.stack}</p><p>Sell ${sellPrice(id)}g</p>`;
}

export function worldTooltip(kind: string, name: string, extra = ""): string {
  if (kind === "hostile") {
    return `<strong>${name}</strong><p>Level 2 · 28 HP · claws for 4 damage</p>`;
  }
  if (kind === "npc") {
    return `<strong>${name}</strong><p>${extra || "Click to talk."}</p>`;
  }
  if (kind === "loot") {
    return `<strong>${name}</strong><p>Click to pick up.</p>`;
  }
  if (kind === "bank") {
    return `<strong>${name}</strong><p>Click to open storage.</p>`;
  }
  return `<strong>${name}</strong><p>${extra || "Click to gather."}</p>`;
}

export function createTooltips(root: HTMLElement): TooltipHandle {
  const tip = document.createElement("div");
  tip.className = "rich-tip hidden";
  root.appendChild(tip);
  let timer = 0;
  let pending = "";
  let world = false;

  const place = (x: number, y: number): void => {
    const width = tip.offsetWidth || 220;
    const height = tip.offsetHeight || 80;
    const left = Math.min(window.innerWidth - width - 8, Math.max(8, x + 14));
    const top = Math.min(window.innerHeight - height - 8, Math.max(8, y + 16));
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  };

  const show = (html: string, x: number, y: number): void => {
    tip.innerHTML = html;
    tip.classList.remove("hidden");
    place(x, y);
  };

  const hide = (): void => {
    window.clearTimeout(timer);
    pending = "";
    tip.classList.add("hidden");
  };

  return {
    bind: (element, html) => {
      element.addEventListener("pointerenter", (event) => {
        const pointer = event as PointerEvent;
        pending = html();
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          if (pending) {
            world = false;
            show(pending, pointer.clientX, pointer.clientY);
          }
        }, 300);
      });
      element.addEventListener("pointermove", (event) => {
        const pointer = event as PointerEvent;
        if (!tip.classList.contains("hidden") && !world) {
          place(pointer.clientX, pointer.clientY);
        }
      });
      element.addEventListener("pointerleave", () => hide());
    },
    showWorld: (html, x, y) => {
      world = true;
      if (pending === html && (!tip.classList.contains("hidden") || timer)) {
        if (!tip.classList.contains("hidden")) {
          place(x, y);
        }
        return;
      }
      pending = html;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = 0;
        show(html, x, y);
      }, 300);
    },
    hideWorld: () => {
      if (world) {
        hide();
        world = false;
      }
    },
    move: (x, y) => {
      if (!tip.classList.contains("hidden")) {
        place(x, y);
      }
    },
  };
}
