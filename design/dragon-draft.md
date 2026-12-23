# The white dragon and the north pass (draft)

Claude's draft, 22 December 2026. **Approved the same day** ("Build it", so the
three recommended answers in section 8 stand) and built: `areas/north-pass.txt`.

## 1. What's already settled

The user's words, 22 December 2026:

- "100 level characters can fight it, it exists to give characters that have hit
  level 100 something to do." The level cap stays 100.
- "the lair should be far to the north and have entrances both from the
  beastlands and from the ice, so if you were level 100 you could have a short
  cut between the two regions that would let you skip going back to town. It
  would be on the backside of the mountains that Iron Torvah is on the south
  side of."
- "She's always been there, since the Serpent Empire."
- "the fight should scale up to 10 people, with unique dragon and frost themed
  items."

And from the dungeons: it stands on its own, and there are no demons in it.

Everything below is Claude's, for the user to change.

## 2. The story

The Serpents cut a road through the mountains, behind where Iron Torvah is now.
They set a white dragon on the pass to watch it, and gave her the top of the
mountain to live on. Then the Serpent Empire fell, and nobody came to tell her
she could stop. By then she liked it there. It's high and cold, and nobody
bothers her.

- **Her name is Kethis.** The hunters on the ice just call her the White.
- **What she wants:** to be left alone in her own place. She still turns people
  back from the road, because it keeps the noise down. Anyone who looks like a
  real fight, she lets by. She's old, and it isn't worth a torn wing over
  somebody walking past.
- **If you climb up to her,** that's different. You're in her house.
- **When she's beaten,** she gives up. She goes out through the open roof and
  leaves you to help yourselves from the heap. She'll be back when you've gone.
  She has outlasted an empire, and she can outlast you.

**What she says:** *"You could have gone by," says Kethis. "I let you go by. The
road's down there."* And when she's beaten: *"Enough. Take something and go
home," says Kethis. She climbs out over the edge of the roof, and you hear her
wings open.*

**From the World Bible:** the Serpent folk built green basalt cities and
enslaved everyone but the lizard folk, and their empire fell in the First Age.
It says nothing about dragons, so the road, her job and her name are all new.

## 3. The pass

It joins the **Sled Landing** (the northern sea) to the **Frozen Flats** (the
beast wastes). Both lie on the north side of the mountains already, so no
existing room has to move. The dog team at the Sled Landing also runs to the
deep ice, so the short cut reaches that too.

```
 Sled Landing - Lee Shore =|= Green Road - Saddle - Long Cutting =|= Cracked Edge - Frozen Flats
                                             |
                                         Ice Stair - Cold Gallery
                                                         |
                                       High Shelf - Shedding Floor
   =|=  level 100 and up
```

| Room | What's there |
| --- | --- |
| The Lee Shore | Shingle under the back of the mountains, out of the wind. A road starts here, cut in green stone, much too good for the place it's in. |
| The Green Road | The road climbs in long, easy bends. Serpents don't care for steps. Snow has been blown off it, in one direction, from above. |
| The Saddle | The top of the pass. You can see the frozen sea one way and the wastes the other. A stair of ice goes up from here. A campsite. The way into the lair. |
| The Long Cutting | The road goes through the mountain in a straight slot. The marks of the tools are still sharp on the walls. |
| The Cracked Edge | The road comes out on the badlands and stops, broken off clean. A few goat tracks go on down. |

- **Who can use it:** anyone can stand in the two end rooms. Only level 100 can
  go further. Below that: *"A white shape lifts its head, a long way up. Then the
  wind comes down the road and puts you back where you started."*
- **Walking through** is six moves, with nothing to fight. You don't have to go
  near her, and it stays open while other people are fighting her.

## 4. The lair

Four rooms, and nobody in them but her.

| Room | What's there |
| --- | --- |
| The Ice Stair | Steps worn into a slope of old ice by something that doesn't use steps. |
| The Cold Gallery | Reindeer, whole, hung in ice along one wall. It's her larder, and it's tidy. |
| The Shedding Floor | Shed scales, drifted like leaves against the walls. Some are as big as shields. |
| The High Shelf | A wide floor under open sky. There's a heap of old green gold, Serpent work, pressed flat where she sleeps on it. |

It uses the dungeons' rules, except that up to ten can go in. One group at a
time, an hour between visits for each character, and if you die you wake at the
way in with everything you carried. (As built, the way in from the Saddle is
"enter", as at the other dungeons.)

## 5. The fight

The game has no attack that hits everybody. With ten of you, one dragon would
hit one person and the other nine would be safe. So she needs something new:

- **Her breath:** every fourth round of your fight with her, frost hits you
  whether she's looking at you or not. It does half the damage of one of her
  blows at normal strength, or half of that if you make a Health roll.
- **Frostbite:** each breath that hits you also takes 15% of your full Hits off
  the most you can be healed to, until your fight ends. It stops spells, Second
  wind and potions alike. It never takes Hits you still have.
- **Once you're out, you're out:** if you fall or flee while others fight on, she
  won't let you back up until that fight is over: *"You've had your turn."* Your
  share of the heap still waits for you. If everyone goes down, she heals, and
  you can all try again. Without this, the dead could walk back in at once, and
  groups won 93-100% whatever her strength (pairs 75-97%;
  `sim/group-skills.js --boss ... --back`).
