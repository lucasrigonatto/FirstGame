import { createGameState, levelFromXp, SKILL_DEFS, type GameState, type SkillId } from "./game-state.ts";
import { clampToWorld } from "./world.ts";

const KEY = "lumenvale-save-v1";

type SaveData = {
  version: 1 | 2 | 3 | 4;
  x: number;
  z: number;
  gold: number;
  hp: number;
  mp: number;
  skillXp: Record<string, number>;
  inventory: unknown[];
  equipment?: unknown;
  hotbar?: unknown;
  bank?: unknown[];
  bankGold?: number;
};

function readSave(): Partial<SaveData> | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as Partial<SaveData>;
  } catch {
    return null;
  }
}

function validVersion(version: unknown): version is 1 | 2 | 3 | 4 {
  return version === 1 || version === 2 || version === 3 || version === 4;
}

export function loadGame(): GameState {
  const fresh = createGameState();
  const data = readSave();
  if (!data || !validVersion(data.version) || typeof data.x !== "number" || typeof data.z !== "number") {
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
}

export function saveGame(
  state: GameState,
  inventory: unknown[] = [],
  equipment: unknown = {},
  hotbar: unknown = [],
  bank: unknown[] = [],
  bankGold = 0,
): void {
  const payload: SaveData = {
    version: 4,
    x: state.x,
    z: state.z,
    gold: state.gold,
    hp: state.hp,
    mp: state.mp,
    skillXp: { ...state.skillXp },
    inventory,
    equipment,
    hotbar,
    bank,
    bankGold,
  };
  localStorage.setItem(KEY, JSON.stringify(payload));
}

export function readSavedInventory(): unknown[] {
  const data = readSave();
  return data && validVersion(data.version) && Array.isArray(data.inventory) ? data.inventory : [];
}

export function readSavedEquipment(): unknown {
  const data = readSave();
  return data && (data.version === 2 || data.version === 3 || data.version === 4) ? data.equipment ?? {} : {};
}

export function readSavedHotbar(): unknown {
  const data = readSave();
  return data && (data.version === 2 || data.version === 3 || data.version === 4) ? data.hotbar ?? [] : [];
}

export function readSavedBank(): unknown[] {
  const data = readSave();
  return data && data.version === 4 && Array.isArray(data.bank) ? data.bank : [];
}

export function readSavedBankGold(): number {
  const data = readSave();
  return data && data.version === 4 && typeof data.bankGold === "number" ? data.bankGold : 0;
}

export type { SkillId };
