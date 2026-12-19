# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 3 complete — targeting, dialog, combat, HUD, skills, gathering, food, cleanup**

Stopped here. No quests, no day/night, no sound, no multiplayer, no new regions.

## What was just done

- Part H: seeded procedural textures, paused the render loop while the tab is hidden, added `?debug=1`, and added spawn fixtures `?spawn=field|forge|pond|cliff`.
- Screenshot: `docs/screenshots/phase-3.png`.

## Part commits

- A `04ff15c` targeting and English strings
- B `64487e9` NPC dialog and tutorial
- C `48701f1` Murklet combat and hotbar skills
- D `ab16be4` vitals HUD
- E `281bad1` skills 1-999 and save
- F `2ed53ec` inventory and gathering
- G `6cdbd40` food and potions
- H this cleanup commit

## Acceptance notes

- Rowan dialog opened after pathing; the `!` marker left after the tutorial.
- Guard Bren dialog opened. NPCs are not attackable.
- Clicking a Murklet selected it and auto-attack reduced its HP, then a kill granted 3 gold.
- Flame Ritual / Ember Dart / Binding Roots are wired to the Part A targeting rules. Full skill combat was not re-timed in the throttled test browser.
- HUD vitals panel is bottom-left. Target frame shows the current target.
- K panel lists 14 skills.
- Chopping a pine produced logs.
- Inventory is 5x6. A potion was consumed on click.
- `?spawn=field` starts at `0, 30`. `?debug=1` shows FPS, draws, path time, and position.

## Known bugs / limits

- The automated browser ran slowly, so some timed checks needed long waits.
- Fishing spot movement, cliff mining, campfire cooking, and food buffs are implemented but were not all re-run end to end in this last pass.
- Smithing and enhancement remain design-only.
- No quests.

## Questions for Appa

- Please review `docs/screenshots/phase-3.png`.
- Which acceptance item should be rechecked first on a normal desktop browser?

## Notes for Appa

- Game language is English only.
- Theme is northern European mythology, not Cerrado.
- Yellow route line stays.
