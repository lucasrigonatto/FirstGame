# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 7 in progress — Parts A and B done**

No quests, no day/night, no sound, no multiplayer.

## What was just done

- Part A `6b3e177`: town plaza draws 861 -> 333, FPS 102 -> 148 at `?debug=1&spawn=town`.
- Part B: the south river is a curved spline ribbon. Banks, foam, lilies, and reeds follow the curve. The ford stays at the south road. The bridge crosses the bend. Four river fishing spots sit in the curved water. Pathfinding and the minimap were rebuilt.

## Part commits

- Phase 7 A `6b3e177`
- Phase 7 B this commit

## Performance

- Town plaza after Part A: FPS 148, draws 333.
- Riverbend sample after Part B: FPS 78, draws 367, path 0.0ms at the bridge spawn. The walk from town to the far bank reported path 2.7ms.

## Acceptance notes

- Walked town plaza -> bridge approach -> far bank at 13.9, 57.9. Yellow route line drew.
- Equipped the fishing rod and fished `river-spot-3` in the curved section near the bend.
- `treesInWater` returned 0 after moving one pine off the new channel.
- Screenshot: `docs/screenshots/phase-7-riverbend.png`.

## Not verified in a real browser

- Parts C through H are not started.
- River fishing was started; a full catch-and-cook cycle was not repeated this part.

## Known bugs / limits

- A low-level hero can die quickly inside the wolf pack.
- River banks are a little angular at the tightest bend.
- No quests.

## Questions for Appa

- None yet for Part B.

## Notes for Appa

- Game language is English only.
- Yellow route line stays.
- Read `docs/REPORT-FOR-APPA.md` at the end of the phase.
