export type SkillId =
  | "warrior"
  | "tank"
  | "swordsman"
  | "archer"
  | "hunter"
  | "ninja"
  | "mage"
  | "warlock"
  | "druid"
  | "woodcutting"
  | "artisan"
  | "fishing"
  | "mining"
  | "cooking";

export type SkillDef = {
  id: SkillId;
  name: string;
  group: "combat" | "life";
};

export const SKILL_DEFS: SkillDef[] = [
  { id: "warrior", name: "Warrior", group: "combat" },
  { id: "tank", name: "Tank", group: "combat" },
  { id: "swordsman", name: "Swordsman", group: "combat" },
  { id: "archer", name: "Archer", group: "combat" },
  { id: "hunter", name: "Hunter", group: "combat" },
  { id: "ninja", name: "Ninja", group: "combat" },
  { id: "mage", name: "Mage", group: "combat" },
  { id: "warlock", name: "Warlock", group: "combat" },
  { id: "druid", name: "Druid", group: "combat" },
  { id: "woodcutting", name: "Woodcutting", group: "life" },
  { id: "artisan", name: "Artisan", group: "life" },
  { id: "fishing", name: "Fishing", group: "life" },
  { id: "mining", name: "Mining", group: "life" },
  { id: "cooking", name: "Cooking", group: "life" },
];

export type GameState = {
  x: number;
  z: number;
  gold: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  skillXp: Record<SkillId, number>;
};

const XP_TABLE: number[] = [0, 0];

export function xpToReach(level: number): number {
  const capped = Math.max(1, Math.min(999, level));
  while (XP_TABLE.length <= capped) {
    const l = XP_TABLE.length - 1;
    const prev = XP_TABLE[l] ?? 0;
    XP_TABLE.push(prev + Math.floor((l + 300 * 2 ** (l / 14)) / 4));
  }
  return XP_TABLE[capped] ?? 0;
}

export function levelFromXp(xp: number): number {
  let level = 1;
  while (level < 999 && xp >= xpToReach(level + 1)) {
    level += 1;
  }
  return level;
}

export function xpProgress(xp: number): { level: number; into: number; need: number; ratio: number } {
  const level = levelFromXp(xp);
  if (level >= 999) {
    return { level, into: 0, need: 1, ratio: 1 };
  }
  const start = xpToReach(level);
  const next = xpToReach(level + 1);
  const need = Math.max(1, next - start);
  const into = Math.max(0, xp - start);
  return { level, into, need, ratio: Math.min(1, into / need) };
}

export function totalLevel(state: GameState): number {
  return SKILL_DEFS.reduce((sum, skill) => sum + levelFromXp(state.skillXp[skill.id]), 0);
}

export function createGameState(): GameState {
  const skillXp = {} as Record<SkillId, number>;
  for (const skill of SKILL_DEFS) {
    skillXp[skill.id] = 0;
  }
  return {
    x: 0,
    z: 11.5,
    gold: 0,
    hp: 40,
    maxHp: 40,
    mp: 20,
    maxMp: 20,
    skillXp,
  };
}

export function addSkillXp(state: GameState, id: SkillId, amount: number): void {
  state.skillXp[id] += amount;
  const tank = levelFromXp(state.skillXp.tank);
  state.maxHp = 40 + (tank - 1) * 4;
  state.hp = Math.min(state.hp, state.maxHp);
}
