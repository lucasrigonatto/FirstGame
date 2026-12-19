import { createGameState, levelFromXp, SKILL_DEFS, type GameState, type SkillId } from "./game-state.ts";

const KEY = "lumenvale-save-v1";

type SaveV1 = {
  version: 1;
  x: number;
  z: number;
  gold: number;
  hp: number;
  mp: number;
  skillXp: Record<string, number>;
  inventory: unknown[];
};

export function loadGame(): GameState {
  const fresh = createGameState();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return fresh;
    }
    const data = JSON.parse(raw) as Partial<SaveV1>;
    if (data.version !== 1 || typeof data.x !== "number" || typeof data.z !== "number") {
      return fresh;
    }
    fresh.x = data.x;
    fresh.z = data.z;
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

export function saveGame(state: GameState, inventory: unknown[] = []): void {
  const payload: SaveV1 = {
    version: 1,
    x: state.x,
    z: state.z,
    gold: state.gold,
    hp: state.hp,
    mp: state.mp,
    skillXp: { ...state.skillXp },
    inventory,
  };
  localStorage.setItem(KEY, JSON.stringify(payload));
}

export function readSavedInventory(): unknown[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return [];
    }
    const data = JSON.parse(raw) as Partial<SaveV1>;
    return data.version === 1 && Array.isArray(data.inventory) ? data.inventory : [];
  } catch {
    return [];
  }
}

export type { SkillId };
