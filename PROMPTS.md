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

---

## Phase 2 — Pathfinding, character, skills HUD

Note: built A* click pathfinding, better hero/NPC placeholders, the skills design doc, and the read-only HUD shell.

```
Read STATUS.md and HANDOFF.md first. Git rules: pull --rebase before
starting; build, commit and push after this phase; update STATUS.md;
never force-push; one phase at a time, then stop and report.

This phase gives the game its face. Three parts, in this order.
Do not start combat/enemies yet — that is the next phase, and it
depends on the pathfinding you build here.

Part 1 — OSRS-style smart click pathfinding (the core fix)

Current steering (try direct, deflect by angles) is not acceptable.
Replace it with real grid pathfinding:

- Build a walkability grid over WORLD_BOUNDS, cell size 0.5 units,
from the existing obstacles (aabb + circle, inflated by player
radius 0.42). Static obstacles only for now; rebuild function must
exist so dynamic entities can be added later.
- A* search with octile heuristic, 8-direction movement, no corner
cutting through blocked diagonals.
- Path smoothing: string-pulling / line-of-sight shortcut so the
player walks in clean straight segments, not staircase steps.
- Click behavior like OSRS: click anywhere walkable and the player
takes the SHORTEST path there — around the fountain, out the
south gate, across the river ford, around trees and rocks.
- Click on a blocked cell (inside a building, in the river, on a
tree): path to the nearest walkable cell to the click instead of
failing or stopping at the wall.
- Click marker: keep the yellow ring at the final destination;
add a brief fading dot trail or line showing the planned path
for 0.6s so I can see the route chosen.
- WASD still overrides and cancels the path instantly.
- Performance: pathfinding a click across the whole map must feel
instant (<16ms). Precompute the grid once at boot.
- New file src/pathfinding.ts. player.ts consumes waypoints;
collision.ts stays as the safety net, not the navigator.

Acceptance tests (verify in browser, report each):
a) Spawn -> click south of the river, east side: player routes
through gate + ford, no wall-hugging, no stuck moments.
b) Click behind the inn from the plaza: shortest way around.
c) Click inside the river / inside a building: walks to nearest
reachable point and stops cleanly.
d) Click far corner of the field, then WASD mid-path: cancels.
e) Rapid clicking 10 different points: always repaths smoothly.

Part 2 — Character placeholder, better but still placeholder

No Tripo3D yet (models come later), but make the capsule read as
an RPG hero from the isometric camera:

- Proportions: head, torso with tunic color, belt, arms that swing
opposite to legs while walking, simple legs/boots, hair cap.
All procedural boxes/capsules, grouped in src/player.ts.
- Direction: smooth turning toward movement (lerp angle, not snap),
slight lean forward while running, idle breathing bob, stop
animation settles instead of freezing mid-swing.
- Ground shadow blob stays; add a soft selection ring under the
player (classic MMO) that pulses gently.
- Name tag: "Você" -> keep, but style it like the NPC tags with a
small level badge placeholder "Lv 1" beside it.
- Same treatment, lighter, for NPCs: arms + belt + distinct hat/
hood per role (elder hood, blacksmith apron color, guard helmet
color, innkeeper dress color). They stay still; just look alive.
Idle sway + occasional look-around rotation.

Part 3 — Skills design doc + HUD shell (no gameplay yet)

We design now, implement after combat. Create docs/SKILLS.md with
this design (expand it, keep it original, no copied names):

- Combat skills (hotbar 1-4): Power Slash (glowing arc, MU feel),
Fire Bolt (projectile), Heal, Aegis Wings (buff: wings + aura).
Each: mana cost, cooldown, unlock level, class affinity.
- Classes: Novice -> at level 5 choose Bladewarden (melee),
Runecaster (magic), or Pathfinder (ranged). Class changes
skill 1 and stat growth. Evolution at level 20 planned, not built.
- Life skills (OSRS-style, level by use): Mining, Fishing,
Cooking, Smithing. Each: XP curve, what it unlocks, where it
happens on the current map (ore rocks, pond, campfire, forge).
- Enhancement: weapons +0..+15, glow tiers white/blue/gold/red,
failure risk after +7 (design only).
- Cards: 1% monster drop, socket into weapon/armor (design only).
Then build ONLY the HUD shell in src/ui.ts + style.css:
- HP/MP orbs bottom-left/right (full, static values from a new
src/game-state.ts with level 1, XP 0, gold 0, class novice).
- XP bar bottom-center, hotbar 1-4 with icons (CSS/emoji-free,
simple shapes/letters), greyed with "Lv 5" lock on slots 2-4.
- Skills panel toggled with K: grid of the 5 life/combat skills
with level 1 and XP bar each, OSRS-style. Read-only for now.
- Minimap top-right: canvas 2D, town walls, river, pond, player
dot, NPC dots. Static shapes from world constants is fine.

Finish

- Prompt 1 checklist still passes. Build passes.
- Screenshot docs/screenshots/phase-2.png (player mid-path with
route line visible, HUD + minimap on screen).
- Update STATUS.md (phase, pathfinding notes, questions for Appa).
- Commit "feat: A* click pathfinding, hero placeholder, skills HUD shell"
and push. Report hash + acceptance test results. Stop.
```

