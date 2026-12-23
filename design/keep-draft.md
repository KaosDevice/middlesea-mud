# Shut-Gate Keep: the level 75 dungeon (draft)

Claude's draft, 22 December 2026. **Approved the same day,** with the answers
in section 8, and built (`areas/keep.txt`). The third of the three dungeons. It uses
the hill fort's rules (`design/hill-fort-draft.md`, section 4) unchanged.

## 1. What's already settled

- 20 rooms, 3 minibosses, a lieutenant and a big boss, at level 75.
- One to four players, with fights that fit how many go in. One player alone
  can finish. An hour between visits.
- The user's pick: the keep of a giant thrown out by the other giants, who
  takes in anyone dangerous. The minibosses are three hired champions, the
  lieutenant is a loyal daughter, and the boss is the exile.
- It stands on its own: no quest needs it, and it needs none.
- No demons, and nobody here is from the Black Keep, so there's no Abyssal.

Everything below is Claude's, for the user to change.

## 2. The story

Vigmar was a giant with a good valley and a wall across the top of it. One bad
winter, three families came up to his gate with their herds and asked to come
in. He had his own people and animals to feed, so he kept it shut. Some of the
families died in the snow. In the spring the other giants, the Unbowed and the
small families alike, put him out of the valley. They call him Shut-Gate.

He still says he was right, because everyone on his side of the gate lived. He
has built a keep across the inlet from the Rampart, and he means to take the
valley back. No other giant will stand with him, so he hires anyone who can
fight. They live by robbing the small families' herds.

- **Vigmar Shut-Gate** isn't sorry and is tired of being asked. He wants to be
  back in his own house before he's too old to climb the stairs.
- **Asta, his daughter,** was a small child behind the gate that winter. She's
  grown now, and she runs the keep. She's alive because he kept it shut, and
  nobody else has ever thanked him for that, so she does.
- **Mugg, a troll,** lives in the dry ditch. He's paid one goat a day. He
  doesn't know what the quarrel is about.
- **Drosa of Kalymnos,** a half-orc with a long axe, fought for pay in the
  western war and was one of the few to get home. The islands were rich and
  quiet, and she couldn't settle. Here there's always somebody to train.
- **Radko Giant-Killer,** a dwarf, used to hunt giants for whoever put up the
  money. Vigmar pays him more to guard one. He's small, quick and very good at
  it.
- **Halvar, an old giant,** came into exile with the family to look after the
  hay. He's in the barn, and he'll talk to you. He tells you who is who, and
  one more thing: there was enough hay that winter. He had stacked it himself.
  He told Vigmar so in the spring, and Vigmar has hardly spoken to him since.

**How it ends:** when Vigmar falls, you hear the great gate being dragged open
down below, and Asta calling for somebody to help her carry hay down to the
families. You can hear her because she gave up when you beat her.

**Pronouns chosen:** Asta and Drosa she; Vigmar, Mugg, Radko and Halvar he.

**From the World Bible:** Kalymnos warriors went west to fight for pay and few
came back, and the islands are now rich and short of people. It says nothing
about giants, except that the Rampart is far to the west and south.

## 3. The map

The way in is **south from the Stone Landing**, on the Rampart. The Low Door,
with its fire, is two rooms away. The Inlet Path is outside the dungeon and
quiet, so that's where the dead wake up. Everything indoors is built for
giants: door handles over your head, stairs you have to climb.

```
              (outside: the Inlet Path)
                         |
 OUTSIDE THE WALLS
                 [1 The Cutting]
                         |
  [3 Smithy]-----[2 Tent Lines]------[4 Cook Fire]
                         |
  [6 Goat Pens]--[5 Dry Ditch]        Mugg
                         |
 THE GROUND FLOOR
                 [7 Great Gate]
                         |
  [9 Hay Barn]---[8 Long Yard]-------[10 Well House]
                         |
                 [11 Practice Ground]-[12 Armory]
                                      Drosa; up to the Tall Stair
 ABOVE THE YARD
                 [13 Tall Stair]
                         |
  [15 Kitchen]---[14 Feasting Hall]
                         |
                 [16 Helmet Gallery]  Radko; up to the Valley Room

 THE TOP
                 [17 Valley Room]----[18 Small Bedroom]
                         |            Asta
                 [19 Roof Walk]
                                      up to the High Room
                 [20 High Room]       Vigmar
```

