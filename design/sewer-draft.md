# The smugglers' den: the sewer dungeon, levels 15 to 20 (draft)

Claude's draft, 22 December 2026. **Approved on 23 December ("Build it"),** with
the recommendations in section 8, and built: `areas/sewer.txt`, tests in
`test/sewer.test.js`. The fights were measured in a scratch copy before building.

## 1. What the user has settled

- "the sewer dungeon should be for levels 15-20, 6 rooms, and basically be a
  thief and smugglers den. One boss who maybe has some sort of attack animal
  with him. There should be stuff for scouts here equipment-wise."
- From 30 November 2026 (notes): the grate By the Sewer Outlet could be the way
  in, "and maybe a secret one under the walls outside the city to the west".
- From the other dungeons: one to four players, a fixed map, self-contained,
  and a last boss won 65-75% of the time on a first try.

Everything below is Claude's, for the user to change.

## 2. The story

Havel Krupa trapped fox and marten on the tundra for twenty years and sold the
skins on the docks, where the price went down every autumn. He got to know
which warehouses had bad locks. Now a small gang robs them for him at night,
and flat boats take the goods out through the drain to ships that don't ask.

The best money is in powder. The city doesn't sell it abroad, so a stolen keg
is worth more than a winter's furs. (Taras Icebreak's kegs already "often" come
up short in the game. This is a reason why, if the user likes it.)

**Button** is a wolverine. Krupa found her in one of his own traps when she was
small, and couldn't do it. She bites everybody but him.

It's one gang, not a crime guild: the notes say the city has "no organised
crime, just a scattering of gangs". No quest leads here and none needs it.

## 3. The map

Six rooms inside, and one small quiet room outside, where the fallen come back.

```
  [6 Krupa's Den]   Krupa and Button
         |
  [5 The Pelt Room]-------[4 The Dry Store]
                                 |
  [3 The Dry Ledge]-------[2 The Boat Landing]
     a place to rest             |
                          [1 The Long Drain]
                                 |
                    (outside: the Sawn Grate)
                                 |
                       By the Sewer Outlet
```

| Room | What it is | Who's there |
| --- | --- | --- |
| The Sawn Grate (outside) | Two bars sawn through and hung back on greased hooks. | nobody |
| 1 The Long Drain | A brick tunnel with a swept ledge beside the water. | smugglers |
| 2 The Boat Landing | A pool where four drains meet, and two flat black boats. | smugglers |
| 3 The Dry Ledge | Bedrolls, a stove and a pan of cold herring. | nobody |
| 4 The Dry Store | Stolen hides, cloth and powder kegs, and no lamp near them. | thieves |
| 5 The Pelt Room | Skins on boards, traps, and a pen chewed open. | thieves |
| 6 Krupa's Den | An old pump room with a stove, a rug and a good bed. | **Krupa** and Button |

The big hungry ice crab still lives outside the grate. It's level 10, so it's
no trouble to anyone who can go in.

## 4. The rules

The same as the other dungeons: level 15 or more to go in, up to four, yours
until you've finished, an hour between visits. There is one new rule.

**The den matches your group's level.** One fixed strength doesn't work for 15
to 20. Before this rule, the same fight was won about 5% of the time at level 17
and about 90% at 20. So everyone inside is made to fit the group's average
level, rounded up, and never below 15 or above 20. A higher group finds level 20
monsters, which are easy for them.

## 5. The fights

One smuggler or thief **for each player** in rooms 1, 2, 4 and 5, from two
levels below the group to level with it. The thieves attack on sight.

| | 1 player | 2 players | 3 players | 4 players |
| --- | --- | --- | --- | --- |
| **Krupa** (one level above the group) Hits | 28% | 60% | 120% | 184% |
| Krupa's damage | 71% | 97% | 106% | 100% |
| **Button** | 5 levels below | 1 below | same level | same level, tough |
| Button's Hits | 30% | 50% | 60% | 90% |
| Button's damage | 71% | 81% | 88% | 83% |

100% is an ordinary monster of that level and kind (Krupa is a named one).

**How often players win the last fight,** first try, starting fresh, in plain
shop gear, killing Button first. 600 fights for each team and level, averaged
over the teams tried (six alone, five pairs, three threes, three fours).

| Level | 15 | 16 | 17 | 18 | 19 | 20 | Average |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Alone | 77% | 77% | 67% | 66% | 46% | 88% | 70% |
| 2 players | 78% | 80% | 62% | 60% | 37% | 85% | 67% |
| 3 players | 81% | 84% | 62% | 59% | 31% | 92% | 68% |
| 4 players | 82% | 83% | 56% | 51% | 21% | 94% | 65% |

- The averages are on target, but single levels are not. Level 19 is hardest
  because the test characters still wear level 15 gear there; level 20 is
  easiest because they have just bought the next set. Real players with a few
  better pieces should find 19 easier than this.
- A mage alone is weakest: 26 to 72% going for Button first, 60 to 91% going for
  Krupa first.
- Groups of three and four do better killing Button first: four players average
  65% that way, and 49% going for Krupa first.

**Whole visits,** 100 for each group and 150 for each lone player, giving up
after three deaths for each player:

| | Level 15 | Level 17 | Level 20 |
| --- | --- | --- | --- |
| Alone, finished | 93-100% | 86-93% | 97-100% |
| Groups, finished | 96-100% | 73-100% | 98-100% |
| Minutes | 5-10 | 7-14 | 5-11 |

Not measured: groups of mixed levels, better gear, and real players.

## 6. What it pays

**Krupa** always drops a mastercrafted item, as the other last bosses do. He may
also drop any of three rare pieces, all item level 15 so they can be used at
once, one of each to a character. About 7 visits in 10 give at least one.

| Item | What | Chance |
| --- | --- | --- |
| **The powder thief's bow** | A rare bow that burns: a cup of stolen powder and a slow match. | 30% |
| **The drain-walker's boots** | Light boots, Dexterity +2. Sealskin, and silent on brick. | 35% |
| **Krupa's marten hood** | A light hood, Health +2, with bite marks. | 35% |

- **Smugglers and thieves** carry coins and, now and then (4% each), plain
  dwarf-made light armor or a bow out of the warehouses.
- Rogues can wear the boots and hood, and so can anyone in heavier armor. The
  game lets anybody use a bow.
- Experience follows Hits, as in the other dungeons.

## 7. How it's built

- **"| matches 15-20"** on the "dungeon:" line. The area file gives the levels
  for a group of level 15, and everything goes up by one for each level above.
- **"wayout:"** in the den: the ladder. It's shut while Krupa lives, and then a
  way out to the menhir but never a way in. Whoever climbs out can still go
  back round to the grate until the visit is over.
- Claude walked through it in the browser, from the grate to the menhir, with a
  level 60 test scout. No person has played it.

## 8. Questions (all three as recommended: the user, "Build it")

1. **Should the den match the group's level?** Recommended: yes. The other way
   is one fixed strength, about right at 18 and far too easy or hard elsewhere.
2. **A back way out?** Recommended: yes. Once Krupa is dead, a ladder from the den
   comes up among the rocks by the menhir outside the west gate. Out only, so
   nobody can skip the den. It needs a small addition to the dungeon rules.
3. **Is the stolen powder all right?** Recommended: yes. It ties in with Taras's
   short kegs, and nobody has to know that to play it.
