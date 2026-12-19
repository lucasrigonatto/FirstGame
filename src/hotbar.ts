export type HotbarSkill = {
  slot: 1 | 2 | 3 | 4;
  id: string;
  name: string;
  mana: number;
  cooldown: number;
  castTime: number;
  range: number;
};

export const HOTBAR_SKILLS: HotbarSkill[] = [
  { slot: 1, id: "power-slash", name: "Power Slash", mana: 0, cooldown: 0.8, castTime: 0, range: 2.4 },
  { slot: 2, id: "flame-ritual", name: "Flame Ritual", mana: 12, cooldown: 6, castTime: 2, range: 8 },
  { slot: 3, id: "ember-dart", name: "Ember Dart", mana: 6, cooldown: 1.4, castTime: 0.5, range: 9 },
  { slot: 4, id: "binding-roots", name: "Binding Roots", mana: 8, cooldown: 8, castTime: 0, range: 7 },
];
