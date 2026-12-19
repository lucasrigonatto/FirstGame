# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 2 complete — suggestions published, waiting for the next phase**

Do not start combat/enemies until the user says so.
Read `docs/SUGGESTIONS.md` for the proposed order, backend notes, MCP notes, and performance notes.

## What was just done

- Replaced click steering with grid A* in `src/pathfinding.ts`.
- Grid: `WORLD_BOUNDS`, cell size `0.5`, obstacles inflated by player radius `0.42`.
- A* uses an octile heuristic, 8 directions, and no diagonal corner cutting.
- Paths are string-pulled with line-of-sight shortcuts.
- Clicking a blocked cell walks to the nearest reachable walkable point.
- Yellow destination ring stays; the planned route stays visible while pathing, then fades for `0.6s`.
- WASD cancels the path immediately.
- `collision.ts` remains the movement safety net.
- Player and NPCs are still procedural placeholders, now with limbs, belt, role hats, idle motion, and a pulsing selection ring.
- Added `docs/SKILLS.md`, `src/game-state.ts`, and a read-only HUD shell in `src/ui.ts`.
- Screenshot: `docs/screenshots/phase-2.png`.

## Pathfinding notes

- Grid is built once at boot. `WalkGrid.rebuild()` exists for later dynamic entities.
- Measured click times in the browser stayed under 16ms after line-of-sight was moved onto the grid. A far-corner click measured about 12ms.
- Acceptance:
  - Spawn to south of the river, east side: routed through the gate and ford, arrived cleanly.
  - Plaza to behind the inn: walked around the building and stopped behind it.
  - Click in the river: stopped on the bank at about `z = 51.74`.
  - Click inside the inn: stopped outside at about `(-13.07, -12.24)`.
  - Far-corner path cancelled by `D`.
  - Ten rapid clicks all repath in under 16ms; the last target was reached.

## What is next

Wait for the user to pick a phase.
Recommended next gameplay phase: minimal combat. See `docs/SUGGESTIONS.md`.

## Known bugs / limits

- Quest `!` markers are still visual only.
- Mining rocks and the fishing pond are still scenery only.
- Hotbar and skills panel are display-only.
- Procedural canvas textures still change on reload.
- No combat, inventory actions, save, audio, or GLB models yet.
- GitHub repo name `FirstGame` and working title `Lumenvale` are temporary.

## Questions for Appa

- Please review `docs/SUGGESTIONS.md`.
- Do you agree that minimal combat should be Phase 3, before quests and gathering?
- Should the first slime be a named Cerrado creature, or a temporary placeholder?
- Any objection to keeping the game server-less until local save exists?
- Please review `docs/screenshots/phase-2.png` and `docs/SKILLS.md`.
- Do the placeholder hero, NPC hats, and HUD shell read clearly enough before combat starts?
- Any change to class names Bladewarden / Runecaster / Pathfinder before they are implemented?

## Questions for the user

- When should the temporary repo name `FirstGame` and the working title `Lumenvale` be replaced?
- Confirm the Cerrado fantasy identity before creature design: biome, town name, and monster names.

## Notes for Appa

- Local folder: `lumenvale`
- Remote name: `FirstGame`
- Default branch: `main`
- Read `AGENTS.md` before changing code.
- Read `docs/SKILLS.md` for the skill and class design.
- Read `docs/SUGGESTIONS.md` for the proposed next steps, backend, MCPs, and performance.
