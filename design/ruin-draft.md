# The *Ruin*: the level 50 dungeon (draft)

Claude's draft, 22 December 2026. **Approved the same day ("Build it"),** with
the recommendations in section 8, and built (`areas/ruin.txt`). The second of the three dungeons. It
uses the hill fort's rules (`design/hill-fort-draft.md`, section 4) unchanged.

## 1. What's already settled

- 18 rooms, 3 minibosses, and a big boss with a henchman, at level 50.
- One to four players, with fights that fit how many go in. One player alone
  can finish. An hour between visits.
- The user's pick: the Black Keep slave ship *Ruin*, frozen into the ice, with
  crew quarters dug round her. The minibosses are the slave-master, the gunner
  and the ship's beast. The boss is the captain, with the first mate.
- It stands on its own: no quest needs it, and it needs none.
- No demons. The World Bible names the *Ruin* as one of the Black Keep's two
  infamous ships, and says nothing else about her.

Everything below is Claude's, for the user to change.

## 2. The story

The *Ruin* takes people and sells them. This year other Black Keep crews were
in the north and paying well for diggers, so she followed them. She stayed too
late and the sea froze round her. The ice has cracked her lower planks, and
most of the crew have moved out into rooms cut in the pack ice beside her.
They still raid the shore. They mean to sell everyone they've caught when the
ice lets go.

- **Captain Uzhda Krazhul** borrowed the money for the ship at home. If she comes
  back with an empty hold, the lenders take the *Ruin*. She talks about the
  people below as cargo, because that's how the loan is written.
- **Dhorg Krazhul, the first mate,** is her younger brother. He has sailed with
  her since they were children, and does what she says.
- **Skorvug Dhazh, the slave-master,** gets a share for each one sold alive, so
  he feeds them properly and thinks that makes him a decent man.
- **Ghezhk, the gunner,** looks after four cannon and the last dry powder for a
  long way round. The pay is double what anyone else on board gets, and it's
  late.
- **Bolzhug, the ship's beast,** is a bull walrus the size of a cart. The
  crew raised him from a calf. He hauls the boats and the anchor cable, and he
  doesn't like strangers near his hole in the ice.
- **Eyla, a herder,** is in the hold with the others who were taken. She'll
  tell you who is who. When the captain is dead she takes them all home.

**Pronouns chosen:** Uzhda and Eyla she; Dhorg, Skorvug and Bolzhug he. Ghezhk
is written around.

## 3. The map

The way in is **east from the Pressure Ridge**, in the northern sea, along a
track the crew have cut. It's two rooms on from the Hunters' Camp. The Ice
Track is outside the dungeon and quiet, so that's where the dead wake up.

```
 ON DECK
                 [18 Great Cabin]     Captain Krazhul and her brother
                         |
                 [17 Chart Room]
                         |
                 [15 Main Deck]       down to the Gun Deck
                         |
                 [16 Forecastle]

 BELOW DECKS
                 [13 Gun Deck]-------[14 Powder Room]
                         |            Ghezhk; up to the Main Deck
  [12 Galley]----[11 Crew's Berth]
                         :            (stairs)
  [9 The Hold]---[8 Loading Port]----[10 Cable Tier]
                                      down to the Hauling Hole
 ON THE ICE
                 [7 Hauling Hole]     Bolzhug; up to the Loading Port
                         |
  [6 Boat Shed]--[5 Holding Pens]     Skorvug Dhazh
                         |
  [3 Snow Bunks]-[2 Trodden Yard]----[4 Cook House]
                         |
                 [1 The Slip]
                         |
              (outside: the Ice Track)
```

| Room | What it is | Who's there |
| --- | --- | --- |
| The Ice Track (outside) | A sledge track cut through the ridge, with black masts at the end of it. | nobody |
| 1 The Slip | A ramp cut down through the pack ice, wide enough for a boat. | sentries |
| 2 The Trodden Yard | Dirty snow, ash heaps, washing frozen stiff on a line. | sailors |
| 3 The Snow Bunks | A long room cut in the ice, lined with sailcloth and bunks. | sailors |
| 4 The Cook House | A ship's stove under an upturned boat. A place to rest. | nobody |
| 5 The Holding Pens | Pens of ship's timber, with straw and water buckets. Empty just now. | **Skorvug Dhazh** |
| 6 The Boat Shed | Raiding boats on runners, with nets folded in the bows. | sailors |
| 7 The Hauling Hole | Black open water beside the hull, and a harness big enough for a team. | **Bolzhug** |
| 8 The Loading Port | A square door in the ship's side, with a plank ramp. | sentries |
| 9 The Hold | Low shelves, and the people on them. | Eyla (to talk to) |
| 10 The Cable Tier | Anchor cable in coils as high as your chest. | sailors |
| 11 The Crew's Berth | Hammocks, sea chests, frost on the inside of the planks. | sailors |
| 12 The Galley | Cold brick ovens and one small lit stove. A place to rest. | nobody |
| 13 The Gun Deck | Four cannon, polished, with their ports frozen shut. | **Ghezhk** |
| 14 The Powder Room | Copper-hooped kegs, felt slippers by the door, no lamp. | nobody |
| 15 The Main Deck | Ice on the ropes, and a path scraped clear down the middle. | sailors |
| 16 The Forecastle | The sail store, and the sailmaker's bench. | sailors |
| 17 The Chart Room | Tide tables, price lists, the loan papers in a frame. | sentries |
| 18 The Great Cabin | Wide stern windows, a good carpet, a table laid for two. | **Captain Krazhul and Dhorg** |

