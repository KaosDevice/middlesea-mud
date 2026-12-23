# The hill fort: the level 25 dungeon (draft)

Claude's draft, 22 December 2026. **Approved the same day ("Build it"),** with
the recommendations in section 8. Both halves are built: the shared rules, and
the fort itself (`areas/hill-fort.txt`).
The first of three dungeons (25, 50, 75), and it sets the rules the others
will share.

## 1. What the user has settled

- 12 rooms, 2 minibosses and a big boss, at level 25.
- At most 4 players, "with scaled encounters inside".
- "while the dungeons can reference the greater story outside, they should
  be pretty self contained and not be necessary to anything exterior to the
  dungeon."
- "Static dungeons are fine": a fixed, hand-built map.
- The theme: a robbers' hill fort in the tribe lands, robbing the sledge
  trade. The gate captain and the beast-keeper, then the robber chief.
- No demons.
- From before (notes 5.6): die in a dungeon and you come back at its
  entrance, with your gear and the usual experience penalty.

Everything below is Claude's, for the user to change.

## 2. The story

The camps of the tribe lands once fought each other, and one of them built
a fort on the mountain's shoulder. When they made peace and began to trade,
they left it empty.

Grell worked for years as a hired guard on the trade sledges. The pay was
poor and the loads were rich. One winter Grell took a load instead of
guarding it, moved into the old fort above the pass, and hired other guards
and drivers who were tired of the same wages. They stop sledges on the pass
road and take the cargo. Grell shares it out fairly, so they stay.

- **Tovik, the gate captain,** guarded sledges beside Grell and owes Grell
  money. Holding the gate is how it gets paid off.
- **Yeva, the beast-keeper,** drove a dog team until the traders turned her
  off because her dogs bit. Grell let her keep the dogs. She has a bear now
  as well.
- **Olen, a sledge driver,** is held in the storehouse until somebody pays
  for him. He'll tell you who is who. Once Grell is dead he goes home.

No quest leads here and none needs it. Nobody outside has to be told.

**Pronouns chosen:** Yeva she, Olen he. Grell and Tovik are written around.

## 3. The map

Twelve rooms inside, and one small room outside as the entrance. The way in
is **east from the Windward Slope**. The entrance has no monsters, so anyone
who dies comes back somewhere quiet, not beside the slope's frost wolf.

```
                         [12 Grell's Hall]
                                |
  [9 Bunk Hall]---------[10 Upper Yard]-------[11 Wall Walk]
                                |
  [7 Dog Pens]----------[8 Bear Yard]   Yeva
        |
  [5 Sledge Shed]-------[4 Lower Yard]--------[6 Cookhouse]   quiet
                                |                    |
                        [3 Guardroom]         [2 Storehouse]  Olen
                                |
                          [1 The Gate]   Tovik
                                |
                     (outside: the Fort Path)
```

| Room | What it is | Who's there |
| --- | --- | --- |
| The Fort Path (outside) | A steep track up to a log gate in an old stone wall. | nobody |
| 1 The Gate | A gate passage with a bar across it. | **Tovik** |
| 2 The Storehouse | Stolen furs, iron and ivory, sorted and stacked. | Olen (to talk to) |
| 3 The Guardroom | A stove, a table, dice, wet boots. | robbers |
| 4 The Lower Yard | Trodden snow and sledge tracks. | robbers |
| 5 The Sledge Shed | Stolen sledges, some being repainted for sale. | robbers |
| 6 The Cookhouse | A big pot of reindeer stew. The cook has run off. A place to rest. | nobody |
| 7 The Dog Pens | Wicker pens and straw. | sled dogs |
| 8 The Bear Yard | A chain on a post, and well-gnawed bones. | **Yeva** and her bear |
| 9 The Bunk Hall | Bunks along both walls, clothes drying on lines. | robbers |
| 10 The Upper Yard | The old fort's well and woodpile. | robbers |
| 11 The Wall Walk | A view over the whole pass road. | lookouts |
| 12 Grell's Hall | A long table, a strongbox, a good fire. | **Grell** |

The road to Grell passes Tovik and Yeva. The storehouse, cookhouse, bunk
hall and wall walk are side rooms.

## 4. Rules for all three dungeons

1. **Level to go in:** 23 here. No top level: the usual rules already make
   low monsters worth very little to high characters.
2. **Going in:** "enter" takes you and the others of the level standing with
   you, up to 4. If there are more than 4, the game asks you to name who
   goes: "enter Anna, Bram".
3. **It's yours until you've finished.** Nobody else can come in while your
   group is inside. There is no time limit.
