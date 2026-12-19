# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 4 in progress — Parts A-D landed; equipment panel still open**

Keep: yellow route line, no quests, no day/night, no sound, no multiplayer, English only.

## What was just done

- Part D: the loose workbench is now a Workshop building beside the forge, with a Workshop sign, open front, bench, saw, log stacks, and wall tools.
- Clicking the bench paths the hero there and opens the workshop menu.
- Crafts take time: plank 3s, wooden shield 8s, wooden boomerang 6s. Materials are checked when queued and consumed only when the timer finishes.
- Queue holds up to 5 crafts. Cancel, Esc, or walking away stops the current craft without spending materials.
- A progress bar sits over the hero, with a sawing arm motion and wood chips.

## Part commits

- Phase 3 H `1b76071` cleanup
- Phase 4 A `b39fa52` visible attacks
- Phase 4 B `aacf9c6` graphics polish
- Phase 4 C `ac14333` fishing
- Phase 4 D this commit

## Acceptance notes

- In a real browser, two planks were queued. Logs stayed at 6 during the timers, then the pack had 2 logs and 2 planks when both crafts finished.
- Cancelling a started plank craft left the log count unchanged.
- The workshop sign and building were visible from the forge spawn.

## Known bugs / limits

- Equipment panel and paper-doll slots are not in yet. Tools are still checked from the pack.
- No quests.

## Questions for Appa

- Please walk to the Workshop and queue two planks.
- Does the progress bar over the hero read clearly?

## Notes for Appa

- Game language is English only.
- Theme is northern European mythology, not Cerrado.
- Yellow route line stays.
