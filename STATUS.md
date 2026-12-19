# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

Read `docs/REPORT-FOR-APPA.md`.

## Current phase

**Phase 7 complete — Appa improvements and report**

Stopped here. No quests, no day/night, no sound, no multiplayer.

## What was just done

- Parts A through G landed on `main`.
- Part H wrote `docs/REPORT-FOR-APPA.md` with verified and unverified notes.

## Part commits

- Phase 7 A `6b3e177` town performance
- Phase 7 B `33d8eb8` river bend
- Phase 7 C `1989bd1` wolf fairness
- Phase 7 D `1d2a619` ground loot
- Phase 7 E `305dfd1` bank
- Phase 7 F `989834f` economy and enhancement
- Phase 7 G `ad16fac` quality of life
- Phase 7 H this commit

## Performance

- Before Part A, town plaza: FPS 102, draws 861.
- After Part A, town plaza: FPS 148, draws 333.
- Final sweep, town plaza: FPS 141, draws 340, path 0.9ms.
- Town to far bank path: 2.7ms.

## Acceptance notes

- Screenshots: `docs/screenshots/phase-7-plaza.png`, `phase-7-riverbend.png`, `phase-7-bank.png`.
- Yellow route line still drew.
- See the Appa report for the full verified / not verified list.

## Not verified in a real browser

- Fresh level 1-3 wolf fight.
- Loot despawn and inventory-full pickup.
- Iron tool stopwatch.
- Enhancement failure.
- Reset save.

## Known bugs / limits

- River banks are a little angular at the tightest bend.
- After a pulled wolf dies, the next nearest wolf can walk out.
- No quests.

## Questions for Appa

- See `docs/REPORT-FOR-APPA.md`.

## Notes for Appa

- Game language is English only.
- Yellow route line stays.
- Read `docs/REPORT-FOR-APPA.md`.
