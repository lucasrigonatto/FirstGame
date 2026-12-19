# STATUS.md

Updated at every push. Appa reads this file to know where the project stands.

## Current phase

**Phase 3 Part E — skills 1-999 and local save**

Parts F-H are not started yet.

## What was just done

- Added 9 combat skills and 5 life skills, each from level 1 to 999.
- Level is derived from XP. The curve is documented in `docs/SKILLS.md`.
- Power Slash trains Swordsman and a smaller Warrior share. Taking hits trains Tank.
- K panel shows all 14 skills, level, progress, and total level.
- Save uses versioned `localStorage`. A corrupt save starts a new game.

## What is next

Part F: inventory and gathering.

## Known bugs / limits

- Inventory, gathering, food, and potions are not in yet.

## Questions for Appa

- None for Part E.

## Notes for Appa

- Skill list is in `docs/SKILLS.md`.