Skorvug, Bolzhug and Ghezhk each bar the way on until they're dead, as Tovik
and Yeva do. Someone hidden can slip past. The other side rooms are the snow
bunks, boat shed, cook house, hold, cable tier, galley, powder room and
forecastle.

## 4. Rules

As the hill fort, with **level 48** to go in. One group at a time in the
*Ruin*; a group in the hill fort doesn't get in its way. The hour between
visits is counted for each dungeon by itself.

New here: nothing in the engine. Everything uses what the hill fort added.

## 5. The fights

One ordinary sailor or sentry **for each player** in each room marked above,
levels 47 to 49. Sentries attack on sight; sailors wait to be hit.

| Boss | | 1 player | 2 players | 3 players | 4 players |
| --- | --- | --- | --- | --- | --- |
| **Skorvug Dhazh** (48) | Hits | 34% | 81% | 138% | 247% |
| | Damage | 85% | 120% | 130% | 130% |
| **Bolzhug** (48) | Hits | 46% | 99% | 173% | 275% |
| | Damage | 70% | 105% | 110% | 120% |
| **Ghezhk** (49) | Hits | 31% | 66% | 110% | 189% |
| | Damage | 85% | 125% | 145% | 160% |
| **Captain Krazhul** (50) | Hits | 27% | 65% | 110% | 160% |
| | Damage | 75% | 125% | 130% | 135% |
| **Dhorg Krazhul** | Level | 38 | 40 | 44 | 44, tough |

100% is an ordinary named monster of that level: 624 Hits at 48, 636 at 49,
648 at 50. Bolzhug is slow work and Ghezhk is short and dangerous. The
Krazhuls fight together.

### How often players win now (changed 22 December 2026)

**Hits went up again on 23 December 2026: see `boss-gear-draft.md`, section 9.**

The user found the old results too easy ("that's not great") and agreed to these
targets: a miniboss should be won 80-90% of the time and a last boss 65-75%, on a
first try. The table above has the new numbers: harder blows, and not many more
Hits. Whole visits then came out very hard without a priest, so the user had the
minibosses here eased to about 90%, with fewer Hits. Dhorg has 90% of his Hits, and 135%, 145%, 130% and 135% of his damage. If you fall or flee, you can't go back in until that fight is over
("shuts:"), or the dead would just keep walking back.

600 fights for each team (two runs of 300), in plain gear, starting fresh
(`sim/group-skills.js --boss`). For groups, the worst and best team tried.

| Boss | Alone | 2-4, with a priest | 2-4, without |
| --- | --- | --- | --- |
| Skorvug | 78-98% | 94-95% | 81-96% |
| Bolzhug | 81-100% | 97-98% | 76-97% |
| Ghezhk | 80-97% | 90-95% | 86-99% |
| The Krazhuls | 30-97% | 76-82% | 49-78% |

**Whole visits now**, 150 for each team, measured as described further down:

| Team | Finish | With no deaths | Deaths a visit | Minutes |
| --- | --- | --- | --- | --- |
| Warrior | 89% | 59% | 0.7 | 59 |
| Holy warrior | 70% | 20% | 1.6 | 60 |
| Priest | 93% | 89% | 0.2 | 22 |
| Rogue | 79% | 33% | 1.3 | 66 |
| Scout | 87% | 35% | 1.1 | 58 |
| Mage | 73% | 12% | 1.7 | 71 |
| Warrior, priest | 97% | 25% | 2.0 | 30 |
| Rogue, priest | 99% | 38% | 1.5 | 27 |
| Warrior, mage | 54% | 1% | 4.9 | 81 |
| Scout, mage | 71% | 1% | 4.4 | 78 |
| Warrior, mage, priest | 97% | 11% | 3.4 | 42 |
| Holy warrior, scout, rogue | 85% | 0% | 5.9 | 77 |
| Warrior, mage, scout | 67% | 0% | 7.4 | 86 |
| Warrior, rogue, mage, priest | 96% | 5% | 5.4 | 46 |
| Holy warrior, rogue, scout, mage | 68% | 0% | 10.5 | 86 |

"Finish" gives up after three deaths for each player. Real players can carry on.

### One fight at a time (before that change)

