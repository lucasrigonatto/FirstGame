import { createGameState, levelFromXp, SKILL_DEFS, type GameState, type SkillId } from "./game-state.ts";
import { clampToWorld } from "./world.ts";

const KEY = "lumenvale-save-v1";

type SaveData = {
  version: 1 | 2 | 3;
  x: number;
  z: number;
  gold: number;
  hp: number;
  mp: number;
  skillXp: Record<string, number>;
  inventory: unknown[];
  equipment?: unknown;
  hotbar?: unknown;
};

export function loadGame(): GameState {
  const fresh = createGameState();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return fresh;
    }
    const data = JSON.parse(raw) as Partial<SaveData>;
    if ((data.version !== 1 && data.version !== 2 && data.version !== 3) || typeof data.x !== "number" || typeof data.z !== "number") {
      return fresh;
    }
    const clamped = clampToWorld(data.x, data.z);
    fresh.x = clamped.x;
    fresh.z = clamped.z;
    fresh.gold = typeof data.gold === "number" ? data.gold : 0;
    fresh.hp = typeof data.hp === "number" ? data.hp : fresh.maxHp;
    fresh.mp = typeof data.mp === "number" ? data.mp : fresh.maxMp;
    for (const skill of SKILL_DEFS) {
      const value = data.skillXp?.[skill.id];
      fresh.skillXp[skill.id] = typeof value === "number" && value >= 0 ? value : 0;
    }
    const tank = levelFromXp(fresh.skillXp.tank);
    fresh.maxHp = 40 + (tank - 1) * 4;
    fresh.hp = Math.min(fresh.hp, fresh.maxHp);
    return fresh;
  } catch {
    return fresh;
  }
}

export function saveGame(state: GameState, inventory: unknown[] = [], equipment: unknown = {}, hotbar: unknown = []): void {
  const payload: SaveData = {
    version: 3,
    x: state.x,
    z: state.z,
    gold: state.gold,
    hp: state.hp,
    mp: state.mp,
    skillXp: { ...state.skillXp },
    inventory,
    equipment,
    hotbar,
  };
  localStorage.setItem(KEY, JSON.stringify(payload));
}

export function readSavedInventory(): unknown[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return [];
    }
    const data = JSON.parse(raw) as Partial<SaveData>;
    return (data.version === 1 || data.version === 2) && Array.isArray(data.inventory) ? data.inventory : [];
  } catch {
    return [];
  }
}

export function readSavedEquipment(): unknown {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return {};
    }
    const data = JSON.parse(raw) as Partial<SaveData>;
    return data.version === 2 ? data.equipment ?? {} : {};
  } catch {
    return {};
  }
}

export function readSavedHotbar(): unknown {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return [];
    }
    const data = JSON.parse(raw) as Partial<SaveData>;
    return data.version === 2 ? data.hotbar ?? [] : [];
  } catch {
    return [];
  }
}

export type { SkillId };