- **Everything else** is an ordinary boss: she fights whoever is holding her
  attention, so Challenge and Guard matter.
- **Weak to fire.** Frost weapons do her no harm beyond the blow.
- **Sanctuary keeps the breath off,** and she can't breathe while she's held or
  stunned. Armor doesn't help against it. (Decided while building.)

**Hits went up again on 23 December 2026: see `boss-gear-draft.md`, section 9.**

**What she should win and lose.** She was built to be beaten nearly every time.
The user, 22 December 2026: "that's not great". The targets the user then agreed
to ("Those targets are good, start with Kethis"), for a first try:

| Fight | Should win about |
| --- | --- |
| Kethis, a group with a priest | 50-60% |
| Kethis, a group without one | 35-50% |
| Kethis, alone | 20-40% |
| The last boss of a dungeon | 65-75% |
| Minibosses | 80-90% |

The three dungeons' bosses were brought to the same targets the same day ("Yes,
the dungeons"; the results are in their drafts). The bosses outside
the dungeons followed on 23 December 2026 (`boss-odds-draft.md`).

**As built,** on the real rooms: 600 fights for each team (two runs of 300), one
try each, in plain level 100 gear (`sim/group-skills.js --boss`). Hits and
damage are shares of an ordinary level 100 boss (1,248 Hits, blows of 76-118).
Two or more numbers are different teams.

| Players | Hits | Damage | With a priest | Without |
| --- | --- | --- | --- | --- |
| 1 | 55% | 105% | 38% | rogue 38%, mage 38%, holy warrior 35%, warrior 26%, scout 12% |
| 2 | 160% | 95% | 48%, 80% | 13%, 34%, 60% |
| 3 | 270% | 100% | 55% | 21%, 48% |
| 4 | 465% | 105% | 64% | 15%, 48% |
| 5 | 600% | 110% | 52% | 52% |
| 6 | 785% | 115% | 80% | 30% |
| 7 | 960% | 120% | 54% | 54% |
| 8 | 1,180% | 125% | 68% | 41% |
| 9 | 1,290% | 130% | 72% | 43% |
| 10 | 1,460% | 135% | 47%, 70% | 45% |

- **Which classes you bring matters more than it did.** One set of numbers for
  each size can't put every team in the target, so they're set for the middle.
  A scout and a mage as a pair (13%), and a lone scout (12%), have it hardest.
- **Fights take** 12 to 36 rounds.
- **Tried and dropped: a chill** that stopped healing for two or three rounds
  after each breath. It worked on a priest who healed anyway, but one who
  counted the rounds won 93-100% again. Stopping healing altogether worked, but
  left a priest with nothing to do. Frostbite has nothing to time, and hardly
  touches a group without a healer.
- **Not measured:** real players' better gear, which makes it easier, and real
  players' mistakes, which don't.

## 6. The items

All ten are unique (one to a character, can't be sold or given away), rare, and
level 100. Bonuses are +9, the same as the best things in the game now.

| Item | What it is | For |
| --- | --- | --- |
| Winter's edge | a sword, frost | warrior, holy warrior |
| the hatchling's tooth | a dagger, frost | rogue |
| the white bow | a bow, frost, strung with something that isn't gut | scout |
| the icicle staff | a staff, frost, and it doesn't melt | mage |
| the dragonscale breastplate | heavy chest, Strength +9 | warrior, holy warrior |
| the dragonscale coat | medium chest, Spirit +9 | priest |
| the dragonscale jerkin | light chest, Health +9 (gear can only add 2 Dexterity) | rogue, scout |
| the frost-white robe | cloth chest, Intellect +9 | mage |
| the shed claw | worn at the neck, Health +9 | anyone |
| the Serpents' road ring | a green gold ring, Will +9 | anyone |

Priests have a frost weapon to find already, the First Singer's mace.

- **Everyone who helped gets one,** every time she's beaten, and never one they
  already have. If you fell in the fight, yours is kept on the heap for five
  minutes, so you can climb back up for it. Things your class can use come first. When you have all ten,
  you get coins only.
- **Coins,** on average, shared between you: about 5 gold towers for one player,
  34 for four, and 129 for ten.
- **Experience** means nothing at level 100, so the items are the point.

## 7. How it was built

Two halves, each tested by itself.

- **A, the new rules:** dungeons for up to ten where the area file says so (the
  three we have stay at four); a level-locked road; the breath; a boss that
  gives up and still leaves something; one item for each helper.
- **B, the place:** nine rooms, Kethis, the ten items, the maps, the help page,
  tests, the fight measured again on the real rooms, and a browser check.

## 8. Questions (the user said "Build it", so each recommendation stands)

1. **Does she give up, or die?** Recommended: she gives up and flies off. She's
   been there since the Serpent Empire, and people will beat her every week. The
   other way is that she dies and is simply back next time, like the other
   bosses.
2. **One item each, every time?** Recommended: yes. A full set for your class
   takes about four wins, and all ten takes ten. The other way is a chance at an
   item, which lasts longer but can send people home with nothing.
3. **Is her story all right?** The Serpents set her to watch their road, and she
   stayed because she liked it. Recommended: yes. If she was there before the
   Serpents, or was never theirs, only a few lines change.
