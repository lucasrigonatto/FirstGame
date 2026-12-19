# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 4 in progress — Part A combat visuals landed; Parts B-E still open**

Keep: yellow route line, no quests, no day/night, no sound, no multiplayer, English only.

## What was just done

- Part A: melee and skill attacks now have pooled VFX readable from the isometric camera.
- Melee and Power Slash show a swing arc. Power Slash also drops a ground ring.
- Flame Ritual shows a growing rune circle while casting, then a fire pillar, burst, and scorch mark.
- Ember Dart flies from the hero to the target. Binding Roots rise around the target for the snare.
- Murklet hits lunge and splat, and the hero gets a short red vignette.
- Screenshot: `docs/screenshots/phase-4-combat.png` (Power Slash arc on top, Flame Ritual pillar below).

## Part commits

- Phase 3 H `1b76071` cleanup
- Phase 4 A this commit

## Acceptance notes

- Power Slash arc and ground ring were visible in a real browser screenshot.
- Flame Ritual fire pillar was visible in a real browser screenshot. The rune circle is drawn during the 2s cast; the automated screenshot often landed after the cast, on the pillar.
- Ember Dart, Binding Roots, and the Murklet vignette are wired, but were not each captured as separate screenshots in this pass.

## Known bugs / limits

- The automated browser is slow, so short effects can finish before a screenshot lands.
- Fishing, workshop timing, and equipment are still Phase 3 behavior until later Part commits.
- No quests.

## Questions for Appa

- Please review `docs/screenshots/phase-4-combat.png`.
- Can you see the Power Slash arc and the Flame Ritual pillar at the default zoom?

## Notes for Appa

- Game language is English only.
- Theme is northern European mythology, not Cerrado.
- Yellow route line stays.
