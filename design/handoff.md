# Iron Torvah MUD: handoff

Updated 24 December 2026, so the next chat can pick up
cleanly. Read this first, then the files it points to.

## The project

A text-based multi-user dungeon (MUD) set in the user's fantasy world, Middle
Sea: the dwarven city of **Iron Torvah**, five months **After the Burn**, in
early autumn. Classic MUD rules with Middle Sea mechanics on top. Mostly the
user playing solo for now. Played in the browser; Node.js server, no add-on
packages.

## Where we are right now

- **What's next (23 December 2026).** Claude suggested five improvements. Three are built
  and pushed, and the fourth, high-level balance, is built (item 1): test characters with the daily saves copy, boss moves (after lowering all the
  bosses' Hits), and the login and scrolling fixes. The user hasn't picked between these:
  1. **High-level balance.** Built with the user's picks (`design/high-level-draft.md`,
     notes 7.34). Kethis was lowered to match for five or more players. Still weak: holy warriors at 90. Still
     strong: priests, and mages from 95.
  2. **More to do past level 40:** six short side stories with an unusual item at the end.
     Drafted, with all questions answered (`design/side-stories-draft.md`, section 12; notes
     7.35). All six are built: The Good Tent (42), The Trial Run (52), The Good Plates (62),
     Half the Water (72), The Smith's Hammer (82) and What the Carter Said (92). The user
     hasn't said yet how they play. The lighthouse's cultists, with
     somebody to walk home, are built too (`design/lighthouse-cultists-draft.md`, section 9).
     Its slimes, the fourth and last
     adventure, are built as well (`design/lighthouse-slimes-draft.md`, section 9).
     **More of the docks** (`design/docks-draft.md`, section 10; notes 7.36) is built too, for
     levels 8 to 12. The user picked it over the hidden city, which is still open.
     **The Prefect's Park,** a dungeon for levels 35 to 40, is built
     (`design/park-draft.md`, section 9; notes 7.37). Weak there: a holy warrior or a mage
     alone, and groups with a mage and no priest. Nothing else is drafted.
  3. **The user plays the four boss moves** with test characters and says whether 8 seconds
     and the warnings feel right. The other dungeon bosses' moves wait for that.
  **Claude's review (24 December 2026, notes 7.38)** suggested five improvements and two
  removals. The two removals and two improvements are built, the second being risk in the
  quests' sneak, pray, read and talk (`design/quest-risk-draft.md`, notes 7.39). The
  class balance at the top is built too (`design/top-balance-draft.md`, notes 7.40).
  Kethis is easier for five players (58%, target 48), and stays so ("Leave five alone"). Priests
  now count only half their gear's Spirit for Defence
  (`design/priest-defence-draft.md`, notes 7.41). The eight
  bosses of level 73 to 100 have strengths and weaknesses that suit different classes
  (`design/boss-traits-draft.md`, notes 7.42). Uneven matchups are wanted: the user said equal
  balance everywhere "would be boring and un-strategic". A mage's
  Slow lasts 6 rounds on a boss that two or more people are fighting
  (`design/boss-slow-draft.md`, notes 7.43). Teams with good mages still beat Kethis 93 to 98%
  of the time from five players up, and she stays so ("Keep her Hits"). Not picked yet: playing
  what's built. Movement keys (walking with the number pad) are dropped, so don't offer them again:
  the user, 24 December, "it doesn't feel old school mud-accurate".
  The keep without a priest turned out to be a bug in every group fight: yours didn't end when
  a friend landed the killing blow, so once-a-fight skills stayed used. Fixed; four without a
  priest now finish 82-86% of visits (`design/keep-no-priest-draft.md`, notes 7.44).
  **Claude's second review (24 December 2026, notes 7.45)** suggested three improvements, two
  removals and two additions. The two removals are built: walking no longer writes the save file
  at every step, and the checks no longer waste time. The journal now says who near your
  level has work (`design/journal-draft.md`, notes 7.46), and eleven stories have
  new kinds of task (`design/story-tasks-draft.md` and `story-tasks-2-draft.md`, notes 7.47 and
  7.48). The late airship has its story, on a new island for levels 25 to 30, Keelrest
  (`design/airship-draft.md`, notes 7.49). Not picked: a private log of real fights, the hidden city
  as a place to live, and stories of your deeds that spread and change.
  A Drive backup was made and checked on 24 December, at commit `b3de8a7`.
- **Build steps 1 to 9 are done:** step 9 (the wider world) has the gear
  step, the near tundra (10-15), darkness with the old mines (15-25), the
  tribe lands (20-30, with barter) and the beast wastes (30-40, with war
  bands), all built. Each region started with questions saved to the
  notes, a few multiple-choice questions, a draft document with
  simulator results, the user's yes, then the build.
- **Latest commit:** check `git log -1` (this file isn't updated for
  every commit). The latest Drive backup is named by the one README in
  the backup folder (see the routine below). Check `git status` at the
  start of the next chat; if anything isn't committed or backed up, say
  so before anything else.
