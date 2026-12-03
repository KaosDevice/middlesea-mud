# Wandering scaled ones on the Fallen Coast shore (draft)

**Status: built 3 December 2026** (`design/built.md`, "The Fallen Coast's monsters"). Approved 3 December 2026. The user ticked
all of Claude's additions in section 4, then, after the measurements
(section 5), picked "At most one clawed per group (Recommended)" and
"Yes, build it as drafted (Recommended)". **That pick changes section 1
and addition 4:** a group has at most one clawed kind (it attacks on
sight); the others are armed kinds that wait. The user's request and picks are in the
notes (6.5, "Wandering monsters on the shore"). Everything not marked as
the user's pick is Claude's draft for the user to change.

## 1. The rules (the user's picks)

- **Where:** only the four shore rooms: the Foot of the Cliff, the
  Boulder Strand, the Scree Run and the Wreck Rocks. The cliff top waits
  for its patrolling monster (later).
- **When:** a shore room with no scaled ones in it rolls a chance when a
  player walks in (25%), and again every 2 minutes while a player stays
  (25%). Rooms with nobody in them roll nothing and stay empty.
- **How many:** 1 (60%), 2 (30%) or 3 (10%).
- **Level:** near the players' level, kept within 10 to 18.
- **Aggression:** by kind. The clawed kinds attack on sight; the armed
  kinds wait to be attacked.
- **How long:** each stays at most 15 minutes, then leaves (it
  vanishes). If its time runs out in a fight, it fights on and leaves
  after. When the players leave, the scaled ones stay out their 15
  minutes.
- **What they drop:** experience, coins by level and the usual chance of
  a mastercrafted item, like every other monster, plus sometimes a
  trophy to sell.
- Everything else follows the usual monster rules: strength by level,
  "consider", hunters following you when you flee, hiding, corpses.

## 2. The four kinds (Claude's draft)

All ordinary (not weak or tough). Their level is set when they turn up.

| Kind | Fights with | Attacks on sight | Other |
|---|---|---|---|
| a scaled crawler | bite and claw | yes | hunter: may follow you when you flee |
| a scaled lurker | bite and claw | yes | |
| a scaled spear-bearer | a bone spear, leather harness | no | weapon user |
| a scaled raider | a bone club and leather shield | no | weapon user |

- **a scaled crawler:** "A hunched, man-sized thing with gray-green
  scales, a wide fish mouth full of needle teeth and webbed hands tipped
  with black claws. It moves over the rocks on all fours, fast and low,
  and its round eyes never blink."
- **a scaled lurker:** "A pale, heavy creature with a ridge of fins down
  its back and scales crusted with barnacles. It crouches among the
  boulders like one of them until it moves. Its gills flutter in the
  cold air."
- **a scaled spear-bearer:** "A tall, scaled figure that walks upright,
  in a harness of cracked black leather. It carries a spear tipped with a
  long, sharpened bone and watches you with its head tilted, the way a
  bird watches a worm."
- **a scaled raider:** "A broad, scaled figure in a jerkin of stitched
  sealskin, carrying a club made from a whale's jawbone and a round
  leather shield. Strings of shells and small bones rattle at its belt."

