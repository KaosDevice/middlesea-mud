# Iron Torvah MUD: handoff

Updated 29 November 2026, so the next chat can pick up
cleanly. Read this first, then the files it points to.

## The project

A text-based multi-user dungeon (MUD) set in the user's fantasy world, Middle
Sea: the dwarven city of **Iron Torvah**, five months **After the Burn**, in
early autumn. Classic MUD rules with Middle Sea mechanics on top. Mostly the
user playing solo for now. Played in the browser; Node.js server, no add-on
packages.

## Where we are right now

- **Build steps 1 to 9 are done:** step 9 (the wider world) has the gear
  step, the near tundra (10-15), darkness with the old mines (15-25), the
  tribe lands (20-30, with barter) and the beast wastes (30-40, with war
  bands), all built. Each region started with questions saved to the
  notes, a few multiple-choice questions, a draft document with
  simulator results, the user's yes, then the build.
- **Latest commit:** check `git log -1` (this file isn't updated for
  every commit). The latest Drive backup is named by the one README in
  the backup folder (see the routine below). Since the tribe lands, the work has been fixes from
  the user's walk-around (below). Check `git status` at the start of the
  next chat; if anything isn't committed, say so before anything else.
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
- **The user is walking around the game and reporting what they find.**
  Each report goes in `design/playtest-list.md`; nothing on it is
  waiting except two ideas the user has said to hold (American spelling
  for old text, wandering monsters). No build is agreed as next: ask.
- The world now: 10 area files, 137 rooms, 75 monsters, 342 items, 14
  quest people, 19 quests, 31 NPCs (the area checker prints the current
  counts).

## What's built since step 7, in order (25-29 November 2026)

Oldest first. Every decision is in `iron-torvah-notes.md` (the fast start in
4.3; the gate and step 8 in 5.7; step 9, the gear step and each region at
the end of section 3).

- **The fast start is built** (25 November 2026, fourth chat): on the cot,
  accounts with a level 5+ character (and GMs) can type `fast start`: six
  questions (one per task before the Fog) and a mentor question set the
  tally; you arrive at the Fog Gate at level 5 with the kit plus the
  practice sword, a leather cap and a healing draught, and play the last
  two tasks. Decisions in the notes ("Open before the fast start", now
  answered). Code in `server/zone.js` and `server/zone-script.js`
  (`fast:`); tests in `test/step7g.test.js`.
