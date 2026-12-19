# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 5 in progress — Parts A-G landed; Parts H-I still open**

Keep: yellow route line, no quests, no day/night, no sound, no multiplayer, no new monsters, no map expansion.

## What was just done

- Part G: trees no longer stand in the river, pond, path, or town.
- A chopped-out pine falls and leaves a stump for 30s, then regrows.
- The mining cliff moved to the west side. The old east cliff is gone.

## Part commits

- Phase 5 A `37cade2` shops
- Phase 5 B `37a58ad` icons
- Phase 5 C `b240b9f` Murklet claws
- Phase 5 D `fe01b6f` tooltips
- Phase 5 E `94417be` graphics
- Phase 5 F `4779d2c` fishing
- Phase 5 G this commit

## Acceptance notes

- `treesInWater` returned 0. River screenshots showed open water.
- West cliff screenshot showed veins on the cliff face at spawn `-38.5, 62`.
- East cliff coordinates `40, 62` were open grass.
- After chopping one pine, a stump was visible beside the hero. Tree yield was set to 1 for that check.
- The 30s regrow was not watched to completion.

## Known bugs / limits

- Workshop and equipment panels are still the Phase 4 layout until Parts H and I.
- No quests.

## Questions for Appa

- Please mine a vein on the west cliff and chop one pine. Does the stump stay until the tree returns?

## Notes for Appa

- Game language is English only.
- Theme is northern European mythology, not Cerrado.
- Yellow route line stays.
