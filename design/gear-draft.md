# The gear list (gear step, half B): draft for approval

Claude's draft, 25-26 November 2026. **Approved by the user on 26
November 2026 ("Approve, even out drops")**, with one change: the drop
chance in section 6 is scaled by tier so each tier gives about 12 drops,
instead of a flat 5%. It
follows the user's picks (notes, "The gear step"): tiers every 5 levels,
not guaranteed; good gear in shops, hidden until you're of its level,
with short stock at higher tiers; better gear from drops and quests;
mastercrafted armour and jewellery carrying stat bonuses that grow with
tier (+1 at 10-15, +2 at 20-30, +3 at 35-40); rare and unique items with
bigger bonuses and, for weapons from level 15, effects; armour limited by
class; a tier's weapon, and its chest piece, each costing about an hour
of hunting. Every name and number is a draft for the user to change.

Measured with `node sim/gear.js` and `node sim/gear-tables.js`.

## 1. Tiers and their names

Eight tiers, at item levels 5, 10, 15 ... 40. Today's level 1 gear stays
as it is. Each tier has a word that goes on every item of it:

| Tier | 5 | 10 | 15 | 20 | 25 | 30 | 35 | 40 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Word | sturdy | fine | dwarf-made | guild-marked | Hammerfall | deep-forged | star-touched | Heart-forged |

So: "a sturdy sword", "a guild-marked mail shirt", "a Heart-forged
breastplate". (Hammerfall is the warriors' trainer's clan; Heart-forged
is from the Heart of Fire.)

## 2. Armour weights and who may wear them

