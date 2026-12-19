# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 6 complete — map expansion, Havenbrook growth, roads, river, forest, wolf den**

Stopped here. No quests, no day/night, no sound, no multiplayer, no new regions beyond this.

## What was just done

- Part J: walked and screenshotted the plaza, market, west gate, cliff, bridge, riverbend, east forest, standing stones, mountain path, cave entrance, wolf den, and windmill.
- Rechecked shops, dialog, Murklet combat, wolf combat, fishing, oak chopping, mining, workshop crafting, and equipment.
- Cave save reload restored position 8, 196.

## Part commits

- Phase 6 A `b4e70cc` map foundation
- Phase 6 B `66d3d78` town
- Phase 6 C `287a8d8` walls and west gate
- Phase 6 D `43b5e15` roads and bridge
- Phase 6 E `7a65130` river
- Phase 6 F `807a70a` forest
- Phase 6 G `f864063` mountains and wolves
- Phase 6 H `8061060` critters and landmarks
- Phase 6 I `c9baeee` sleeping and save migration
- Phase 6 J this commit

## Performance

- Before expansion, town: FPS 148, draws 459, path 3.7ms.
- After expansion, town plaza: FPS 91, draws 858.
- Town later in the sweep: FPS 101-122, draws 733-811.
- East forest: FPS 165, draws 243.
- Cave: FPS 154, draws 180.
- Windmill: FPS 164, draws 74.
- Far-corner path after expansion stayed under 16ms.
- Map area before: 17136. After: 136800, about 8x.

## Acceptance notes

- Yellow route line still drew during walks.
- Lila dialog opened and shop text appeared.
- Murklet kill raised gold from 50 to 53.
- Grey Wolf kill raised gold from 44 to 50.
- Pond fishing started after the rod was equipped.
- Mining at the west cliff produced copper ore.
- Workshop x5 used logs and produced planks.
- Equipment panel opened and showed Damage 5.
- Hotbar slot 5 used a potion and raised HP from 44 to 48.
- Screenshots: `docs/screenshots/phase-6-plaza.png`, `phase-6-market.png`, `phase-6-west-gate.png`, `phase-6-cliff.png`, `phase-6-bridge.png`, `phase-6-riverbend.png`, `phase-6-forest.png`, `phase-6-stones.png`, `phase-6-mountain-path.png`, `phase-6-cave-entrance.png`, `phase-6-cave.png`, `phase-6-windmill.png`, `phase-6-fishing.png`.

## Not verified in a real browser

- Wolf Pelt sell to Lila was not clicked through the shop sell tab.
- Alpha Wolf kill drops were not collected.
- River bend is a zone name and a watchtower landmark. The river mesh itself is still a straight channel.
- Town draw calls rose from 459 to about 800. FPS stayed above 60 in the later town samples, with one automated sample at 51.

## Known bugs / limits

- A low-level hero can die quickly inside the wolf pack.
- No quests.

## Questions for Appa

- Please walk from the south gate to the wolf den. Does the mountain path and cave read clearly?

## Notes for Appa

- Game language is English only.
- Yellow route line stays.
- Phase 6 stops here.
