export type SkillId = "combat" | "mining" | "fishing" | "cooking" | "smithing";

export type SkillState = {
  id: SkillId;
  name: string;
  level: number;
  xp: number;
  xpToNext: number;
};

export type GameState = {
  level: number;
  xp: number;
  xpToNext: number;
  gold: number;
  classId: "novice";
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  skills: SkillState[];
};

export function xpForLevel(level: number): number {
  return Math.floor(40 * level ** 1.6);
}

export function createGameState(): GameState {
  return {
    level: 1,
    xp: 0,
    xpToNext: xpForLevel(1),
    gold: 0,
    classId: "novice",
    hp: 40,
    maxHp: 40,
    mp: 20,
    maxMp: 20,
    skills: [
      { id: "combat", name: "Combat", level: 1, xp: 0, xpToNext: xpForLevel(1) },
      { id: "mining", name: "Mining", level: 1, xp: 0, xpToNext: xpForLevel(1) },
      { id: "fishing", name: "Fishing", level: 1, xp: 0, xpToNext: xpForLevel(1) },
      { id: "cooking", name: "Cooking", level: 1, xp: 0, xpToNext: xpForLevel(1) },
      { id: "smithing", name: "Smithing", level: 1, xp: 0, xpToNext: xpForLevel(1) },
    ],
  };
}
