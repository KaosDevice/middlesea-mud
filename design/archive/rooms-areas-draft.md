# Rooms and areas: editing rooms from the GM screen (draft)

Draft, 28 November 2026. **Approved ("Yes, build it") and built the same
day:** `server/room-editor.js`, the Rooms section of `/gm`, the
`/api/gm/room...` routes, and `test/room-editor.test.js`.

Small differences from the plan, found while building:

- The new-room form sits under the room you're editing: it joins the new
  room to that one ("Which way from here"), and you pick its area.
- A field the screen doesn't send is left as it is (found in testing: a
  save that only changed a name would otherwise have taken "rest: inn"
  off the Pig and Shield).
- The server takes a new start option, `--areas=<folder>`, and there's a
  test launch entry, "iron-torvah-room-test", that runs the test copy of
  the game on a copy of the areas, so trying the editor never touches
  the real files.
- After making a room, the spawn and move forms pick it up straight away.

Your picks are in the notes (7.2, "Rooms and areas"):

- Edit what: "Name, text, exits, settings".
- New things: "New rooms".
- Exits: "Yes, with a tick box" (the way back too, ticked by default).
- Saving: "Check, back up, then save".

This was split off from the GM screen at your request: "maybe we have a
separate room editing piece and we can get back to that, maybe a whole
room and area module."

## 1. Where it lives

A new "Rooms" section on the GM screen (`/gm`), below the others, GM
accounts only like the rest. The area files stay the one true copy: the
screen reads them and writes them, and you can still edit them by hand.

## 2. Picking a room

- A room list (by name and area, as in the move form), plus "Where
  <player> is" for each player online.
- "Edit" loads the room into the form below.

## 3. What you can change

| Field | How |
| --- | --- |
| Name | A text box. |
| Description | A text box. Written back to the file wrapped at 70 characters, as the files are now; one paragraph, as every room has today. |
| Exits | Six rows (north, east, south, west, up, down), each a room picker or "none". Each row has a "both ways" tick box, ticked by default. |
| Light | sunlit, normal, dim or dark. |
| Terrain | city, indoors, wild, mine or tunnel. |
| Rest | none, inn or campsite. |
| Menhir | yes or no. |
| Sign | A text box (what "read sign" shows), or empty for none. |
| Search | A wreck's level, or empty for none. |

- **Both ways:** adding north from A to B also adds south from B to A.
  Taking an exit away with the box ticked also takes away the way back,
  but only if it led back to A.
- If the way back would replace a different exit B already has (B's
  south already goes somewhere else), nothing is saved and the screen
  says so; untick the box to save just the one way.
- **Not changeable here (for now):** a room's id (quests, saves and
  other files point to it), shops, trainers, healers, ropes, journeys,
  floor items and monsters. The screen shows them, greyed out, so you
  know they're there.

## 4. New rooms

- "New room" asks for an area, a name, and a room to join it to with a
  direction ("north of Gate Lane"). The way back is added too, with the
  same tick box.
- The new room's id is made from its name ("The Chalk Pit" becomes
  `chalk-pit`), with a number added if that's taken.
- It starts with light and terrain copied from the room it's joined to
  and a one-line description to replace ("A new room. Describe it
  here."). It goes into the area file after the last room, before the
  monsters.
- **Not in this piece:** deleting rooms (characters, corpses and quests
  may be in or point at a room), new areas, monsters and items.

## 5. Saving

1. The change is made to a copy of the file text (both files, when the
   way back is in another area).
2. The same area checker the game uses checks the whole world with the
   change in. If anything is wrong, nothing is written and the screen
   lists the problems ("Exit north from 'gate-lane' goes to 'x', which
   doesn't exist.").
3. If it passes, the old file is copied to
   `data/area-backups/<area>/<date and time>.txt` (the last 20 per
   area are kept), then the new file is written.
4. Only the changed lines are rewritten. Your comments, the order of
   fields, and every other room, monster and item stay exactly as they
   were.
5. The game reloads the areas straight away; players in the room see
   the change the next time they look. The screen says "Saved West
   Square. The game has reloaded the areas."
6. Each save goes in the GM log ("Edited West Square: description,
   exits.").

A known gap from before still applies: reloading the areas while
someone is fighting can leave an extra monster in that room for a while
(handoff, "Editing an area file while the server runs").

## 6. Tests and checks

- Command-line tests: each field saves and reloads; both-ways exits
  added and removed; a clash refused; a new room made, joined and given
  a unique id; a bad change refused with the checker's message and no
  file written; backups made and trimmed to 20; comments and other rooms
  untouched (the file is the same apart from the changed lines); GM
  accounts only.
- The area checker and both fingerprints stay the same (the real area
  files aren't changed by the tests; they work on copies).
- A desktop browser check on the test copy of the game: edit a
  description, add and remove an exit both ways, make a new room, walk
  into it, and see it on the map.

## 7. Decided on the draft (28 November 2026)

The user's picks:

1. Who sees an edit happen: "A hint": players in the edited room (and,
   for a new room or an exit, in the room joined to it) get "The world
   shifts subtly around you."
2. Room picker: "Area first, then room", with "Where <player> is" as a
   shortcut.

Then: "Yes, build it".
