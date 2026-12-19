# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 5 complete — shops, icons, combat feedback, tooltips, polish, fishing, trees, workshop, equipment**

Stopped here. Next phase is map expansion. Do not start it.
Keep: yellow route line, no quests, no day/night, no sound, no multiplayer, no new monsters.

## What was just done

- Part I: equipment panel uses a body silhouette, with tool slots in a row below and stats beside it.
- Hotbar slots 5-8 accept food and potions. Click a slot, then click the item. Keys or clicks use the item.
- Slot counts grey out at zero, and assignments survive reload.

## Part commits

- Phase 5 A `37cade2` shops
- Phase 5 B `37a58ad` icons
- Phase 5 C `b240b9f` Murklet claws
- Phase 5 D `fe01b6f` tooltips
- Phase 5 E `94417be` graphics
- Phase 5 F `4779d2c` fishing
- Phase 5 G `dadcc22` trees and cliff
- Phase 5 H `1733633` workshop
- Phase 5 I this commit

## Acceptance notes

- Bought a potion from Pim, an iron axe from Lila, and sold 5 logs. Gold math held and the save kept the result.
- Inventory and shop screenshots show procedural icons.
- Murklet hits showed red claws and a red damage number. A killing blow left a flattened Murklet before loot.
- Power Slash and potion tooltips showed the requested fields.
- Walking away from fishing hid the rod and line. A pond spot relocated inside the pond.
- No trees remained in water. The west cliff spawned at `-38.5, 62`, and the old east site was open grass.
- Workshop and inventory opened together. Craft x5 queued planks and the toast read `+1 Plank`.
- Slot 5 potion raised HP from 84 to 96. Slot 6 cooked trout raised HP from 80 to 83 on the first heal tick.
- Click pathfinding still ran, and the yellow route line still drew.
- Screenshots: `docs/screenshots/phase-5-shop.png`, `phase-5-equipment.png`, `phase-5-fishing.png`.

## Not verified in a real browser

- Murklet respawn fade-in was not caught in a screenshot.
- The 30s tree regrow was not watched to completion.
- World tooltips were wired, but the automated pointer did not stay still long enough to confirm a node tip on screen.
- Drag-assign onto slots 5-8 was not tested. Click-assign was tested.
- Eyes are present but small at the default camera distance.

## Known bugs / limits

- Skill damage does not yet scale with level.
- Ammo can be equipped, but throwing knives are not a separate auto-attack.
- No quests.

## Questions for Appa

- Please open Gear with C and assign a potion to slot 5.
- Does the silhouette layout read clearly at your window size?

## Notes for Appa

- Game language is English only.
- Theme is northern European mythology, not Cerrado.
- Yellow route line stays.
- Next phase is map expansion. It was not started.