Four weights, each with five pieces. Each class wears its own weight and
anything lighter (the user's pick: "Limit by class").

| Weight | Pieces | Classes |
| --- | --- | --- |
| Heavy | helm, breastplate, gauntlets, greaves, sabatons | warriors, holy warriors |
| Medium | mail coif, mail shirt, mail mittens, mail leggings, mail boots | priests (and the above) |
| Light | leather cap, leather jerkin, leather gloves, leather breeches, leather boots | rogues, scouts (and the above) |
| Cloth | hood, robe, gloves, trousers, shoes | mages (and everyone) |

Today's items get a weight: worn clothes cloth; leather cap, boots and
jerkin light; the mail shirt medium. Shields have no weight: anyone may
use one, as now.

### Armour by tier

Armour value of each piece: chest / legs / head / hands / feet = the set
total. The totals are exactly what the combat tuning assumes for each
class at that level.

| Tier | Heavy | Medium | Light | Cloth |
| --- | --- | --- | --- | --- |
| 5 | 4 / 2 / 1 / 1 / 1 = 9 | 3 / 2 / 1 / 1 / 0 = 7 | 2 / 1 / 1 / 1 / 1 = 6 | 1 / 1 / 0 / 0 / 0 = 2 |
| 10 | 6 / 4 / 2 / 1 / 1 = 14 | 4 / 3 / 2 / 1 / 1 = 11 | 4 / 2 / 1 / 1 / 1 = 9 | 1 / 1 / 1 / 0 / 0 = 3 |
| 15 | 7 / 5 / 3 / 2 / 2 = 19 | 6 / 4 / 2 / 2 / 1 = 15 | 4 / 3 / 2 / 1 / 1 = 11 | 2 / 1 / 1 / 0 / 0 = 4 |
| 20 | 10 / 6 / 4 / 2 / 2 = 24 | 7 / 5 / 3 / 2 / 2 = 19 | 6 / 4 / 2 / 1 / 1 = 14 | 2 / 1 / 1 / 1 / 1 = 6 |
| 25 | 12 / 7 / 4 / 3 / 3 = 29 | 9 / 6 / 3 / 2 / 2 = 22 | 6 / 4 / 2 / 2 / 2 = 16 | 3 / 2 / 1 / 1 / 0 = 7 |
| 30 | 14 / 9 / 5 / 3 / 3 = 34 | 10 / 6 / 4 / 3 / 3 = 26 | 7 / 5 / 3 / 2 / 2 = 19 | 3 / 2 / 1 / 1 / 1 = 8 |
| 35 | 15 / 10 / 6 / 4 / 4 = 39 | 12 / 8 / 4 / 3 / 3 = 30 | 9 / 5 / 3 / 2 / 2 = 21 | 4 / 2 / 1 / 1 / 1 = 9 |
| 40 | 18 / 11 / 7 / 4 / 4 = 44 | 14 / 9 / 5 / 3 / 3 = 34 | 10 / 6 / 4 / 2 / 2 = 24 | 4 / 3 / 2 / 1 / 1 = 11 |

(Pieces worth 0 at the lowest cloth tiers still exist; they matter once
they're mastercrafted, for the bonus slot and +1 armour.)

## 3. Weapons by tier

Every kind of weapon in the game at every tier: dagger, sword, hand axe,
mace, spear, greataxe, maul, staff, bow, pistol, arquebus, blunderbuss
(96 weapons). Damage comes from the existing rule (+1 low, +2 high per 5
item levels; mastercrafted +1 to both ends). For example:

| Tier | Dagger | Sword | Greataxe | Staff | Bow | Pistol | Arquebus |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 5 | 2-6 | 3-8 | 4-12 | 2-7 | 3-8 | 5-12 | 7-18 |
| 10 | 3-8 | 4-10 | 5-14 | 3-9 | 4-10 | 6-14 | 8-20 |
| 20 | 5-12 | 6-14 | 7-18 | 5-13 | 6-14 | 8-18 | 10-24 |
| 30 | 7-16 | 8-18 | 9-22 | 7-17 | 8-18 | 10-22 | 12-28 |
| 40 | 9-20 | 10-22 | 11-26 | 9-21 | 10-22 | 12-26 | 14-32 |

## 4. Prices

A tier's sword, and its heavy chest piece, each cost about an hour of
hunting coins at that level (the user's pick). Other weapons keep today's
proportions (a greataxe 2.5 swords, a dagger 3/8 of one, guns dear, as
the user wants firearms to be). Armour by weight: heavy x1, medium x0.7,
light x0.5, cloth x0.35; by piece: chest x1, legs x0.5, head, hands and
feet x0.25 each.

| Tier | An hour of hunting | Sword | Greataxe | Dagger | Staff | Bow | Arquebus | Heavy chest | Medium chest | Light chest | Cloth chest | Heavy set + sword | Light set + bow |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 5 | 2t 5m | 2t 5m | 6t 5m | 1t | 3m | 3t 5m | 26t 5m | 2t 5m | 2t | 1t 5m | 9m | 8t 6m (3.3 h) | 6t 6m (2.5 h) |
| 10 | 4t | 4t | 10t | 1t 5m | 5m | 5t | 40t 5m | 4t | 3t | 2t | 1t 5m | 13t (3.2 h) | 9t 5m (2.4 h) |
| 15 | 4t 5m | 4t 5m | 11t | 1t 5m | 5m | 5t 5m | 44t | 4t 5m | 3t | 2t | 1t 5m | 14t (3.2 h) | 10t (2.3 h) |
| 20 | 5t 5m | 5t 5m | 13t 5m | 2t | 7m | 6t 5m | 54t | 5t 5m | 4t | 2t 5m | 2t | 18t (3.3 h) | 12t 6m (2.3 h) |
| 25 | 6t | 6t | 14t 5m | 2t | 7m | 7t 5m | 58t | 6t | 4t | 3t | 2t | 19t 5m (3.3 h) | 14t 1m (2.4 h) |
| 30 | 6t 5m | 6t 5m | 17t | 2t 5m | 8m | 8t 5m | 67t 5m | 6t 5m | 4t 5m | 3t 5m | 2t 5m | 21t (3.1 h) | 15t 9m (2.4 h) |
| 35 | 7t | 7t | 18t | 2t 5m | 9m | 9t | 71t 5m | 7t | 5t | 3t 5m | 2t 5m | 23t 5m (3.3 h) | 17t 2m (2.4 h) |
| 40 | 8t | 8t | 20t 5m | 3t | 1t | 10t 5m | 82t 5m | 8t | 6t | 4t | 3t | 26t (3.2 h) | 19t 5m (2.4 h) |

(t = gold towers, m = silver moons. "An hour of hunting" counts every kill
carrying coins; animals carry none, so real hours run longer.) A level 5
medium chest comes out at 2 gold towers, the same as today's mail shirt.
A whole heavy set plus a sword is a little over 3 hours; light, about
2.4.

## 5. Where it's sold, and running short

| Shop | Sells (every tier you're of the level for) |
| --- | --- |
| Ondra Broznez's smithy | dagger, sword, hand axe, mace, spear, greataxe, maul; heavy and medium armour |
| Zora Pell, tailor | light and cloth armour |
| Ivas' Goods | dagger, staff, bow |
| Taras Icebreak's powder shop | pistol, arquebus, blunderbuss |

Stock (the user's "shops run short"): tiers 5 and 10 never run out;
tiers 15 to 25, 2 of each item a day; 30 to 40, 1 a day. Refills daily,
like the powder shop. Shops sell good quality only; no jewellery.

## 6. Mastercrafted drops (where the stat bonuses come from)

- **Who drops them:** any monster that isn't yielding. **As approved:**
  the chance is scaled by tier so levelling through a tier gives about 12
  drops: 12 / (the even kills to level through that tier), so about 8% at
  tier 10, 5% at 20, 3.5% at 30 and 2.7% at 40; tough and named monsters
  three times that. (The first draft said a flat 5%, 15% for tough.)
- **What drops:** a random armour piece (any weight) or jewellery item of
  the monster's tier (its level rounded down to 5, at least 5), or now and
  then a mastercrafted weapon (+1 damage, no stat bonus).
- **Jewellery:** amulet (neck), ring (two fingers), charm (trinket).
  Only ever mastercrafted or better: from drops and quests, never shops.
- **The bonus:** +1 (tiers 10-15), +2 (20-30) or +3 (35-40) to one stat,
  named on the item ("a fine mail shirt of Strength"). Three times in
  four it's one of the killing character's class's main stats; otherwise
  any stat. Tier 5 mastercrafted items have no bonus, only +1 armour.
- **How many a character finds:** levelling through a tier takes about
  145 even kills at tier 10, 245 at tier 20, 345 at 30 and 445 at 40 (by
  the approved experience curve); at 5% that's about 7, 12, 17 and 22
  drops. At tier 20, 12 drops fill about 6 of the 9 bonus slots with
  something useful; earlier tiers fewer, later tiers more. Some characters
  will be luckier.
- **Selling:** a mastercrafted item is worth twice its good version.

## 7. Rare and unique items

Placed by hand in each region's draft: named monsters and story quests.
Rare: a bonus one step above mastercrafted (+2 / +3 / +4), sometimes two
stats; rare weapons from level 15 may carry fire, frost or lightning.
Unique: one-of-a-kind, named. "These sorts of weapons should be a bit
rare" (the user).

## 8. Measured: what this gear gives

Average win % over the 10 class builds, lowest build in brackets.
Mastercrafted counts are bonus slots filled (9 possible).

| Level | Tuning assumes | Shop gear only | Shop + 3 mastercrafted | + 6 mastercrafted | All 9 mastercrafted |
| --- | --- | --- | --- | --- | --- |
| 15, even | 91 (81) | 75 (47) | 91 (82) | 95 (87) | 99 (98) |
| 15, hard | 53 (29) | 28 (5) | 49 (30) | 63 (40) | 81 (71) |
| 25, even | 89 (77) | 57 (22) | 79 (58) | 91 (77) | 97 (92) |
| 25, hard | 56 (31) | 21 (4) | 39 (15) | 62 (39) | 81 (67) |
| 35, even | 87 (44) | 47 (7) | 74 (17) | 89 (53) | 96 (67) |
| 35, hard | 64 (9) | 21 (1) | 46 (3) | 69 (14) | 86 (23) |
| 40, even | 90 (36) | 53 (6) | 75 (24) | 88 (33) | 95 (63) |
| 40, hard | 76 (10) | 27 (1) | 51 (5) | 73 (7) | 86 (27) |

So about 6 of 9 slots in mastercrafted gear matches the tuning; a full
set is stronger; shop gear alone is a struggle from level 25. Four levels
behind on gear costs a further 10 to 25 points. Mages stay far behind at
35-40 whatever their gear (the known balance gap).

## 9. What gets built (half B)

- Armour "weight:" on items; the class limit when putting armour on
  (characters without a class yet may wear any weight).
- Items that carry their own quality and bonus (each dropped mastercrafted
  item is one of a kind: "a fine mail shirt of Strength"), and the drop
  roll when a monster dies.
- The gear itself, in a new area file `areas/gear.txt`, written by a
  script from the formulas above (`npm run make-gear`), checked like the
  monster reference so it can't drift; the shops' "sells:" lines updated.
- Tests, the checker, the simulator, the monster reference, and a
  browser check.

## 10. Claude's additions (each needs the user's yes)

1. Characters without a class yet may wear any weight of armour.
2. Today's items get weights as listed in section 2; shields have none.
3. The gear file is generated by a script from the formulas, not typed by
   hand, and the checker fails if it's out of date.
4. A mastercrafted item sells for twice its good version.
5. The bonus stat matches the killer's class three times in four.
6. Tier 5 mastercrafted items carry no bonus (the bonus scale starts at
   10), only +1 armour or damage.
7. Rare and unique items are designed region by region, not now.