Played on the game's own fighting code, everyone level 50 in plain gear and
starting fresh. 2,000 fights for each number (two runs of 1,000).

| Alone | Warrior | Holy warrior | Priest | Rogue | Scout | Mage |
| --- | --- | --- | --- | --- | --- | --- |
| Skorvug | 97% | 91% | 100% | 89% | 88% | 81% |
| Bolzhug | 99% | 99% | 100% | 92% | 82% | 87% |
| Ghezhk | 94% | 80% | 97% | 88% | 93% | 85% |
| The Krazhuls | 98% | 95% | 100% | 90% | 88% | 71% |

| Weakest and best team | 2 players | 3 players | 4 players |
| --- | --- | --- | --- |
| Skorvug | 81% to 99% | 91% to 100% | 99% to 100% |
| Bolzhug | 89% to 100% | 95% to 100% | 100% |
| Ghezhk | 80% to 97% | 92% to 98% | 97% to 99% |
| The Krazhuls | 79% to 100% | 82% to 97% | 93% to 98% |

### Whole visits (before that change)

Measured on a rough copy of the map above, before building: 400 visits for
each team (two runs of 200). Another 400 on the real rooms came out the same,
give or take what chance allows. They fight in every room that has monsters,
and rest at the cook house: to 80% Hits and 60% Power before an ordinary
room, to full before a boss. The dead walk back in. A visit is given up after
three deaths for each player. Where the runs differ, both are shown.

| Team | Finish | With no deaths | Deaths a visit | Minutes |
| --- | --- | --- | --- | --- |
| Warrior | 91-92% | 71-72% | 0.5 | 59 |
| Holy warrior | 81-85% | 34-37% | 1.1-1.2 | 60 |
| Priest | 92-93% | 88-91% | 0.2-0.3 | 23 |
| Rogue | 86-90% | 31-40% | 1.0-1.1 | 68 |
| Scout | 90-91% | 36-40% | 1.0 | 64 |
| Mage | 83-88% | 21-30% | 1.3 | 70 |
| Rogue, priest | 100% | 73-74% | 0.4 | 25 |
| Warrior, priest | 99-100% | 64-68% | 0.5-0.6 | 27 |
| Scout, mage | 67-75% | 1% | 4.4-4.6 | 80 |
| Warrior, mage | 74-76% | 2-4% | 3.8-4.1 | 78 |
| Warrior, mage, priest | 100% | 51% | 0.8-0.9 | 40 |
| Holy warrior, scout, rogue | 96-98% | 1-3% | 4.4-4.5 | 75 |
| Warrior, mage, scout | 75-82% | 0% | 6.6-6.7 | 86 |
| Warrior, rogue, mage, priest | 100% | 40-43% | 1.1-1.2 | 41 |
| Holy warrior, rogue, scout, mage | 95% | 0-1% | 6.5-6.7 | 81 |

Deaths are for the whole team together. Minutes include resting, but not
reading, talking or walking between rooms.

- **The long visits are mostly resting.** A team without a priest waits a long
  time for Hits to come back. Nothing makes them do it in one go, except that
  the visit ends if nobody has been inside for 5 minutes.
- **A first try with the Krazhuls at 200% and Dhorg level 48** for four players
  cost a team without a priest four deaths in that one fight. The numbers above
  are the easier second try.

**Not measured:** levels 48 and 49, better gear, resting in the galley, and
real players, who may flee or change plan. The test players never do.

## 6. What it pays

- **Experience and coins from a boss follow its Hits,** as in the hill fort.
  For the captain, each player gets about 750 alone, 1,310 in a pair, 1,800 in
  a three and 2,250 in a four. (A level at 50 takes 42,500.)
- **Captain Krazhul** always drops a mastercrafted item, and half the time
  **Krazhul's silver call**: a rare neck item, item level 50, Dexterity +4, one
  to a character. It's the whistle she gives orders with.
- **Skorvug and Ghezhk** drop what any named monster of their level does. Bolzhug pays experience only, like every animal.
- **Sailors and sentries** carry coins. No one can loot the powder.

## 7. How it would be built

One piece, since the rules exist: rooms, people, monsters, loot, the maps, the
help page, tests, the whole visit measured again on the real rooms, and a
browser check.

## 8. Questions (all three as recommended: the user, "Build it")

1. **Is the story all right,** with a brother and sister running the ship on
   borrowed money? It's new history for a ship your World Bible names.
   Recommended: yes.
2. **Can the *Ruin* be beaten again and again?** She's one of the Black Keep's
   two infamous ships, and every group that visits kills her captain.
   Recommended: yes, the same as Grell. The other way is to rename the ship
   and keep the *Ruin* for something that happens once.
3. **Are the fights hard enough, or too hard, for groups without a priest?**
   They finish 67 to 98% of the time, but with four to seven deaths. The hill
   fort is much the same. Recommended: keep both, and change them together if
   real groups find them too harsh.