**Lines the room sees** (Claude's draft):

- Arriving: "A scaled crawler drags itself up out of the surf." (two:
  "Two scaled ones climb out of the waves: a scaled raider and a scaled
  lurker.")
- Leaving: "The scaled spear-bearer slips back into the sea."

## 3. Treasure

- Coins by level and the usual chance of a mastercrafted item (as every
  monster; nothing new).
- **Trophies** (Claude's draft): the clawed kinds sometimes drop "a
  scaled hide" (30%), the armed kinds "a bone fetish" (30%), each worth
  2 silver moons to a shop. (For comparison: a musk ox hide from the
  near tundra is worth 1 moon; coins from a level 14 monster average
  about 2.8 moons.)

## 4. Claude's additions (need the user's yes)

1. **The level:** the highest-level player in the room, then minus 1
   for each extra monster in the group (a pair one level below, three
   two levels below), then 1 up or down at random, kept within 10 to 18.
   So a level 14 player meets one at 13-15, a pair at 12-14 each, three
   at 11-13 each. To be measured first (section 5), since two or three
   clawed ones all attack at once.
2. **No rolls while scaled ones are there:** a room that already has
   scaled ones rolls nothing until they are gone.
3. **Invisible GMs roll nothing** (so a GM can look around in peace).
   Hidden players still roll, but the clawed kinds don't see them
   (as now: monsters that attack on sight don't see anyone hidden).
4. **A mixed group:** each monster in a group is picked at random from
   the four kinds, so a pair can be one clawed and one armed (like the
   western road's mixed pairs: a waiting one doesn't join its partner's
   fight).
5. The four kinds' names, descriptions, the arrival and leaving lines,
   and the trophies above.
6. **The help:** one line in "help travel" that the Fallen Coast's shore
   has creatures that come and go from the sea.

## 5. Measuring (before building, with the user's yes)

With the simulator, for players at levels 10, 12, 14, 16 and 18 (each
class, the base gear): one scaled one at their level, a pair at one
below, three at two below (with 0, 1, 2 or 3 of them attacking at once).
The goal is the same as the regions so far: a single one about an even
fight, a pair or three harder but mostly winnable. Run by a subagent on
Sonnet (handoff rule 17), returning one short table.

### Results (3 December 2026, `node sim/scaled-ones.js 1000 12345`)

Win% across the 10 class rows, "lowest-highest (middle)". Pairs and
threes here all attack at once.

| Meeting | Player 10 | 12 | 14 | 16 | 18 |
|---|---|---|---|---|---|
| One, a level below | 99-100 (100) | 99-100 (100) | 98-100 (99) | 99-100 (100) | 97-99 (99) |
| One, your level | 99-100 (99) | 94-100 (98) | 88-98 (96) | 96-100 (98) | 91-99 (96) |
| One, a level above | 93-100 (96) | 82-98 (95) | 36-88 (81) | 91-97 (94) | 90-98 (97) |
| Two, a level below | 1-68 (47) | 4-82 (60) | 1-64 (35) | 0-83 (50) | 0-67 (29) |
| Two, your level | 2-70 (47) | 1-60 (29) | 0-36 (11) | 0-62 (25) | 0-43 (12) |
| Three, two below | 0-4 (1) | 0-25 (9) | 0-6 (1) | 0-35 (8) | 0-6 (1) |
| Three, one below | 0-3 (1) | 0-8 (2) | 0-2 (0) | 0-10 (1) | 0-3 (0) |

- Singles are about right (an even fight at every level).
- Two or three attacking at once are far too hard: mages win 0-4% of
  pairs, rogues 6-30%, scouts 8-41%; Krakatal priests do best (pairs
  64-83%). Nobody wins more than 35% against three.
- The dip at player level 14 (rogues 36% against one a level above) is
  the classes' own, not the scaled ones'.
- Under the draft's mixed groups, only the clawed ones attack at once
  (the armed ones wait and fight alone), so all-attack pairs come about
  1 time in 4 and all-attack threes 1 time in 8.

### Re-measured: at most one clawed per group (the user's pick)

Every fight one-on-one, but the group fought back to back with no rest
(Hits, Stamina and Power carried over; buffs cast fresh each fight).
`node sim/scaled-ones.js 1000 12345` (the first table: `--old`).

| Group, all fought back to back | Player 10 | 12 | 14 | 16 | 18 |
|---|---|---|---|---|---|
| Two, a level below | 10-96 (87) | 17-98 (93) | 10-93 (79) | 1-98 (88) | 0-93 (74) |
| Two, your level | 9-97 (88) | 3-92 (73) | 1-76 (52) | 0-91 (69) | 0-79 (50) |
| Three, two below | 0-70 (46) | 1-93 (84) | 0-79 (49) | 0-98 (75) | 0-79 (36) |
| Three, one below | 0-66 (45) | 0-77 (60) | 0-68 (32) | 0-84 (43) | 0-61 (23) |

- This is the hardest way to meet a group: the armed ones wait, so a
  player can rest between fights or walk away instead.
- Mages can't fight a group back to back (pairs 0-17%: their Power runs
  out); rogues are the weakest fighters (pairs at their level 21-64%);
  priests the strongest (Krakatal pairs 76-98%). Warriors and holy
  warriors win but end on 15-30% of their Hits.
- At level 10 every monster is held at level 10, so groups there are a
  little harder than the rule intends.

## 6. Code (once approved)

- A new area-file line for a room's wandering table, so other areas can
  use it later:

      wanders: scaled-crawler, scaled-lurker, scaled-spear-bearer, scaled-raider | levels 10-18

  The four kinds are ordinary monster entries in
  `areas/fallen-coast.txt` with no spawn line (their level line is only
  used by "gm spawn").
- `server/wander.js`: the chances, the group, the level, the 15-minute
  clock and leaving after a fight. `combat.spawn` takes a level for
  the monster.
- `design/monsters.md` (by `npm run monsters`) lists the four kinds.
- Tests `test/scaled-ones.test.js`, with fixed dice: the chances, group
  sizes, levels, the clock, leaving after a fight, staying when the room
  empties, invisible GMs, and the trophies.
