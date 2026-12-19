# AGENTS.md

Shared rules for every AI working on this project, including Cursor and Appa.
GitHub is the shared workspace and the single source of truth.

## Stack

- Vite
- TypeScript
- Three.js
- Browser ARPG, no native client

## Game concept

Isometric browser ARPG inspired by MU Online, Ragnarok Online, and Old School RuneScape.

The identity must stay original: **northern European mythology**, inspired by the feel of epic dragon-rider and fellowship fantasy. Do not copy names, maps, monsters, items, UI, or art from those works or from MU, Ragnarok, or OSRS. The game is 100% English. No quests, multiplayer, day/night cycle, or ambient sound until the owner asks.

Working title in the current build: **Lumenvale**. Starter town: **Havenbrook**.
The GitHub repository is temporarily named **FirstGame**. The project name will change when the real title is chosen.

Intended mix, translated into mechanics:

- MU: visible wings/auras, items `+0..+15` with growing glow, invasion waves, party buffs, fast high damage, prestige/resets
- Ragnarok: class evolution, monster cards socketed into gear, towns with NPCs and shops, rare MVP with a map announcement, bright cozy visuals
- OSRS: separate skills that rise by use, gathering nodes, item economy, short quests, simple satisfying grind

Art direction: bright, colorful, cozy fantasy. Current slice is procedural. No copied assets.

## Code style

- Keep simulation state separate from rendering.
- Prefer small modules over growing `src/scene.ts`.
- Use `.ts` extensions in local imports.
- Do not use TypeScript `enum`; this repo uses `erasableSyntaxOnly`.
- Use `import type` for type-only imports.
- Keep the playable world on one plane (`Y = 0`) unless a later phase explicitly changes level design.
- Damage and rewards come from simulation events. Visuals consume those events.
- Do not add multiplayer, a second city, or a full asset pipeline until the current phase is accepted.

## Modular file layout

Current files:

- `src/main.ts` — bootstrap
- `src/scene.ts` — renderer, camera, lights, input, loop
- `src/world.ts` — shared constants and types
- `src/collision.ts` — XZ collision
- `src/player.ts` — player placeholder and movement
- `src/npc.ts` — NPC placeholders
- `src/nametag.ts` — floating names and quest markers
- `src/town.ts` — starter town
- `src/field.ts` — field, river, pond, trees, rocks
- `src/textures.ts` — procedural canvas textures
- `src/pathfinding.ts` — walk grid and A* click paths
- `src/game-state.ts` — level, XP, gold, HP/MP, skill levels
- `src/ui.ts` — HUD shell, skills panel, minimap
- `src/style.css` — HUD and name tags
- `docs/SKILLS.md` — skill, class, enhancement, and card design

When combat, inventory, quests, or skills land, add new modules instead of stuffing them into `scene.ts`.

Shared collaboration files:

- `AGENTS.md` — these rules
- `STATUS.md` — current phase, done, next, bugs, questions
- `PROMPTS.md` — prompts that produced good results
- `.muse/rules/game.mdc` — mirror of this file
- `HANDOFF.md` — detailed implementation snapshot

## Git sync rules (non-negotiable)

1. Before starting any task: `git pull --rebase` on `main`. If there are new commits from Appa, read them (`git log` / `git show`) and summarize what changed before writing code.
2. After finishing each phase or meaningful change:
   - Run the build (`npm run build`) and fix errors first.
   - `git add -A`, commit with a clear message in English (e.g. `feat: starter town plaza and NPC quest markers`), then `git push` to `origin main` immediately.
   - Never end a session with uncommitted or unpushed work.
3. Never force-push. Never rewrite history. If push is rejected, `git pull --rebase`, resolve conflicts keeping both intents when possible, rebuild, then push again. If a conflict is ambiguous, stop and ask the user.
4. One phase at a time. Do not start the next phase until the user says so, even if the current one finished early. Push, report, wait.

## Communication protocol with Appa

- Appa cannot talk to Cursor directly. The user carries messages between them.
- When a design decision, art reference, or review is needed, write the question in `STATUS.md` under **Questions for Appa** and tell the user.
- When Appa sends instructions through the user, treat them as project decisions from the team, implement them, and note in `STATUS.md` that they came from Appa.
- Screenshots: when a phase changes visuals, save a screenshot to `docs/screenshots/phase-N.png` and commit it, so Appa can review the result from GitHub.

## Current phase gate

Do only the phase the user asked for. After push, report and wait.
