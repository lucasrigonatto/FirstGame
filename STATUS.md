# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 6 in progress — Parts A-B landed; Parts C-J still open**

Keep: yellow route line, English only, no quests, no day/night, no sound, no multiplayer.

## What was just done

- Part B: Havenbrook walls moved out to 34. Houses, chapel, stable, extra stalls, streets, lanterns, gardens, laundry, crates, and a cart were added.
- New townsfolk: Baker Sefa, Stable Hand Oren, Keeper Hilda, and Pip, who walks a plaza loop.

## Part commits

- Phase 6 A `b4e70cc` map foundation
- Phase 6 B this commit

## Performance

- Before expansion: FPS 148, draws 459.
- After Part A: FPS 136, draws 410.
- After Part B, town: FPS 100, draws 756. Still above 60. Draw calls rose and will be merged in Part I if later parts drop further.

## Acceptance notes

- Baker Sefa dialog opened after pathing. Path time 1.8ms.
- Path toward the chapel computed in 1.5ms.
- Pip, Sefa, Oren, and Hilda appear in town.

## Known bugs / limits

- A Murklet was visible just inside the south gate. Enemy wall blocking is still loose.
- No quests.

## Questions for Appa

- Please walk the new streets and talk to Pip. Does the town feel connected?

## Notes for Appa

- Game language is English only.
- Yellow route line stays.
