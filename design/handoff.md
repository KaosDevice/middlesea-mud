# Iron Torvah MUD: handoff

Written at the end of the first long design chat (24 November 2026), so the
next chat can pick up cleanly.

## The project

A text-based multi-user dungeon (MUD) set in the user's fantasy world, Middle
Sea. Specifically: the dwarven city of **Iron Torvah**, five months **After
the Burn**, in early autumn. Classic MUD rules with Middle Sea mechanics on
top. Mostly the user playing solo for now.

## The files

All in the project's `design` folder:

- [design-doc.md](design-doc.md): the short design document, **approved by
  the user on 24 November 2026**. Start here.
- [iron-torvah-notes.md](iron-torvah-notes.md): every answer from the
  interview, section by section (1.1 to 7.4). This is the source of truth.
- [cast-draft.md](cast-draft.md): the first-version cast, approved by the
  user on 24 November 2026 (it started as Claude's draft)
  (trainers, shops, inns, quest givers), for the user to edit.
- handoff.md: this file.

Claude's memory for this project (loaded automatically in new chats) holds
the key decisions and the working rules below.

Source material read from the user's Middle Sea Artifacts and Claude Docs:
the World Bible, the Besarzj Binder (partly), and the Current State and
Ongoing docs. The Besarzj campaign is a different place and is not used,
except for broad world lore. Not found: the Elves, Animal Kin and Demon Lore
docs (the user may supply a link to the Elves doc).

## Rules for working on this project

1. **No EZD6, in any way.** Not its mechanics, not its terms (Circles of
   Sorcery, strikes, boons and banes, Hero Dice, "Aloofness" of the gods).
   The user has had to remind Claude twice. The World Bible mentions some of
   these; ignore them.
2. **Record only what the user actually said.** Never fill an unanswered
   question with a recommendation. Mark it open and ask again. (In the first
   session Claude invented three answers and the user had to start over.)
3. **Tell the user before building anything**: code, folders, Google Drive
   items. Wait for a yes.
4. **Before testing a section, describe what is being tested.** Tests cover
   only the section being changed.
5. Plain English. Ask a few questions at a time. Recommendations are welcome
   but must be clearly marked as Claude's.

## How the chat went

1. The user asked to be "grilled" on everything needed to build the MUD.
   Claude read the world material and proposed a process: design document,
   engine core, content pipeline, classic rules, playable slice, Middle Sea
   mechanics, hosting, then expansion.
2. First questions settled: classic MUD rules; mostly solo; a different place
   from the Besarzj campaign; web front end (telnet later); Iron Torvah;
   After the Burn.
3. The user asked for the work to be split into numbered subsections. The
   outline was: 1 The City, 2 After the Burn, 3 Beyond the Walls, 4 The
   Player Character, 5 Classic MUD Rules, 6 Middle Sea Mechanics, 7 Running
   It.
4. We went through every subsection in order, a few questions at a time,
   with answers saved to the notes after each round. One part (4.4
   priorities) used an interactive form at the user's request.
5. Parked items were then cleared in three quick batches (city, wider world,
   rules), plus 1.4 Important people (the user named six NPCs and the clans;
   Claude drafted the rest of the cast).
6. Claude wrote the design document draft. The user said generated dungeons
   and areas come later, and that change is in.

Mistakes along the way, and what changed: invented answers (now rule 2);
an invented "about 40 men" detail, corrected; EZD6 suggestions twice (now
rule 1); an inference recorded as fact (the airship), corrected. A rename
for originality: "Heart of the Mountain" became the **Heart of Fire**.

## Where we left it

- **Nothing has been built.** No code, no Google Drive folder.
- **The design document is waiting for the user's review and approval.**
- **Combat (5.3) was designed in the second chat** (24 November 2026) and
  added to the notes and the design document. Still to do: Claude drafts the
  numbers for approval, then a seeded fight simulator checks balance. The
  user said to use up to 5 agents for testing, Haiku unless Claude suggests
  otherwise. Building the simulator needs the user's yes first.
- **Update, same day:** the numbers were drafted (`combat-numbers-draft.md`)
  and the simulator built with the user's yes (`sim/`: `node sim/run.js
  --precast`, and `node sim/diagnose.js priest warrior`). Five tuning
  changes were made; the tuning log is in the draft. The user then paused
  tuning ("it looks like we are ok up until" level 40) to sort out the rest
  of the world. Known gaps are listed in section 14 of the draft. No agents
  have been used yet.
- **Later the same day:** the folder became a local git repository (author
  "MiddleSea MUD", project-only setting); checked backups go to the Google
  Drive folder "Iron Torvah MUD backups". Ancestries, the opening and
  newbie zone, and the cast were designed and approved, then the whole
  design document was approved.
- **Build step 1 (bare world) is built** with the user's yes: `server/`,
  `public/`, `test/step1.test.js`. Start it with `npm start` (or the
  "iron-torvah" launch configuration) and open http://localhost:4000. Save
  files go in `data/`, which is kept out of git.
- **Build step 2 (area files) is built** with the user's yes. Rooms live in
  `areas/*.txt` (format explained at the top of `server/areas.js` and in
  `areas/east-square.txt`); `npm run check-areas` checks them; saving a
  file reloads the running game, and a broken edit keeps the last good
  version. The first area is eight rooms around East Square, with Claude's
  draft descriptions for the user to edit.
- **Build step 3 (characters) is built** with the user's yes: ancestry,
  point buy (30 points, 20 at most after ancestry), the human and half-orc
  choices, Hits and Stamina (Power once classes exist), regeneration (three
  times as fast in rooms marked `rest: inn` or `rest: campsite`), `score`,
  the prompt line, languages with gibberish for listeners who don't know
  them, and GM cheats (`gm set`, `gm goto`). Also fixed a step 1 bug where
  two copies of one account could save over each other.
- **To make an account a GM:** stop the server, open
  `data/accounts/<login>.json`, add the line `"gm": true,` under
  `"key": ...`, and start the server again.
- **Build step 4 (combat), half A is built** with the user's yes:
  monsters in area files (`monster:` blocks), fights with timed rounds,
  range bands, Will rolls, fleeing, consider and coloured names,
  experience and levels, corpses, area refills, the stand-in club and the
  stand-in for death, and a hidden GM test area (`gm goto
  proving-ground/yard`, `gm spawn`, `gm level`). The game and the
  simulator now share `server/combat-rules.js` and `server/rng.js`
  (moved by script; simulator fingerprint unchanged). The experience
  curve is approved by the user (section 15 of the combat draft).
- **Build step 4, half B is built** with the user's go-ahead: hunters may
  follow you when you flee (still hurt, at close); gun-shy monsters may
  run from firearm hits for 3 rounds, then come back half the time
  (`moraleCheck`, waiting for firearms in step 5; test with `gm scare`);
  the opening strike from hiding (starts in melee, +20% to hit, double
  damage; nothing makes you hidden yet except `gm hide`, until sneaking
  arrives with classes in step 7); several monsters and players sharing
  a fight. Fixes: fleeing is one try per round, and a monster that turns
  on another player keeps its wounds.
- **Build step 5, half A (items) is built** with the user's yes: items
  in area files (`item:` blocks; standard ones in `areas/common.txt`),
  carrying (10 + bags), wearing and wielding (World of Warcraft slots;
  two-handed weapons, bows and long guns rule out a shield), the starting
  kit, real gear in fights (bows and guns shoot at range, hand weapon in
  melee; guns use shot and powder and reload), coins and loot from
  corpses (`loot`), get/drop/examine, and `gm give`. The loot-money rule
  is approved by the user (section 16 of the combat draft;
  `node sim/loot-money.js`). 
- **Build step 5, half B (shops) is built**: `shop:`, `sells:`, `likes:`,
  `dislikes:` and `refuses:` lines on rooms; list, buy, sell, value;
  selling at a quarter (40% liked, 10% disliked, or refused); limited
  stock (`x30`) that refills each calendar day, saved in
  `data/shops.json`. Five shops around East Square: Ivas' Goods, Ondra
  Broznez's smithy, Zora Pell's tailoring, Taras Icebreak's powder shop
  and Milena Kos's apothecary (buys pelts; potions wait for step 6).
  Build step 5 is complete. Next is build step 6 (death and healing),
  to be described to the user first.
- The user added red monster names at 25% Hits in fights (with a test);
  that change was not yet committed when half A was built.
- Smaller things still to decide: the opening moment and newbie-zone mentors
  (4.3), ancestry differences and class limits, bind rings, folk beliefs,
  and edits to the cast draft.

## Suggested next steps

1. The user reads `design-doc.md` and says what to change.
2. Design combat (5.3), a few questions at a time, saved to the notes.
3. Update the design document with combat and get the user's approval.
4. Only then: describe build step 1 ("bare world": log in, make a character,
   walk a few rooms, autosave), and start it after a yes.