- **The West Gate fix** (25 November 2026, the user: "there is no gate to
  the east"): East Square and the East Gate are now **West Square** and
  the **West Gate** (`areas/west-square.txt`, room ids `west-square/...`).
  The gate and the first menhir lie west of the square; Harbour Road and
  its streets lie east. Old saves are moved over on load
  (`config.currentRoom`). Tests in `test/step8-west.test.js`.
- **Step 8 (quests) is described and approved** (notes 5.7, "Open before
  build step 8", all answered, plus the go-ahead).
- **Step 8 half A is built:** `talk <giver>` offers work (a numbered list
  if there's more than one), `accept [n]`, `journal` (also `j`,
  `quests`), `abandon <quest>`; hand in by talking to the giver again.
  Steps: kill, bring, go, talk, and tasks solved the zone's ways (kill,
  sneak, say, pray, read). Daily patrols return 24 real hours after
  hand-in. Captain Vorta stands at the West Gate; Fire Master Harg in the
  new Forge-Shrine of Krakatal (west off Gate Lane). Code:
  `server/quests.js` (engine, `validate`), `server/quest-script.js`
  (people and quests, empty until half B); `npm run check-areas` also
  checks the quests. Tests: `test/step8a.test.js` (practice quests in the
  proving ground).
- **Step 8 half B is built** (so step 8 is done), as approved in
  `design/quests-draft.md`: `areas/west-road.txt`, 11 rooms west of the
  menhir (Tundra Road, the Wallside Shanties, Frost Fields, Old Waystation,
  Wolf Hollow, Cliff Path, Old Watchtower, Bandit Gully, Spider Scree,
  the Serpent Stones and the vault under them); 7 monsters, levels 4 to
  9, none attacking on sight (two at once win only 7-10% in the
  simulator). Since then: mixed pairs (some attack on sight), and three
  dead-end rooms added 29 November (`design/west-road-additions-draft.md`:
  the Ruined Signal Fire, the Wolf Den, the Thieves' Hideout, each with
  one attacker), so 14 rooms now. Vorta's daily patrols: The Shanty Watch, Burrowers in the
  Frost Fields, The Western Round (100 xp and 5/6/7 moons). Harg's story,
  The Cold Altar (500 xp, 3 towers, a mail shirt), with Corporal Danek
  and Dusa Broznez (only there while you're on the quest). Engine
  additions: `onlyFor` people, one talk finishing every talk step for
  that person, and task `blocks` (the web stops you going down until the
  stairway task is done). Measured with `node sim/half-b.js`. Tests:
  `test/step8b.test.js`.
- **The master monster reference:** `design/monsters.md`, generated from
  the area files by `npm run monsters`; the checker and tests fail while
  it's out of date.
- **Step 9 (the wider world) has begun** (notes, end of section 3, "Open
  before build step 9"): one region at a time; levels spread to 40 (near
  tundra 10-15, old mines 15-25, tribe lands 20-30, beast wastes 30-40);
  `travel <place>` journeys, instant and free; mines entered from an old
  adit in the lower city (Bogdan Mardelve); one menhir and one campsite
  per region, never in the same room; the near tundra first. **Before the
  first region: the gear step.**
- **Gear step half A is built** (the rules): no wearing or wielding gear
  above your level (gear already worn stays on); shops hide and won't sell
  items above your level; items can carry stat bonuses (`bonus: str +1`,
  mastercrafted and better; counted everywhere through
  `characters.effectiveStats`; shown in `score` and `examine`; raises use
  the stats without gear); rare and unique weapons from item level 15 can
  carry an effect (`effect: fire | frost | lightning`), with monsters
  `weak:` or `resists:` an element. Effect numbers approved (combat draft,
  section 22; `node sim/effects.js`). Practice gear and a frost wisp in
  the proving ground. Tests: `test/gear-a.test.js`.
- **Gear step half B is built** (so the gear step is done), as approved
  in `design/gear-draft.md` (drops evened out per tier):
  `areas/gear.txt`, 280 items (every weapon at item levels 5 to 40; heavy,
  medium, light and cloth armour sets whose totals are what the tuning
  assumes; jewellery), written by `npm run make-gear` (scripts/make-gear.js)
  with the four shops' lists; the checker and tests fail if it's out of
  date. Armour `weight:` limited by class (characters without a class wear
  any). Items carry their own quality and bonus (`{ t, q, b }`, read
  through `items.itemView`): "a guild-marked mail shirt of Spirit".
  Mastercrafted drops (combat.mastercraftedDrop): about 12 per tier while
  levelling, tough and named three times as often, nothing below level 5.
  Item names match on every word typed ("buy dwarf-made sword", "ring of
  strength"). Measured: `node sim/gear.js` (about 6 of 9 bonus slots in
  mastercrafted matches the tuning), `node sim/gear-tables.js`; combat
  draft, section 23. Tests: `test/gear-b.test.js`.
- **Shop lists:** `list` shows level 1 items plus your tier and the one
  below; `list all` shows everything you can use (the user's pick, after
  the smithy's list ran to about 80 lines at level 20).
- **The near tundra is built** (step 9's first region, levels 10 to 15),
  as approved in `design/near-tundra-draft.md` (mastodon at level 12):
  `areas/near-tundra.txt`, 15 rooms reached by `travel tundra` from the
  Old Watchtower (`travel city` back); the Winter Camp (campsite, Kesh)
  and the Grey Stone (menhir, nothing lives there) apart; 9 monsters,
  levels 10 to 14 plus the tough tundra bear (10) and the named enraged
  mastodon (12, back an hour after it dies, ivory charm 50%); white wolves
  and a cultist scout attack on sight, always alone. Quests: Urza
  Two-Rivers' daily hunts at the Butts Yard (Wolves on the Ridge, Hides
  for the Winter) and Kesh's story The Stolen Post (rare spirit-post
  charm). Engine: journeys in area files (`journey: <word>` / `to:` /
  `description:`, last in a room) and the `travel` command. Measured with
  `node sim/near-tundra.js`. Tests: `test/step9-tundra.test.js`.
- **Darkness is built** (approved with the old mines): in a dark room
  without a light you see only "It is pitch dark" and the exits, hear
  monsters, can't read or examine, and fight at -20% to hit. A lantern
  (1 tower) or torch (5 bits, 30 minutes in the dark) from Ivas' Goods
  lights the room for everyone there; dwarves see in the dark (Darksight).
  The grey zone's fog is dim now. Code: `game.canSee`, `roomIsLit`,
  `burnTorches`; item field `light:`. Torches only burn between fights.
- **The old mines are built** (step 9's second region, levels 15 to 25),
  as approved in `design/old-mines-draft.md`: `areas/old-mines.txt`, 20
  rooms in three depths, up Gate Lane from the Old Adit (Bogdan Mardelve
  and Engineer Radka Icebreak); the Miners' Rest (campsite) and the Deep
  Stone (menhir) apart; 11 monsters (single hunters in the galleries,
  beastmen on sight in the deep, a tough brute, the named beastman
  war-leader at 21 with the war-leader's cleaver, a rare fire axe). Quests:
  Clear the Warrens and Old Charges (dailies), The Drowned Gallery
  (engineer's gloves, +3 Dex) and The Noises Below (the beastmen's breach;
  Bogdan's ring, +3 Str). The Beast Tunnel is a rubble dead end, for the
  way to the beast wastes later. Measured: `node sim/old-mines.js`. Tests:
  `test/step9-dark.test.js`, `test/step9-mines.test.js`.
- **The tribe lands are built** (fifth chat; step 9's third region, levels
  20 to 30), as approved in `design/tribe-lands-draft.md` (notes, end of
  section 3, "The tribe lands"):
  - **Half A, barter:** a shop with `barter: goods` takes trade goods
    (items with `trade: yes`) instead of coins; any trade good counts as
    one; a weapon or chest piece costs 5 goods, head and legs 3, other
    armour 2, a potion 1 (`goodsPrice` in `server/shops.js`). "list"
    shows prices in goods and how many you carry; barter shops won't
    "sell" or "value" for coins. A practice barter post for GMs west of
    the Proving Yard. Tests: `test/step9-barter.test.js`.
  - **Half B, the region:** `areas/tribe-lands.txt`, 20 rooms reached by
    `travel tribes` from the near tundra's Tundra's Edge (`travel tundra`
    back); four small camps, no tribe named (Fish-weir, Crossing, Antler,
    Sledge); the Crossing Camp is the campsite and Brannoc Many-Knots'
    barter; the Weeping Stone (menhir) three rooms away; 12 monsters,
    levels 20 to 30, the four that attack on sight alone and never in or
    next to a camp; the tough old mammoth (22) and the named blood-cult
    warlord (26, the warlord's bone maul, rare, frost, 50%). The animals
    drop trade goods half the time. Brannoc's list is written by
    `npm run make-gear` (item levels 20, 25, 30: light and medium armour,
    spears, axes, bows; a healing remedy). Quests: Elder Mirka Grey-Gull
    (Walrus on the Weir, daily; The Silent Drum, Mirka's bone amulet +3
    Will) and Hunt-leader Toruk Far-Spear (The Hunters' Trail, daily; The
    Burnt Camp, Toruk's fur cloak +3 Health). Deep-ice hints in the Sledge
    Camp, the North Lookout and Mirka's hand-in line only. Measured:
    `node sim/tribe-lands.js`. Tests: `test/step9-tribes.test.js`.
    Browser-checked at desktop size (journey, Mirka, Brannoc's list
    and a trade, a cave bear attacking on sight).
- **Travel and barter hints** (`ceb2f32`; the user: "All of them"): the
  room line names every journey; the Tundra's Edge and Kesh point to the
  tribe lands; help explains travel and barter.
- **Player help** (notes 7.5; approved in `design/player-help-draft.md`):
  `help` (or `?`, the user's addition) lists the topics (18 now), `help <topic>`
  (or `? <topic>`) shows one (found by its id or
  words, e.g. "help barter", "help dark"), `help commands` the full
  command list, `help gm` the GM commands (GMs only). The game serves
  the same text as one page at `/guide`, linked from the top of the game
  page. Text in `server/help-topics.js` (plain data; edit it there),
  code in `server/help.js`. Tests: `test/help.test.js`,
  including one that fails if the guide names a command the game
  doesn't have. **When a region is built, add it to the "travel" topic
  and to the "Journeys so far" line in `help commands`.**
- **Talking to shopkeepers** (notes, end of section 3, "Talking to
  Brannoc"; approved in `design/shopkeeper-talk-draft.md`): all seven
  shopkeepers (Ivas, Ondra Broznez, Zora Pell, Taras Icebreak, Milena
  Kos, the quartermaster, Brannoc) answer `talk <name>` (or `talk` in a
  shop) with a greeting and a numbered menu; `ask <number>` picks one
  (the menu closes when you leave); the last choice is Trade; `trade` =
  `list` at any shop. Town news is late ships held up by storms and
  early ice (the user: "too much reliance on airship"); the deep ice
  only from Brannoc. Words in `server/shop-talk.js` (checked by
  `npm run check-areas`); tests `test/shop-talk.test.js`.
  The guide link sits under the login form and the command box (the
  user's choice).
- **The game screen's status bar** (notes 7.6; the user picked option 2
  of three, then "Yes, build it"): above the command box, name, level,
  room ("Darkness" when you can't see), xp toward the next level, money
  (short, "Wealth: 2g,6s,8c", always all three: `shortMoney` in
  `server/items.js`, the user's wish of 27 November 2026; everything
  else writes money in full), and Hits/Stamina/Power as bars with
  numbers; a button per exit (the exits "look" gives, even in the dark);
  Look, Inventory, Equipment and Help buttons that just type the command;
  up/down arrows recall earlier commands. The server sends the data as a
  separate `status` event (`statusData`/`sendStatus` in `server/game.js`)
  wherever the text status line went, and after regeneration ticks. On
  the web page the text line is off unless "prompt on" is typed there
  (`webPrompt`); without a status bar (tests, telnet later) it works as
  before. Tests `test/status-bar.test.js`.
- **Fixes from the user's walk-around** (notes 7.7, 26 and 27 November
  2026): the ancestry screen says "Languages: Common, Dwarvish."; start
  zone wording (Bora, the quartermaster, "a chit thief", no more "kit",
  the gatekeeper); "look", "examine" and "consider" all describe a
  creature; attacks name the weapon, fists, spell or move; the inventory
  shows what's in your hands and worn; the quartermaster says "I'm not
  buying anything today" (`buys: nothing`, a new shop line); a thought
  in the last fog room and a trainers signpost in West Square
  (`read sign`; `sign:`, a new room line). Trainers answer "talk"
  (`talk` in `server/classes.js`), and "help trainers" explains the
  two classes, talk and join. The class offer changed: two-approach
  classes score the average of their approaches, a tie goes to the class
  with your strongest approach, start-zone items no longer count
  (`WEIGHT.item` 0), and a classless character's offer is worked out
  again on logging in. Tests `test/start-zone-fixes.test.js` and
  `test/trainers.test.js`.
- **NPC descriptions and colors** (notes 7.7; the draft and the user's
  notes on it in `design/npc-descriptions-draft.md`, "approved"):
  "look", "look at" and "examine" <name> describe every NPC (mentors,
  quest people, shopkeepers, trainers), found by the words "talk" uses.
  The descriptions live with each NPC's data (`description` in
  `zone-script.js`, `quest-script.js` and `shop-talk.js`;
  `trainerDescription` in `class-data.js`); `server/npcs.js` finds
  who is here and colors NPC names sky blue in everything sent to a
  player, except room descriptions and place names. Things you can use
  are bold bright white (items listed anywhere, and each readable spot's
  `shows` phrase in its hint); dead monsters gray; even-match monsters
  plain text. The area checker makes sure every NPC has a description
  and every `shows` phrase is in its hint. Tests `test/npcs.test.js`.
- **Help on skills and spells, and short forms** (notes 7.7, `e8acb76`):
  "help skills" (also spells, cast, moves, learn); "cas" for "cast"; a
  move by its first three letters or more ("hea rat"), except letters
  that could start "stand", "start" or "quit"; "self", "me" or "myself"
  as the target of spells and moves that work on you. Tests
  `test/skill-shortcuts.test.js`.
- **Process tools** (27 November 2026, the user's "Yes, build them"):
  `npm run check-all`, `backup-prep`, `backup-verify` and `restart`
  (`scripts/`, described under "Commands" and the backup routine), and
  `design/playtest-list.md`. Test `test/check-all.test.js`.
- **Dropped items vanish after 20 minutes** (notes 5.5, the user's
  words): only items a player drops (`vanishAt` and `tick` in
  `server/inventory.js`, `DROPPED_ITEM_SECONDS`); the room sees "The
  <item> is gone."; area-placed items stay; a restart still clears the
  floor. The "Gear" help topic says so. Tests
  `test/dropped-items.test.js`.
- **Class kits from trainers** (notes 7.7, "Gear for new characters";
  approved in `design/class-kits-draft.md`): joining puts a level-5
  weapon, a full level-5 armour set of the class's weight and the
  class's shield on you (`KITS` in `server/class-data.js`; `giveKit`,
  `returnHeld` in `server/classes.js`). Kit items are saved with
  `kit: true`; shops refuse them (`notKit` in `server/shops.js`) and
  examine says so. Old gear goes in your pack or waits with the trainer
  (`trainerHeld`); characters who joined before get theirs by talking to
  their trainer (`classKit`). Measured: `node sim/start-gear.js` (and
  `sim/tune-heavy.js` for Heavy blow, unchanged). Tests
  `test/class-kits.test.js`.
- **Any command by its first three letters** (notes 7.7, "att and kil"):
  `SHORT_COMMANDS`, `FULL_WORD_ONLY` and `shortCommand` in
  `server/game.js`, tried after moves you know. **When adding a command,
  add it to one of those two lists** (a test fails otherwise). Tests
  `test/short-commands.test.js`.
- **Critical misses, misfires and monster critical hits** (notes 7.7;
  approved in `design/critical-misses-draft.md`): 5% of misses lose your
  next turn (`f.lose`), 1 in 10 of those knock your weapon to the floor
  (`criticalMiss` in `server/combat.js`; "get" puts it back in your hand
  and uses your turn in a fight); 2% of spells misfire (`misfired` in
  `server/skills.js`); monsters crit 3% (1.5x) and critically miss 5%
  (`monsterCriticalMiss`: weapon drop, 1-3 self-injury, or just the lost
  attack, by the new monster line `attacks: weapon | spirit`). The
  numbers are in `server/combat-rules.js`. These roll their own dice
  (`fumbles`): a test that scripts `rng` gets none (`NEVER` in
  `server/rng.js`) unless it passes `fumbles` too. Measured: `node
  sim/crit-miss.js` (options in `sim/fight-skills.js`, off by default;
  fingerprints unchanged). Tests `test/critical-misses.test.js`.
- **Mixed pairs on the western road** (notes 7.7; approved in
  `design/west-road-mix-draft.md`): `spawn: <room> x2 mixed` in an area
  file; each refill rolls, at equal odds, one that attacks on sight, a
  waiting pair, or one of each (`fillGroup` in `server/combat.js`; the
  attacker gets its own `aggressive` flag, the template is untouched).
  Nothing refills while one of the pair lives. The roll uses the
  `fumbles` dice, so `NEVER` always gives a waiting pair. Measured:
  `node sim/west-road-mix.js`. Tests `test/west-road-mix.test.js`.
- **Still to do from the walk-around:** see `design/playtest-list.md`
  ("Waiting": American spelling, wandering monsters). Change nothing
  until the user has seen it.
- **The beast wastes** (levels 30 to 40, `areas/beast-wastes.txt`,
  `design/beast-wastes-draft.md`, approved; `node sim/beast-wastes.js`):
  25 rooms east of the city. In by the east wall (Net-Menders' Street
  east to the Foot of the East Wall, up, then "east": the guards lower
  you; "say rope" or "up" at the bottom hauls you back after 6 seconds;
  room field `rope:`) or the old mines' Beast Tunnel (now dug open) and
  the Clawed Run. War bands (`spawn: room x2 band 32`): they join each
  other's fights, refill together, show the band level's danger color,
  and share one band-level monster's experience and coins
  (`combat.js` fillBand, dangerLevel, experienceFor). Salvage: "search"
  in rooms with `search: <level>`, once an hour per character per room.
  Sergeant Ilka Dorn (on the wall) and Mate Pavel Rusk (the Gull's
  Promise, the campsite): two dailies, two stories (The Red Jaw is the
  beastmen's second chapter). Menhir: the Horned Stone. Tests
  `test/beast-wastes-rules.test.js`, `test/step9-wastes.test.js`.
- **The mage fix** (`design/mage-fix-draft.md`): Mage Armour lasts 50
  rounds (5 minutes) and makes monsters 10% less likely to hit you; mage
  spells +25%; Thunderclap twice that again. Numbers in
  `server/combat-rules.js` (MAGE_ARMOUR_DODGE, MAGE_SPELL_MULT,
  THUNDERCLAP_MULT). Measured: `node sim/mage-fixes.js`. Tests
  `test/mage-fix.test.js`. Mages still lose to named monsters.
- **The map** (step 10, `design/map-draft.md`): `server/map.js` lays each
  area out from its exits, one floor at a time, widening where two rooms
  would share a spot (no changes to rooms or rules). A room goes on a
  character's map (`ch.mapped`, saved) once seen with light. The status
  data carries `map` (about 7 by 5 rooms around you) for the box beside
  the text (`showMap` in `public/client.js`); "map" prints the whole
  floor in plain characters. Rooms also carry `areaName` for the title.
  Tests `test/map.test.js`.
- **The GM screen** (step 10, `design/gm-screen-draft.md`): `/gm`
  (`public/gm.html`, `public/gm.js`), for accounts with `"gm": true` only;
  every `/api/gm/...` route checks (`gmAccount` in `server/index.js`).
  `server/gm.js` (`game.gmScreen`; not `game.gm`, which is the typed
  command) does the work: a snapshot every second over
  `/api/gm/stream`, broadcast ("A voice carries across Iron Torvah"),
  spawn/give/move (players see the world, never a GM's name), and
  appeals ("appeal <words>", 3 open at most, answers delivered on
  coming in). Saved in `data/appeals.json` and `data/gm-log.json`. Tests
  `test/gm-screen.test.js`.
- **Rooms and areas** (`design/rooms-areas-draft.md`): the Rooms section
  of `/gm`, `server/room-editor.js` (`editor` in `server/index.js`).
  Edits name, description, exits ("both ways") and light, terrain, rest,
  menhir, sign, search; makes new rooms. Each save is checked by the area
  checker on a copy of the text first, backed up to
  `data/area-backups/<area>/` (last 20), written line by line (comments
  kept), then the game reloads at once; players in the rooms touched see
  "The world shifts subtly around you." Tests in
  `test/room-editor.test.js` work on copies of the area files.
- **Writing to read** (29 November): a room line
  `writing: <words> | [<language> |] <text>` ("read runes" shows the
  text; with a language, non-speakers see what's in quotes garbled, as
  speech is). Used for the worn runes under the Serpent Stones (Dwarvish).
  A quest step's "read" still comes first. Tests `test/writing.test.js`.
- **Diagonal exits** (29 November, `design/diagonal-exits-draft.md`):
  northeast, northwest, southeast, southwest (ne, nw, se, sw). The list
  of directions and their opposites is `DIRECTIONS` and
  `OPPOSITE_DIRECTION` in `server/areas.js`; the map in `server/map.js`
  and `public/client.js`. "nor" still means north. Tests
  `test/diagonal-exits.test.js`.
- **Rooms that change after a quest** (29 November): a room line
  `questdone: <quest> | <old words> | <new words>`, and a quest person's
  `hereDone: { quest, text }` in `server/quest-script.js`; players who
  finished that quest see the new words. Used for the ancestor post back
  in the Winter Camp. Checked by the area checker. Tests
  `test/quest-done-room.test.js`.
- **Fixes from play, 28-29 November** (each in `design/playtest-list.md`
  with the user's words): "kill <name>", and moves or spells aimed by
  name mid-fight, pick a monster already fighting you first (`find` in
  `server/combat.js`); the near tundra's enraged mastodon attacks on
  sight; fleeing starts at 60% instead of 50% (`fleeChance` in
  `server/combat-rules.js`, measured with `node sim/flee.js`; combat
  draft section 9); Karl stands in the Pig and Shield (`karl` in
  `server/quest-script.js`, no quests). Tests in `test/step4.test.js`,
  `test/step9-tundra.test.js`, `test/npcs.test.js`.
- **Three western-road rooms** (29 November,
  `design/west-road-additions-draft.md`): the Ruined Signal Fire
  (southwest of the Cliff Path, a ravenous frost burrower, fangs every
  time, sell for 1c), the Wolf Den (north of Wolf Hollow, the wolf
  mother) and the Thieves' Hideout (north of the Wallside Shanties, the
  footpad ringleader), each one level above its kin and attacking on
  sight. Measured: `node sim/west-road-bosses.js`. Tests
  `test/west-road-additions.test.js`.
- **GM invis, kill, revive and heal** (29 November; notes 7.7, "GM
  invisible and GM kill"): `gm invis` (saved as `gmInvisible`, on until
  typed again: not in rooms or "who", any room message naming the GM is
  dropped in `toRoom`, monsters that attack on sight ignore them, speech
  shows as "A voice says"; `invisible`/`unseen` in `server/game.js`);
  `gm kill <monster | all>` (a real kill: corpse, loot, experience;
  `combat.gmKill`); `gm revive <player | me | monster | all>` (players
  anywhere: full pools, no half experience; monsters here: healed, or a
  dead one back now, `combat.gmRevive`); `gm heal <player | me>` clears
  every condition (`gmHeal`: **add new conditions there when built**).
  The status bar and GM screen show invisibility. Since then (notes 7.7,
  "Invisible GMs, blocks and NPCs"): `gm invis` ends your fight at once
  (as if you'd left); while invisible you walk through every way block
  (the cot, grey-zone tasks, the level-5 fog edge, quest blocks) and out
  of fights (`move` in `server/game.js`, `sneak` in `stealth.js`), and
  your "say" reaches no NPC (no say-tasks, no "say rope"). Tests
  `test/gm-commands.test.js`.
- **Poison, half A: venom** (29 November; notes 6.5, "Poison";
  `design/poison-draft.md`, approved; measured with `node sim/poison.js`):
  a monster line `poison: venom` (the tundra spider and the web-mother);
  10% of its landed blows poison you, 1 Hit a round for 5 rounds (in a
  fight each round, out of one every 6 seconds), a new dose restarts the
  5 rounds; it can kill. Saved as `ch.poison`. Cures: a vial of antidote
  (item line `cures: poison`, 1 silver moon at Milena Kos's apothecary),
  the temple's "heal" (+1 silver moon), "gm heal", dying, or waiting.
  Numbers `VENOM` and `CURE_FEE_BITS` in `server/combat-rules.js`; code
  `server/poison.js` (the bite rolls the fumble dice). Green messages,
  "Poisoned (n)" on the status bar, a score line, "help poison". Tests
  `test/poison.test.js`.
- **Poison, half B: numbing and Cleanse** (29 November; measured with
  `node sim/poison-numbing.js`): `poison: numbing` on the frost-web
  spider and the frost spider; 10% of landed bites, −20% to hit with
  weapons for 3 rounds (`NUMBING`, "Like chill"; spells don't roll to
  hit). One poison at a time; a dose of either kind replaces it.
  "Poisoned" or "Numbed" on the status bar. Cleanse (`cleanse` in
  `server/class-data.js`, code in `server/skills.js`): priests at 15,
  holy warriors at 25 (marked as additions in `design/classes-draft.md`),
  3 Power, on yourself or a player in the room, instant (in a fight it
  waits for your turn). Tests in `test/poison.test.js`.
- **Fire and frost for spells, half A** (29 November; notes 6.5,
  "Burning"; `design/burning-draft.md`, approved; measured with `node
  sim/burning.js`): Kindle's +1-3, Firebolt, Frost grip's damage and the
  new **Frost Dart** (mages, level 5, 3-8 frost + Intellect, long, 4
  Power) do double against `weak:` their element and nothing against
  `resists:` it, as fire weapons (`elementMult`; `spellDamage`'s `el` in
  `server/skills.js`). Frost grip's hold works on anything. Marked as
  changes in `design/classes-draft.md`. Tests `test/fire-frost.test.js`.
- **Burning, half B** (29 November; the same draft): a monster line
  `burns: yes`; 10% of its landed blows set you alight, 1 to (2 +
  level/10) Hits a round for 3 rounds (`BURNING`, `burnMax` in
  `server/combat-rules.js`), in a fight or every 6 seconds out of one; a
  new flame restarts it; it can kill. Separate from poison (both at
  once is possible). Saved as `ch.burning`. Put out by "roll" (always;
  costs your attack in a fight), the temple's "heal" (free, Claude's
  choice), "gm heal", dying, or waiting. Code `server/burning.js`.
  Messages in **orange**, a new color (`{orange}`, `public/client.js`
  and `style.css`; the user's wish). "Burning (n)" on the status bar, a
  score line, "help burning". No real monster burns yet: the **fire
  imp** in the proving ground ("gm spawn fire-imp"; resists fire, weak
  to frost) is for testing. Tests `test/burning.test.js`.
- **Paralysis and slow, half A** (29 November; notes 6.5, "Paralysis,
  slow and haste"; `design/conditions-draft.md`, approved; measured with
  `node sim/conditions.js`): monster lines `paralyses: yes` and `slows:
  yes` (monsters only, to players). Paralysis: 10% of landed blows, a
  Will roll resists (dwarves Steady), frozen 2 rounds (lost turns; only
  talking, looking and checking commands work, `FROZEN_OK`), no new
  freeze while frozen and 3 safe rounds after. Slow: 10% of landed
  blows, 5 rounds, you act every other round (the first lost), a new
  slow restarts it. Rules `PARALYSIS`, `SLOW` in
  `server/combat-rules.js`; code `server/conditions.js`. Rounds pass in
  a fight or every 6 seconds out of one. Saved as `ch.paralysis`,
  `ch.paralysisSafe`, `ch.slow`. Cures: Cleanse (both; it now ends
  poison, paralysis and slow), the temple's "heal" (slow, free), "gm
  heal", dying. "Paralyzed (n)" / "Slowed (n)" on the status bar, score
  lines, "help conditions". Test monsters only: the **grave ghoul** and
  the **mud-lurker** in the proving ground (GM spawn). Tests
  `test/conditions.test.js`. **Half B still to build:** Haste (two turns
  a round for 3 rounds) from a swiftness draught (10 moons, apothecary)
  and a mage spell at 30 (8 Power, yourself or a player here); haste
  cancels slow. (Superseded: haste is now part of the player-side
  draft below.)
- **Use Poison, players' venom** (29 November; notes 6.5;
  `design/player-conditions-draft.md`, the first of three pieces;
  measured with `node sim/player-conditions.js`): rogues learn **Use
  Poison** at 15, scouts at 25 (a "command" skill, verb `apply`). A pot
  of blade venom (`common/blade-venom`, item line `coats: venom`, 2
  moons) is sold only to those who know it, by **Vesna** in the new
  **Back Cellar** west of Sokol's Locks. "apply venom": out of a fight
  it sets `ch.weaponPoison` (saved) and moves to the next fight when it
  starts (`f.venomCoat`); in a fight it costs your attack and lasts that
  fight. Each landed blow: 50% to poison unless the monster saves
  (`PLAYER_VENOM`, `monsterSave` in `server/combat-rules.js`: 25% at
  your level, +/-5% a level, 5-95%, named +25%); spirits can't be
  poisoned. Venom: 1 to (2 + your level/10) a round for 5 rounds,
  ticked in `combat.elementsTick`; its kill is yours. Code
  `server/use-poison.js`. "Venom on weapon" on the status bar, a score
  line, "help poison". "app" is still appeal (`KEEP_SHORT` in
  `server/game.js`); "appl" is apply. Tests `test/use-poison.test.js`.
- **Slow, Haste and the swiftness draught** (29 November; the second
  piece of the same draft): mages learn **Slow** at 15 (3 Power, action,
  reaches far): unless the monster saves (`monsterSave`), it acts every
  other round, the first lost, for the rest of the fight
  (`m.effects.slowed`, cleared when nobody is fighting it). **Haste** at
  30, a new training level (`PRICES[30]` = 900 bits): 8 Power, on you or
  a player here ("cast haste <name>"), castable before a fight; two
  turns a round for 3 rounds (`HASTE`, `player.effects.haste`, rounds
  pass every 6 seconds out of a fight). The second turn repeats a damage
  spell or Mend (`REPEATS` in `server/skills.js`; a second long spell is
  `f.casting2`), otherwise a normal attack (`combat.playerTurn`). Haste
  and slow cancel out (one turn a round). The **swiftness draught** (10
  moons, item line `hastes: yes`) is sold at Milena Kos's apothecary; in
  a fight drinking it costs that round. "Hasted (n)" on the status bar,
  a score line, "help haste" (in the "Paralysis and slow" topic). Tests
  `test/slow-haste.test.js`.
- **Hold Person and Hold Monster** (29 November; the third and last
  piece of the same draft): priests learn Hold Person at 15 and Hold
  Monster at 35, holy warriors Hold Person at 25. 3 Power, once a fight
  (`f.holdUsed`), on a foe next to you; unless it saves (`monsterSave`),
  it can't move or attack for 4 rounds (`HOLD`, `m.effects.held`,
  counted down in `skills.tickRound`). Hold Person only works on foes
  that fight with a weapon (`attacks: weapon`); "cast hold" uses Hold
  Monster on anything else if you know it. Help in the "Paralysis and
  slow" topic. Tests `test/holds.test.js`. The player-side draft is now
  fully built.

## Step 7 in short (the newbie zone, classes, raises, sneaking)

Built in three parts, each described, approved and built in two halves.
Every decision is in `iron-torvah-notes.md`: 4.3 ("Decided before build
step 7, part 1") and 5.1/5.2 ("Decided before build step 7", parts 2 and 3).

- **Part 1, the grey zone** (`8cd2c88`, `cf347fc`): new characters wake on
  a cot in the Grey Hall (`grey/hall`, config START_ROOM). Five mentors in
  the Yard (`talk`, `follow`, once); eight tasks across the Yard, Stores,
  Wilds and Fog, each solvable with `kill`, `sneak`, `say`, `pray` or
  `read`; a hidden tally (task 1, mentor 2; items were 1/2 until 27
  November 2026, now 0) picks the two classes offered. Level 5 to enter the fog; `start over` there; the fog leads one
  way to West Square. Dying in the zone is gentler (keep everything).
  Older characters are moved into the Hall and keep everything. Code:
  `server/zone.js`, words in `server/zone-script.js`, rooms in
  `areas/grey-zone.txt`.
- **Part 2, classes and trainers** (`8ddacd1`, `97842fc`): `join` at a
  trainer (priests and holy warriors name one of three gods: Ilomadar,
  Krakatal, Praxas); `skills`, `learn` (prices 2/6/12 gold towers at levels
  15/25/35; level-5 skills free); moves and spells in fights (`cast
  firebolt`, `heavy`, `bash`...). The approved lists are in
  `design/classes-draft.md`. Weapon skill now counts as the simulator
  assumes. After simulating, the user chose four fixes (rogues' Evade and
  Dirty trick take your round at 10%; Quick shot once per fight; holy
  warriors add Spirit to Defence; Kindle free). Code: `server/classes.js`,
  `server/class-data.js`, `server/skills.js`.
- **Part 3, raises and sneaking** (`3d4d137`): `raise <stat> <stat>` every
  5 levels (two different stats, cap 25, saved until spent, back pay for
  older characters); rogues and scouts `hide` and `sneak <direction>`
  (chance 40% + 3% per Dexterity over 10 + level, 5-95%, +15% ancestry
  bonus where it applies); the opening strike starts in melee with a hand
  weapon, at close with a bow or gun. Code: `server/raises.js`,
  `server/stealth.js`.

## Known gaps and open items

- **Combat balance** (combat draft, sections 14 and 18-21): rogues at level
  15 win only 80% of even fights; warriors and scouts beat tougher monsters
  too often at high levels; mages are weak (worst at 35-40); priests dip
  around level 25. Rogues and mages also come out weakest in every
  region's measurements. Tuning was paused by the user; nothing has been
  changed without the user's choice.
- **Hidden players** still show "Ana picks up..." to the room when they get
  or drop things (not decided either way).
- **Gear:** the gear list is built; how quickly mastercrafted drops
  really fill a character's slots hasn't been played by a person. An
  earlier finding (a level 5 character with only the starting kit loses
  to a level 4 bandit) was re-checked on 27 November 2026 with Burt's
  real stats through the game's own combat code: with a dagger and
  start-zone clothes (armour 2) a level 5 warrior beats a level 4
  footpad only 41% of the time (64% using Heavy blow every attack); with
  the level-5 sword and heavy armour, 100%. That gear costs 8 gold towers
  and 6 silver moons in all. Answered by the class kits (below).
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
- **Grey zone timing:** tasks give 190 of the 400 experience needed for
  level 5; the rest comes from Wilds monsters. Real playing time (target
  about 30 minutes) hasn't been measured by a person playing.
- **Mages and named monsters:** after the mage fix, mages still win
  almost none of their fights with named monsters (0-4%). Noted, not
  changed.
- **Not built yet:** from the GM screen: new areas, monsters, items,
  shops and trainers (rooms themselves can be edited and made); bind rings; folk beliefs; factions; reputation;
  generated dungeons; telnet; the other gods.
- **Agents:** the user allowed up to 5 Haiku agents for playtesting; none
  used yet (anything costing credits needs the user's yes first).

## Build order (from the approved design document)

1. Bare world - done
2. Area files - done
3. Characters - done
4. Combat - done
5. Items and money - done
6. Death and healing - done (`e054723`)
7. The newbie zone, classes and trainers, stat raises, sneaking - done
   including the fast start (`8cd2c88`, `cf347fc`, `8ddacd1`, `97842fc`,
   `3d4d137`, `ccb2ea4`)
8. Quests - done (`8ccf21d`, `c8464c6`)
9. The wider world - done: the gear step (`5013058`, `356e19e`),
   the near tundra (`0d2cd8e`), darkness and the old mines (`0c24376`),
   the tribe lands (`aba83bc`, `48669d6`), the beast wastes (`724ee9a`)
10. Screens (map, bars, hotkeys; then the GM screen) - done: the status
    bar with exit and quick buttons (`3b83a88`, notes 7.6), the map
    (`26f8ff6`, design/map-draft.md) and the GM screen
    (design/gm-screen-draft.md). Editing rooms from the GM screen is
    built (design/rooms-areas-draft.md); new areas, monsters, items,
    shops and trainers from it come later, when the user asks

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
4. **Before running tests, say what is being tested.** Run all of them:
   the whole set takes about 2 seconds (the user's pick, 27 November
   2026, "Run all tests; add a note").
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
    now" so it is true today, and give the piece one short entry in the
    built list (where its decisions are, its code and its tests). No
    running test counts in entries (only the one in "Files"), no
    commit-by-commit history (that's `git log`), and no backup file
    names (see the backup routine). When a later decision replaces an
    earlier one, add a pointer next to the old one in the notes.
15. **What the user reports from playing goes in
    `design/playtest-list.md`**, in the user's words, with its status
    (waiting, fixed, committed). Move it to "Done" once committed.

## Files

- `design/design-doc.md`: the approved design document (later decisions
  added in italics).
- `design/iron-torvah-notes.md`: every decision, the source of truth.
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
  entry above: class kits, critical misses, the beast wastes, the mage
  fix, the map, the GM screen, rooms and areas, mixed pairs, diagonal
  exits, the western-road additions. `design/world-bible-iron-torvah-
  draft.md` is the world bible draft.
- `server/`: the game. `index.js` web server; `game.js` commands;
  `combat.js` fights; `combat-rules.js` shared formulas (with the
  simulator); `inventory.js`, `items.js`, `shops.js`; `death.js` (corpses,
  menhirs, `recover`); `healing.js` (`heal`, `drink`); `zone.js` and
  `zone-script.js` (the grey zone); `classes.js`, `class-data.js`,
  `skills.js` (classes and their skills); `raises.js`; `stealth.js`;
  `quests.js` and `quest-script.js` (quests, givers, the journal);
  `help.js` and `help-topics.js` (help topics and the /guide page);
  `shop-talk.js` (what shopkeepers say); `npcs.js` (finding, describing
  and coloring NPCs); the status bar data is in `game.js` (`statusData`);
  `areas.js` (area-file reader, format at the top); `accounts.js`,
  `characters.js`, `ancestries.js`, `languages.js`, `store.js`, `rng.js`,
  `config.js` (start room, arrival room, first menhir, starting kit,
  renamed rooms).
- `public/`: the web page (plain text with color markers like `{red}..{/}`
  (grey, green, white, yellow, orange, red);
  also `{npc}` sky blue and `{item}` bold white; markers don't nest).
- `areas/`: `west-square.txt` (21 rooms: West Square and streets, 5 shops,
  the menhir, the temple, the trainers, the Forge-Shrine of Krakatal),
  `gear.txt` (280 items, generated by `npm run make-gear`; never edit by
  hand), `west-road.txt` (14 rooms beyond the menhir: the patrol area, levels
  5 to 10), `near-tundra.txt` (15 rooms: the near tundra, levels 10 to 15),
  `old-mines.txt` (20 rooms: the old mines, levels 15 to 25),
  `tribe-lands.txt` (20 rooms: the tribe lands, levels 20 to 30; Brannoc's
  list is written by `npm run make-gear`),
  `beast-wastes.txt` (25 rooms: the beast wastes, levels 30 to 40),
  `grey-zone.txt` (13 rooms: the newbie zone), `common.txt`
  (standard items), `proving-ground.txt` (5 rooms: hidden GM test area).
- `test/`: one file per step or piece (named in its entry above), 507
  tests in 61 files, all passing (the Blessing/Mend misfire test in
  `test/skill-shortcuts.test.js` fails by chance now and then; the user
  said "Leave it", so just run check-all again). `npm test`
  (`node --test test/`). Plain `node --test` reports one more because it
  also runs the helper `test/fixtures/placeholder-world.js`; compare like
  with like.
- `sim/`: the combat simulator.
  - `node sim/run.js --precast` must give fingerprint **77a0b5d6b593**
    (the tuned numbers) unless combat numbers are deliberately changed.
  - `node sim/run.js --precast --skills` (full class skills, holy
    warriors, the four fixes, the mage fix) gives **f19072e1237b**.
  - `node sim/mage-fixes.js` measures the mage fix against the numbers
    before it; `node sim/beast-wastes.js` measures the beast wastes
    (`--before-mage-fix` for the old mage).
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
    `node sim/half-b.js` measures the western road's
    monsters and quest rewards; also `diagnose.js`, `xp-curve.js`,
    `loot-money.js`, `pace.js`.
- `data/` (not in git): save files with password hashes; `shops.json`.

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
  tests) in about 8 seconds and ends with "All checks pass." or what
  failed. If combat numbers are deliberately changed, update the
  fingerprints there and below together.
- `npm run restart` stops the running game (port 4000, and the
  shortcut's window) and starts it again through the desktop shortcut,
  so changes are picked up. Anyone playing is dropped; characters
  autosave. (The stopping and starting are in `scripts/game-process.js`.)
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
- **To make an account a GM:** stop the server, open
  `data/accounts/<login>.json`, add `"gm": true,` under the `"key"` line,
  start again (save it without a byte-order mark). GM commands: `gm set`,
  `gm goto` (e.g. `proving-ground/yard`), `gm spawn`, `gm level`, `gm give`,
  `gm hide`, `gm scare`, `gm tally`, `gm invis`, `gm kill`, `gm revive`,
  `gm heal` (`help gm` lists them all). GMs can `join` any class.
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
  through the server's API with PowerShell (`/api/register`,
  `/api/characters`, `/api/characters/setup`), stop the server, add
  `"gm": true` (write the file as UTF-8 **without** a byte-order mark, or
  the server can't read it), restart, then log in through the page. Keep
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
