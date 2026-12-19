# PROMPTS.md

Prompts that produced good results. Saved verbatim, with a one-line note.

---

## Prompt 1 — World and town

Note: built the playable isometric town, field, camera, player movement, and NPCs.

```
Build an isometric browser ARPG in Three.js + TypeScript inspired
by classic MMOs (MU Online, Ragnarok Online, Old School RuneScape),
original art direction: bright, colorful, cozy fantasy.
Orthographic camera, 45-degree yaw, smooth follow, zoom on wheel.
Scene: a small starter town — cobblestone plaza, fountain, market
stalls with striped awnings, an inn, a blacksmith forge with smoke,
NPCs standing with floating name tags and '!' quest markers.
Outside the gate: green field, dirt path, river, pine trees,
rocks (mining nodes), a fishing pond with ripples.
Player: capsule placeholder, WASD + click-to-move, name tag above
head. Modular code: src/scene.ts, src/town.ts, src/field.ts,
src/player.ts, src/npc.ts. Everything procedural, no assets yet.
```

---

## GitHub workflow with Appa

Note: created the shared Cursor + Appa workflow, temporary public repo `FirstGame`, and collaboration files.

```
You are building my browser ARPG with me and with Appa, my other AI
assistant, who works from a separate machine. GitHub is our shared
workspace and the single source of truth. Follow these rules for the
whole project:

Git sync rules (non-negotiable)

1. Before starting any task: git pull --rebase on main. If there
are new commits from Appa, read them (git log / git show) and
summarize what changed before writing code.
2. After finishing each phase or meaningful change:
3.
  - Run the build (npm run build) and fix errors first.
  - git add -A, commit with a clear message in English
(e.g. "feat: starter town plaza and NPC quest markers"),
then git push to origin main immediately.
  - Never end a session with uncommitted or unpushed work.
4. Never force-push. Never rewrite history. If push is rejected,
git pull --rebase, resolve conflicts keeping both intents when
possible, rebuild, then push again. If a conflict is ambiguous,
stop and ask me.
5. One phase at a time. Do not start the next phase until I say so,
even if the current one finished early. Push, report, wait.

Shared files (create them now, keep them updated)

- AGENTS.md — project rules both AIs must follow: stack
(Vite + TypeScript + Three.js), game concept (MU + Ragnarok +
OSRS inspired, original Cerrado fantasy identity), code style,
modular file layout, and these git rules.
- STATUS.md — updated at every push: current phase, what was just
done, what is next, known bugs, and questions for Appa or for me.
Appa reads this file to know where the project stands.
- PROMPTS.md — every prompt that produced good results, saved
verbatim with a one-line note on what it built.
- .muse/rules/game.mdc — mirror of AGENTS.md so you always
load the rules automatically.

Communication protocol with Appa

- Appa cannot talk to you directly; I carry messages between you.
- When you need a design decision, art reference, or review, write
the question in STATUS.md under "Questions for Appa" and tell me.
- When Appa sends instructions through me, treat them as project
decisions from the team, implement them, and note in STATUS.md
that they came from Appa.
- Screenshots: when a phase changes visuals, save a screenshot to
docs/screenshots/phase-N.png and commit it, so Appa can review
the result from GitHub.

First task (do only this now)

1. Ask me for the GitHub repository URL if the remote is not set.
2. Scaffold the project: Vite + TypeScript + Three.js.
3. Create AGENTS.md, STATUS.md, PROMPTS.md, .muse/rules/game.mdc
with the rules above, and a README.md describing the game concept.
4. Build, commit "chore: scaffold project and shared AI workflow",
push to origin main.
5. Report: repo URL, commit hash, and confirm STATUS.md is live.
Then stop and wait for my next instruction.
```