- **Step 10 (screens) is done:** the status bar (26 November), the map
  (28 November, design/map-draft.md: a box beside the text and a "map"
  command, rooms you've seen with light, one area and floor at a time)
  and the GM screen (28 November, design/gm-screen-draft.md: /gm, watch,
  broadcast, spawn/give/move, appeals).
- **Rooms and areas, first part, is done** (28 November,
  design/rooms-areas-draft.md): edit a room's name, description, exits
  and settings, and make new rooms, from the GM screen. Still to come in
  that module, when the user asks: new areas, monsters and items, and
  shops, trainers and the rest of a room's fields.
- **Latest (15 December 2026, notes 7.9):** `design/sharing-draft.md` is
  approved and built: unique items, giving, shared kills, and healers
  sharing in kills. Classes from 40 to 100
  (`design/classes-to-100-draft.md`) are approved; Mend and Blessing on
  friends are built. Levels 40 to 50 (`design/northern-sea-draft.md`,
  notes 7.10) are approved, and both halves are built. **Levels 50 to 60
  (`design/deep-ice-draft.md`, notes 7.11) are approved, with all five
  recommendations, and both halves are built and pushed.** **Levels 60
  to 70 (`design/below-draft.md`, notes 7.12) are approved, with all six
  recommendations, and both halves are built.** **Levels 70 to 80 (`design/rampart-draft.md`, notes 7.13) are
  approved, with all seven recommendations, and both halves are built (the cap is
  80, notes 7.13).** **Levels 80 to 90 are
  the Empire's border: `design/border-draft.md` (notes 7.14) is approved, with
  all seven recommendations. Both halves are built (the cap is 90,
  notes 7.14).**
  **Levels 90 to 100 are behind the Last Door, the ending:
  `design/last-door-draft.md` (notes 7.15) is approved, with all eight
  recommendations. Both halves are built: the cap is 100, and the game can
  be played from 1 to 100.**
  **Dungeons (22 December 2026, notes 7.17):** the user asked for three, at
  levels 25, 50 and 75, then a white dragon for level 100 characters, one at a
  time. The first, the hill fort (`design/hill-fort-draft.md`), is built. So is
  the second, the slave ship *Ruin* (`design/ruin-draft.md`). The third,
  Shut-Gate Keep (`design/keep-draft.md`), is built too. The
  white dragon and the North Pass (`design/dragon-draft.md`), for one to ten
  players of level 100, are built as well. None of the four has been played by a
  person. Kethis
  and the three dungeons' bosses are tuned to the win rates the user agreed
  (notes 7.17), and since 23 December so are the 22 bosses outside the dungeons,
  which now get stronger as players join the fight (`design/boss-odds-draft.md`,
  notes 7.20). The sewer dungeon, the smugglers' den for
  levels 15 to 20 (`design/sewer-draft.md`), is built as well, and not yet played
  by a person. So are groups, tells and chat (`design/groups-draft.md`, notes 7.21),
  the fight panel (`design/fight-panel-draft.md`, notes 7.22),
  and better dungeon loot (`design/dungeon-loot-draft.md`, notes 7.23).
  All 36 bosses were then set for players in found gear, not plain gear
  (`design/boss-gear-draft.md`, notes 7.24), and corrected in notes 7.31.
  Rest speeds up past level 40, and the daily patrols there pay 5% of a level
  (`design/leveling-draft.md`, notes 7.25). The city, the camps and the free giants
  now remember what a player does for them (`design/factions-draft.md`,
  `server/standing.js`, notes 7.26). The first quest for friends of the city, The
  Short Count, is built (`design/short-count-draft.md`, notes 7.27), and so is the
  first for friends of the camps, Washed Hands (`design/washed-hands-draft.md`,
  notes 7.28). The free giants' first is The Big Pot (`design/big-pot-draft.md`,
  notes 7.29).
  **Ready-made test characters** (`design/test-characters-draft.md`, notes 7.30) are
  built: a GM can make one of any class and level on the GM screen, so the regions,
  dungeons and bosses can now be played by a person. The game also copies its saves
  once a day.
  **All 36 bosses have fewer Hits** (`design/boss-stats-draft.md`, notes 7.31): the
  simulator had counted gear twice. Use its numbers, not `boss-gear-draft.md`'s.
  **The four last dungeon bosses each have a move** you answer with "dodge" or "brace"
  (`design/boss-moves-draft.md`, notes 7.32). Not yet played by the user; the other
  bosses can have one once they have been.
  **Wrong passwords now slow down, and the page stays put when you scroll back** (notes
  7.33). Its last point lists what hosting for friends still needs.
  **Before writing Black Keep people, demons, demon cults or beastmen, read
  `design/abyssal.md`** (names, words and who speaks what; notes 7.18).
  Monsters that
  attack on sight hold off from someone with a quest task in that room.
  The area map is `design/world-map.html`; `node scripts/world-map.js`
  redraws it after an area changes.
- **The user is walking around the game and reporting what they find.**
  Each report goes in `design/playtest-list.md`; nothing on it is
  waiting except two ideas the user has said to hold (American spelling
  for old text, wandering monsters).
