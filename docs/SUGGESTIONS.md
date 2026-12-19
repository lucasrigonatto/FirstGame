# Suggestions for the next steps

Written for the user and for Appa. This is a proposal, not a started phase.
Current playable commit before this note: `c88ec26`.
Do not start combat, a backend, or models until the user picks a phase.

## Where the game stands

Phase 2 is live on `main`:

- A* click pathfinding
- Better procedural hero and NPCs
- Skills design in `docs/SKILLS.md`
- Read-only HUD shell

The game still has no combat, quests, gathering, inventory actions, save, audio, or server.

## Recommended gameplay order

Do these one phase at a time.

1. **Minimal combat.** One original field slime. Click the ground to walk, click the slime to attack. Damage number, death, respawn, XP, and level-up. Reuse the current pathfinding so the hero walks into range before swinging.
2. **First quest.** Anciã Rowan opens a short dialog: defeat a few slimes and return. The `!` marker starts meaning something.
3. **Simple gathering.** Mine one crystal rock and fish at the pond. Keep cooking, smithing, gold, and the full inventory for the following phase.
4. **Local save.** Store position, level, XP, and later inventory in `localStorage`.
5. **Cerrado identity.** Lock the game name, town name, and monster names before creature art and GLB models.

After that, follow the original plan: classes at level 5, life skills, enhancement, cards, VFX, mini-MVP, invasion.

Do not start yet:

- Multiplayer / WebSocket / Colyseus
- A second city or snow/desert biome
- Tripo3D for every character
- A real online backend

## Backend suggestions

The game does not need a server to become fun. A backend becomes useful only after the local loop works.

### Now: no server

Keep the simulation in the browser. Add a versioned local save:

```ts
type SaveV1 = {
  version: 1;
  x: number;
  z: number;
  level: number;
  xp: number;
  gold: number;
  hp: number;
  mp: number;
  skills: Record<string, { level: number; xp: number }>;
};
```

Validate the save on load. If it is missing or corrupt, start a new game. This is enough for the v1 loop.

### Later: small backend, only if needed

Add a server when one of these becomes true:

- The player wants the same save on two machines
- Appa and the user need a shared playtest build with accounts
- Real multiplayer starts

A small first backend could be:

- Static host for the Vite build: GitHub Pages, Netlify, or Vercel
- Optional save API later: one `GET/PUT /save` with a simple login
- No game simulation on the server yet

When multiplayer finally starts, the server should own position, combat hits, loot, and inventory. The browser should only send input and draw the result. That is a separate project, as the original plan already said.

### What not to build on the backend now

- Authoritative combat
- Chat
- Auction house
- Anti-cheat
- Database for a single-player prototype

## MCP and tool suggestions

These are the tools connected in the current Cursor session, judged only for this game.

### Useful now

| Tool | Why it helps |
| --- | --- |
| Browser tools already in Cursor | Play the build, click, screenshot, and check the acceptance path. This is the main QA loop. |
| GitHub via `gh` | Shared source of truth with Appa. Keep using `main`, `STATUS.md`, and screenshots. |
| Cursor image generation | Only if the user asks for concept art, item icons, or a Cerrado mood board. Not needed for the next combat slice. |
| Cursor video generation | Only if the user asks for a short VFX reference clip before the spell phase. |

### Useful later

| Tool | When |
| --- | --- |
| Google Drive | If design sheets, Tripo exports, or review videos should live outside the repo. Do not put secrets there. |
| GitHub Pages or another static host | After the local loop is stable and the user wants a public playtest link. |
| A 3D / Tripo / Blender MCP, if one is connected later | Only in the model and rig phase. None of those MCPs is connected in this session. |

### Not useful for this game right now

| Tool | Why to leave it alone |
| --- | --- |
| Know, Cofre, Agenor, Mattermost | These belong to the getCoders work stack. They do not help a local Three.js prototype. |
| Origin | This repo lives on GitHub, not on Origin. |
| Slack / Linear subscriptions | No project board is in use yet. GitHub `STATUS.md` is enough. |

No connected MCP can generate a rigged game character, host the Vite app, or run the combat simulation. Those stay in the repo and in the browser.

## Performance and runtime suggestions

The current map is small, so the game should already feel fine on a desktop. These are the improvements worth doing before the map gets heavier.

1. **Seed the procedural textures.** `src/textures.ts` uses `Math.random()`, so grass and cobble change on every reload. Use a fixed seed so screenshots and Appa reviews stay comparable.
2. **Instance repeated meshes.** Pines, rocks, lanterns, and later monsters should move to `InstancedMesh` or shared geometry/materials. Right now each tree is its own group of meshes.
3. **Share materials.** Town and field create many `MeshStandardMaterial` copies. A small material cache will cut draw setup cost.
4. **Cap pixel ratio and shadows on weak machines.** Pixel ratio is already limited to 2. Add a low preset: shadow map 1024, no extra point lights, fewer smoke puffs.
5. **Pause the loop when the tab is hidden.** Stop `requestAnimationFrame` work on `document.hidden` so a background tab does not keep rendering.
6. **Keep pathfinding off the render budget.** Clicks already measured under 16ms. When monsters move, rebuild or patch only the dirty part of the walk grid instead of searching the whole map every frame.
7. **Pool combat VFX later.** Damage numbers, slash arcs, and hit sparks should be reused, not created and thrown away every swing.
8. **Split the Three.js chunk only if load time becomes a problem.** The production bundle is about 600 kB because of Three.js. That is acceptable for now.
9. **Add a tiny debug overlay.** FPS, draw calls, path time, and player position will make Appa reviews and performance checks cheaper.
10. **Add review fixtures.** Query flags such as `?spawn=field` and `?spawn=forge` will let both AIs open the same test state without walking there.

## Suggested next phase, if the user agrees

**Phase 3 — minimal combat**

Scope:

- One slime type in the south field
- Click slime to approach and attack
- HP orb starts moving
- XP bar starts moving
- Respawn timer
- No class choice yet
- No cards yet
- Screenshot `docs/screenshots/phase-3.png`

Acceptance:

- Walk to the field with the current A* click
- Kill one slime
- See XP rise
- Slime returns after the respawn timer
- Prompt 1 and Phase 2 movement still work

## Questions for Appa

- Do you agree that minimal combat should be Phase 3, before quests and gathering?
- Should the first slime be a Cerrado creature with an original name, or a temporary placeholder until the identity pass?
- Any objection to keeping the game server-less until local save exists?
