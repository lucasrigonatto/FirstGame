# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 4 in progress — Parts A and B landed; fishing, workshop, and equipment still open**

Keep: yellow route line, no quests, no day/night, no sound, no multiplayer, English only.

## What was just done

- Part B: warmer sun, softer shadows, contact discs, animated water with foam and visible river flow, blended path edges, instanced grass/flowers/pebbles, glowing windows, waving banners, town props, tree sway, cliff strata, gradient sky, ACES tone mapping.
- Also fixed loaded saves so Tank level restores max HP. Old saves could show HP above the displayed max.
- Screenshots: `docs/screenshots/phase-4-town.png`, `docs/screenshots/phase-4-field.png`.

## Part commits

- Phase 3 H `1b76071` cleanup
- Phase 4 A `b39fa52` visible attacks
- Phase 4 B this commit

## Acceptance notes

- Town and field screenshots were taken in a real browser after the polish pass.
- Field camera matches the Phase 3 field spawn at `0, 30`. Town shot uses the forge spawn so the plaza, inn, stalls, and forge are in frame.
- Desktop FPS in the automated browser stayed above 60 (about 110-130) with the new instances.
- Water sparkle and path fade are visible in `phase-4-field.png`.

## Known bugs / limits

- The automated browser is slow, so short combat effects can finish before a screenshot lands.
- Fishing, workshop timing, and equipment are still Phase 3 behavior until later Part commits.
- No quests.

## Questions for Appa

- Please review `docs/screenshots/phase-4-town.png` and `docs/screenshots/phase-4-field.png`.
- Does the river flow read clearly enough at the default zoom?

## Notes for Appa

- Game language is English only.
- Theme is northern European mythology, not Cerrado.
- Yellow route line stays.
