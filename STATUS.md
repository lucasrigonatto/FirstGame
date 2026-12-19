# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 7 in progress — Parts A through F done**

No quests, no day/night, no sound, no multiplayer.

## What was just done

- Part E `305dfd1`: bank chest by the market, 60 slots, gold deposit, save version 4. Also fixed version 3 inventory and equipment not loading after reload.
- Part F: `docs/ECONOMY.md` audit, Lila no longer sells logs or planks, iron tools gather at 0.55 scale, Torren can enhance a weapon +1 to +5.

## Part commits

- Phase 7 A `6b3e177`
- Phase 7 B `33d8eb8`
- Phase 7 C `1989bd1`
- Phase 7 D `1d2a619`
- Phase 7 E `305dfd1`
- Phase 7 F this commit

## Acceptance notes

- Bank deposit and withdraw worked. Reload kept 1 Wolf Pelt and 10 bank gold.
- Enhanced Wooden Sword from +0 to +1. Gold fell by 20. Forge panel showed Glow: white.

## Not verified in a real browser

- Iron tool tick speed was not stopwatch-measured.
- Enhancement failure at +4 or +5 was not forced.
- Parts G and H are not started.

## Known bugs / limits

- Enhancement above +5 is data only.
- No quests.

## Questions for Appa

- Should +4 and +5 stay at 80% and 60%, or be safer for the first MU taste?

## Notes for Appa

- Game language is English only.
- Yellow route line stays.
- Read `docs/REPORT-FOR-APPA.md` at the end of the phase.
