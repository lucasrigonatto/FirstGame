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
      { id: "combat", name: "Combate", level: 1, xp: 0, xpToNext: xpForLevel(1) },
      { id: "mining", name: "Mineração", level: 1, xp: 0, xpToNext: xpForLevel(1) },
      { id: "fishing", name: "Pesca", level: 1, xp: 0, xpToNext: xpForLevel(1) },
      { id: "cooking", name: "Culinária", level: 1, xp: 0, xpToNext: xpForLevel(1) },
      { id: "smithing", name: "Forja", level: 1, xp: 0, xpToNext: xpForLevel(1) },
    ],
  };
}
