# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 5 in progress — Parts A-F landed; Parts G-I still open**

Keep: yellow route line, no quests, no day/night, no sound, no multiplayer, no new monsters, no map expansion.

## What was just done

- Part F: fishing spots sit in the water, 2 in the pond and 4 in the river.
- Walking away hides the rod, line, and bobber.
- An exhausted spot relocates inside the same water.

## Part commits

- Phase 5 A `37cade2` shops
- Phase 5 B `37a58ad` icons
- Phase 5 C `b240b9f` Murklet claws
- Phase 5 D `fe01b6f` tooltips
- Phase 5 E `94417be` graphics
- Phase 5 F this commit

## Acceptance notes

- Pond cast showed the rod, line, and bobber with the hero on the bank.
- After walking away, fishing stopped and no line remained.
- Pond spot `pond-spot-0` moved from 16.5, 61.2 to 17.5, 61.5, still inside the pond. Yield was set to 1 for the relocation check.

## Known bugs / limits

- A pine still stands in the river until Part G.
- No quests.

## Questions for Appa

- Please fish a pond spot and walk away. Does the line vanish at once?

## Notes for Appa

- Game language is English only.
- Theme is northern European mythology, not Cerrado.
- Yellow route line stays.