| Room | What it is | Who's there |
| --- | --- | --- |
| The Inlet Path (outside) | A ledge round the head of the inlet, with goat droppings on it the size of apples. | nobody |
| 1 The Cutting | A notch hacked through the ridge, new and rough. | guards |
| 2 The Tent Lines | Tents of every kind there is, pitched by people who don't trust each other. | hired blades |
| 3 The Smithy | A giant's anvil, with steps built up to it for the smith. | hired blades |
| 4 The Cook Fire | A goat on a spit, and logs to sit on. A place to rest. | nobody |
| 5 The Dry Ditch | A ditch with no water in it and a great many goat bones. | **Mugg** |
| 6 The Goat Pens | Stolen goats, as tall as ponies, with four different owners' marks. | hounds |
| 7 The Great Gate | Two oak leaves thirty feet high, with a small door cut in one for the help. | guards |
| 8 The Long Yard | Cobbles as big as tables, swept clean. | hired blades |
| 9 The Hay Barn | Hay to the roof, more than these goats could eat in three winters. | Halvar (to talk to) |
| 10 The Well House | A bucket you could bathe in, and a small one tied beside it. | nobody |
| 11 The Practice Ground | Sand, straw men, and lines scratched for people to stand on. | **Drosa** |
| 12 The Armory | Racks of spears for people your size. The giants' rack holds two. | hired blades |
| 13 The Tall Stair | Steps up to your waist, with a rope down the side for climbing. | guards |
| 14 The Feasting Hall | A table for forty giants. Two chairs show any wear. | hired blades |
| 15 The Kitchen | One pot on the fire, and a stool pulled up to it. A place to rest. | nobody |
| 16 The Helmet Gallery | Giants' helmets on the wall. Radko brought them with him, and has turned them to face the stone, to be polite. | **Radko** |
| 17 The Valley Room | The old valley, modeled in clay across the whole floor, with every barn and stream. | **Asta** |
| 18 The Small Bedroom | A child's bed, cut down from a big one, with goats carved along it. | nobody |
| 19 The Roof Walk | Wind, and kennels against the chimney. | hounds |
| 20 The High Room | One wide window. On a clear day you can see the valley from it. | **Vigmar** |

Mugg, Drosa, Radko and Asta each bar the way on until they're beaten, as in the
other two. Someone hidden can slip past.

## 4. Rules

As the hill fort, with **level 73** to go in. The hour between visits is counted
for each dungeon by itself. One small thing is new in the engine: a monster
that gives up can now have a "dies:" line, so that everyone sees Asta leave.

## 5. The fights

One ordinary guard, hired blade or hound **for each player** in each room marked
above, levels 72 to 74. Guards and hounds attack on sight; hired blades wait to
be hit. Mugg is weak to fire, like the tundra trolls.

| Boss | | 1 player | 2 players | 3 players | 4 players |
| --- | --- | --- | --- | --- | --- |
| **Mugg** (73) | Hits | 43% | 97% | 148% | 286% |
| | Damage | 80% | 120% | 160% | 160% |
| **Drosa** (74) | Hits | 35% | 76% | 131% | 252% |
| | Damage | 85% | 130% | 160% | 160% |
| **Radko** (74) | Hits | 28% | 58% | 131% | 252% |
| | Damage | 95% | 150% | 160% | 160% |
| **Asta** (75) | Hits | 31% | 80% | 112% | 225% |
| | Damage | 85% | 115% | 160% | 160% |
| **Vigmar** (75) | Hits | 45% | 105% | 155% | 305% |
| | Damage | 85% | 115% | 155% | 160% |

100% is an ordinary named monster of that level: 924 Hits at 73, 936 at 74,
948 at 75. Mugg is slow work, and Radko is short and dangerous.

### How often players win now (changed 22 December 2026)

**Hits went up again on 23 December 2026: see `boss-gear-draft.md`, section 9.**

The user found the old results too easy ("that's not great") and agreed to these
targets: a miniboss should be won 80-90% of the time and a last boss 65-75%, on a
first try. The table above has the new numbers: harder blows, and not many more
Hits. Whole visits then came out very hard without a priest, so the user had the
minibosses here eased to about 90%, with fewer Hits. If you fall or flee, you can't go back in until that fight is over
("shuts:"), or the dead would just keep walking back.

