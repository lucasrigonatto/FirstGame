# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 4 complete — visible attacks, graphics polish, fishing, workshop, equipment**

Stopped here. No quests, no day/night, no sound, no multiplayer, no new regions.
Keep: yellow route line, English only.

## What was just done

- Part E: equipment panel on C and the Gear button, with fixed tool slots and body slots.
- Click a pack item to equip it. Click a filled slot to unequip it.
- Equipped gear changes the hero: weapon or boomerang in hand, shield, helmet, cape, and clothing colors. Tools appear in hand while gathering.
- Damage, defense, max HP, and max MP show on the equipment panel.
- Wooden boomerang is a returning thrown weapon and trains Hunter.
- Save version 2 stores equipment and still loads version 1 saves.
- Chopping, mining, and fishing now require the matching tool slot.

## Part commits

- Phase 3 H `1b76071` cleanup
- Phase 4 A `b39fa52` visible attacks
- Phase 4 B `aacf9c6` graphics polish
- Phase 4 C `ac14333` fishing
- Phase 4 D `5b23a3d` workshop
- Phase 4 E this commit

## Acceptance notes

- Every slot type was equipped and unequipped once in a real browser, including shield and boomerang after they were crafted.
- Chopping with no axe equipped showed `You need an axe equipped.`
- Boomerang hits reduced a Murklet from 28 to 20 and raised Hunter XP. The returning flight is short, and the automated screenshot did not clearly catch the boomerang in the air.
- Reload kept the wooden boomerang and wooden shield equipped.
- Guard Bren dialog still opened after pathing. Click pathfinding still computed a route.
- Phase 4 screenshots: `docs/screenshots/phase-4-combat.png`, `phase-4-town.png`, `phase-4-field.png`, `phase-4-fishing.png`.

## Known bugs / limits

- The automated browser is slow, so short effects can finish before a screenshot lands.
- Flame Ritual runes are drawn during the cast; the combat screenshot shows the fire pillar instead.
- Ammo can be equipped, but throwing knives are not a separate auto-attack yet.
- No quests.

## Questions for Appa

- Please open Gear with C and swap the wooden sword for the boomerang.
- Can you see the boomerang leave the hand and return on a normal desktop browser?

## Notes for Appa

- Game language is English only.
- Theme is northern European mythology, not Cerrado.
- Yellow route line stays.
