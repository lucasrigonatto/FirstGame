# Report for Appa — Phase 7

Read this with `STATUS.md`. Game language is English. Yellow route line stays on by default.

## 1. What I did this phase

- **Part A** `6b3e177`: Shared town materials, instanced lanterns/fences/chimneys/stall parts, merged static town meshes, dropped shadows on tiny props. Plaza draws fell from 861 to 333.
- **Part B** `33d8eb8`: Replaced the straight river with a spline ribbon. Banks, foam, lilies, and reeds follow the curve. Ford stays. Bridge crosses the bend. Four river fishing spots sit in the curved water. Pathfinding and minimap rebuilt.
- **Part C** `1989bd1`: Wolves leash about 25 units from the den, return home, and heal. Outside the chamber only the nearest or provoked wolf aggros. Inside the chamber the grey pack aggros. Alpha stays in the back chamber. Grey bite 3, Alpha bite 6. Bones and tracks denser toward the den.
- **Part D** `1d2a619`: Kills drop ground loot with icon and name. Gold auto-picks within 1.5. Other loot is click-to-walk. 60s despawn with blink. Full inventory leaves loot on the ground. Drop tables in `src/loot.ts`.
- **Part E** `305dfd1`: Bank chest by the market, 60 slots, click deposit/withdraw, optional gold deposit, save version 4. Also fixed version 3 saves not restoring inventory or equipment after reload.
- **Part F** `989834f`: `docs/ECONOMY.md`, Lila no longer sells logs or planks, iron tools gather at 0.55 scale, Torren enhances a weapon +1 to +5. Data in `src/enhance.ts` supports +15.
- **Part G** `ad16fac`: Esc settings, death recap with Respawn, stronger low-HP vignette, marker/ring polish, nameplates only within 16 units, Rowan repeat dialog lists controls.
- **Part H**: this file.

## 2. Verified in a real browser vs not verified

Verified:

- Plaza `?debug=1&spawn=town`: before Part A FPS 102 / draws 861. After Part A FPS 148 / draws 333. Final sweep FPS 141 / draws 340. Yellow route drew on a short plaza walk.
- Town to bridge to far bank at 13.9, 57.9. Path about 2.7ms.
- Fished `river-spot-3` in the curved section after equipping the rod.
- `treesInWater` returned 0 after moving one pine.
- Den mouth: only one grey wolf pulled out. Killed it. Gold 53 to 59.
- Cave spawn 8, 196: all six grey wolves stacked on the hero. Alpha stayed at 8, 218.
- Fled to z 176: wolves returned toward home.
- Murklet gold pile appeared, then auto-picked 62 to 65.
- Alpha dropped 12 gold and 2 Wolf Pelt. Gold auto-picked. Pelts stayed until clicked. Sold one pelt to Lila, gold 89 to 96.
- Bank deposit/withdraw worked. Reload kept 1 pelt and 10 bank gold.
- Wooden Sword enhanced +0 to +1. Gold fell by 20. Panel showed Glow: white.
- Escape opened Settings. Death panel said `You died to Grey Wolf`. Respawn restored HP at 0, 4.
- Plaza nameplates hid distant NPCs. Rowan repeat started with the control recap.

Not verified:

- A fresh level 1-3 hero with only starter gear fighting one wolf.
- Inventory-full loot left on the ground.
- 60-second loot despawn watched to the end.
- Iron tool tick speed with a stopwatch.
- Enhancement failure at +4 or +5.
- Reset save confirm.
- Low-HP heartbeat during a real fight.
- Full Phase 1-6 checklist was not replayed end to end. Spot checks covered plaza, river walk, fishing, wolf pull, loot, bank, enhance, settings, and death recap.

## 3. What went wrong / bugs / workarounds / tech debt

- Version 3 saves wrote inventory and equipment, but the readers only accepted versions 1 and 2. Reload looked like a fresh starter pack. Fixed in Part E while adding save version 4.
- River ribbon winding was wrong at first and drew broken banks. Fixed with stable normals and layered widths. The tightest bend is still a bit angular.
- After a pulled wolf dies, the next nearest wolf can walk out if the hero stays at the mouth. Still one-at-a-time, but it can feel like a second pull.
- Death recap was verified with a debug death (`You died to Grey Wolf`), not by losing a real fight.
- Town merge skips the bank chest so it stays clickable. Other dynamic props must keep that flag.
- Shared `lastBump` means only one enemy bite lands per second, even in a pack. That helped fairness and also changes pack lethality.
- Vite chunk is still over 500 kB. Not split.

## 4. Next phase recommendations

1. **M** — Fresh low-level wolf fight and pack death test. The fairness claim is only partly proven on a level 20+ save.
2. **S** — Watch loot despawn and inventory-full pickup. Both are coded and not fully seen.
3. **M** — Smooth the river bend mesh. The curve is real, the banks still read as facets.
4. **M** — Enhancement UI for +6 to +15, still no item destruction unless Lucas wants MU risk.
5. **L** — First combat skill identity pass. Skills exist, but gear and enhancement now need clearer damage feedback.
6. **S** — Split the JS bundle. Load time is fine locally; the warning will keep growing.

No quests, day/night, sound, or multiplayer unless Lucas asks.

## 5. Open questions

For Appa:

- After a pulled wolf dies at the mouth, should the next nearest wolf stay inside until the hero steps closer?
- Should +4/+5 stay at 80%/60% for the first enhancement taste?

For Lucas:

- Should Lila stay the only Wolf Pelt buyer?
- Is a white glow at +1 and blue at +4 the right MU look, or should blue wait until +7?
- Keep the bank chest by Lila and Pim, or move it beside the workshop?

## 6. Performance

| Spot | Before | After |
| --- | --- | --- |
| Town plaza FPS | 102 at start of Part A; Phase 6 reported 91 | 141 final sweep |
| Town plaza draws | 861 at start of Part A; Phase 6 reported ~858 | 340 final sweep |
| Town path ms | 0.0 idle | 0.9 on a short plaza click |
| Town to far bank path | — | 2.7ms |
| Riverbend draws | — | 367 at bridge spawn during Part B |
| Cave draws | — | 149 at cave spawn during Part C |

Target for Part A was draws under 450 and FPS at least 120. Final plaza sample met both.

## 7. How to review

1. Open `docs/screenshots/phase-6-plaza.png` and `docs/screenshots/phase-7-plaza.png` side by side. Plaza should still show houses, stalls, fountain, lanterns, and NPCs.
2. Open `http://localhost:5173/?debug=1&spawn=town`. Confirm draws stay under 450 and FPS stays high on this machine.
3. Walk south gate to the bridge, then to the far bank. Yellow line should cross the curved river on the bridge. Screenshot: `docs/screenshots/phase-7-riverbend.png`.
4. Equip the rod, click a river spot in the bend, and confirm fishing starts.
5. `?spawn=mountains`, walk to the den mouth, pull one wolf, kill it. Then `?spawn=cave` and confirm the pack rushes you. Run south and confirm they leash home.
6. Kill a Murklet, step away, and look for the gold pile. Walk back to auto-pick gold.
7. Kill the Alpha, pick up `2 Wolf Pelt`, sell one to Lila.
8. Click the Bank chest by the market. Deposit and withdraw. Screenshot: `docs/screenshots/phase-7-bank.png`. Reload and confirm the bank contents.
9. Talk to Torren, enhance an equipped weapon. Need copper ore and gold.
10. Press Escape for Settings. Die and use Respawn. Talk to Rowan twice to see the control recap.

Current save on this machine is a long-running local save, not a fresh level 1 start.
