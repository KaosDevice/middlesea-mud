# Iron Torvah MUD: what's built

Moved out of `design/handoff.md` on 29 November 2026 (the user: "move
built list"), so the handoff stays short. One entry per finished piece,
oldest first: where its decisions are, its code and its tests. The
handoff keeps a one-line index of these entries.

## What's built since step 7, in order (25-29 November 2026)

Oldest first. Every decision is in `iron-torvah-notes.md` (the fast start in
4.3; the gate and step 8 in 5.7; step 9, the gear step and each region at
the end of section 3).

- **The fast start is built** (25 November 2026): on the cot,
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
  `design/archive/quests-draft.md`: `areas/west-road.txt`, 11 rooms west of the
  menhir (Tundra Road, the Wallside Shanties, Frost Fields, Old Waystation,
  Wolf Hollow, Cliff Path, Old Watchtower, Bandit Gully, Spider Scree,
  the Serpent Stones and the vault under them); 7 monsters, levels 4 to
  9, none attacking on sight (two at once win only 7-10% in the
  simulator). Since then: mixed pairs (some attack on sight), and three
  dead-end rooms added 29 November (`design/archive/west-road-additions-draft.md`:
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
  as approved in `design/archive/near-tundra-draft.md` (mastodon at level 12):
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
  as approved in `design/archive/old-mines-draft.md`: `areas/old-mines.txt`, 20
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
- **The tribe lands are built** (step 9's third region, levels
  20 to 30), as approved in `design/archive/tribe-lands-draft.md` (notes, end of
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
- **Travel and barter hints** (the user: "All of them"): the
  room line names every journey; the Tundra's Edge and Kesh point to the
  tribe lands; help explains travel and barter.
- **Player help** (notes 7.5; approved in `design/archive/player-help-draft.md`):
  `help` (or `?`, the user's addition) lists the topics (20 now), `help <topic>`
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
  Brannoc"; approved in `design/archive/shopkeeper-talk-draft.md`): every
  shopkeeper (Ivas, Ondra Broznez, Zora Pell, Taras Icebreak, Milena
  Kos, the quartermaster, Brannoc, and since 29 November Vesna) answers `talk <name>` (or `talk` in a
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
  notes on it in `design/archive/npc-descriptions-draft.md`, "approved"):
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
- **Help on skills and spells, and short forms** (notes 7.7):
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
  approved in `design/archive/class-kits-draft.md`): joining puts a level-5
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
  approved in `design/archive/critical-misses-draft.md`): 5% of misses lose your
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
  `design/archive/west-road-mix-draft.md`): `spawn: <room> x2 mixed` in an area
  file; each refill rolls, at equal odds, one that attacks on sight, a
  waiting pair, or one of each (`fillGroup` in `server/combat.js`; the
  attacker gets its own `aggressive` flag, the template is untouched).
  Nothing refills while one of the pair lives. The roll uses the
  `fumbles` dice, so `NEVER` always gives a waiting pair. Measured:
  `node sim/west-road-mix.js`. Tests `test/west-road-mix.test.js`.
- **The beast wastes** (levels 30 to 40, `areas/beast-wastes.txt`,
  `design/archive/beast-wastes-draft.md`, approved; `node sim/beast-wastes.js`):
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
- **The mage fix** (`design/archive/mage-fix-draft.md`): Mage Armour lasts 50
  rounds (5 minutes) and makes monsters 10% less likely to hit you; mage
  spells +25%; Thunderclap twice that again. Numbers in
  `server/combat-rules.js` (MAGE_ARMOUR_DODGE, MAGE_SPELL_MULT,
  THUNDERCLAP_MULT). Measured: `node sim/mage-fixes.js`. Tests
  `test/mage-fix.test.js`. Mages still lose to named monsters. (Spells
  +10% since the class balance, 30 November 2026.)
- **The map** (step 10, `design/archive/map-draft.md`): `server/map.js` lays each
  area out from its exits, one floor at a time, widening where two rooms
  would share a spot (no changes to rooms or rules). A room goes on a
  character's map (`ch.mapped`, saved) once seen with light. The status
  data carries `map` (about 7 by 5 rooms around you) for the box beside
  the text (`showMap` in `public/client.js`); "map" prints the whole
  floor in plain characters. Rooms also carry `areaName` for the title.
  Tests `test/map.test.js`.
- **The GM screen** (step 10, `design/archive/gm-screen-draft.md`): `/gm`
  (`public/gm.html`, `public/gm.js`), for accounts with `"gm": true` only;
  every `/api/gm/...` route checks (`gmAccount` in `server/index.js`).
  `server/gm.js` (`game.gmScreen`; not `game.gm`, which is the typed
  command) does the work: a snapshot every second over
  `/api/gm/stream`, broadcast ("A voice carries across Iron Torvah"),
  spawn/give/move (players see the world, never a GM's name), and
  appeals ("appeal <words>", 3 open at most, answers delivered on
  coming in). Saved in `data/appeals.json` and `data/gm-log.json`. Tests
  `test/gm-screen.test.js`.
- **Rooms and areas** (`design/archive/rooms-areas-draft.md`): the Rooms section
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
- **Diagonal exits** (29 November, `design/archive/diagonal-exits-draft.md`):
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
  `design/archive/west-road-additions-draft.md`): the Ruined Signal Fire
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
  `design/archive/poison-draft.md`, approved; measured with `node sim/poison.js`):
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
  "Burning"; `design/archive/burning-draft.md`, approved; measured with `node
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
  slow and haste"; `design/archive/conditions-draft.md`, approved; measured with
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
  `test/conditions.test.js`. (This draft's half B, haste, moved to the
  player-side draft and is built below.)
- **Use Poison, players' venom** (29 November; notes 6.5;
  `design/archive/player-conditions-draft.md`, the first of three pieces;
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
- **Karl's daily, Rats in the Cellar** (29 November 2026; decisions in the
  notes, 5.7): two dim rooms under the Pig and Shield (`inn-cellar`, down;
  `root-cellar`, north of it) with one and two level-7 giant rats
  (`west-square/cellar-rat`), all in `areas/west-square.txt`. Karl's
  quest `cellar-rats` in `server/quest-script.js`: kill 3, 25 bits and 50
  experience, daily. New `maxLevel` on a quest (`quests.available`): not
  offered above it, shown as "up to level 10"; once taken it can be
  finished. New monster line `experience: up to level N`
  (`server/areas.js`, `xpUpTo`; `combat.experienceFor` gives 0 above it).
  Tests `test/cellar-rats.test.js`; the room-editor tests that used the
  inn's free "down" now use the Root Cellar's.
- **The class balance** (30 November 2026; combat draft sections 24-31,
  the drafts `design/archive/rogue-hits-draft.md`, `priest-fix-draft.md`,
  `holy-warrior-fix-draft.md`, `mage-balance-draft.md`): gear adds at
  most +2 Dexterity; a monster above you is 3% likelier to hit you and
  harder to hit for each level it's above you; rogues get front-loaded
  Hits; priests +8 Hits (growing in) and +2 weapon damage; holy warriors
  +6 Hits (growing in) and +1/+2 weapon damage; mage spells +10% (was
  +25%) with dice growing every level; Blink flees at once. Rules in
  `server/combat-rules.js` (`GEAR_DEX_CAP`, `levelGap`,
  `classExtraHits`, `holyWeaponDamage`, `mageSpellSmooth`), used by
  `server/characters.js`, `server/combat.js` and `server/skills.js`;
  help lines in `server/class-data.js`. Measured: `node
  sim/all-classes.js`; `sim/built.js` is the game as built for the
  simulator. Tests `test/class-balance.test.js`, `test/mage-fix.test.js`.
- **Dockside and the ice crabs** (30 November 2026; decisions in the
  notes, 5.7, and `design/archive/ice-crabs-draft.md`): Dockside north of
  Net-Menders' Street, the Ice Devil's Horn west of it, then down to
  Under the Docks (1 ice crab), east to Under the Wharf (2) and By the
  Sewer Outlet (the big hungry ice crab), all in
  `areas/west-square.txt`. Ice crabs level 7, ordinary; the big one
  ordinary level 10, attacks on sight (measured first: tough level 9
  was won by almost nobody below 10, `node sim/ice-crabs.js`). Brakka
  Ironfin's story "Crabs Under the Docks" (3 crabs, then the big one;
  250 bits, 450 experience, the crab-shell charm) and Petr Solny's daily
  "Clear the Nets" (3 crabs; 50 bits, 100 experience), in
  `server/quest-script.js`. New quest field `after` (`quests.available`):
  not offered until that quest is done. A "travel" help line. Tests
  `test/ice-crabs.test.js`; `test/npcs.test.js` counts the two new
  people.
- **The Fallen Coast, rooms** (3 December 2026; decisions in the notes,
  6.5, and `design/archive/fallen-coast-draft.md`): 13 rooms in
  `areas/fallen-coast.txt` for levels about 10 to 18, southwest from the
  Serpent Stones: the Broken Cliff, down to a shore of four rooms, up
  from the Boulder Strand to a cliff top of four rooms, and a broken
  lighthouse (ground floor, middle floor, lamp room, and a cellar through
  a trap door). No monsters yet (random generation comes next), no
  menhir or campsite. New exits "in" and "out", typed "enter"/"in" and
  "exit"/"out"/"leave" (`server/areas.js` `DIRECTIONS`, `wayWord`,
  `exitWord`, `leavesWord`): rooms list them as "enter" and "exit", the
  status bar's buttons say Enter and Exit, others see "goes inside" and
  "arrives from outside", sneaking and fleeing work through them, the
  GM screen's room editor offers them, and the map puts a building's
  inside on a map of its own ("The Fallen Coast, inside"), with a door
  mark (`#` in "map", a small bar in the map box). Tests
  `test/fallen-coast.test.js`; four older tests updated for the two new
  directions (`diagonal-exits`, `map`, `step2`).
