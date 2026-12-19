# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 5 in progress — Part A shops landed; Parts B-I still open**

Keep: yellow route line, no quests, no day/night, no sound, no multiplayer, no new monsters, no map expansion.

## What was just done

- Part A: Pim sells combat goods and Lila sells gathering supplies.
- Clicking either merchant opens a dialog line, then a shop panel on the right.
- Buy spends gold. Sell pays 40% of item value. Esc or walking away closes the shop.
- Iron axe, pickaxe, and fishing rod gather faster than the bronze tools.

## Part commits

- Phase 4 E `1ca7ac4` equipment
- Phase 5 A this commit

## Acceptance notes

- Bought a Minor Health Potion from Pim: gold 75 to 65.
- Bought an Iron Axe from Lila: gold 65 to 20.
- Sold 5 logs to Lila at 3g each: gold 20 to 35. The save only had 3 logs, so 2 logs were added for the sell check.
- Reload kept gold 35, the potion, and the iron axe.

## Known bugs / limits

- Shop icons are still letters until Part B.
- No quests.

## Questions for Appa

- Please buy one potion from Pim and one iron tool from Lila.
- Does the shop stay clear of the inventory at the default window size?

## Notes for Appa

- Game language is English only.
- Theme is northern European mythology, not Cerrado.
- Yellow route line stays.
