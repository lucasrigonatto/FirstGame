# Skills, classes, and progression

Design only. Combat, gathering, enhancement, and cards are not implemented yet.
Names below are original to Lumenvale. They are inspired by classic MMO loops, not copied from them.

## Combat skills (hotbar 1-4)

Novice starts with slot 1 unlocked. Slots 2-4 stay locked until the first class choice at level 5, then unlock with that class.

| Slot | Skill | Fantasy | Mana | Cooldown | Unlock | Class affinity |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Power Slash | A short glowing arc in front of the hero. Fast, readable, MU-like brightness without copying a named MU skill. | 0 | 0.8s | Level 1 | Bladewarden: wider arc and higher damage. Novice: weaker starter cut. |
| 2 | Fire Bolt | A small fire projectile with a short trail. | 6 | 1.4s | Level 5 | Runecaster: faster bolt, splash on impact. |
| 3 | Heal | A brief green pulse that restores HP to the caster. | 8 | 6s | Level 5 | All classes. Runecaster heals more. |
| 4 | Aegis Wings | A buff that unfolds small wings and a class-colored aura for 12s. Raises defense and move speed slightly. | 10 | 18s | Level 5 | All classes. Visual glow later follows weapon enhancement. |

Hotbar rules for later:

- Slot 1 is always the class attack.
- Mana is spent only when the skill actually starts.
- Cooldowns live in simulation, not in the HUD animation.

## Classes

Start as **Novice**.

At level 5 the player chooses one path:

| Class | Role | Skill 1 | Stat growth |
| --- | --- | --- | --- |
| Bladewarden | Melee | Power Slash | High HP and melee damage, low MP |
| Runecaster | Magic | Fire Bolt replaces the starter cut in slot 1 after the choice; Heal stays important | High MP and magic damage, low HP |
| Pathfinder | Ranged | A planned bow shot later; until then slot 1 stays a lighter Power Slash | Medium HP, high accuracy and crit, medium MP |

Class choice changes skill 1 and future stat growth.
Evolution at level 20 is planned and not designed in detail yet.

## Life skills

OSRS-style: each skill has its own XP and level, and rises by doing the action.

XP curve used by the HUD shell:

```
xpToNext(level) = floor(40 * level^1.6)
```

| Skill | How it rises | Unlocks | Where on the current map |
| --- | --- | --- | --- |
| Combate | Hitting and defeating field creatures | Better damage, later class skills | South field, later invasion waves |
| Mineração | Swinging at ore rocks until the node depletes | Copper at 1, tin at 10, iron at 20 | Crystal rocks south of the river |
| Pesca | Waiting at the pond with a bobber | River minnow at 1, silver fish at 15 | Pond east of the dirt path |
| Culinária | Cooking fish on a campfire | Cooked fish; burn chance falls as level rises | Planned campfire near the pond, not placed yet |
| Forja | Smelting bars and crafting gear | Bronze bar at 1, weapon craft, then enhancement | Torren's forge in Havenbrook |

Life skills do not spend combat mana.
A failed cook or a depleted rock still gives a small XP tick later, so the grind stays readable.

## Enhancement

Weapons and armor can be enhanced from `+0` to `+15`.

| Range | Glow tier |
| --- | --- |
| +0 | No glow |
| +1 to +3 | White |
| +4 to +7 | Blue |
| +8 to +11 | Gold |
| +12 to +15 | Red aura |

Design rules, not built yet:

- Success is guaranteed through `+7`.
- From `+8` upward, failure can drop the item by 1 enhancement.
- `+12` and above can break the item on failure.
- Glow is visual only until combat reads the enhancement bonus.

## Cards

- About 1% of field monsters drop a card.
- A card sockets into a weapon or armor.
- Weapon cards add damage or a small on-hit effect.
- Armor cards add HP, defense, or a resist.
- The socketed card icon appears in the item tooltip.
- Cards are unique items in the inventory grid.

## HUD shell already on screen

The current HUD shows static level 1 values from `src/game-state.ts`:

- HP and MP orbs
- XP bar and gold
- Hotbar 1-4, with slots 2-4 locked
- Skills panel on `K`
- Minimap with town, river, pond, NPCs, and player

No skill on this page can be used yet.