- **The Fallen Coast's monsters: shore wanderers and cliff-top patrols**
  (3 December 2026; decisions in the notes, 6.5,
  `design/archive/scaled-ones-draft.md` and `design/archive/cliff-patrols-draft.md`).
  Built together, as the user asked ("Yes, fresh chat").
  - **Wanderers:** a room's `wanders:` line (`server/areas.js`) and
    `server/wander.js`. The four shore rooms roll 25% when a player walks
    in and every 2 minutes while one stays (never with nobody there or
    with scaled ones already in); groups of 1, 2 or 3 (60/30/10%), at most
    one clawed kind (crawler or lurker, attack on sight) and the rest armed
    (spear-bearer, raider, wait); level = highest player there, minus 1 per
    extra monster, 1 up or down, within 10-18 (`combat.spawn` now takes a
    level). Each leaves after 15 minutes ("slips back into the sea"),
    after any fight it is in; stays when players leave. Invisible GMs roll
    nothing; hidden players roll but aren't seen. Trophies: a scaled hide
    or a bone fetish (30%, 2 silver moons). The wanderers roll their own
    dice (`createServer`'s `wanders`; tests that pass `rng` get none).
  - **Patrols:** a monster's `patrol:` line and `server/patrol.js`.
    Three scaled scouts (level 8 each, a war band counted as level 14:
    Claude's pick of the band level, from the measurement "scouts at 8 fight
    like one level 14 monster") start at the Gully Edge going west; a
    tough level-15 sea roc (hunter, animal) starts on the Lighthouse
    Headland going east. One room every 15 minutes, back and forth,
    always walking; a fight is finished first; they ignore each other;
    killed, they come back at the 10-minute refill at their starting
    rooms (the band once all three are dead), and after a restart. The
    roc follows a fleeing player off the cliff top and goes back at its
    next step; it never follows anyone indoors (`combat.flee`). Hidden
    players aren't seen. Trophies: a bone fetish (scouts, 30%) and a sea
    roc feather (roc, 50%, 4 silver moons).
  - **Also:** monsters' `arrives:` and `leaves:` lines (what a room sees,
    for one and for a group, in the area file); the GM screen's new
    Patrols box (where each patrol is, its next way, when it moves); one
    line for the Fallen Coast in "help travel"; `npm run monsters` lists
    where each wanders or patrols. Tests `test/scaled-ones.test.js`,
    `test/cliff-patrols.test.js` (the game's clock, a second at a time);
    `test/fallen-coast.test.js` now expects the two patrols at the start
    and takes them away for its walks; `test/step9-wastes.test.js` counts
    only the beast wastes' war bands.
- **The lighthouse, piece 1: the door, the claim, the reset and adventure
  1** (4 December 2026; decisions in the notes, 6.5, "The lighthouse
  adventures", and `design/archive/lighthouse-draft.md`, measured with
  `sim/lighthouse.js --v4`). Built in two halves, shown between them.
  - **The door and the claim:** a room's `door: in | level 16 | <look
    text>` line and `server/lighthouse.js`. Under 16: "The door is
    barricaded from the inside." The first player 16+ to "enter" claims
    the tower and rolls one of the door's adventures (only adventure 1
    exists yet); everyone 16+ on the Headland goes in with them (the
    claim list), the rest see the door slam. Only the claim list goes in
    and out; later arrivals get the same barricade line. GMs always get
    in; invisible GMs claim nothing. Claude's calls, kept by the user:
    sneaking can't force the door, nobody flees in without the claim,
    and logging in inside with no claim of yours wakes you on the
    Headland.
  - **The clock:** a warning at 28 minutes to those inside; the reset at
    30, once no fight is running inside: everyone, dropped items, and
    monster and player corpses are put out on the Headland, the
    monsters go, the rooms read as built. A restart ends every claim.
    Monsters from inside never follow anyone out (`combat.flee`).
  - **Adventure 1, the scaled ones' expedition:** an `adventure:` block
    in `areas/fallen-coast.txt` (`door:`, `look:`, `text:` per room,
    `outside:` for the Headland's "hangs crooked", `monsters:` lines:
    "2 of ... | levels 16-18" with at most one clawed, or "guard, then
    ritualist"). The ransacked texts; two scaled ones a floor at 16-18;
    the expedition leader (named 17, `greets:` "turns from its charts")
    in the lamp room; the guard (16, attacks on sight) and the ritualist
    (named 16, spirit, slows) in the cellar. The guard stands between
    you and the ritualist, which joins once it is down (`joins:`,
    `combat.shieldOf`, `joinWhenFree`). The bosses always drop a
    mastercrafted item of their tier (`mastercrafted: sure`) and a
    trophy (leader a scaled hide, ritualist a bone fetish), and 5% a
    rare item: the black coral trident (spear, 20, frost, 25 towers)
    and the ritualist's tooth necklace (neck, 20, Will +2, 12 towers;
    the values are Claude's). The guard: a 50% bone fetish. One line in
    "help travel". The tower's dice are their own (`createServer`'s
    `tower`; tests that pass `rng` get the lowest of each).
  - **Tests** `test/lighthouse.test.js`; `test/fallen-coast.test.js`
    and `test/cliff-patrols.test.js` open the door with nothing inside
    for their walks; `test/conditions.test.js` counts the ritualist's
    slow; `npm run monsters` lists where each tower monster appears and
    "always a mastercrafted item".
- **The lighthouse, adventure 3: the undead (4 December 2026)**, the
  drowned ship. Decisions: `design/archive/lighthouse-undead-draft.md` (approved
  with Claude's additions; keeper named 16, wail every 3rd round, holy
  x1.5) and notes 6.5, "Adventure 3, the undead". Measured with
  `node sim/lighthouse-undead.js` (the fight options `holy` and `fear` in
  `sim/fight-skills.js`). Each claim now rolls adventure 1 or 3, 50/50.
  - **The rotten door:** an adventure's `rotten:` (what "look door"
    shows before it breaks) and `unbroken:` (the Headland's words until
    then). "enter" rolls it but nobody goes in; "bash door" or "break
    door" (only with "door" and a door here; "bash" alone is still Shield
    bash) is a Strength roll, 40% + 5% a point of bonus, 20-90%, one try
    every 3 seconds (`lighthouse.bash`, `bashChance`). When it breaks,
    everyone 16+ on the Headland goes in and is the claim list; the
    monsters spawn then, and one on the ground floor attacks at once even
    if armed (`breakDoor`). A rotten door nobody breaks still holds the
    claim for 30 minutes. GMs have to break it too.
  - **The undead:** a monster flag `undead`. Hold refuses ("is dead
    already", no Power, `skills.js`); venom does nothing and the coat
    goes back on the blade (`use-poison.js`); Smite and Kindle x1.5
    (`R.UNDEAD_HOLY`, `skills.js`, `combat.js`).
  - **The rooms and monsters:** the four drowned texts; a drowned sailor
    and a bloated corpse (attack on sight), a drowned deckhand and a
    skeletal marine (armed, wait), 2 a floor at 16-18; the dead keeper
    (named 16) in the lamp room, with `wails: every 3 rounds`
    (`combat.wail`: a Will roll, elves +10%, on the fumble dice, or you
    cower and lose that round's turn; the wail doesn't use his attack);
    a drowned crewman (16), then the drowned captain (named 16) in the
    cellar, with `dies:` (the crew fold into the water). An adventure's
    `detail:` gives "look logbook" in the lamp room
    (`lighthouse.lookDetail`). Trophies: a drowned man's trinket (30%,
    crewman 50%), the keeper's lantern and the captain's spyglass
    (always); 5% the keeper's brass lens (trinket, 20, Health +2) and the
    captain's storm-blade (sword, 20, lightning). One line in "help
    conditions" (also "help undead", "help wail").
  - **Tests** `test/lighthouse-undead.test.js`; `test/lighthouse.test.js`
    now expects two adventures and picks adventure 1 with its dice.

- **The lighthouse, adventure 2: the cast-outs, and the walk home (23 December 2026)**
  (`design/archive/lighthouse-cultists-draft.md`, section 9; notes 6.5). "adventure: cast-outs" in
  `areas/fallen-coast.txt` (between the other two, whose tests roll the lowest and highest).
  An adventure's new `captive: <room>` line puts one person there to free.
  - `server/escort.js` (`game.escort`) keeps them, in memory only. Hooks: `lighthouse.start`
    and `reset`; `game.moveTo` (they walk with you), `leave`, `look`, "free", "stay", "come",
    "talk"; `combat.monsterAttacks` (whose blow it is); Mend, Guard and Challenge in
    `skills.js`; `death.dies`; Vorta's news and the journal in `quests.js`. It has its own
    dice (`captives` in `createServer`), so scripted fights don't shift.
  - **Tests** `test/lighthouse-cultists.test.js`. `node sim/escort.js` is the walk's model.

- **The lighthouse, adventure 4: the slimes (23 December 2026)**
  (`design/archive/lighthouse-slimes-draft.md`, section 9; notes 6.5). "adventure: slimes" in
  `areas/fallen-coast.txt`. The drowned ship stays last, because the tests roll it that way.
  - `server/slimes.js` (`game.slimes`): `splits: once|twice` and `acid: yes` on a monster.
    Hooks in `combat.js`: `tick` (splitting), `engage` (one piece means all of them),
    `disengage` (they run back together), `monsterDies` (only the last piece pays), and
    fire in `element`, Kindle and `skills.spellDamage`. The mark is `pit` on an item, shown
    by `inventory.name`; "clean" and Ondra's line are in `slimes.js` too.
  - **Tests** `test/lighthouse-slimes.test.js`. `sim/group-skills.js` counts any piece as
    the slime still standing.

- **More of the docks (23 December 2026)** (`design/archive/docks-draft.md`, section 10; notes 7.36).
  Eight rooms east of Dockside in `areas/west-square.txt`: Sea Square, the Gull's Rest (`rest:
  inn`), the breakwater, the drift ice and the Sure Thing. Bull seals (8), sack thieves (10),
  the ice devil (13). Brakka's "What Brakka Won't Say" (after the crabs), Petr's "Off the Path",
  Captain Marrow's "Short Sacks", and Morak's harpoon line. No new rules.
  - **Tests** `test/docks.test.js`.

- **Unique items** (15 December 2026; `design/archive/sharing-draft.md`, section 2;
  notes 7.9): `unique: yes` on an item in an area file, on all 16 named
  items. One to a character, wherever it is (pack, worn, corpse, trainer,
  ground); can't be sold, dropped, bartered or given; "discard" destroys
  it, asking first. One knocked from your hand, or a reward you had no room
  for, can only be picked up by its owner, doesn't vanish, and is saved
  with the character (`ch.loose`), so it's back in the pack at the next
  login. Code: `server/inventory.js` ("Unique items"), with checks in
  `shops.js`, `quests.js`, `gm.js`, `combat.js` and `classes.js`. Tests:
  `test/unique-items.test.js`.

- **Giving** (15 December 2026; `design/archive/sharing-draft.md`, section 3; notes
  7.9): "give <item> to <player>", "give 10 shot to <player>", "give 3
  moons to <player>". Same room, neither in a fight, from the pack, if it
  fits; at once, no "accept". Not unique items, kit items, in the dark or
  in the grey zone. Onlookers see "some coins". The receiver is saved
  first, then the giver. A finished "bring" quest now checks at hand-in
  that you still have the goods. Code: `server/giving.js`, the hand-in
  check in `quests.js`. Tests: `test/giving.test.js`.

- **Shared kills** (15 December 2026; `design/archive/sharing-draft.md`, section 4;
  notes 7.9): everyone who damaged a monster (`m.hurtBy`) and is alive in
  the room when it dies shares it. Experience 100/75/60/50% each for
  1/2/3/4+ helpers, at the highest-level helper's rate if that's lower,
  all worked out before anyone is paid (a share can raise a level). Coins
  split, odd bits to the last blow. Items set aside in turns for 2 minutes
  (`corpse.shares`), none for a helper to whom it's gray, no unique item
  for someone who has it. Fighting it without hurting it now earns
  nothing. Alone, nothing changes. New code that takes Hits off a monster
  for a player must call `combat.sharing.hurt`. Code: `server/sharing.js`,
  `monsterDies` in `combat.js`, `takeFrom` in `inventory.js`. Tests:
  `test/shared-kills.test.js`.

- **Mend and Blessing on friends** (15 December 2026;
  `design/archive/classes-to-100-draft.md`, section 8; notes 7.9): "cast mend
  <name>", "cast blessing <name>", a player in the same room. The
  caster's level and Spirit count. In the caster's own fight it takes
  their round, as on themselves; from outside, one Mend a round on someone
  who is fighting (Claude's addition, so standing by isn't a free burst of
  healing). A Mend that gives Hits back to someone fighting makes the
  healer a helper in those kills (`m.healedBy`; `design/archive/sharing-draft.md`,
  section 7). Code: `onFriend` and `friendLands` in `skills.js`,
  `sharing.js`. Tests:
  `test/heal-friends.test.js`.
- **Levels 40 to 50, half A: the rules** (15 December 2026, the user:
  "Yes, approve it"): the level cap is 50; weapon skill +1 every 3 levels
  past 40; 85 kills a level; gear tiers 45 (ice-tempered) and 50
  (storm-forged), with +4 on mastercrafted pieces; the six level 45 skills
  for 18 gold towers (Challenge, Deep cut, Pinning shot once a fight,
  Arcane focus, Renewal, Guard); "huge" monsters (twice the Hits and the
  pay), not used in the world yet. Claude's choices: Challenge and Guard
  don't use your round; one Challenge a round; one guarded friend at a
  time; Guard breaks rather than taking you below 1 Hit. Decisions in
  `design/archive/northern-sea-draft.md` and notes 7.10. Code: `combat-rules.js`,
  `combat.js`, `skills.js`, `class-data.js`, `scripts/make-gear.js`.
  Measured with `sim/northern-sea.js` and `sim/group-skills.js` (group
  fights on the game's own code). Tests in `test/level-45.test.js`.
- **Levels 40 to 50, half B: the northern sea** (15 December 2026,
  `areas/northern-sea.txt`, the user: "build half B of the northern
  sea"): 25 rooms, 18 monsters (five bands, Grandmother Maw), four rare
  items, salvage in two rooms (gear of tier 40 and 45), Halka Long-Track's
  sled from the Sledge Camp, and Sanna Seal-Caller's and Dov Marrek's four
  quests (`quest-script.js`). Claude's additions while building: the room
  texts; the whale-rib signpost; the "nothing today" lines, with Sanna's
  warning about the bay in hers; and once "The Taken" is done, the camp,
  the diggings and Sanna's words change (`questdone:`, and the new
  `doneGreet` and `doneDescription` for people). The area map is now
  drawn by `node scripts/world-map.js`. Tests in
  `test/northern-sea.test.js`.
- **Attackers on sight hold off in your quest rooms** (15 December 2026,
  the user: "Yes, hold off"; notes 7.10): in all seven rooms where a
  quest task meets monsters that attack on sight, they leave you be while
  you're on that step, until you start a fight or finish it. Code:
  `heldOff` in `combat.js`. Tests in `test/quest-hold-off.test.js`.

## Step 7 in short (the newbie zone, classes, raises, sneaking)

Built in three parts, each described, approved and built in two halves.
Every decision is in `iron-torvah-notes.md`: 4.3 ("Decided before build
step 7, part 1") and 5.1/5.2 ("Decided before build step 7", parts 2 and 3).

- **Part 1, the grey zone**: new characters wake on
  a cot in the Grey Hall (`grey/hall`, config START_ROOM). Five mentors in
  the Yard (`talk`, `follow`, once); eight tasks across the Yard, Stores,
  Wilds and Fog, each solvable with `kill`, `sneak`, `say`, `pray` or
  `read`; a hidden tally (task 1, mentor 2; items were 1/2 until 27
  November 2026, now 0) picks the two classes offered. Level 5 to enter the fog; `start over` there; the fog leads one
  way to West Square. Dying in the zone is gentler (keep everything).
  Two players took about 20 minutes to get through it (30 November 2026;
  target was about 30, the user called it close enough).
  Older characters are moved into the Hall and keep everything. Code:
  `server/zone.js`, words in `server/zone-script.js`, rooms in
  `areas/grey-zone.txt`.
- **Part 2, classes and trainers**: `join` at a
  trainer (priests and holy warriors name one of three gods: Ilomadar,
  Krakatal, Praxas); `skills`, `learn` (prices 2/6/12 gold towers at levels
  15/25/35; level-5 skills free); moves and spells in fights (`cast
  firebolt`, `heavy`, `bash`...). The approved lists are in
  `design/classes-draft.md`. Weapon skill now counts as the simulator
  assumes. After simulating, the user chose four fixes (rogues' Evade and
  Dirty trick take your round at 10%; Quick shot once per fight; holy
  warriors add Spirit to Defence; Kindle free). Code: `server/classes.js`,
  `server/class-data.js`, `server/skills.js`.
- **Part 3, raises and sneaking**: `raise <stat> <stat>` every
  5 levels (two different stats, cap 25, saved until spent, back pay for
  older characters); rogues and scouts `hide` and `sneak <direction>`
  (chance 40% + 3% per Dexterity over 10 + level, 5-95%, +15% ancestry
  bonus where it applies); the opening strike starts in melee with a hand
  weapon, at close with a bow or gun. Nobody sees what a hidden player
  does (getting, dropping, drinking and so on); attacking, walking and
  speaking bring them out of hiding first, so those are seen (the user's
  pick, 30 November 2026; `game.toRoom`). Code: `server/raises.js`,
  `server/stealth.js`.
- **Levels 50 to 60, half A** (15 December 2026; `design/archive/deep-ice-draft.md`):
  the cap is 60; gear tiers 55 (basalt-ground) and 60 (song-forged), with
  +5 on mastercrafted drops; the level 55 skills for 25 gold towers: Second
  wind (`wind`), Vanish, Steady hand, Chain lightning (`cast chain`), Oath
  strike (`cast oath`), and for priests Bear the wound (`cast bear <name>`),
  Forgefire or Verdict. Code: `server/skills.js`, `server/combat.js`,
  `server/combat-rules.js`, `server/class-data.js`.
- **Levels 50 to 60, half B: the deep ice** (15 December 2026,
  `areas/deep-ice.txt`, the user: "commit, then build half B"): 25 rooms,
  10 on the ice and 15 in the Serpent city under it, 18 monsters (five
  bands, the First Overseer), four rare items, the sled ("travel ice" from
  the Sled Landing, "travel sea" back) and the way north from the Last
  Cairn, and Runa Seal-Caller's and Grusha Icebreak's four quests
  (`quest-script.js`). A quest's `fight` can now have its own `text`,
  shown when the fight finishes the step (Grusha's charge). "look <name>"
  now finds the person before their own belongings ("Runa's rope belt")
  when they're in the room (`server/inventory.js`). Claude's additions
  while building are listed in notes 7.11. Tests in
  `test/deep-ice.test.js`.
- **Levels 60 to 70, half A** (15 December 2026, `design/archive/below-draft.md`,
  the user: "commit, then build half A"): the cap is 70; gear tiers 65
  (warden-cut) and 70 (hush-quenched), with +6 on mastercrafted drops; the
  level 65 skills for 33 gold towers: Shield wall (`wall`), Hamstring,
  Snare, Ward (`cast ward <name>`), Healing circle (`cast circle`), and
  for holy warriors their god's second gift. "look" at a "huge" monster
  says it would be a fight for a whole party. Code: `server/skills.js`,
  `server/combat.js`, `server/combat-rules.js`, `server/class-data.js`.
  Claude's choices while building, and the group measurements, are in
  notes 7.12. Tests in `test/level-65.test.js`.
- **Levels 60 to 70, half B: below the engine** (15 December 2026,
  `areas/below.txt`, the user: "commit, then build half B"): 25 rooms, 10
  in the shut halls and 15 in the cult's halls under them, 18 monsters
  (five bands, the Speaker, the Coiled Saint), four rare items, the way
  down from the Throat and Grusha's basket ("travel below" from the Tally
  House, "travel tally" back), and Tessik's and Izhra Vargh's four quests
  (`quest-script.js`). Two new things quests can do: a task's `fight` can
  have a `count`, so both of a pair must fall before the step is done (the
  Hall of Hands, the Dig), and a person can be `onlyAfter` a quest, there
  only for those who have finished it (Issa). Claude's additions while
  building are listed in notes 7.12. Tests in `test/below.test.js`.
- **Levels 70 to 80, half A** (15 December 2026, `design/archive/rampart-draft.md`,
  notes 7.13): the level cap is 80; gear tiers 75 (wall-hammered) and 80
  (giant-wrought) in the shops and as drops with +7; the level 75 skills at
  the trainers for 42 gold towers: Sunder (`combat.armourOf` is the one
  place a monster's armor is read), Riposte, Rapid fire (the second arrow
  goes to the nearest other foe), Deep frost, Banish, and Divine
  Inspiration for holy warriors. `sim/group-skills.js --80` measures them on
  the game's own code. Tests in `test/level-75.test.js`.
- **Levels 70 to 80, half B: the Giant's Rampart** (15 December 2026,
  `areas/rampart.txt`, the user: "Yes, build half B"): 25 rooms, 8 at the
  foot, 9 inside the wall and 8 on the heights; 18 monsters (five bands,
  Marshal Skarn, Ymra Never-Knelt); four rare items; Captain Ruta Maslen
  and her ship ("travel rampart" from Dockside, "travel docks" back); and
  Gritha's and Oskel's four quests (`quest-script.js`). Nothing new in the
  engine was needed. Claude's additions while building are listed in notes
  7.13. Tests in `test/rampart.test.js`.
- **Levels 80 to 90, half A** (15 December 2026, `design/archive/border-draft.md`,
  notes 7.14): the level cap is 90; gear tiers 85 (watch-tempered) and 90
  (oath-lacquered) in the shops and as drops with +8; the level 85 skills at
  the trainers for 52 gold towers: Battle rhythm, Black venom
  (`use-poison.js`), Volley, Quicken (`skills.startCasting` lands the spell
  at once), Sanctuary (kept on the fight, `fight.sanct`) and Unshaken
  (`combat.unshaken`, in every Will roll). Rivals: a monster's "rival:" line
  gives it a quarter fewer Hits while the other is dead
  (`combat.settleRival`); no monster uses it until half B.
  `sim/group-skills.js --90` measures it all on the game's own code. Tests in
  `test/level-85.test.js`.
- **Levels 80 to 90, half B: the Empire's border** (15 December 2026,
  `areas/border.txt`, the user: "Build Half B"): 25 rooms, 8 in the lost
  fields, 9 on the line and 8 among the horde; 18 monsters (five bands, Ozh-Rin
  Two-Tongues, and the two warlords, who use "rival:"); six rare items; on
  foot from the Eastward Lookout or by pony ("travel border" from On the East
  Wall, "travel wall" back); and Benka's, Ruu's and Sorai's five quests
  (`quest-script.js`). In `server/map.js`, an area whose paths would be
  drawn bent is also laid out one floor at a time, and the straighter of the
  two is used; only the border's map changes. Claude's additions while
  building are listed in notes 7.14. Tests in `test/border.test.js`.
- **Levels 90 to 100, half A** (15 December 2026, `design/archive/last-door-draft.md`,
  notes 7.15): the level cap is 100; gear tiers 95 (true-cast) and 100
  (Torvah-made) in the shops and as drops with +9; the level 95 skills at the
  trainers for 63 gold towers: Last stand (`skills.stands`), Finishing blow,
  Heartseeker and Judgment (`combat.attackRound`), Skyfall, and Call back
  (`server/call-back.js`, answered with "return"); the title "Warden of Iron
  Torvah" at 100 (`characters.titleOf`, `game.madeWarden`); looking at another
  player (`game.describePlayer`). A monster's "hits:" line sets its own Hits
  (`combat.fullHits`); no monster uses it until half B.
  `sim/group-skills.js --100` measures it all on the game's own code. Claude's
  choices are listed in notes 7.15. Tests in `test/level-95.test.js`.
- **Levels 90 to 100, half B: behind the Last Door** (15 December 2026,
  `areas/last-door.txt`, the user: "build part B"): 25 rooms, 9 in the copied
  wilds, 9 in the copied city and 7 at the cult's end; 18 monsters (five bands,
  Hessik, the King from the Songs and Sessarine); six rare items; "travel door"
  from Dockside and the Wardens' Post, "travel docks" back; and Marta's,
  Zofka's, Jarek's and Anezka's five quests, the last of which is the game's
  ending (`quest-script.js`). New in `server/quests.js`: a person's "movesTo"
  and "doneNothing". Claude's additions while building are listed in notes 7.15.
  Tests in `test/last-door.test.js`.
- **The hill fort, the level 25 dungeon** (22 December 2026,
  `design/archive/hill-fort-draft.md`, notes 7.17, the user: "Build it", "Build the
  fort"): the rules all three dungeons share are in `server/dungeon.js` (one
  group of 1 to 4 at a time, monsters fitted to how many go in, reset 5
  minutes after the last leaves, an hour between visits, death brings you back
  to the way in with your gear). Area files gained "dungeon:", "each:",
  "lair:", "fits:" and "bars:". The fort is `areas/hill-fort.txt`: 12 rooms and
  the Fort Path outside, Tovik, Yeva and her bear, Grell, and Grell's gold ring.
  Olen is in `quest-script.js` ("goneOnceDead"). `sim/group-skills.js
  --dungeon` measures single fights and `--visit` whole visits. Tests in
  `test/dungeon-rules.test.js` and `test/hill-fort.test.js`.
- **The *Ruin*, the level 50 dungeon** (22 December 2026,
  `design/archive/ruin-draft.md`, notes 7.17, the user: "Build it"): `areas/ruin.txt`,
  18 rooms and the Ice Track outside, on the hill fort's rules with nothing new
  in the engine: Skorvug Dhazh, Bolzhug and Ghezhk, who each bar the way, then
  Captain Uzhda Krazhul with her brother Dhorg, and Krazhul's silver call. Eyla is in
  `quest-script.js`. `sim/group-skills.js --visit` now rests at the first
  campsite, not at the gate. Tests in `test/ruin.test.js`.
- **Abyssal across the game** (22 December 2026, notes 7.18,
  `design/abyssal.md`): new names for Black Keep people and the border
  beastmen, and Abyssal or Low Tennic in their writing and speech. Ids in the
  area files didn't change, except in the *Ruin*, which wasn't committed yet.
- **Shut-Gate Keep, the level 75 dungeon** (22 December 2026,
  `design/archive/keep-draft.md`, notes 7.17): `areas/keep.txt`, 20 rooms and the Inlet
  Path outside. Mugg, Drosa, Radko and Asta each bar the way, then Vigmar
  Shut-Gate and his gate key. Asta gives up instead of dying: a monster that
  "yields" can now have a "dies:" line. Halvar is in `quest-script.js`. Tests in
  `test/keep.test.js`.
- **The North Pass and the white dragon** (22 December 2026,
  `design/archive/dragon-draft.md`, notes 7.17): `areas/north-pass.txt`, a level 100
  short cut from the Sled Landing to the Frozen Flats, with Kethis's lair above
  it for one to ten players, and ten unique items. New in area files: "up to 10"
  (`dungeon.js`), "pass:" (`game.js`, `passShut`), "breathes:", "hoard:" and
  "gives:" (`combat.js`, `breath` and `leaveHoard`). `sim/group-skills.js
  --boss` measures one try at a dungeon's boss for one to ten players. Her
  breath leaves frostbite ("breathes: ... | frostbite 15% |"), which limits all
  healing until the fight ends (`skills.js`, `mostHits`), so that a group with
  a priest can lose. If you fall or flee, "shuts:" keeps you out until the fight
  is over (`combat.js`, `leftFight` and `shutOut`). The three dungeons' bosses
  hit harder and have "shuts:" too, tuned to the same targets. Tests in
  `test/dragon.test.js`.
- **The smugglers' den, the sewer dungeon (23 December 2026)**
  (`design/archive/sewer-draft.md`, notes 7.19): `areas/sewer.txt`, seven rooms, in
  through the grate By the Sewer Outlet. New in area files: "| matches 15-20" on
  a "dungeon:" line (`dungeons.levelFor`; levels in the file are for the lowest)
  and "wayout:" (`dungeons.wayOut`, `dungeons.leave`; the ladder to the menhir,
  open once Krupa is dead). Three rare scout items. `sim/group-skills.js` now
  takes any level, in the newest plain gear for it. Tests in
  `test/sewer.test.js`.
- **Bosses outside the dungeons fit the fight (23 December 2026)**
  (`design/archive/boss-odds-draft.md`, notes 7.20): all 22 have "fits:" (hits and damage
  only, with no "lair:") and "shuts:". `combat.js`: `fitsFight`, `setStrength` and
  `joinsFight`; `sharing.js` counts healers. `sim/group-skills.js --named` measures
  one, and `--aim=70` finds its strength. Tests in `test/boss-odds.test.js`.
- **Groups and chat (23 December 2026)** (`design/archive/groups-draft.md`, notes 7.21):
  `server/groups.js` holds tell, reply, chat, ignore, groups (in memory only),
  following and the Group box's data. `game.move` is now `step` plus
  `groups.walked`, which moves followers. `dungeon.js` and `lighthouse.js` ask
  `groups.goesWith` who goes in. "say" has a 300-character limit and drops color
  codes. Tests in `test/groups.test.js`.
- **The fight panel (23 December 2026)** (`design/archive/fight-panel-draft.md`, notes 7.22):
  `server/fight-panel.js` only reads the game. Its `why` repeats the checks in
  `skills.js` and the others, so **a new skill, or a new reason to refuse one, needs
  a line there too**; the tests compare each reason with the command's own answer.
  `combat.numberFoe` gives out foe numbers. Tests in `test/fight-panel.test.js`.
- **Dungeon loot (23 December 2026)** (`design/archive/dungeon-loot-draft.md`, notes 7.23):
  "prizes: 35% | item = class/class, item" in an area file; `combat.prizesFor` rolls
  once for each helper. `sim/group-skills.js --prizes=keep` dresses the test
  characters in a dungeon's pieces, and `--pieces=mastercrafted` in as many
  mastercrafted ones. Tests in `test/dungeon-loot.test.js`.
- **Bosses for good gear (23 December 2026)** (`design/archive/boss-gear-draft.md`, notes
  7.24): the first number in each boss's "fits:" went up. `sim/group-skills.js
  --worn=6` dresses the test characters in what they'd have found, using the game's
  own drops, and `sim/tune-bosses.js` checks or tunes all 36 bosses at once.
  **Tune new bosses with it, not in plain gear.**
- **Faster leveling past 40 (23 December 2026)** (`design/archive/leveling-draft.md`, notes
  7.25): `R.restSpeed(level)` speeds up rest past 40; `quests.worth` pays the
  patrols past 40, and less to someone below their level. `sim/leveling.js` shows
  where a kill's time goes and tries other rules. Tests in `test/leveling.test.js`.
- **Ready-made test characters and the daily saves copy (23 December 2026)**
  (`design/archive/test-characters-draft.md`, notes 7.30): `server/test-characters.js` makes,
  remakes and deletes characters marked `test: true`, and refuses any other. Its
  `foundGear` is shared with `sim/group-skills.js`, so the order of its dice matters.
  `combat.mastercraftedItem` is the drop itself, split from the chance of one.
  `server/save-backups.js` runs only in the real server, not in tests' `createServer`.
  Tests in `test/test-characters.test.js` and `test/save-backups.test.js`.
- **Bosses set with real stats (23 December 2026)** (`design/archive/boss-stats-draft.md`,
  notes 7.31): `sim/group-skills.js` with `--worn` or `--prizes` takes its stats from
  `statsAt` in `server/test-characters.js`, so gear isn't counted twice. The first
  number in every boss's "fits:" came down. Tune bosses with `sim/tune-bosses.js`.
- **Boss moves (23 December 2026)** (`design/archive/boss-moves-draft.md`, notes 7.32):
  `server/boss-moves.js`; "dodge", "brace" and their buttons; `move:` lines for Krupa,
  Grell, Krazhul and Vigmar. The clock is on the boss and ticks before the players'
  rounds; damage uses the fumble dice, so the fight's own dice don't shift. The simulator
  answers with `--answers=<percent>`, every time if left out. Tests in
  `test/boss-moves.test.js`.
- **Ready for friends (23 December 2026)** (notes 7.33): `server/login-limits.js` slows
  password guessing, and refuses before checking the password, since each check holds the
  game up. Numbers are at its top. The scrolling is `following` and `toBottom` in
  `public/client.js`. Tests in `test/login-limits.test.js`; the scrolling was checked in the
  browser only.
- **High-level balance (23 December 2026)** (`design/archive/high-level-draft.md`, notes 7.34):
  `levelGap`, `holyGrowth`, `ARCANE_FOCUS` and `SKYFALL_MULT` in
  `server/combat-rules.js`. Measure solo fights with `node sim/group-skills.js --dungeon
  500 1 100 o103 1 --worn=6` (level 100 against one 3 above), not `sim/past-40.js`, whose
  characters have stats the game doesn't allow. Tests in `test/class-balance.test.js`.
- **Side stories past 40, all six (23 December 2026)** (`design/archive/side-stories-draft.md`,
  notes 7.35): `the-good-tent` and `the-trial-run` in `server/quest-script.js`, with two new
  rooms each in `areas/northern-sea.txt` and `areas/deep-ice.txt`. "pitch tent" and "blow
  whistle" are `server/travel-gear.js`; `game.restsWell(room)` says if a room is a place to
  rest. New for any quest: `side: true` counts for half in `server/standing.js`; a person's
  `onceAfter` is said once after a quest, and `notAfter` takes them away for good;
  `questdone:` words can also be in a journey's text. `the-good-plates` and `half-the-water`
  add three rooms in `areas/below.txt` and `areas/rampart.txt`. "listen" is in
  `server/travel-gear.js` too, and says what `combat.howHard` does for "consider". Bags can
  now be `unique: yes` (Signe's mitten). `the-smiths-hammer` and `what-the-carter-said` add
  a room each in `areas/border.txt` and `areas/last-door.txt`; Sumi's arm guard and the
  mare's bell are `server/fight-gear.js`, called from `combat.js`. A task's `follow:` words
  make "follow" do what "sneak" does. Measure both items with `sim/group-skills.js --story-gear`.
  Tests in `test/side-stories.test.js`.
- **The Prefect's Park (23 December 2026)** (`design/archive/park-draft.md`, notes 7.37):
  `areas/park.txt`, north from the Mastodon Ground; Tuuli and Jarmo in
  `server/quest-script.js`. New in area files: "pen:" ("open pen", in `server/dungeon.js`)
  and "eases 3%" after "matches". A boss that gives up can now leave "prizes:" and
  "mastercrafted: sure" in its "hoard:" (`leaveHoard` in `server/combat.js`). Tests in
  `test/park.test.js`.
- **A lighter page, and faults kept apart (24 December 2026)** (notes 7.38): `onlyChanged`
  in `server/index.js` leaves the map, gear and skills out of a status update when they're
  the same, naming them in `same`; `showStatus` in `public/client.js` puts them back, and
  `dropOld` there keeps the newest 1,000 messages. `game.tick(seconds, guard)` runs each part
  through the server's `safely`; without a guard (in tests) errors are still thrown. A new
  part of the tick should go through `guard` too. Tests in `test/status-changes.test.js` and
  `test/tick-safety.test.js`.
- **Risk in the quests' other ways (24 December 2026)** (`design/archive/quest-risk-draft.md`, notes
  7.39): `questWayChance` in `server/combat-rules.js`; `foesOf`, `wayChance`, `shutFor`,
  `oddsLine` and `failWay` in `server/quests.js`, used by `task()`. The failed way is saved
  as `quests.active[id].shut`. It has its own dice, `luck` in `createServer`: a test that
  passes `rng` always succeeds unless it passes `luck` too, and a test with neither should
  pass `ALWAYS` (`server/rng.js`). Tests in `test/quest-risk.test.js`.
- **Class balance at the top (24 December 2026)** (`design/archive/top-balance-draft.md`, notes
  7.40): `spellGapLeft`, `classAttack`, `steadyHand` and `JUDGMENT` in
  `server/combat-rules.js`, used in `spellDamage` (`server/skills.js`) and `attackValue`
  (`server/combat.js`). Kethis's Hits for six or more in `areas/north-pass.txt`. Tests in
  `test/class-balance.test.js`.
- **Priests' Defence (24 December 2026)** (`design/archive/priest-defence-draft.md`, notes 7.41):
  `spiritDefence` in `server/combat-rules.js`, used in `defenceValue` (`server/combat.js`)
  and in the simulator's copy (`sim/built.js`). Tests in `test/class-balance.test.js`.
- **Boss strengths and weaknesses (24 December 2026)** (`design/archive/boss-traits-draft.md`, notes
  7.42): `server/traits.js`, asked by `server/combat.js` and `server/skills.js`. Area file
  lines for a monster: `hurts: shots 130%, spells 70%`, `armour: none` or `thick`, `swings: wild`
  or `sure`, `quick: yes`, and `called:` for a short name. Tests in `test/boss-traits.test.js`.
- **Slow on bosses (24 December 2026)** (`design/archive/boss-slow-draft.md`, notes 7.43): `BOSS_SLOW` in
  `server/combat-rules.js`, counted at the end of a round in `server/skills.js`. Tests in
  `test/level-65.test.js`.
- **Fights end for everyone (24 December 2026)** (`design/archive/keep-no-priest-draft.md`, notes 7.44):
  `fightTick` in `server/combat.js` ends a fight when a friend kills the last foe. Tests in
  `test/level-65.test.js`.
- **Walking saves less, and quicker checks (24 December 2026)** (notes 7.45): `saveSoon` and
  `walkSaveTick` in `server/game.js`; `moveTo` takes `soon: true`, used only by walking and
  sneaking, and every other move still saves at once. `scripts/run-tests.js` runs the tests with
  `scripts/quick-passwords.js` loaded; `scripts/check-all.js` runs its parts side by side. Tests
  in `test/walk-saves.test.js`; a test that reads the save file after a step must tick 5 seconds.
- **The journal says who has work (24 December 2026)** (`design/archive/journal-draft.md`, notes 7.46):
  `server/work.js`, with the range, the number of lines, the hidden region and how each region is
  said at the top. `isThere` and `roomOf` in `server/quests.js` say where a person stands for a
  character; `peopleIn` uses them too. Tests in `test/journal-work.test.js`.
- **New kinds of story task (24 December 2026)** (`design/archive/story-tasks-draft.md`, notes 7.47):
  `server/story-tasks.js` has the step types `work`, `trail` and `persuade`, described at its top,
  and what the area checker looks for. `quests.js` calls it from `describeRoom`, `talk`,
  `advance`, `onEnter`, `journal` and `validate`; `game.js` offers it each command after the
  directions, and `ask` first; `skills.use` offers it a spell with a target. `gone` on an older
  `task` step makes its foe leave (`goesAway` in `combat.js`). Tests in `test/story-tasks.test.js`.
- **Six more stories with the new tasks (24 December 2026)** (`design/archive/story-tasks-2-draft.md`,
  notes 7.48): the words are in `quest-script.js`. A part of a `work` step can have `wrong`
  choices and a `which` (the great wheel), and `ask.person` can be a list. Tests are in
  `test/story-tasks.test.js`.
- **Keelrest and Overdue (24 December 2026)** (`design/archive/airship-draft.md`, notes 7.49):
  `areas/keelrest.txt`; people, story and patrols in `quest-script.js`; the choice, `the-agent`, in
  `standing.js`. In a `work` step, parts can now share a verb (`wake water`, `wake fire`), and `pray`
  can be its own text. `advance` in `quests.js` shows a task's hint when a trail ends at it. Tests in
  `test/keelrest.test.js`.
