# Iron Torvah MUD: handoff

Rewritten at the end of the second long chat (24-25 November 2026), so the
next chat can pick up cleanly. Read this first, then the files it points to.

## The project

A text-based multi-user dungeon (MUD) set in the user's fantasy world, Middle
Sea: the dwarven city of **Iron Torvah**, five months **After the Burn**, in
early autumn. Classic MUD rules with Middle Sea mechanics on top. Mostly the
user playing solo for now. Played in the browser; Node.js server, no add-on
packages.

## Where we are right now

- **Build steps 1 to 5 of 11 are built, tested and committed** (latest
  commit `6413df8`, backed up to Google Drive and verified).
- **Build step 6 (death and healing) is built, tested, committed
  (`e054723`) and backed up to Drive (verified).
- **Build step 7 is split into three parts** (user agreed): 1 the zone
  and the tally, 2 classes and trainers, 3 stat raises and sneaking.
  **Part 1 was described and approved; half A (the Hall and the Yard) is
  built, tested, committed (`8cd2c88`) and backed up to Drive (verified).** Decisions are in the notes,
  section 4.3 ("Decided before build step 7, part 1") and 5.1 ("Decided
  before build step 7"). Code: `server/zone.js`, the zone's words in
  `server/zone-script.js`, rooms in `areas/grey-zone.txt`; new characters
  start at `grey/hall` (config START_ROOM). **Half B (the Stores, the
  Wilds with the zone's menhir, the Fog, eight tasks in all, tally items,
  the level-5 check, the one-way exit to East Square and "start over") is
  built, tested, committed (`cf347fc`) and backed up to Drive (verified).
  Part 1 is done.** Part 2 (classes and trainers): the user's ten answers
  are in the notes (5.2, "Decided before build step 7, part 2"); Claude's
  draft lists, gods and prices are in `design/classes-draft.md`,
  **approved ("Approve the draft")**. **Part 2 half A is committed
  (`8ddacd1`) and backed up to Drive.** It added trainer rooms (Trainers' Row east end, Orlov's
  workshop up the stair, the temple for priests; area-file line
  `trainer:`), `join` (god for priests and holy warriors), `skills`,
  `learn` with the approved prices, pools for each class (holy warriors:
  half of Spirit + level), and the gods' weapon rules. Code:
  `server/classes.js`, data in `server/class-data.js`. **Half B is built
  and tested, not yet committed:** moves and spells in fights
  (`server/skills.js`; `cast <spell>`, moves by their own word, e.g.
  `heavy`), weapon skill now in attack/defence/damage as the simulator
  assumes, priests' Spirit bonus to Defence, rogues' dagger criticals,
  off-hand weapons with Two weapons. **Measured** with the new
  `node sim/run.js --precast --skills` (combat draft section 18): rogues
  and scouts from 25 far too strong, holy warriors too weak from 15,
  mages still weak. Fixes tried in the simulator only
  (`node sim/tune-skills.js`, combat draft section 19); **the user chose
  four ("Yes, apply them") and they are built** (section 20; notes 5.2):
  Evade and Dirty trick take your round at 10% each, Quick shot once per
  fight, holy warriors' Spirit bonus to Defence, Kindle free. Skills-run
  fingerprint now `c7e9389a5421`. Known gaps left: rogues at 15, high-level
  warriors and scouts, mages, priests around 25. **Part 2 is committed
  (`97842fc`) and backed up to Drive.**
- **Step 7, part 3 (stat raises and sneaking): the user's eight answers
  are in the notes (5.2, "Decided before build step 7, part 3"). Hiding
  measured with `node sim/hide.js` (combat draft section 21). The user
  said "Yes, build part 3" (hide chance and Claude's five additions in
  the notes). **Both halves are built and tested, not committed:** half A
  stat raises (`raise <stat> <stat>`, `server/raises.js`); half B hiding
  and sneaking (`hide`, `sneak <direction>`, `server/stealth.js`; opening
  strike starts in melee with a hand weapon, at close with a bow or gun;
  attack-on-sight monsters ignore the hidden; speaking or walking
  normally gives you away).
- **Left in step 7:** the fast start (a short questionnaire for accounts
  with a level 5+ character), which the user put "Later, after classes".
  It needs describing first. Classes offered are saved as
  `zone.offered` when a character walks out of the fog; part 2 (classes
  and trainers) uses them. Measured: tasks give 190 of the 400
  experience needed for level 5; the rest comes from Wilds monsters.
- Step 6: the user said "Go"
  on 24 November 2026, approved the healing prices ("Approve prices") and
  chose "Yes, costs the attack" for draughts in a fight. All in
  `iron-torvah-notes.md` (search "Decided before build step 6").
- Built: `server/death.js` (corpses saved on the owner's character,
  menhirs, half experience, `recover`), `server/healing.js` (`heal`,
  `drink`/`quaff`), area-file lines `menhir: yes`, `healer: <name>` and
  item `heals: <n>`, the menhir room east of the East Gate, the Temple of
  Ilomadar **up** from East Square (all four flat exits were taken), and
  healing draughts at Milena Kos's. Claude's small choices, told to the
  user: no corpse if you carried nothing; one corpse per death; halving
  and the quarter round up; `loot` takes bags first; `score` shows where
  your corpse is; drinking at 0 Hits ends "standing by will alone"; if you
  can't afford full temple healing you get what you can pay for.
- The description given for step 6, in short: carried items and coins stay
  on your corpse (worn gear stays on you); the corpse never rots and only
  its owner can loot it; you return at the nearest menhir (counted in rooms
  walked) with a quarter of your Hits; experience is halved for 30 minutes
  of real time (shown in `score`); `recover` moves your corpse to East
  Square, once an hour; the first menhir is a new room just outside the
  East Gate (a `menhir: yes` area-file line); a Temple of Ilomadar off East
  Square where Sister Hester heals for a fee (`heal`); healing draughts from
  Milena Kos that anyone can `drink`; Claude drafts the prices for
  approval. Claude's own additions to confirm: if there is no walking route
  to any menhir (e.g. the GM proving ground), you go to the first menhir in
  the world, outside the East Gate.
- Bind rings, generated dungeons and the GM side of appeals are **not** in
  step 6.

## Build order (from the approved design document)

1. Bare world - done
2. Area files - done
3. Characters - done
4. Combat - done (halves A and B)
5. Items and money - done (halves A and B)
6. Death and healing - done (halves A and B; commit `e054723`)
7. The newbie zone (levels 1-5, mentors, the fog, classes and trainers;
   also the 2 stat raises every 5 levels, and sneaking for opening strikes)
8. Quests
9. The wider world (old mines, tundra, tribe lands, beast wastes)
10. Screens (map, bars, hotkeys; then the GM screen)
11. Moving out (the Ubuntu machine, port forwarding, automatic backups)

## Rules for working on this project

1. **No EZD6, in any way.** Not its mechanics, not its terms. The user's
   Elves doc is written for EZD6: use its lore only.
2. **Record only what the user actually said.** Never fill an unanswered
   question with a recommendation; mark it open and ask. (This project's
   notes override the user's global "go with your recommendation" habit.)
3. **Tell the user before building anything** (code, folders, Drive items)
   and wait for a yes. Steps are described first, usually with a few
   multiple-choice questions for decisions the notes don't settle, saved to
   the notes before describing.
4. **Before running tests, say what is being tested.**
5. Plain English. A few questions at a time. Recommendations clearly marked.
6. **Commit only when the user says "Commit"**; one descriptive commit per
   finished piece; never push. Check for private details first (no
   usernames, IP addresses, passwords, the test password).
7. **The user sometimes edits code directly** (e.g. red monster names at
   25% Hits, with a test). Check `git status`/`git diff` before building on
   a file, and build on their change.
8. After each commit, offer a Google Drive backup (routine below).
9. Big steps are built in two halves, shown to the user between halves.
10. Prefer leaving rules alone when a fix could be behaviour instead.

## Files

- `design/design-doc.md`: the approved design document.
- `design/iron-torvah-notes.md`: every decision, the source of truth.
- `design/cast-draft.md`: the approved first-version cast.
- `design/combat-numbers-draft.md`: combat numbers, tuning log, known gaps
  (section 14), the approved experience curve (15) and loot money (16).
- `server/`: the game. `index.js` web server; `game.js` commands; `combat.js`
  fights; `combat-rules.js` shared formulas (with the simulator);
  `inventory.js` and `items.js` items; `shops.js`; `areas.js` area-file
  reader (format documented at the top); `accounts.js`, `characters.js`,
  `ancestries.js`, `languages.js`, `store.js`, `rng.js`, `config.js` (start
  room, starting kit).
- `public/`: the web page (plain text with colour markers like `{red}..{/}`).
- `areas/`: `east-square.txt` (19 rooms incl. 5 shops, the menhir and the
  temple), `common.txt`
  (standard items), `proving-ground.txt` (hidden GM test area with a rat,
  wolf, bandit and beastman).
- `test/`: `step1` to `step7f` tests, 163 in all, passing. Run `npm test`.
- `sim/`: the combat simulator. `node sim/run.js --precast` must give
  fingerprint **77a0b5d6b593** unless combat numbers are deliberately
  changed. `node sim/run.js --precast --skills` (full class skills, holy
  warriors) gives **c7e9389a5421**; `node sim/tune-skills.js` tries fixes. Also `diagnose.js`, `xp-curve.js`, `loot-money.js`, `pace.js`.
- `data/` (not in git): save files with password hashes; `shops.json`.

## Commands for the user

- `npm start`, then open http://localhost:4000.
- `npm test` runs all tests; `npm run check-areas` checks the area files.
- **To make an account a GM:** stop the server, open
  `data/accounts/<login>.json`, add `"gm": true,` under the `"key"` line,
  start again. GM commands: `gm set`, `gm goto` (e.g.
  `proving-ground/yard`), `gm spawn`, `gm level`, `gm give`, `gm hide`,
  `gm scare`.

## How Claude tests in the browser

- Launch configuration `iron-torvah-browser-test` (port 4001, save folder
  `data-browser-test/`, gitignored). Make the test account and character
  through the server's API with PowerShell (`/api/register`,
  `/api/characters`, `/api/characters/setup`), stop the server, add
  `"gm": true`, restart, then log in through the page. Delete
  `data-browser-test` afterwards.
- Check phone, tablet and desktop sizes.

## Google Drive backup routine (also in Claude's memory)

Folder "Iron Torvah MUD backups" (its id is kept in Claude's memory, not here).
After a commit and the user's yes: upload `iron-torvah-files-<commit>.zip`
(git archive) and `iron-torvah-history-<commit>.bundle` (git bundle --all)
by file reference, a `README-<commit>.txt` with restore steps and SHA-256
checksums, then **move the previous README to the Drive trash** (current
README is README-e054723.txt; search the folder for untrashed "README" files rather than trusting an id here). Verify by downloading both,
comparing checksums, cloning the bundle into the scratchpad and running the
checker, the simulator and the tests there.

## Known gaps and open items

- Combat tuning paused at level 40 (section 14 of the combat draft).
- With only the starting kit, a level 5 character loses to a level 4
  bandit: the newbie zone must hand out proper gear by level 5.
- Prices are for level 1 gear; better gear needs its own prices.
- Open in the notes: whether self-healing should use a priest's round.
- Later: bind rings, folk beliefs, factions, generated dungeons, telnet.
- Agents: the user allowed up to 5 Haiku agents for playtesting; none used
  yet.
