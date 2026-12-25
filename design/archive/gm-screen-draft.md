# The GM screen (build step 10): draft

Draft, 28 November 2026. **Approved ("Yes, build it") and built the same
day:** `server/gm.js`, the `/api/gm/...` routes in `server/index.js`,
`public/gm.html` and `public/gm.js`, the "appeal" command, and
`test/gm-screen.test.js`.

Small differences from the plan, found while building:

- "Go there" on an appeal fills in the spawn and move forms with that
  room, and picks the player in the move form if they're online.
- In the desktop app's browser pane the "GM screen" button opens the GM
  screen in the same tab (the pane has no separate windows); in a normal
  browser it opens a window of its own. The login goes after the `#` in
  the address, which never reaches the server, and the page removes it
  straight away.
- A GM's own words can't carry color codes: `{` and `}` are taken out of
  broadcasts, appeals and answers.
- "appeal" is also found by "help appeal" and "help stuck" (the Death
  and menhirs topic).

Your picks are in the notes (7.2, "The GM screen"):

- Where: "I like it's own page, have it be able to pop out."
- First version: watch and broadcast; spawn, give, move; appeals. ("Edit
  rooms" was picked too, then moved to a later piece of its own: "maybe
  we have a separate room editing piece and we can get back to that,
  maybe a whole room and area module.")
- What players see: "Seen as the world": what happens, never a GM's name.

## 1. Who can use it

- Only accounts marked as GMs (`"gm": true` in the account's save file,
  as today for the typed GM commands). Everyone else gets "This page is
  for GMs." The server checks this on every GM request, not just on the
  page.
- The same login as the game. You don't need a character in the world to
  use it: you can watch from outside.

## 2. Where it lives

- **Its own page, `/gm`.** Open it in a browser tab and log in, as with
  the game.
- **Popping out:** when a GM account plays, the game screen shows a "GM
  screen" button beside the Help button. It opens `/gm` in a window of its
  own, already logged in, which you can move beside the game window (or
  onto another screen). Players never see the button.
- Plain, like the game page: the same dark look and the same font.

## 3. Watching

A table of everyone in the world, updated every second:

| Column | Shows |
| --- | --- |
| Name | Character name, and the account (smaller) |
| Level | Level and class |
| Where | Room name, with the area (for example "Gate Lane, West Square") |
| Hits | Hits now and most, as a bar like the status bar's |
| Doing | "fighting a white wolf", "hidden", "in the dark", or blank |
| Idle | Time since their last command |

- Click a name for more: Stamina, Power, experience, coins, what they
  wear and carry, and their active quests. (Looking only; nothing
  changes.)
- Above the table: how many are online, and the time the game has been
  running.

## 4. Broadcasting

- A box and a "Send to everyone" button.
- Everyone in the world sees it at once, in yellow, as a voice of the
  world with no name (the wording is question 1 below).
- The GM screen keeps a short list of the last few messages sent.

## 5. Spawning, giving and moving

Each is a small form: pick from lists, then a button. The lists show
names, not file codes ("a white wolf (level 12, near tundra)").

- **Spawn a monster:** pick a monster and a room (or "where <player>
  is"). The room sees "<Monster> arrives." Aggressive monsters attack as
  they do now. A spawned monster stays until killed, and doesn't come
  back afterwards (question 2).
- **Give an item:** pick a player and an item (and a count, for
  ammunition). The player sees "You find <item> in your pack." Nobody
  else sees anything.
- **Move a player:** pick a player and a room. If they're fighting, the
  fight ends for them. They see "The world blurs around you, and you
  find yourself somewhere else," then the new room. The room they leave
  sees "<Name> vanishes."; the room they reach sees "<Name> appears."
- The screen shows a line after each action: "Spawned a white wolf in
  Wolf Ridge." These are also kept in a small GM log file
  (`data/gm-log.json`, the last 500 actions), so you can see what was
  done when.

The typed GM commands ("gm spawn", "gm give", "gm goto"...) stay as they
are.

## 6. Appeals

- **Players** type `appeal <words>`: "appeal my corpse is stuck in a
  wall". They see "Your appeal is sent. A GM will answer when they can."
  It records the character, the room and the time.
  - At most 3 open appeals per character, so nobody can flood it.
  - `appeal` on its own shows their open appeals and any answers.
- **The GM screen** lists open appeals, oldest first, with a count at the
  top of the page (and in the window's title, so you notice it from
  another window). Each has:
  - **Answer:** type a reply. The player sees it in yellow: "An answer to
    your appeal: ...". If they're not online, they see it when they next
    come in.
  - **Close:** marks it done (with or without an answer).
  - **Go there:** fills in the spawn/move forms with that player's room.
- Appeals are saved in `data/appeals.json`, so they survive a restart.
  Closed ones stay in a "closed" list (the last 100).
- "help commands" and the help topic "Death and menhirs" (stuck corpses)
  mention `appeal`.

## 7. Not in this piece

- Editing rooms and building areas: a later piece of its own ("rooms and
  areas").
- Watching what a player sees (their screen text): left out; it's private.
- Kicking or banning players, and changing a character's level or stats
  from the screen: not asked for. The typed `gm level` still works for
  your own character.

## 8. Tests and checks

- Command-line tests: only GM accounts get the page's data and actions;
  the player table; broadcast reaches everyone; spawn, give and move do
  what they say and send the right lines (no GM names); appeals are
  saved, limited to 3, answered (online and offline) and closed; the GM
  log.
- Both fingerprints should stay the same (combat isn't touched).
- A desktop browser check: a GM and a player side by side, popping the
  screen out, and each action clicked for real.

## 9. Decided on the draft (28 November 2026)

The user's picks:

1. Broadcast wording: "A voice of the world" (in yellow: A voice carries
   across Iron Torvah: "...").
2. Spawned monsters: "Stays until killed".
3. Answers to appeals: "Unsigned" (in yellow: An answer to your appeal:
   "...").

Then: "Yes, build it".
