# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 7 in progress — Parts A through D done**

No quests, no day/night, no sound, no multiplayer.

## What was just done

- Part A `6b3e177`: town plaza draws 861 -> 333, FPS 102 -> 148.
- Part B `33d8eb8`: curved river and rebuilt crossing.
- Part C `1989bd1`: wolf leash, one-by-one pull outside, pack aggro inside the den.
- Part D: kills drop ground loot with an icon and name. Gold auto-picks within 1.5 units. Other loot is click-to-walk. Drops despawn after 60s with a blink. Full inventory leaves the drop on the ground. Drop tables live in `src/loot.ts`.

## Part commits

- Phase 7 A `6b3e177`
- Phase 7 B `33d8eb8`
- Phase 7 C `1989bd1`
- Phase 7 D this commit

## Acceptance notes

- Murklet kill left a `3 Gold` pile. Walking onto it raised gold from 62 to 65.
- Alpha Wolf kill dropped 12 gold and `2 Wolf Pelt`. Gold auto-picked from 65 to 77. The pelt pile stayed until clicked, then pelts became 2.
- Sold one Wolf Pelt to Lila. Gold rose from 89 to 96. One pelt remained.

## Not verified in a real browser

- Inventory-full pickup was not forced.
- The 60s despawn blink was not watched to the end.
- Parts E through H are not started.

## Known bugs / limits

- After a pulled wolf dies, the next nearest wolf can walk out.
- No quests.

## Questions for Appa

- Should Lila be the only buyer for Wolf Pelt, or should Pim buy it too?

## Notes for Appa

- Game language is English only.
- Yellow route line stays.
- Read `docs/REPORT-FOR-APPA.md` at the end of the phase.
