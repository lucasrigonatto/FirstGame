# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 7 in progress — Parts A through C done**

No quests, no day/night, no sound, no multiplayer.

## What was just done

- Part A `6b3e177`: town plaza draws 861 -> 333, FPS 102 -> 148.
- Part B `33d8eb8`: curved river, bridge at the bend, ford kept, fishing spots moved into the water.
- Part C: wolves leash about 25 units from the den, return home, and heal. Outside the chamber only the nearest or provoked wolf aggros. Inside the chamber the grey pack aggros. The Alpha stays in the back chamber. Grey Wolf bite is 3, Alpha bite is 6. Bones and tracks get denser toward the den.

## Part commits

- Phase 7 A `6b3e177`
- Phase 7 B `33d8eb8`
- Phase 7 C this commit

## Performance

- Town plaza after Part A: FPS 148, draws 333.
- Cave sample during Part C: draws 149 at spawn.

## Acceptance notes

- At the den mouth, only `wolf-0` left the cave. The other grey wolves stayed near home.
- Killed that pulled wolf outside. Gold rose from 53 to 59.
- Entered the chamber at 8, 196. All six grey wolves stacked on the hero. Alpha stayed at 8, 218.
- Ran out to z 176. Wolves returned toward their home spots.
- After the pulled wolf died, the next nearest wolf walked out. That is still one-at-a-time aggro.

## Not verified in a real browser

- A fresh level 1-3 hero with only starter gear was not used for the wolf fight. The live save was level 20+.
- Parts D through H are not started.

## Known bugs / limits

- Standing at the den mouth after a kill can pull the next nearest wolf.
- No quests.

## Questions for Appa

- After a pulled wolf dies, should the next nearest wolf stay inside unless the hero steps closer?

## Notes for Appa

- Game language is English only.
- Yellow route line stays.
- Read `docs/REPORT-FOR-APPA.md` at the end of the phase.
