# Lumenvale economy

Sell price is 40% of the item value, minimum 1 gold. Gathering yields 10-20 per node.

## Buy and sell

| Item | Buy | Sell | Notes |
| --- | ---: | ---: | --- |
| Logs | — | 3 | Lila no longer sells logs. Chop them. |
| Plank | — | 6 | Crafted from 2 logs. |
| Copper Ore | 12 | 4 | Sold for enhancement. Buy-to-sell loses gold. |
| Lake Trout | 6 | 2 | |
| River Salmon | 8 | 3 | |
| Cooked Lake Trout | 10 | 4 | Cooking raises sell value by 2. |
| Cooked River Salmon | 12 | 4 | |
| Burnt Fish | — | 1 | |
| Wolf Pelt | — | 7 | |
| Wooden Sword | 50 | 20 | |
| Iron Sword | 120 | 48 | |
| Wooden Shield | 40 | 16 | Craft uses 3 planks. |
| Wooden Boomerang | 36 | 14 | |
| Bronze Axe | 25 | 10 | Chop tick 1.20s |
| Iron Axe | 45 | 18 | Chop tick 0.66s |
| Bronze Pickaxe | 25 | 10 | Mine tick 2.40s |
| Iron Pickaxe | 45 | 18 | Mine tick 1.32s |
| Fishing Rod | 20 | 8 | Bite wait 2-5s |
| Iron Fishing Rod | 40 | 16 | Bite wait 1.1-2.75s |
| Minor Health Potion | 10 | 4 | |
| Minor Mana Potion | 10 | 4 | |

## XP per action

| Action | XP |
| --- | --- |
| Chop one log | Woodcutting, see live tick |
| Mine one ore | Mining, see live tick |
| Catch one fish | Fishing 8 |
| Cook one fish | Cooking, see campfire path |
| Craft plank | Artisan 8 |
| Craft shield | Artisan 10 |
| Craft boomerang | Artisan 12 |
| Melee hit | Swordsman / Warrior on kill |
| Take a hit | Tank 3 |

Kill XP is granted on the killing blow path in `src/scene.ts`: slot 1 gives 10 combat XP plus 4 Warrior.

## Gold per hour estimates

These are field estimates, not measured stopwatch runs.

| Loop | Assumption | Gold/hour |
| --- | --- | ---: |
| Fishing, bronze rod | 12s per fish including walk, sell salmon 3 | ~900 |
| Chopping, bronze axe | 15 logs per node, 1.2s tick, 30s respawn, sell 3 | ~700 |
| Chopping, iron axe | same loop at 0.66s tick | ~950 |
| Mining, bronze pick | 15 ore, 2.4s tick, sell 4 | ~650 |
| Mining, iron pick | 1.32s tick | ~900 |
| Murklets | 3 gold + occasional potion, about 20s per kill | ~500 |
| Grey Wolves | 6 gold + pelt sell 7, slower and riskier | ~700 |
| Alpha Wolf | 12 gold + 2 pelts, one kill | burst, not a loop |

## Exploit checks

- Shop sell is always below shop buy, so buy-then-sell loses gold.
- Lila no longer sells logs or planks, so a craft loop cannot start from bought wood.
- Plank from 2 logs sells for 6, the same as selling the logs. Crafting wood is for recipes, not profit.
- Shield from 3 planks sells for 16. Bought planks would cost more than the shield sale.
- Cooked fish sells for only 1-2 gold more than raw fish.
- Enhancement consumes gold and ore. A failed +4 or +5 loses those materials and does not print gold.

## Enhancement

Torren can raise a weapon from +1 to +5. Success is 100% through +3, then 80% and 60%. Failure spends gold and ore only. The weapon is not destroyed. `src/enhance.ts` already stores costs and rates through +15.
