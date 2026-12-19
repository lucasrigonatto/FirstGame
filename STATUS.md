# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 0 — scaffold and shared AI workflow**

Waiting for the user's next instruction. Do not start Prompt 2 / combat until the user says so.

## What was just done

- Created the public GitHub repository `FirstGame` as a temporary name.
- Confirmed the local Vite + TypeScript + Three.js project already existed; did not rescaffold over the playable town slice.
- Added shared collaboration files: `AGENTS.md`, `STATUS.md`, `PROMPTS.md`, `.muse/rules/game.mdc`.
- Updated `README.md` with the game concept and the Cursor + Appa workflow.
- The playable build already contains the Prompt 1 slice: isometric camera, Havenbrook, field, player movement, NPCs, and quest markers.

## What is next

Wait. The next phase starts only when the user says so.

Likely next gameplay phase, if requested: Prompt 2 combat and classes. See `HANDOFF.md`.

## Known bugs / limits

- Click-to-move uses local steering, not full pathfinding.
- Quest `!` markers are visual only.
- Mining rocks and the fishing pond are scenery only.
- Characters are capsule placeholders.
- Procedural canvas textures change on reload because they use `Math.random()`.
- No combat, inventory, skills, save, audio, or models yet.
- GitHub repo name `FirstGame` and working title `Lumenvale` are temporary.

## Questions for Appa

- None yet.

## Questions for the user

- When should the temporary repo name `FirstGame` and the working title `Lumenvale` be replaced?
- Confirm the Cerrado fantasy identity before the next visual phase: biome, town name, and creature names.

## Notes for Appa

- Local folder: `lumenvale`
- Remote name: `FirstGame`
- Default branch: `main`
- Read `AGENTS.md` before changing code.
- Read `HANDOFF.md` for the full Prompt 1 implementation snapshot.