600 fights for each team (two runs of 300), in plain gear, starting fresh
(`sim/group-skills.js --boss`). For groups, the worst and best team tried.

| Boss | Alone | 2-4, with a priest | 2-4, without |
| --- | --- | --- | --- |
| Mugg | 82-97% | 88-98% | 69-95% |
| Drosa | 86-95% | 86-95% | 74-97% |
| Radko | 83-98% | 86-96% | 76-100% |
| Asta | 84-94% | 84-96% | 76-98% |
| Vigmar | 37-87% | 70-94% | 49-84% |

**Whole visits now**, 150 for each team, measured as described further down:

| Team | Finish | With no deaths | Deaths a visit | Minutes |
| --- | --- | --- | --- | --- |
| Warrior | 86% | 43% | 1.0 | 82 |
| Holy warrior | 63% | 23% | 1.7 | 76 |
| Priest | 91% | 63% | 0.6 | 32 |
| Rogue | 93% | 50% | 0.7 | 63 |
| Scout | 53% | 5% | 2.1 | 103 |
| Mage | 53% | 15% | 1.9 | 101 |
| Warrior, priest | 95% | 38% | 1.5 | 44 |
| Rogue, priest | 99% | 36% | 1.3 | 33 |
| Warrior, mage | 45% | 2% | 5.1 | 104 |
| Scout, mage | 52% | 3% | 4.7 | 108 |
| Warrior, mage, priest | 80% | 12% | 4.9 | 75 |
| Holy warrior, scout, rogue | 65% | 0% | 7.6 | 112 |
| Warrior, mage, scout | 21% | 0% | 9.1 | 119 |
| Warrior, rogue, mage, priest | 84% | 3% | 6.4 | 76 |
| Holy warrior, rogue, scout, mage | 32% | 0% | 12.0 | 116 |

"Finish" gives up after three deaths for each player. Real players can carry on.

### One fight at a time (before that change)

Played on the game's own fighting code, everyone level 75 in plain gear and
starting fresh. 1,000 fights for each number (two runs of 500). Mugg's weakness
to fire wasn't counted here, so mages will do a little better against him.

| Alone | Warrior | Holy warrior | Priest | Rogue | Scout | Mage |
| --- | --- | --- | --- | --- | --- | --- |
| Mugg | 100% | 99% | 100% | 99% | 94% | 98% |
| Drosa | 100% | 99% | 100% | 99% | 97% | 100% |
| Radko | 97% | 94% | 97% | 98% | 98% | 96% |
| Asta | 100% | 98% | 100% | 99% | 99% | 100% |
| Vigmar | 98% | 96% | 99% | 96% | 89% | 93% |

| Weakest and best team | 2 players | 3 players | 4 players |
| --- | --- | --- | --- |
| Mugg | 97% to 100% | 100% | 100% |
| Drosa | 98% to 100% | 98% to 100% | 100% |
| Radko | 89% to 100% | 99% to 100% | 100% |
| Asta | 96% to 100% | 98% to 100% | 100% |
| Vigmar | 77% to 100% | 94% to 100% | 97% to 100% |

### Whole visits (before that change)

Measured on a rough copy of the map above, before building: 400 visits for each
team (two runs of 200). Another 400 on the real rooms came out the same, give
or take what chance allows. They fight in every room that has monsters, and
rest at the cook fire: to 80% Hits and 60% Power before an ordinary room, to
full before a boss. The dead walk back in. A visit is given up after three
deaths for each player. Where the runs differ, both are shown.

