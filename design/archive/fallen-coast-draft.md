# The Fallen Coast (draft)

**Status: approved ("Yes, build it") and built, 3 December 2026.** The user's request is in the notes (6.5, "The Fallen Coast").
Rooms only for now: the monsters come next, by a new way (random monster
generation for this area), so none are drafted here. Everything below is
Claude's draft wording for the user to change.

## 1. Where it goes

A new area file, `areas/fallen-coast.txt`, area id `fallen-coast`, for
levels about 10 to 18. It joins the western road at the Serpent Stones
(the user's pick), by a path going southwest.

```
 western road: The Serpent Stones
                   \ southwest
                 The Broken Cliff  (the cliff face, with the path down)
                   | down
  Upper (cliff top), east to west:
       Gully Edge -- Wind Top -- Scrub Heath -- Lighthouse Headland
                       | down                       | enter
  Lower (shore), east to west:                    The lighthouse
  Foot of the Cliff -- Boulder Strand -- Scree Run -- Wreck Rocks
       ^ up from here to the Broken Cliff
```

- **The way in:** southwest from the joining room to the Broken Cliff;
  "down" from there to the Foot of the Cliff, the east end of the lower
  row.
- **The lower row** runs west: Foot of the Cliff, Boulder Strand, Scree
  Run, Wreck Rocks (a dead end).
- **The climb:** from the Boulder Strand (lower room 2), "up" to the Wind
  Top (upper room 2). (Claude's pick from "about room 2 or 3".)
- **The upper row** runs the same way, parallel above: Gully Edge (a dead
  end at the east, looking across a gully at the Broken Cliff), Wind Top,
  Scrub Heath, Lighthouse Headland.
- **The lighthouse:** "enter" from the Lighthouse Headland; inside, "up"
  floor by floor, and a trap door "down" from the ground floor to the
  cellar. Three floors above ground: ground, middle, lamp room (the
  user's pick), so 4 lighthouse rooms with the cellar. "Enter" and
  "exit" are new exit words (the user's pick, see section 3).
- 13 rooms in all: the Broken Cliff (a ninth room, the user's pick),
  the eight outside rooms and the four in the lighthouse.
- Every exit leads back the way it came. No menhir, no campsite.

## 2. The rooms

Outside rooms are sunlit and wild. Inside the lighthouse: indoors, dim,
except the lamp room (sunlit, its roof is gone) and the cellar (dark).

**The Broken Cliff** (a ninth room)
"The path from the road ends where the land does. Here a whole slice of
the cliff has fallen away into the sea, leaving a raw face of black rock
and a wide slope of rubble at its foot. A narrow path, cut in zigzags
across the face, goes down to the shore. To the west, past a deep gully,
the cliff top runs on towards a lonely tower."

### The lower row (the shore)

- **The Foot of the Cliff:** "The zigzag path comes down here onto a
  beach of black boulders, each one wet and slick with weed. The cliff
  rises straight up behind you. In front of you there is nothing but
  rock and grey sea, and the cold spray drifts over everything. The
  shore runs west under the cliff."
- **The Boulder Strand:** "Boulders the size of carts lie where they fell
  from the cliff, and the sea hisses and booms between them. Nothing grows
  here. A goat track, steep and crumbling, climbs the cliff face toward
  the top. The shore goes on east and west."
- **The Scree Run:** "A long slope of loose scree spills from the cliff
  down into the water, and every step sends stones rattling into the
  waves. Old bones and driftwood are wedged among the rocks, bleached
  gray. The shore goes on east and west."
- **The Wreck Rocks:** "The shore ends at a jumble of black rocks that
  run out into the sea like broken teeth. The ribs of an old ship are
  jammed among them, green with weed. High above, on the cliff top, the
  lighthouse leans out over the water. There is no way on but back
  east."

### The upper row (the cliff top)

- **The Gully Edge:** "The cliff top ends at a deep gully cut by a
  stream. Across it you can see the fallen face of the Broken Cliff and
  its zigzag path, but there is no way over. The wind never stops here.
  The cliff top runs west."
- **The Wind Top:** "The top of the goat track, on an open stretch of cliff
  top where the wind leans on you like a hand. The grass is cropped short
  and flattened, and the sky is huge and empty above you. The goat track
  goes down to the shore; the cliff top runs east and west."
- **The Scrub Heath:** "Low, wind-bent bushes and gorse cling to the thin
  soil, all growing sideways, away from the sea. A few gulls hang in the
  wind at the cliff edge. Ahead, to the west, the broken lighthouse
  stands against the sky."
- **The Lighthouse Headland:** "The cliff top narrows to a bare headland
  with the sea on three sides. The lighthouse stands here, a tall tower
  of gray stone, cracked from top to bottom, its lamp room open to the
  sky. Its iron-bound door hangs open."

### The lighthouse

- **The Lighthouse, Ground Floor:** "A round stone room with a cold
  hearth, a broken table and the keeper's empty bunk. A stone stair
  winds up the wall. In the floor, a wooden trap door is set into the
  flagstones. Daylight shows through the crack in the wall."
- **The Lighthouse, Middle Floor:** "A round room once used for stores:
  split barrels, rotted rope and a rack of empty oil jars. The crack in
  the wall is wide enough here to put your arm through, and the wind
  moans in it. The stair goes on up and back down."
- **The Lamp Room:** "The top of the tower. The great lamp is smashed,
  its brass frame twisted, and half of the roof is gone, so the wind
  blows straight through. From here you can see a long way along the
  coast, and straight down to the rocks below. The stair goes down."
- **The Lighthouse Cellar:** "A cold cellar cut into the rock under the
  tower, reached by a ladder from the trap door. Water drips from the
  ceiling, and the floor is wet. Old casks line one wall. It is
  completely dark."

## 3. Code

- A new area file and the joining room's new exit in `west-road.txt`.
- If "enter" and "exit" become real exit words (question 3), the game
  learns two new directions, "in" and "out", typed as "enter"/"in" and
  "exit"/"out"/"leave". The map shows them like "up" and "down" (a
  marker, not a line on the grid). Every place that lists directions
  (sneak, the status bar's exit buttons, help) gets them too.
- A test file `test/fallen-coast.test.js`: every exit leads back, you
  can walk the whole loop, "enter" and "exit" work, no monsters yet.
- `design/built.md`, the handoff index and `npm run check-areas` counts.

## 4. The user's picks (3 December 2026)

"Serpent Stones (Recommended)"; "3: ground, middle, lamp
(Recommended)"; "New 'in' and 'out' exits (Recommended)"; "A ninth room
(Recommended)".

## 5. Claude's additions (need the user's yes)

1. The climb from the shore is at lower room 2 (the Boulder Strand), up
   to upper room 2 (the Wind Top).
2. The Gully Edge (upper room 1) is a dead end looking across at the
   Broken Cliff; the Wreck Rocks (lower room 4) is a dead end under the
   lighthouse.
3. The room wording, names and light levels above.
4. The Serpent Stones' description gains a line about the path going
   southwest toward the sea.
