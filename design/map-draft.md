# The map (build step 10): draft

Draft, 28 November 2026. **Approved ("Yes, build it") and built the same
day:** `server/map.js`, the "map" command, the box on the web page,
`test/map.test.js`.

Small differences from the plan, found while building:

- The text map draws straight paths only; a loop that doesn't close is
  bent in the box but left out of the text map.
- A way to another area is a short line in the text map (and a blue one
  in the box); the text lists those under the map.
- The guards' rope counts as the direction you type: "east" from the wall
  walk (listed as a way off the map) and "up" from below the wall.
- Up and down marks in the box are small triangles at the room's
  right-hand corners.
- West Square's three upstairs rooms (the temple, Orlov's workshop and
  the wall walk) share one "upstairs" floor, so going up shows any of
  them you've seen.

Your picks are in the notes (7.2, "The map"):

- **Which rooms:** "Rooms you've been to".
- **Where:** "Box and a map command".
- **Markings:** "You are here", "Up and down exits", "People and shops".
- **Darkness:** "Rooms you lit stay".

## 1. The problem: rooms have no map positions

Rooms only have exits (north, east, south, west, up, down). So the game
has to work out where each room sits by walking the exits: a room north
of you goes one step up the page, and so on. A scratch script, run
outside the game, did this for all 134 rooms (8 areas) to see where it
goes wrong.

| What was counted | Result |
| --- | --- |
| Rooms that land on a spot another room already holds | 3, all in West Square |
| Pairs of exits that don't line up when a path loops back | 6 (listed below) |
| Areas laid out together as one big map | 6 clashes between areas |
| Areas laid out one at a time | no clashes between areas |
| One-way exits | 3, all intended: the fog into West Square, and the rope both ways |

The 6 exits that don't line up are three pairs in the beast wastes
(hanging trees to broken keel, bear den to wolf run, altar to Red Jaw
gate), one pair in the old mines (the collapsed and flooded galleries)
and two pairs in the tribe lands (frozen falls to bear gorge, thaw pools
to weeping stone). In each, a loop of paths doesn't close neatly.

## 2. How the map lays rooms out

- **One map page per area, one floor at a time.** That avoids all the
  clashes between areas. Up and down change the floor.
- **Clashes widen the map.** When a room would land on a spot that's
  taken, the map pushes everything beyond that line one step further out,
  so the paths stay straight and just get longer. In West Square that
  fixes all 3 clashes: no two rooms share a spot, and 4 paths come out
  two steps long instead of one.
- **Loops that don't close** are drawn as a bent line from one room to
  the other, so you can still see they connect.
- **Exits to unmapped rooms** show as a short line leading off the room,
  so you can see there's a way on without the map giving away what's
  there.
- **Exits to another area** (for example west from the Menhir to the
  West Road) show as a short arrow, and the "map" command lists them
  under the map.
- The layout is worked out once per area when the game starts (and again
  if an area file is reloaded). The game rules, rooms and exits don't
  change at all.

How many rooms are on each floor:

| Area | Ground | Upstairs | Downstairs |
| --- | --- | --- | --- |
| West Square | 19 | 3 (temple, workshop, east wall) | 1 (locksmith) |
| The grey zone | 13 | | |
| Proving ground | 5 | | 1 |
| West road | 10 | | 1 |
| Near tundra | 14 | | 1 |
| Old mines | 7 | | 7, then 6 deeper |
| Tribe lands | 20 | | |
| Beast wastes | 25 | | 1 (below the wall) |

Only the old mines really have floors; elsewhere, going up or down
leads to one room.

## 3. What the map looks like

This is the real layout from the script (every room shown, as if you'd
been everywhere), in the text style the "map" command would print. You
are `@`.

West Square, ground floor (you are on the square):

```
    [ ]-[ ]-[$]
         |
         |  [*]
         |   |
    [$]-[^]-[v]-[*]
         |   |
         |  [*]
         |
         |  [$]
         |   |
[ ]-[ ]-[@]-[ ]-[ ]-[^]
         |   |   |
        [ ] [$] [$]
```

The beast wastes (you are at the Gull's Promise):

```
                        [ ]
                         |
    [ ]-[ ]-[ ]-[ ]-[ ]-[ ]-[ ]
     |       |       |
    [ ]-[ ]-[v]-[ ]-[ ]-[ ]
     |       |       |
[^]-[ ]-[ ]-[ ]-[ ]-[ ]
 |               |
[ ]-[@]-[ ]-[ ]-[ ]
```

(The bent lines for the three loops in the beast wastes aren't drawn in
this quick sample.)

**The marks:**

| Mark | Means |
| --- | --- |
| `@` | You are here |
| `^` `v` | A way up, a way down (stairs, ladders, holes, the rope) |
| `%` | Both up and down |
| `$` | A shop, or someone you can trade with |
| `*` | A person: a quest giver, a trainer or a healer |

The text map has room for one mark per room, so it shows the first that
applies: `@`, then up/down, then `$`, then `*`. The box can show more
than one (a small icon in a corner).

## 4. The box beside the text

- A square box to the right of the game text, about 220 pixels wide. The
  page widens from 900 to about 1150 pixels to make room.
- It shows your floor of the area you're in, centered on you, about 7
  rooms across and 5 down. It moves with you.
- Above it: the area's name and the floor ("West Square, ground floor").
- It updates whenever you move or a room goes on your map, along with the
  status bar.

## 5. The "map" command

- `map` prints the text map of your area and floor (as in section 3),
  then the exits off the map: *"West, from the Menhir: to the West
  Road."*
- It prints the whole floor you've mapped, not just the part around you.
- Plain characters only, so it works over telnet later.
- In a room you can't see (darkness), it still works, showing what you've
  mapped with your mark.
- Help: "map" goes in the "Looking and moving" topic and the guide.

## 6. What goes on your map, and when

- A room goes on your map the first time you see it with light: when
  you arrive and the room is described, not "Darkness".
- In the dark, your mark still shows where you are, on a blank spot with
  no paths if you haven't seen that room with light yet.
- The map is saved with the character: a list of room names, at most a
  few thousand letters even if you've been everywhere.
- **Characters that already exist** start with only the room they're
  standing in (the game has no record of where they've been).

## 7. Tests and checks

- Command-line tests: the layout for every area has no two rooms on one
  spot; rooms go on the map only when lit; the map is saved and loaded;
  the "map" command's text; marks and their order; exits off the map.
- Both fingerprints should stay the same (combat isn't touched).
- A desktop browser check: walk around the square, go upstairs and down,
  into the mines in the dark with and without a torch, and watch the box.

## 8. Decided on the draft (28 November 2026)

The user's picks on the four open questions:

1. Other floors: "Only your floor".
2. The box size: "About 7x5 around you".
3. Clicking a room in the box: "Nothing for now".
4. Characters that already exist: "Just their current room".

Then: "Yes, build it".