| Team | Finish | With no deaths | Deaths a visit | Minutes |
| --- | --- | --- | --- | --- |
| Warrior | 92-94% | 83-84% | 0.3 | 72 |
| Holy warrior | 77-79% | 50-58% | 0.9-1.0 | 71 |
| Priest | 89-94% | 88-89% | 0.2-0.4 | 30 |
| Rogue | 98-100% | 75-77% | 0.3 | 59 |
| Scout | 84-85% | 27-31% | 1.2-1.3 | 100 |
| Mage | 99% | 62-67% | 0.4-0.5 | 90 |
| Rogue, priest | 100% | 75-79% | 0.3-0.4 | 28 |
| Warrior, priest | 99% | 85-90% | 0.2-0.3 | 39 |
| Scout, mage | 89% | 19-24% | 2.3-2.4 | 104 |
| Warrior, mage | 93-97% | 33-41% | 1.5-1.7 | 90 |
| Warrior, mage, priest | 99% | 90-92% | 0.2 | 67 |
| Holy warrior, scout, rogue | 96-98% | 1% | 4.9-5.2 | 110 |
| Warrior, mage, scout | 94-95% | 7-9% | 3.5-3.7 | 113 |
| Warrior, rogue, mage, priest | 100% | 79-87% | 0.2-0.3 | 67 |
| Holy warrior, rogue, scout, mage | 97% | 3-5% | 3.9-4.1 | 109 |

Deaths are for the whole team together. Minutes include resting, but not
reading, talking or walking between rooms.

- **With a priest it's easier than the *Ruin*.** A team of three or four with a
  priest usually loses nobody. Without one, a four loses about four.
- **The long visits are mostly resting,** as in the *Ruin*, and longer here
  because there's more to heal.
- **A first try, with Vigmar as one of the game's "huge" monsters** (twice the
  Hits), was far too hard. Mages alone never finished, and most teams without a
  priest finished less than one visit in ten.
- **The test mage now casts Thunderclap and Deep frost against groups** in this
  measurement, as it already did at 80 and up. That's a change to the
  simulator (`sim/group-skills.js`), not to the game.

### Can it be harder only for groups with a priest?

Not by changing the bosses. The user asked for some testing of this, so three
harder versions were tried for three and four players, on the real rooms (200
visits for each team, two runs of 100):

| All five bosses | Teams with a priest | | Teams without | |
| --- | --- | --- | --- | --- |
| | Finish | Deaths | Finish | Deaths |
| As built | 100% | 0.2 | 91-99% | 3.4-5.4 |
| 20% more damage | 98-100% | 0.8-1.2 | 68-87% | 5.9-7.6 |
| 40% more damage | 89-98% | 2.7-3.6 | 29-70% | 7.6-10.2 |
| 30% more Hits | 98-100% | 0.7-1.0 | 66-76% | 6.6-9.2 |

Whatever makes a priest's group sweat stops many of the others finishing at
all. So the fights stay as they are. If real groups with a priest find it dull,
the answer is something a priest has to deal with, not bigger numbers.

**Not measured:** levels 73 and 74, better gear, resting in the kitchen, and
real players, who may flee or change plan. The test players never do.

## 6. What it pays

- **Experience and coins from a boss follow its Hits,** as in the other two.
  For Vigmar, each player gets about 1,690 alone, 2,950 in a pair, 3,830 in a
  three and 5,440 in a four. (A level at 75 takes 63,750.)
- **Vigmar** always drops a mastercrafted item, and half the time **Vigmar's
  gate key**: a rare belt item, item level 75, Intelligence +7, one to a
  character. It's as long as your forearm. The hill fort's rare item gives
  Health and the *Ruin*'s gives Dexterity, so this one is for mages.
- **Drosa and Radko** drop what any named monster of their level does, and so
  does **Mugg**, who keeps things in the ditch.
- **Asta** drops nothing, because she gives up, but she pays experience.
- **Guards and hired blades** carry coins. Hounds carry nothing.

## 7. How it would be built

One piece, since the rules exist: rooms, people, monsters, loot, the maps, the
help page, tests, the whole visit measured again on the real rooms, and a
browser check.

## 8. Questions (answered by the user, 22 December 2026)

1. **Does Asta die, or give up?** The user: "Asta gives up". Recommended: she gives up when she's beaten.
   She sits down and lets you by, and she's the one who opens the gate at the
   end. The game can already do this. The other way is that she dies like
   everybody else, and Halvar opens the gate.
2. **Is Vigmar's story all right?** The user: "Vigmar's story jibes with the
   giants having internal squabbles". He shut his gate on three families in a bad
   winter, and he's still sure he was right. It's new history for your giants,
   and it has the Unbowed and the small families agreeing on something once.
   Recommended: yes.
3. **Should it be harder for groups with a priest?** The user: "that priest thing
   seems like something for some testing". Tested in section 5: no, not by
   changing the bosses. Real groups still have to try it.
