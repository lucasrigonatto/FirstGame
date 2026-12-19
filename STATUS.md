# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 7 in progress — Part A town performance done**

No quests, no day/night, no sound, no multiplayer.

## What was just done

- Part A: shared town materials, instanced lanterns, fences, chimneys, stall posts, and stall goods, merged static town meshes, and dropped shadows on tiny props.
- Same plaza camera as Phase 6 (`?debug=1&spawn=town`, hero at 0, 4).

## Part commits

- Phase 7 A this commit

## Performance

- Before this part, town plaza: FPS 102, draws 861, path 0.0ms.
- After this part, town plaza: FPS 148, draws 333, path 0.0ms.
- Target was draws under 450 and FPS at least 120. Both met on this machine.
- Screenshot: `docs/screenshots/phase-7-plaza.png`, compared with `docs/screenshots/phase-6-plaza.png`.

## Acceptance notes

- Plaza still shows houses, stalls, fountain, lanterns, NPCs, and the yellow route line.
- Lantern point lights were kept on every post.

## Not verified in a real browser

- Parts B through H are not started.

## Known bugs / limits

- A low-level hero can die quickly inside the wolf pack.
- The river mesh is still a straight channel.
- No quests.

## Questions for Appa

- None yet for Part A.

## Notes for Appa

- Game language is English only.
- Yellow route line stays.
- Read `docs/REPORT-FOR-APPA.md` at the end of the phase.
