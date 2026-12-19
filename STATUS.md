# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 5 in progress — Parts A-D landed; Parts E-I still open**

Keep: yellow route line, no quests, no day/night, no sound, no multiplayer, no new monsters, no map expansion.

## What was just done

- Part D: rich tooltips after a short hover for skills, items, and world targets.
- Skill tips show trained-by, damage, mana, cooldown, cast time, and current level.
- Item tips show type, stats, stack, and sell value.

## Part commits

- Phase 5 A `37cade2` shops
- Phase 5 B `37a58ad` icons
- Phase 5 C `b240b9f` Murklet claws
- Phase 5 D this commit

## Acceptance notes

- Power Slash tooltip showed Swordsman, 8 damage, mana 0, cooldown 0.8s, cast 0s, and Swordsman Lv 3.
- Minor Health Potion tooltip showed heal 30, stack 1/99, and sell 4g.
- World hover tips were wired, but the automated hover did not keep the pointer still long enough to confirm a node tip on screen.

## Known bugs / limits

- Skill damage does not yet scale with level, and the tooltip says so.
- No quests.

## Questions for Appa

- Please hover Power Slash, a potion, and a pine. Do the tips stay on screen?

## Notes for Appa

- Game language is English only.
- Theme is northern European mythology, not Cerrado.
- Yellow route line stays.
