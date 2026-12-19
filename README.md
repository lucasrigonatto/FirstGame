# FirstGame

Temporary repository name for an original isometric browser ARPG.
The current working title in the build is **Lumenvale**. The starter town is **Havenbrook**.
The long-term identity is **Cerrado fantasy**, inspired by MU Online, Ragnarok Online, and Old School RuneScape, without copying their names, maps, monsters, or art.

GitHub is the shared workspace for the user, Cursor, and Appa.

## Concept

- Bright, colorful, cozy fantasy
- Living starter town with NPCs
- Field gathering and combat
- Class growth, cards, item glow, and skill-by-use progression

Current playable slice: click-to-move with A* pathfinding around Havenbrook and the southern field. Combat and economy are not in yet.

## Play

```bash
npm install
npm run dev
```

WASD or click the ground to move. Mouse wheel zooms. `K` opens the skills panel.

## Shared AI files

- `AGENTS.md` — rules both AIs must follow
- `STATUS.md` — current phase, next step, bugs, questions
- `PROMPTS.md` — prompts that produced good results
- `HANDOFF.md` — detailed implementation snapshot
- `docs/SUGGESTIONS.md` — proposed next steps, backend, MCPs, and performance
- `.muse/rules/game.mdc` — same rules, loaded automatically

## Collaboration

1. `git pull --rebase` on `main` before starting.
2. Build, commit, and push to `origin main` after each phase.
3. One phase at a time. Wait for the user before starting the next one.