- **Latest work (3 December):** the Fallen Coast (`design/fallen-coast-draft.md`):
  13 rooms southwest of the Serpent Stones for levels about 10 to 18,
  with a broken lighthouse and new "enter"/"exit" exits; then its
  monsters, **built and committed** (3 December 2026,
  the user's "Commit"): wandering scaled ones on the shore
  (`design/scaled-ones-draft.md`, `server/wander.js`) and two patrols on
  the cliff top, three scaled scouts and a sea roc
  (`design/cliff-patrols-draft.md`, `server/patrol.js`). Not yet played
  by a person. **The lighthouse, piece 1, is built and committed (4 December 2026,
  the user's "Commit")** (`design/lighthouse-draft.md`, `server/lighthouse.js`,
  `test/lighthouse.test.js`): the door at 16, the 30-minute claim and
  reset, adventure 1 (the scaled ones' expedition). Not yet played by a
  person. Adventures 2-4 follow, each with its own draft, measuring and
  yes, in the agreed order 3 (undead), 2 (cultists, with the escort),
  4 (slimes) (notes 6.5, "The lighthouse adventures"; their open points
  are listed there). **Adventure 3 (the undead) is built** (4 December
  2026, `design/lighthouse-undead-draft.md`, `test/lighthouse-undead.test.js`;
  each claim now rolls adventure 1 or 3): the rotten door, the undead
  rules, the keeper's wail, the drowned crew. Checked in the browser by
  Claude; not yet played by the user. Next: adventure 2 (the cultists,
  with the escort), then 4 (slimes), each with its own draft. Before that (30 November): the class balance, then
  Dockside and the ice crabs (`design/ice-crabs-draft.md`): five rooms
  by the harbor, Brakka Ironfin's story and Petr Solny's daily. The user's next idea
  for the docks, more from the Ice Devil's Horn and its barkeep, is
  built (`design/docks-draft.md`). The world's current counts are printed
  by `npm run check-areas`.

## What's built (index)

Each piece in one line, oldest first (25-29 November 2026); the full
entries (decisions, code, tests) are in `design/built.md`. Step 7 (the
grey zone, classes and trainers, raises and sneaking) is summed up
there too.

- The fast start (`test/step7g.test.js`)
- The West Gate fix (`test/step8-west.test.js`)
- Step 8 half A: talk, accept, journal, abandon (`test/step8a.test.js`)
- Step 8 half B: the western road and its quests (`test/step8b.test.js`)
- The master monster reference (`design/monsters.md`, `npm run monsters`)
- Step 9's plan: one region at a time, levels to 40, journeys
- Gear step half A (`test/gear-a.test.js`)
- Gear step half B (`test/gear-b.test.js`)
- Shop lists ("list" by tier, "list all")
- The near tundra (`test/step9-tundra.test.js`)
- Darkness
- The old mines are built (`test/step9-dark.test.js`, `test/step9-mines.test.js`)
- The tribe lands are built (`test/step9-barter.test.js`, `test/step9-tribes.test.js`)
- Travel and barter hints
- Player help (`test/help.test.js`)
- Talking to shopkeepers (`test/shop-talk.test.js`)
- The game screen's status bar (`test/status-bar.test.js`)
- Fixes from the user's walk-around (`test/start-zone-fixes.test.js`, `test/trainers.test.js`)
- NPC descriptions and colors (`test/npcs.test.js`)
- Help on skills and spells, and short forms (`test/skill-shortcuts.test.js`)
- Process tools (`test/check-all.test.js`)
- Dropped items vanish after 20 minutes (`test/dropped-items.test.js`)
- Class kits from trainers (`test/class-kits.test.js`)
- Any command by its first three letters (`test/short-commands.test.js`)
- Critical misses, misfires and monster critical hits (`test/critical-misses.test.js`)
- Mixed pairs on the western road (`test/west-road-mix.test.js`)
- The beast wastes (`test/beast-wastes-rules.test.js`, `test/step9-wastes.test.js`)
- The mage fix (`test/mage-fix.test.js`)
- The map (`test/map.test.js`)
- The GM screen (`test/gm-screen.test.js`)
- Rooms and areas (`test/room-editor.test.js`)
- Writing to read (`test/writing.test.js`)
- Diagonal exits (`test/diagonal-exits.test.js`)
- Rooms that change after a quest (`test/quest-done-room.test.js`)
- Fixes from play, 28-29 November (`test/step4.test.js`, `test/step9-tundra.test.js`, `test/npcs.test.js`)
- Three western-road rooms (`test/west-road-additions.test.js`)
- GM invis, kill, revive and heal (`test/gm-commands.test.js`)
- Poison, half A: venom (`test/poison.test.js`)
- Poison, half B: numbing and Cleanse (`test/poison.test.js`)
- Fire and frost for spells, half A (`test/fire-frost.test.js`)
- Burning, half B (`test/burning.test.js`)
- Paralysis and slow, half A (`test/conditions.test.js`)
- Use Poison, players' venom (`test/use-poison.test.js`)
- Slow, Haste and the swiftness draught (`test/slow-haste.test.js`)
- Hold Person and Hold Monster (`test/holds.test.js`)
- Karl's daily, Rats in the Cellar (`test/cellar-rats.test.js`)
- The class balance, 30 November: Dex gear cap, level gap, class fixes, Blink as an escape (`test/class-balance.test.js`, `test/mage-fix.test.js`)
- Dockside and the ice crabs, Brakka's story and Petr's daily (`test/ice-crabs.test.js`)
- The Fallen Coast's rooms and the lighthouse, "enter" and "exit" (`test/fallen-coast.test.js`)
- The Fallen Coast's monsters: shore wanderers and cliff-top patrols (`test/scaled-ones.test.js`, `test/cliff-patrols.test.js`)
- The lighthouse, piece 1: the door, the claim, the reset and adventure 1 (`test/lighthouse.test.js`)
- The lighthouse, adventure 3: the undead (`test/lighthouse-undead.test.js`)
- Unique items: one each, never passed on, "discard" (`test/unique-items.test.js`)
- Giving items and money to another player (`test/giving.test.js`)
- Shared kills: experience, coins and items split between those who hurt it (`test/shared-kills.test.js`)
- Mend and Blessing on other players (`test/heal-friends.test.js`)
- Levels 40 to 50, half A: cap 50, gear tiers 45 and 50, the level 45 skills (`test/level-45.test.js`)
- Levels 40 to 50, half B: the northern sea (`test/northern-sea.test.js`)
- Levels 50 to 60, half A: cap 60, gear tiers 55 and 60, the level 55 skills (`test/level-55.test.js`)
- Levels 50 to 60, half B: the deep ice (`test/deep-ice.test.js`)
- Levels 60 to 70, half A: cap 70, gear tiers 65 and 70, the level 65 skills (`test/level-65.test.js`)
- Levels 60 to 70, half B: below the engine (`test/below.test.js`)
- Levels 70 to 80, half A: cap 80, gear tiers 75 and 80, the level 75 skills (`test/level-75.test.js`)
- Levels 70 to 80, half B: the Giant's Rampart (`test/rampart.test.js`)
- Levels 80 to 90, half A: cap 90, gear tiers 85 and 90, the level 85 skills, rivals (`test/level-85.test.js`)
- Levels 80 to 90, half B: the Empire's border (`test/border.test.js`)
- Levels 90 to 100, half A: cap 100, gear tiers 95 and 100, the level 95 skills, the Warden title (`test/level-95.test.js`)
- Levels 90 to 100, half B: behind the Last Door, the ending (`test/last-door.test.js`)
- The hill fort, the level 25 dungeon, and the rules for all three dungeons (`test/dungeon-rules.test.js`, `test/hill-fort.test.js`)
- The *Ruin*, the level 50 dungeon (`test/ruin.test.js`)
- Shut-Gate Keep, the level 75 dungeon (`test/keep.test.js`)
- The North Pass and the white dragon, level 100 (`test/dragon.test.js`)
- Attackers on sight hold off in your quest rooms (`test/quest-hold-off.test.js`)
- Ready-made test characters, "gm remake" and the daily copy of the saves (`test/test-characters.test.js`, `test/save-backups.test.js`)
- Boss moves, "dodge" and "brace" (`test/boss-moves.test.js`)
- Slowing password guessing, and scrolling back while text arrives (`test/login-limits.test.js`)
- High-level balance: the level gap past 50, Arcane focus, Skyfall, holy warriors (`test/class-balance.test.js`)
- A lighter page, and faults kept apart (`test/status-changes.test.js`, `test/tick-safety.test.js`)
- Risk in the quests' other ways (`test/quest-risk.test.js`)
- Fights end when a friend kills the last foe (`test/level-65.test.js`)
- Class balance at the top, levels 70 to 100 (`test/class-balance.test.js`)
- Walking saves every few seconds, and quicker checks (`test/walk-saves.test.js`)

## Known gaps and open items

- **Combat balance** (combat draft, sections 14 and 18-21): rogues at level
  15 win only 80% of even fights; warriors and scouts beat tougher monsters
  too often at high levels; mages are weak (worst at 35-40); priests dip
  around level 25. Rogues and mages also come out weakest in every
  region's measurements; after the mage fix, mages still win almost
  none of their fights with named monsters (0-4%), or with tough
  monsters at their level. Tuning was paused by the user; nothing has
  been changed without the user's choice. **Restarted 30 November 2026
  (combat draft section 24):** fresh baseline (mages now strong at
  15-25), both gear kinds measured, the cause of the high-level gap
  found (players' Attack and Defence grow about 1.4 a level, monsters'
  1), and a "level gap" rule tried at 2-4% (it hits every class equally,
  so it doesn't fit alone). The user paused there; nothing in the game
  changed. **Cause found (combat draft section 25):** Dexterity growth
  (+1 Attack and Defence a point, mostly from the gear assumption) carries
  warriors', scouts' and rogues' late lead; armour, Heavy blow and weapon
  growth matter much less. Balance aims at the tuned / six-mastercrafted
  character (the user, 30 November), with the same goals at every level.
  Trials so far (simulator only, all in section 25): Dex counts half,
  monsters growing faster from 20, warrior and scout trims, and gear
  adding at most +2 Dex. The Dex gear cap flattens the late climb best
  without touching level 15, but drops priests' even fights. **Section
  26:** the priests' dip at 25 is mostly the test priest Smiting until
  it runs out of Power (Smite as built is worse than a weapon blow with
  Divine Inspiration; only x1.5 damage makes it worth casting); a red
  monster's step (+20 Hits, +5 Attack and Defence) shrinks with level,
  so no class can meet "about 95 even, under 20 red" late on; the Dex
  cap plus a level gap of about 3% puts warriors and scouts near every
  goal, leaving rogues, priests and holy warriors weak on yellow and
  mages strong at 15-25. **Class by class (the user, 30 November):**
  base "Dex cap + gap 3%", rogues first. **Section 27:** rogues hit as
  often as scouts but deal less a round; venom and hiding (left out of
  the balance runs) each add about 10 on yellow; Evade as built costs
  more than it gives; no single small lift reaches yellow 65 before 40
  (+1 Hit every 2 levels comes closest). Part 5 (the user's pick, "New
  play base, then lifts"): a rogue played with venom and without Evade
  is about right from 35 with no rule change; levels 15-25 stay weak,
  and every lift tried grows with level, so it overshoots at 35-40.
  Part 6 (the user's pick, "Try early-only lifts"): +16 Hits at 15
  fading to none by 35 lifts 15-25 to about the warriors' level and
  leaves 35-40 untouched; a flat +8 does similar early but nudges 40.
  Part 7: `design/rogue-hits-draft.md` (front-loaded Hits) is
  approved, to be built only together with the Dex cap and gap once the
  other classes are done (the user: "Approve, build with the base").
  Priests were next (the user, 30 November: "priests").
  **Section 28:** on the base, a priest that never Smites has no dip at
  25 (even 88-95) but is short at every level; a flat +8 Hits fits every
  goal but yellow; Smite as built is still a trap. Part 6 (the user's
  pick, "Hits + Smite fix trials"): +8 Hits with +2 weapon damage comes
  closest for all three gods; Smite x1.5 makes casting it worthwhile for
  Ilomadar and Krakatal but overshoots for Praxas. Part 7: drafted in
  `design/priest-fix-draft.md` (+8 Hits, +2 weapon damage, Smite help
  line; Hits growing in to +8 by 15) is approved, to be built only
  with the base once the other classes are done (the user: "Trim early,
  then approve"). Holy warriors were next (the user, 30 November).
  **Section 29:** on the base, holy warriors are a few points short on
  even fights, with a dip at 35 when Blessing arrives, and well short
  on yellow; red is fine. Blessing before the fight (a tactic; the new
  simulator switch `hwBlessFirst`) helps Ilomadar and Krakatal at 35;
  +2 damage does most of the work on yellow. Drafted in
  `design/holy-warrior-fix-draft.md`: +6 Hits growing in by 15, +1
  weapon damage below 15 and +2 from 15 (the user's picks "+6 Hits, +2
  dmg, trim early" and "Grow in, +1 dmg below 15") is approved (the
  user: "Approve"), to be built with the base once the other classes
  are done. Mages were next (the user, 30 November).
  **Section 30:** on the base, mages go up in steps (far too strong at
  15, 20, 25, 30; near the goals the level before), the test mage wastes
  turns on Blink from 35, and Blink doesn't help fleeing (tested in the
  game: the monster closes again in the same round). Drafted in
  `design/mage-balance-draft.md`: spell damage +10% instead of +25%,
  spell dice growing every level, Blink as an escape (the user's picks
  "Blink first, then smooth", "check it then draft", "Blink flees by
  itself") is approved (the user: "Approve"), to be built with the
  base. Every class has now been looked at.
  **Section 31 (built, 30 November 2026):** all four fixes measured
  together on the base (`sim/all-classes.js`: every class even 92-100,
  yellow mostly 42-78, red under 20 to 35), then built with the base
  (the user: "Yes, build it all"): gear adds at most +2 Dex, the 3%
  level gap, the rogue, priest, holy warrior and mage fixes, Blink as an
  escape. Still open: red at level 40 is 17-37 for every class (the
  shrinking red step, a monster question); Krakatal priests a little
  high; the two +3 Dex items (engineer's gloves, captain's ring) now
  give +2; Blink as an escape not played by a person.
- **Gear:** how quickly mastercrafted drops really fill a character's
  slots hasn't been played by a person. (New characters' weak start was
  answered by the class kits.)
- **Named monsters** (the mastodon at 12, the war-leader at 21) are set so
  a well-geared character a few levels above wins about 4 times in 10
  alone; groups can't be simulated yet.
- **Torches** only burn between fights, so they last a little longer than
  30 minutes of real play.
- **Editing an area file while the server runs** (found in the fifth
  chat's browser check): the live reload (`reloadAreas` in
  `server/index.js`, `combat.setWorld`) keeps monsters that are in a
  fight and also spawns fresh ones, so a hunter's room can briefly hold
  two. Only happens when someone edits areas mid-fight; not decided
  either way.
- **Not built yet:** from the GM screen: new areas, monsters, items,
  shops and trainers (rooms themselves can be edited and made); bind rings; folk beliefs; more factions;
  generated dungeons; telnet; the other gods.
- **Agents:** the user allowed up to 5 Haiku agents for playtesting; none
  used yet (anything costing credits needs the user's yes first).

## Build order (from the approved design document)

1. Bare world - done
2. Area files - done
3. Characters - done
4. Combat - done
5. Items and money - done
6. Death and healing - done
7. The newbie zone, classes and trainers, stat raises, sneaking - done,
   including the fast start
8. Quests - done
9. The wider world - done: the gear step, the near tundra, darkness and
   the old mines, the tribe lands, the beast wastes
10. Screens (map, bars, hotkeys; then the GM screen) - done: the status
    bar with exit and quick buttons (notes 7.6), the map
    (design/map-draft.md) and the GM screen (design/gm-screen-draft.md).
    Editing rooms from the GM screen is built
    (design/rooms-areas-draft.md); new areas, monsters, items, shops and
    trainers from it come later, when the user asks

11. Moving out (the Ubuntu machine, port forwarding, automatic backups)

## Rules for working on this project

1. **No EZD6, in any way.** Not its mechanics, not its terms. The user's
   Elves doc is written for EZD6: use its lore only.
2. **Record only what the user actually said.** Never fill an unanswered
   question with a recommendation; mark it open and ask. If the user
   answers the question box with a message instead of picking, offer the
   recommendations again and wait for a pick before building (the user,
   27 November 2026: "reoffer recommendations if I haven't responded just
   to make sure please"; this overrides the user's global "go with your
   recommendation" habit for this project). When the user picks options,
   record their picks in their words.
3. **Tell the user before building anything** (code, folders, Drive items)
   and wait for a yes. Steps are described first, usually with a few
   multiple-choice questions for decisions the notes don't settle, saved to
   the notes (as open) before asking. Claude's own additions are listed
   separately and need the user's yes.
4. **Before running tests, say what is being tested.** Run all of them
   (the user's pick, 27 November 2026, "Run all tests; add a note"); they
   take a few seconds.
5. Plain English. A few questions at a time. Recommendations clearly marked.
6. **Commit only when the user says "Commit"**; one descriptive commit per
   finished piece; never push. Run `npm run check-all` and check for
   private details first (no usernames, IP addresses, passwords, the test
   password).
7. **The user sometimes edits code and notes directly.** Check
   `git status`/`git diff` before building on a file, and build on their
   change.
8. **Offer a Google Drive backup once per sitting** (routine below; the
   user's pick, 27 November 2026, "Once per sitting"): when the user says
   they're stopping, and before starting a big build. If a chat starts
   with commits that aren't backed up, say so.
9. Big steps are built in two halves, shown to the user between halves.
10. Prefer leaving rules alone when a fix could be behaviour instead.
11. **Numbers:** measure in the simulator before and after; never change an
    approved number without the user's choice. Try fixes in the simulator
    only, show the numbers, and let the user pick.
12. Pronouns: where the cast list doesn't give a character's, write around
    it, or choose one in a draft and list it for the user to change (the
    user, 27 November 2026: "pronoun selections are fine").
13. **Every new zone follows the design document's section 7** ("Rules for
    every new zone"): plain American English, a description and "talk" for
    every NPC, a "shows" phrase for every readable thing, the colors, and
    the checks before calling it done.
14. **Keep this handoff current, not a diary** (the user's yes, 27
    November 2026). After each finished piece, rewrite "Where we are right
    now" so it is true today, give the piece one short entry in
    `design/built.md` (where its decisions are, its code and its tests),
    and add one line to the "What's built" index here (the user, 30
    November 2026: "move built list"). No running test counts in
    entries (only the one in "Files"), no commit-by-commit history
    (that's `git log`), and no backup file names (see the backup
    routine). When a later decision replaces an earlier one, add a
    pointer next to the old one in the notes.
15. **What the user reports from playing goes in
    `design/playtest-list.md`**, in the user's words, with its status
    (waiting, fixed, committed). Move it to "Done" once committed.
16. **Shorter chats** (the user's picks, 30 November 2026: "Shorter
    chats", "Past ~200k tokens"). One feature, one half-build or one batch
    of playtest notes per chat. When the conversation passes about 200k
    tokens, Claude says so at the next natural stop (after a commit, or
    after a plan is agreed) and suggests a fresh chat, starting from this
    handoff. Measured 30 November: re-sending the conversation so far was
    two-thirds of every chat's cost (`node scripts/token-report.js`).
17. **Number crunching goes to a cheaper model** (the user, 30 November
    2026). Simulator batches, combat tests, many runs of a spell or
    fight, and sweeps over settings go to a subagent on Sonnet (or Haiku
    for plain run-and-tabulate jobs), not the main chat. The brief names
    the exact `sim/` commands, seeds and run counts; the subagent returns
    only a short table and what stands out. Say in one line when
    handing off. The main chat still makes the design calls and shows
    the user the numbers (rule 11). Not worth it for one quick run.

18. **No counting, tallies, roll calls, countdowns or knocks as plot devices** in
    new stories and room texts (the user, 15 December 2026: "why are so many of
    the plots about count downs and numbers of knocks"). Claude had overused
    them. Build stories on people and what they want. This includes 90 to 100,
    where the user added: "no weird number related plot elements, no nodes and
    etc, no AI typical storytelling." So: plain motives, plain speech, ordinary
    detail and real outcomes; no coy hints or eerie one-line endings.

## Files

- `design/design-doc.md`: the approved design document (later decisions
  added in italics).
- `design/iron-torvah-notes.md`: every decision, the source of truth.
- `design/built.md`: one entry per finished piece (decisions, code,
  tests); the handoff's "What's built" is its index.
- `design/cast-draft.md`: the approved first-version cast.
- `design/classes-draft.md`: the approved classes, skills, gods and prices
  (with the four fixes marked).
- `design/combat-numbers-draft.md`: combat numbers and their status, the
  tuning log, known gaps (14), experience curve (15), loot money (16), the
  full skill lists measured (18), fixes tried (19) and chosen (20), hiding
  (21).
- `design/monsters.md`: every monster (generated by `npm run monsters`).
- `design/gear-draft.md`: the gear list as approved (tiers, weights, prices,
  shops, drops, measurements).
- `design/near-tundra-draft.md`: the near tundra as approved.
- `design/old-mines-draft.md`: darkness and the old mines as approved.
- `design/tribe-lands-draft.md`: the tribe lands and barter as approved.
- `design/player-help-draft.md`: the player help as approved.
- `design/shopkeeper-talk-draft.md`: talking to shopkeepers as approved.
- `design/playtest-list.md`: what the user reports from playing, in their
  words, and what became of each.
- `design/npc-descriptions-draft.md`: the NPC descriptions and colors as
  approved, with the user's notes on them.
- `design/quests-draft.md`: step 8 half B as approved (rooms, monsters,
  quest text, rewards, simulator results).
- Every other `design/*-draft.md` is one approved piece, named in its
  entry in `design/built.md`: class kits, critical misses, the beast wastes, the mage
  fix, the map, the GM screen, rooms and areas, mixed pairs, diagonal
  exits, the western-road additions, poison, burning, conditions
  (monsters' paralysis and slow) and player conditions (Use Poison,
  Slow, Haste, the holds). `design/world-bible-iron-torvah-draft.md` is
  the approved Iron Torvah summary of the world bible.
- `server/`: the game. `index.js` web server; `game.js` commands;
  `combat.js` fights; `combat-rules.js` shared formulas (with the
  simulator); `inventory.js`, `items.js`, `shops.js`; `death.js` (corpses,
  menhirs, `recover`); `healing.js` (`heal`, `drink`); `zone.js` and
  `zone-script.js` (the grey zone); `classes.js`, `class-data.js`,
  `skills.js` (classes and their skills); `raises.js`; `stealth.js`;
  `quests.js` and `quest-script.js` (quests, givers, the journal); `story-tasks.js` (doing things in
  order, trails, choosing what to say); `work.js` (who has
  work near your level, for the journal);
  `help.js` and `help-topics.js` (help topics and the /guide page);
  `shop-talk.js` (what shopkeepers say); `npcs.js` (finding, describing
  and coloring NPCs); `gm.js` (the GM screen) and `room-editor.js`;
  `map.js`; the conditions: `poison.js`, `burning.js`, `conditions.js`
  (paralysis and slow) and `use-poison.js` (players' venom);
  `wander.js` (wandering monsters, a room's "wanders:") and `patrol.js`
  (patrols, a monster's "patrol:"); `lighthouse.js` (a room's "door:",
  the claim, the clock and the reset, and the "adventure:" blocks behind
  the door); the status
  bar data is in `game.js` (`statusData`);
  `areas.js` (area-file reader, format at the top); `accounts.js`,
  `characters.js`, `ancestries.js`, `languages.js`, `store.js`, `rng.js`,
  `config.js` (start room, arrival room, first menhir, starting kit,
  renamed rooms).
- `public/`: the web page (plain text with color markers like `{red}..{/}`
  (grey, green, white, yellow, orange, red);
  also `{npc}` sky blue and `{item}` bold white; markers don't nest).
- `areas/`: `west-square.txt` (31 rooms: West Square and streets, 6 shops
  including Vesna's poisons, the menhir, the Temple of Ilomadar, the
  trainers, the Forge-Shrine of Krakatal, Karl's two cellars and their
  giant rats, Dockside, the Ice Devil's Horn and the ice crabs under the
  docks),
  `gear.txt` (700 items, generated by `npm run make-gear`; never edit by
  hand), `west-road.txt` (14 rooms beyond the menhir: the patrol area, levels
  5 to 10), `near-tundra.txt` (15 rooms: the near tundra, levels 10 to 15),
  `old-mines.txt` (20 rooms: the old mines, levels 15 to 25),
  `tribe-lands.txt` (20 rooms: the tribe lands, levels 20 to 30; Brannoc's
  list is written by `npm run make-gear`),
  `beast-wastes.txt` (26 rooms: the beast wastes, levels 30 to 40),
  `fallen-coast.txt` (13 rooms southwest of the Serpent Stones, levels
  about 10 to 18, with the broken lighthouse; scaled ones wandering the
  shore and two patrols on the cliff top; the lighthouse's door at level
  16, with its four adventures behind it),
  `grey-zone.txt` (13 rooms: the newbie zone), `common.txt`
  (standard items), `proving-ground.txt` (6 rooms: hidden GM test area, with test
  monsters for GMs to spawn: the fire imp, grave ghoul and mud-lurker).
- `test/`: one file per step or piece (named in its index line above), 1,275
  tests in 120 files, all passing (the Blessing/Mend misfire test in
  `test/skill-shortcuts.test.js` fails by chance now and then; the user
  said "Leave it", so just run check-all again). `npm test`
  runs `scripts/run-tests.js`, which loads `scripts/quick-passwords.js` so that
  the tests' made-up passwords are scrambled quickly (the game never loads it).
  `check-all` reports one fewer, because it compares the fingerprints itself and
  leaves out `test/check-all.test.js`. Plain `node --test test/` still works, slower.
- `sim/`: the combat simulator.
  - `node sim/run.js --precast` must give fingerprint **77a0b5d6b593**
    (the tuned numbers) unless combat numbers are deliberately changed.
  - `node sim/run.js --precast --skills` (full class skills, holy
    warriors, the four fixes, the mage fix, and the class balance as
    built via `sim/built.js`) gives **fa3e1aec4762** (bbc65eda2884
    until priests' Defence changed, notes 7.41); with `--before`
    (the same run before the class balance) **f19072e1237b**.
  - `node sim/all-classes.js` every class on the base with and without
    its fix (section 31); `sim/built.js` is the game as built for the
    simulator (its own defaults are the numbers before the balance).
  - `node sim/mage-fixes.js` measures the mage fix against the numbers
    before it; `node sim/beast-wastes.js` measures the beast wastes
    (`--before-mage-fix` for the old mage); `node sim/northern-sea.js`
    levels 40 to 50, `node sim/deep-ice.js` levels 50 to 60, `node sim/rampart.js` levels 70 to 80, `node sim/below.js` levels
    60 to 70, `node sim/border.js` levels 80 to 90, `node sim/last-door.js`
    levels 90 to 100 (all use
    `sim/past-40.js`); `node sim/group-skills.js` plays group fights on the
    game's own code (Challenge, Guard, Grandmother Maw; `--boss` for one boss, with
    `--worn=6` for found gear and `--answers=50` for how often a boss move is answered; `--80`, `--90` and
    `--100` for the skills and bosses of those levels).
  - `node sim/tune-skills.js` tries skill fixes; `node sim/hide.js`
    measures hiding; `node sim/effects.js` measures weapon effects;
    `node sim/gear.js` and `gear-tables.js` the gear list; `near-tundra.js`
    `old-mines.js` and `tribe-lands.js` the regions (the mines with a darkness option; the tribe lands with barter goods per hour);
    `node sim/poison.js` measures venom on the level-8 spiders and
    `node sim/poison-numbing.js` numbing on the frost spiders (the
    simulator's poison option, off unless asked for); `node
    sim/burning.js` fire weakness for Kindle and Firebolt and burning
    attacks (options `fire` and `burn`, off unless asked for);
    `node sim/conditions.js` paralysis, slow and haste (options
    `paralyse`, `slow` and `haste`, off unless asked for);
    `node sim/player-conditions.js` players' venom, Slow, Hold and Haste
    (options `pPoison`, `pSlow`, `pHold`, off unless asked for);
    `node sim/gear-classes.js` every class in three kinds of gear, with
    the draft level-gap option `--gap=N` (off unless asked for);
    `node sim/class-growth.js` no-dice breakdown of each class against
    a monster N levels up; `node sim/growth-whatif.js` takes one source
    of growth away at a time (Dex, armour, Heavy blow, weapon);
    `node sim/priest-whatif.js` priests and holy warriors: where their
    turns go, one lift at a time, Power kept back before Smiting, and
    Smite cost and damage, the play base plus lifts, Hits and Smite trials, the package
    from level 5, the early trim, then holy warriors blessing first
    plus lifts and their early trim (`--part=1` to `10`, `--gap=N`);
    `node sim/mage-whatif.js` mages on the base: where the fights go,
    the Blink habit, smoothed and trimmed spell damage, the package from
    level 5 (`--part=1` to `3`);
    `node sim/rogue-whatif.js` rogues on the base (cap + gap 3%): where
    the fights go, venom and hiding, tactics, small rule lifts, the new
    play base plus lifts, early-only Hits, per-level Hits rules (`--part=1` to `7`);
    `node sim/ice-crabs.js` the ice crabs and the big hungry ice crab;
    `node sim/scaled-ones.js` and `node sim/cliff-patrols.js` the Fallen
    Coast's wanderers and patrols; `node sim/lighthouse.js` the
    lighthouse (`--v4` is the setting built); `node
    sim/lighthouse-undead.js` adventure 3 (`--holy=N`, `--every=N`,
    `--keeper=N`; the fight options `holy` and `fear`, off unless asked
    for);
    `node sim/half-b.js` measures the western road's
    monsters and quest rewards; also `diagnose.js`, `xp-curve.js`,
    `loot-money.js`, `pace.js`.
- `data/` (not in git): save files with password hashes; `shops.json`;
  `save-backups/`, a copy for each of the last 14 days (`npm.cmd run
  restore-saves` puts one back, with the game stopped).

## Commands for the user

- `npm start`, then open http://localhost:4000.
- **The desktop shortcut** (asked for 27 November 2026): "Iron Torvah" on
  the PC's desktop (which is in OneDrive) opens a PowerShell window
  running `npm.cmd run start-lan` in the project folder (npm.cmd, not
  npm: see "PowerShell and npm" below), then opens the game
  in the browser after 3 seconds. Its icon is `launcher/iron-torvah.ico`.
  Close the window (or Ctrl+C) to stop the game. Start the game this way
  for play: servers started from Claude's preview pane get stopped by the
  app.
- **Playing from another PC at home** (notes 7.1, the user's "Yes, add
  it"): `npm run start-lan` (or launch config `iron-torvah-lan`) listens
  on the home network too and prints this PC's address to type on the
  other PC. `npm start` stays this-PC-only. Windows Firewall already
  allows Node.js inbound on private networks (checked 27 November 2026),
  and the home network is set to Private. Plain http: passwords aren't
  encrypted on the network, and anyone on it can make an account. Not
  the same as reaching it from outside (later, on the Ubuntu machine).
- **PowerShell and npm** (29 November): PowerShell on this PC won't run
  scripts, so plain `npm` fails there ("npm.ps1 cannot be loaded"). In
  the user's own PowerShell, type `npm.cmd` instead (`npm.cmd run
  set-password -- <login>`); every `npm run ...` below works that way.
  The desktop shortcut uses `npm.cmd` (the user's pick). Claude's
  PowerShell tool isn't affected.
- `npm run check-all` runs every check (the area checker, both combat
  fingerprints against the approved values in `scripts/check-all.js`, all
  tests), side by side, in about 15 to 30 seconds and ends with "All checks pass." or what
  failed. If combat numbers are deliberately changed, update the
  fingerprints there and below together.
- `npm run restart` stops the running game (port 4000, and the
  shortcut's window) and starts it again through the desktop shortcut,
  so changes are picked up. Anyone playing is dropped; characters
  autosave (at most the last 5 seconds of walking are lost). (The stopping and starting are in `scripts/game-process.js`.)
- `npm run set-password -- <login name>` gives an account a new password
  (29 November; there's no other way, since only a salted hash is kept).
  The user types it twice, hidden; it stops the running game first and
  starts it again, since the game keeps accounts in memory. Claude never
  types the user's password. Tests `test/set-password.test.js` use
  `--data=<folder>`, which never stops the game.
- `npm test` runs all tests; `npm run check-areas` checks the area files,
  the quests and the monster document; `npm run monsters` rewrites
  `design/monsters.md` (the master monster reference, generated from the
  area files; never edit it by hand) after any monster change;
  `npm run make-gear` rewrites `areas/gear.txt` and the four shops' gear
  lists and Brannoc's barter list from the approved formulas (never edit
  those by hand either).
- `node scripts/token-report.js` measures where a chat's tokens went
  (the newest chat; `--recent 3` for the last three, or give transcript
  files). Copies made when a chat is resumed are counted once.
- **To make an account a GM:** stop the server, open
  `data/accounts/<login>.json`, add `"gm": true,` under the `"key"` line,
  start again (save it without a byte-order mark). GM commands: `gm set`,
  `gm goto` (e.g. `proving-ground/yard`), `gm spawn`, `gm level`, `gm give`,
  `gm hide`, `gm scare`, `gm tally`, `gm invis`, `gm kill`, `gm revive`,
  `gm heal`, `gm remake` (test characters only) (`help gm` lists them all). GMs can `join` any class.
- **The GM screen:** a GM account sees a "GM screen" button in the game's
  status bar (it pops the screen out, logged in), or open
  `http://localhost:4000/gm` and log in. Open appeals show as a number in
  its window title. Appeals are kept in `data/appeals.json` and GM actions
  in `data/gm-log.json`. Its Rooms section edits the real area files
  (with a backup of each in `data/area-backups/`).
- **Area folder option:** `node server/index.js --areas=<folder>` runs the
  game on another copy of the area files. The launch entry
  "iron-torvah-room-test" (port 4001) uses `data-browser-test/areas`:
  copy `areas\*.txt` there first, and delete `data-browser-test` after.
- **The user's existing characters** wake in the Grey Hall and must go
  through the zone (or `gm goto`), keeping their level and gear.

## How Claude tests in the browser

- Launch configuration `iron-torvah-browser-test` (port 4001, save folder
  `data-browser-test/`, gitignored). Make the test account and character
  through the server's API with a small Node script in the scratchpad
  (`/api/register`, `/api/characters`, `/api/characters/setup`, with a
  random password saved to a scratchpad file), stop the server, add
  `"gm": true` and any class, level or room wanted (write the file as
  UTF-8 **without** a byte-order mark, or the server can't read it),
  restart, then log in through the page. Wait for the character to be in
  the world before typing commands. Keep
  the generated test password in the scratchpad, never in chat or git.
  Delete `data-browser-test` and the password file afterwards.
- Check desktop size only for now (the user, 25 November 2026: "we
  aren't doing phone and tablet sizes now").
- The browser batch tool takes at most 25 actions per call.

## Tool notes

- Python isn't installed; use Node for scripted edits.
- PowerShell breaks multi-line `git commit -m` messages with quotes in
  them: write the message to a file in the scratchpad and use `git commit
  -F <file>`.
- Scripted replacements with Node: apostrophes inside JavaScript strings
  need escaping (`\'`); after editing a server file, `node --check` it.
- Write edit scripts to the scratchpad and run them with the PowerShell
  tool (after refreshing PATH); one-line `node -e` with quotes breaks.
  Have each script check that every text it replaces is found exactly once.
- Test characters for darkness must not be dwarves (Darksight); the test
  helpers make a human with `choices: { plus, minus }` and
  `extraLanguage`.
- Region tests check every exit leads back, the menhir is apart from the
  campsite and empty, and hunters (monsters that attack on sight) are
  alone in their room.

## Google Drive backup routine (also in Claude's memory)

Folder "Iron Torvah MUD backups" (its id is kept in Claude's memory, not here).
Once per sitting, with everything committed and the user's yes:

1. Search the folder for "iron-torvah-files-" to get the commit ids
   already backed up, and for the current README (untrashed, "README" in
   the title; there should be exactly one, and its name says which commit
   is the latest backup. This file doesn't name it, because every backup
   comes after the commit that would update it).
2. `npm run backup-prep -- --out <scratchpad folder> --note "<what's new
   since the last backup>" --older "<ids>"`. It refuses if anything isn't
   committed or a check fails; it writes `iron-torvah-files-<commit>.zip`
   (git archive), `iron-torvah-history-<commit>.bundle` (git bundle
   --all) and `README-<commit>.txt` (restore steps, older snapshots oldest
   first, test count, SHA-256 checksums), and prints each file's
   `sha256:<hash>:<path>` reference.
3. Upload the three with the Drive connector: the reference in
   `base64Content` (forward slashes, `C:/Users/...`), `contentMimeType`
   set and `disableConversionToGoogleType` true (or a .txt becomes an
   empty Google Doc). Search the folder for the commit id: exactly three
   files.
4. **Move the previous README to the Drive trash.**
5. Download the zip and bundle back, then `npm run backup-verify --
   --readme <README> --zip <download> --bundle <download>`: it compares
   the checksums, clones the bundle into a temporary folder, runs
   check-all there and deletes the clone. It ends "Backup verified."
