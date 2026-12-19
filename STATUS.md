# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 5 in progress — Parts A-C landed; Parts D-I still open**

Keep: yellow route line, no quests, no day/night, no sound, no multiplayer, no new monsters, no map expansion.

## What was just done

- Part A `37cade2`: Pim and Lila shops.
- Part B `37a58ad`: procedural item icons.
- Part C: Murklet claw swipes, red damage numbers on the hero, 2s death fade, and scale-up respawn.
- Murklets show `Murklet Lv 2`.
- Clicking an NPC while already in talk range now opens dialog.

## Part commits

- Phase 5 A `37cade2` shops
- Phase 5 B `37a58ad` icons
- Phase 5 C this commit

## Acceptance notes

- A Murklet hit showed red claw streaks and a red `4` on the hero. Hero HP fell from 84 to 72.
- Damage dealt by the player still uses the pale damage number.
- A killing blow left a flattened Murklet on screen before loot text.
- Respawn fade-in was not caught in a screenshot.

## Known bugs / limits

- The automated browser sometimes drops to 1 FPS, so short effects are easy to miss.
- No quests.

## Questions for Appa

- Please stand next to a Murklet and confirm the red claws read clearly.
- Does the death fade feel long enough before the gold text?

## Notes for Appa

- Game language is English only.
- Theme is northern European mythology, not Cerrado.
- Yellow route line stays.
