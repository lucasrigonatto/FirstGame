# Skills 1-999

Every skill trains from level 1 to 999. Level is derived from total XP and is never stored.
999 is a long-term grind.

## XP curve

The curve is OSRS-shaped and stretched so level 999 stays inside a safe numeric range.

```
xpToReach(1) = 0
xpToReach(level) = xpToReach(level - 1) + floor(( (level - 1) + 300 * 2^((level - 1) / 14) ) / 4)
```

`levelFromXp(xp)` returns the highest level whose `xpToReach` is less than or equal to `xp`, capped at 999.

## Combat skills

No class lock. The weapon or skill used decides where XP lands.
Weapon-to-skill mapping, per-skill bonuses, and armor bonuses exist as data fields for later items.

| Skill | Fantasy | Trained by |
| --- | --- | --- |
| Warrior | Strength. Raises melee damage. | Heavy weapons and strength attacks. Power Slash also grants a smaller Warrior share. |
| Tank | Vitality and defense. Raises max HP and damage reduction. | Taking hits while in combat. |
| Swordsman | Attack and accuracy. | Sword attacks and auto-attacks. |
| Archer | Bow and arrows. | Bow use later. |
| Hunter | Boomerang and thrown hunting weapons that return to the hand. | Hunter weapons later. |
| Ninja | Shurikens, throwing knives, fast multi-hit. | Ninja weapons later. |
| Mage | Ritual magic. Long cast, huge damage. | Flame Ritual. |
| Warlock | Innate magic. Fast cast, strong single target. | Ember Dart. |
| Druid | Nature control. Stuns, snares, roots. | Binding Roots. |

Hotbar:

1. Power Slash — Swordsman, instant, short cooldown
2. Flame Ritual — Mage, 2s cast, AoE burst
3. Ember Dart — Warlock, 0.5s cast, single target
4. Binding Roots — Druid, instant, roots the target for 2s

## Life skills

| Skill | Trained by |
| --- | --- |
| Woodcutting | Chopping field pines |
| Artisan | Crafting at the workbench |
| Fishing | Catching Lake Trout and River Salmon |
| Mining | Working cliff veins |
| Cooking | Cooking fish at the town campfire |

Smithing and `+0..+15` enhancement stay design-only for now.

## Save

`localStorage` key `lumenvale-save-v1` stores position, HP/MP, gold, all skill XP, and inventory.
A missing or corrupt save starts a new game.
