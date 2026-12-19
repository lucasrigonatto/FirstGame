# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 4 in progress — Parts A-C landed; workshop and equipment panel still open**

Keep: yellow route line, no quests, no day/night, no sound, no multiplayer, English only.

## What was just done

- Part C: fishing spots now show ripples and a jumping fish, a hover tooltip, cast pose, bobber, line, bite mark, and a flying catch.
- Pond catches Lake Trout. River catches River Salmon. The spot relocates when its yield ends.
- Fishing needs a fishing rod. Chopping needs an axe. Mining needs a pickaxe. Elder Rowan gives the starter tools, and older saves that already had progress receive them on load so gathering does not soft-lock.
- Inventory now restores from the local save.
- Screenshot: `docs/screenshots/phase-4-fishing.png`.

## Part commits

- Phase 3 H `1b76071` cleanup
- Phase 4 A `b39fa52` visible attacks
- Phase 4 B `aacf9c6` graphics polish
- Phase 4 C this commit

## Acceptance notes

- In one browser session the pond produced Lake Trout and the river produced River Salmon. After 16s the pack held 6 trout. After walking to the river, the pack held 8 trout and 3 salmon.
- The fishing screenshot shows the bobber and the line from the hero to the water.
- The hero later died to Murklets and respawned in town. Fishing is cancelled on death in this commit; that cleanup was not rechecked after the catch run.

## Known bugs / limits

- Tool checks currently look for the item in the pack. Part E will require the matching tool slot.
- Workshop crafting is still instant until Part D.
- Equipment panel is not in yet.
- No quests.

## Questions for Appa

- Please review `docs/screenshots/phase-4-fishing.png`.
- Does the bite `!` read clearly enough at the default zoom?

## Notes for Appa

- Game language is English only.
- Theme is northern European mythology, not Cerrado.
- Yellow route line stays.
