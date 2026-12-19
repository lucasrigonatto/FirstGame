# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 6 in progress — Part A map foundation landed; Parts B-J still open**

Keep: yellow route line, English only, no quests, no day/night, no sound, no multiplayer.
This phase expands the map and adds wolves.

## What was just done

- Part A: playable bounds grew from 136 x 126 to 380 x 360, about 8x the old area.
- Havenbrook, the river, the pond, and the west cliff stayed in place.
- Path grid cell size is 1. Far-corner clicks stayed under 16ms.
- Minimap rescales and shows town, river, pond, cliff, mountains, and cave marker.
- Zone label and fade banner update by area.
- Old saves clamp into the new bounds.

## Part commits

- Phase 5 I `e97fce8`
- Phase 6 A this commit

## Performance

- Before expansion, town `?debug=1`: FPS 148, draws 459, path 3.7ms.
- After Part A, south fields: FPS 136, draws 410, long path 1.3ms.
- Map area before: 17136. After: 136800.

## Acceptance notes

- Zone label changed from Havenbrook to South Fields after leaving the gate.
- Corner path times: 9.5ms, 15.5ms, 4.8ms, 8.3ms.

## Known bugs / limits

- New regions are still empty grass until later parts.
- No quests.

## Questions for Appa

- Please click from the south gate toward the far north. Does the route stay responsive?

## Notes for Appa

- Game language is English only.
- Yellow route line stays.