4. **It resets 5 minutes after the last of you leaves.** Until then you can
   go back in, after a death or a lost connection, and what you killed stays
   dead. A group that types nothing for 15 minutes, outside a fight, is put
   out, so one sleeper can't lock everybody else out.
5. **It fits the number who went in** and stays that size, even if someone
   dies or leaves. Monsters don't come back during a visit.
6. **An hour between visits** for each character, from when they last went
   in fresh. Otherwise the same boss could be killed again and again.
7. **Only one group at a time in the whole game.** A separate copy for each
   group would be a much bigger change to the engine.

**Added while building half A** (Claude's):

- "enter alone" leaves the others standing there outside.
- A server restart ends the visit, and the hour's wait with it.
- GMs always get in and never wait.
- The monsters in a room wait for you, unless they attack on sight. Hit one
  and they all fight, spread over the players in the room.
- Nothing follows you out. You can flee out, and walk back in.
- Call back can't bring in someone who isn't on the visit.

**Added while building half B** (Claude's):

- Tovik and Yeva bar the way north while they stand ("bars:" in the area
  file). You can go back, and someone hidden can slip past them.
- The guards in the guardroom and the upper yard, and the dogs, attack on
  sight. The robbers and lookouts wait to be hit. Nothing beside the
  cookhouse attacks on sight.
- When Grell dies, Olen shouts that he's off home, and he's gone until the
  next visit.

## 5. The fights

One ordinary robber, dog or lookout **for each player** in each room marked
above, levels 22 to 24, fighting together.

| Boss | 1 player | 2 players | 3 players | 4 players |
| --- | --- | --- | --- | --- |
| **Tovik** (24) Hits | 40% | 85% | 150% | 235% |
| Tovik's damage | 85% | 120% | 128% | 135% |
| **Yeva** (24) Hits | 25% | 50% | 110% | 170% |
| Yeva's damage | 70% | 130% | 120% | 110% |
| Yeva's bear | level 18 | level 22 | level 24 | level 24, tough |
| **Grell** (25) Hits | 40% | 85% | 163% | 255% |
| Grell's damage | 90% | 120% | 120% | 130% |

100% is an ordinary named monster of that level: 336 Hits at 24, 348 at 25.

### How often players win now (changed 22 December 2026)

**Hits went up again on 23 December 2026: see `boss-gear-draft.md`, section 9.**

The user found the old results too easy ("that's not great") and agreed to these
targets: a miniboss should be won 80-90% of the time and a last boss 65-75%, on a
first try. The table above has the new numbers: harder blows, and not many more
Hits. Yeva's bear has 85% of its Hits and her share of the damage. If you fall or flee, you can't go back in until that fight is over
("shuts:"), or the dead would just keep walking back.

600 fights for each team (two runs of 300), in plain gear, starting fresh
(`sim/group-skills.js --boss`). For groups, the worst and best team tried.

| Boss | Alone | 2-4, with a priest | 2-4, without |
| --- | --- | --- | --- |
| Tovik | 75-87% | 84-91% | 70-93% |
| Yeva and bear | 66-93% | 85-94% | 71-97% |
| Grell | 51-73% | 71-88% | 52-85% |

**Whole visits now**, 150 for each team, measured as described further down:

| Team | Finish | With no deaths | Deaths a visit | Minutes |
| --- | --- | --- | --- | --- |
| Warrior | 87% | 47% | 0.9 | 22 |
| Holy warrior | 81% | 40% | 1.1 | 21 |
| Priest | 83% | 46% | 1.0 | 15 |
| Rogue | 92% | 49% | 0.8 | 23 |
| Scout | 76% | 35% | 1.3 | 23 |
| Mage | 71% | 23% | 1.5 | 22 |
| Warrior, priest | 92% | 21% | 2.3 | 17 |
| Rogue, priest | 99% | 48% | 1.1 | 14 |
| Warrior, mage | 56% | 3% | 4.6 | 27 |
| Scout, mage | 87% | 8% | 3.0 | 22 |
| Warrior, mage, priest | 90% | 11% | 3.9 | 21 |
| Holy warrior, scout, rogue | 96% | 0% | 4.3 | 25 |
| Warrior, mage, scout | 81% | 0% | 6.2 | 27 |
| Warrior, rogue, mage, priest | 93% | 7% | 4.8 | 22 |
| Holy warrior, rogue, scout, mage | 83% | 1% | 8.3 | 28 |

"Finish" gives up after three deaths for each player. Real players can carry on.

### How often players win (before that change)

Played on the game's own fighting code, everyone level 25 in plain good
gear, starting each fight fresh. 2,000 fights for each number (two runs of
1,000, which agreed within 4 points).

**Alone**

| | Warrior | Holy warrior | Priest | Rogue | Scout | Mage |
| --- | --- | --- | --- | --- | --- | --- |
| Tovik | 93% | 91% | 95% | 92% | 84% | 85% |
| Yeva and bear | 95% | 92% | 93% | 90% | 80% | 67% |
| Grell | 88% | 86% | 89% | 84% | 71% | 63% |

**Together** (the weakest and the best team tried)

| | 2 players | 3 players | 4 players |
| --- | --- | --- | --- |
| Tovik | 68% to 98% | 92% to 98% | 95% to 99% |
| Yeva and bear | 62% to 89% | 89% to 94% | 79% to 96% |
| Grell | 62% to 100% | 83% to 94% | 75% to 97% |

- The weakest pairs are always the ones with a mage and no priest. The
  weakest four has no priest either.
- An ordinary level 24 monster, alone: 95 to 100% for every class.
- A level 20 character alone beats Grell 0 to 3% of the time. A level 30
  one, 98 to 100%.

### Whole visits, from gate to hall (before that change)

Measured after building, with 400 visits for each team (two runs of 200).
Everyone is level 25 in plain good gear and fights in every room that has
monsters. They rest to 80% Hits and 60% Power before an ordinary room, and to
full before a boss, in the cookhouse once they can reach it. (The first
version of this table had them rest at the gate, which made visits look about
twice as long.) The dead walk back in and carry on. A visit is given up
after three deaths for each player. Where the two runs differ, both are shown.

| Team | Finish | With no deaths | Deaths a visit | Minutes |
| --- | --- | --- | --- | --- |
| Warrior | 90-92% | 63-71% | 0.5-0.6 | 21 |
| Holy warrior | 91-92% | 58-62% | 0.6-0.7 | 21 |
| Priest | 97% | 69-72% | 0.4 | 15 |
| Rogue | 95-96% | 58-62% | 0.6 | 23 |
| Scout | 88-89% | 40-45% | 0.9-1.0 | 22 |
| Mage | 84-86% | 30-34% | 1.2 | 23 |
| Rogue, priest | 99-100% | 72-81% | 0.3-0.6 | 13 |
| Warrior, priest | 98-99% | 57-60% | 0.8-0.9 | 15 |
| Scout, mage | 78-79% | 6% | 3.4-3.6 | 24 |
| Warrior, mage | 68-70% | 4-7% | 4.1 | 28 |
| Warrior, mage, priest | 98-100% | 40-43% | 1.4-1.5 | 19 |
| Holy warrior, scout, rogue | 96-100% | 4-6% | 3.3-3.4 | 24 |
| Warrior, mage, scout | 89% | 0% | 5.3-5.5 | 27 |
| Warrior, rogue, mage, priest | 100% | 19-21% | 2.2-2.4 | 21 |
| Holy warrior, rogue, scout, mage | 87-88% | 0-1% | 7.5-7.6 | 28 |

Deaths are for the whole team together. Most happen to the three bosses. A
priest makes the biggest difference; a team without one usually loses people
at every boss. The minutes include resting, but not reading or talking.
To run it again: `sim/group-skills.js --visit` (explained at the top of it).

**Not measured:** levels 23 and 24 (the test gear comes in steps of five
levels); better gear; and real players, who will do better or worse than the
test characters.

## 6. What it pays

- **Experience from a boss follows its Hits,** so a group isn't worse off
  than someone alone. For Grell, each player gets about: 560 alone, 940 in a
  pair, 1,280 in a three, 1,880 in a four. (A level at 25 takes 13,750.)
  Coins follow the same rule.
- **Grell** always drops a mastercrafted item, and half the time **Grell's
  gold ring**: a rare ring, item level 25, Health +3, one to a character.
- **Tovik and Yeva** drop what any named monster of their level does.
- **Robbers** carry coins and some of the tribe lands' trade goods, which
  Brannoc takes. The dogs carry nothing.

## 7. How it would be built

- **Half A, the rules:** who goes in, sizes, reset, death, the hour's wait,
  experience by Hits, and tests. It grows out of the lighthouse's code; the
  lighthouse itself doesn't change.
- **Half B, the fort:** rooms, people, monsters, loot, the maps, a help
  page, a measured whole visit, and a browser check.

## 8. Questions (all three as recommended: the user, "Build it")

1. **Should one player alone be able to finish it?** Recommended: yes, as
   measured above. The other way is to make Grell need at least two.
2. **An hour between visits?** Recommended: yes. Or once a day, or no wait.
3. **Is the backstory all right,** with the fort built by one of the camps
   in an old war between them? The notes say nothing about who built forts
   there, so this would be new history.
