// Area files: one plain text file per area, in areas/. This reads them,
// checks them, and turns them into rooms the game can use.
//
// Format (lines starting with # are comments):
//   area: <id>
//   name: <area name>
//
//   room: <id>
//   name: <room name>
//   light: sunlit | normal | dim | dark          (optional, default normal)
//   terrain: city | indoors | wild | mine | tunnel  (optional, default city)
//   rest: inn | campsite                          (optional: faster healing)
//   menhir: yes                                   (optional: the dead return here)
//   healer: <name>                                (optional: "heal" works here, for a fee)
//   sign: <words>                                 (optional: what "read sign" shows here)
//   writing: <words> | [<language> |] <text>      (optional: something to read, e.g.
//                                                  "writing: runes, rune | dwarvish | ...";
//                                                  "read runes" shows the text; with a
//                                                  language, only its speakers read what is
//                                                  "in quotes", others see it garbled)
//   questdone: <quest> | <old> | <new>          (optional: once a player has finished
//                                                  that quest, the old words in the room's
//                                                  description read as the new ones, for them)
//   rope: <direction> <area>/<room>               (optional: the guards' rope, that way or "say rope")
//   search: <level>                               (optional: wreckage to "search", worth a monster of that level)
//   wanders: <monster>, <monster> | levels 10-18  (optional: wandering monsters come and go here,
//                                                  server/wander.js, design/archive/scaled-ones-draft.md)
//   door: in | level 16 | <what "look door" shows>  (optional: a door on that exit that only
//                                                  players of that level or more can force, and
//                                                  then claim what's behind it for a while;
//                                                  server/lighthouse.js, design/archive/lighthouse-draft.md)
//   dungeon: in | level 23 | <name>               (optional: that exit leads into a dungeon for one to
//                                                  four players, called e.g. "the hill fort";
//                                                  server/dungeon.js, design/archive/hill-fort-draft.md).
//                                                  "| up to 10" at the end lets that many in;
//                                                  "| matches 15-20" raises everything inside to
//                                                  the group's average level: write its monsters
//                                                  for the lowest (design/archive/sewer-draft.md).
//                                                  "| matches 35-40, eases 4%": its bosses have
//                                                  that share fewer Hits for each level past the
//                                                  last new tier of gear (36 to 39), since the
//                                                  players' gear stands still (design/archive/park-draft.md)
//   wayout: up | west-square/menhir | krupa | <words> | <words>
//                                                 (optional, rooms inside a dungeon: a way out, never
//                                                  in, once that monster is dead. The first words are
//                                                  for trying it too soon, the second for "look" after)
//   pen: <guard> | <its mother> | <words> x5     (optional, rooms inside a dungeon: a young animal in
//                                                  a pen. Once the guard is dead, "open pen" lets it
//                                                  out and its mother leaves wherever she is. The
//                                                  words are for trying it too soon; for "look"
//                                                  while it's there; for whoever opens it; for
//                                                  everybody inside; and for "look" once it's gone;
//                                                  design/archive/park-draft.md)
//   pass: east | level 100 | <words>              (optional: only players of that level or more get
//                                                  through that exit; the words are what the others
//                                                  see; design/archive/dragon-draft.md)
//   each: <monster>, <monster> | levels 22-24     (optional, rooms inside a dungeon: one of these for
//                                                  each player who went in, fighting together)
//   floor: <item>, <area>/<item>                  (optional: items lying here, put back when taken)
//   trainer: warrior | rogue | scout | mage | priest | holy warrior   (optional: that class's trainer is here)
//   shop: <shop name>                             (optional: this room is a shop)
//   sells: common/sword, common/shot x30          (x30: a stock that refills daily)
//   likes: weapon, armour                         (pays 40% for these)
//   dislikes: thing                               (pays 10% for these)
//   refuses: ammo, shoddy                         (won't buy these)
//     likes/dislikes/refuses take item kinds, qualities or items.
//   barter: goods                                 (optional: the shop takes trade goods, not coins)
//   buys: nothing                                 (optional: the shop sells but never buys)
//   exits: north=<room>, east=<other-area>/<room>
//   description:
//     Indented lines, as many as you like.
//   journey: <word>          (optional, last in the room: "travel <word>" from here)
//   to: <area>/<room>        (where the journey arrives)
//   description:
//     The trip, shown to the traveller.
//
//   monster: <id>
//   name: <name, e.g. "a mine rat">
//   level: <number>
//   kind: weak | ordinary | tough | named         (optional, default ordinary)
//   flags: aggressive, fast, hunter, gun-shy, animal, harmless, yields, undead  (optional;
//                                                  undead: Hold and venom don't work on it,
//                                                  priests' Smite and Kindle hurt it more,
//                                                  design/archive/lighthouse-undead-draft.md)
//   keywords: rat, vermin                         (optional; default: words of the name)
//   spawn: <room> x2, <room>, <room> x2 mixed     (optional; rooms it appears in;
//                                                 "mixed": see the spawn field below;
//                                                 also <room> x3 band 39, a war band)
//   loot: <item> 50%, <area>/<item> 10%           (optional; items it may drop)
//   weak: fire, frost                             (optional; double damage from those weapon effects)
//   resists: lightning                            (optional; no damage from those weapon effects)
//   attacks: weapon | spirit                      (optional; default tooth and claw: what a
//                                                  critical miss does, design/archive/critical-misses-draft.md)
//   poison: venom | numbing                       (optional; its bites may poison, design/archive/poison-draft.md)
//   burns: yes                                    (optional; its blows may set you alight, design/archive/burning-draft.md)
//   paralyses: yes                                (optional; its blows may freeze you, design/archive/conditions-draft.md)
//   slows: yes                                    (optional; its blows may slow you, design/archive/conditions-draft.md)
//   experience: up to level 10                    (optional; no kill experience for characters above that level)
//   patrol: <room>, <room>, <room> | every 15 minutes  (optional; it walks these rooms back and
//                                                  forth, starting at the first, which must be
//                                                  its spawn room; server/patrol.js,
//                                                  design/archive/cliff-patrols-draft.md)
//   arrives: <one> | <more>                       (optional; what a room sees when it comes, or
//   leaves: <one> | <more>                         goes: for one, and for a group. Words in
//                                                  braces are filled in: {Name} "A scaled
//                                                  crawler", {name}, {The} "The scaled
//                                                  crawler", {the}, {Count} "Two", {count},
//                                                  {list} "a scaled raider and a scaled
//                                                  lurker", {from} and {to} a direction)
//   greets: <words>                               (optional; what you see when you walk in and
//                                                  it is waiting for you, e.g. a boss looking up)
//   joins: <words>                                (optional; what the room sees when it joins
//                                                  the fight after the ones before it in an
//                                                  adventure's "then" are down)
//   wails: every 3 rounds                         (optional; every that many rounds of a fight,
//                                                  each player it fights makes a Will roll or
//                                                  cowers and loses that turn; elves +10%;
//                                                  design/archive/lighthouse-undead-draft.md)
//   move: dodge | 50% | down                      (optional; every sixth round it does this instead of
//                                                  attacking, 8 seconds after a warning. "dodge" is
//                                                  for one aimed at whoever it's fighting, "brace"
//                                                  for one that hits everybody fighting it; the share
//                                                  of a full-strength blow; "| down" also costs you
//                                                  your next turn; design/archive/boss-moves-draft.md)
//   warns: / lands: / missed: <words>             (all three needed with "move:"; what you see as it
//                                                  gets ready, if it hits you, and if you answered
//                                                  right. {you} and {your} are the one it's after)
//   together: <monster> | <words>                 (optional, with "move:"; it can't do it without that
//                                                  one, and tries once more after they're dead: the words)
//   hits: <number>                               (optional; its Hits, instead of what its level and
//                                                  kind give; design/archive/last-door-draft.md, section 5)
//   dies: <words>                                 (optional; what the room sees after it dies, or gives up)
//   breathes: every 4 rounds | 50% | <words>      (optional; every that many rounds of a fight, its
//                                                  breath hits each player it fights, for that share
//                                                  of a full-strength blow, or half of that on a
//                                                  Health roll; design/archive/dragon-draft.md. With
//                                                  "| frostbite 15% |" before the words, each breath
//                                                  also takes that share of your full Hits off the
//                                                  most you can be healed to, until the fight ends)
//   shuts: <words>                                (optional; if you fall or flee while others fight it on,
//                                                  you can't walk back in to it until that fight is over)
//   hoard: <name>                                 (optional, with the flag "yields"; what it leaves you to
//                                                  take from, instead of a corpse)
//   gives: <item> = <class>/<class>, <item>       (optional, with "hoard:"; everyone who fought it gets one
//                                                  they don't have yet, first those for their class;
//                                                  no "=" means any class)
//   prizes: 35% | <item> = <class>/<class>, <item>  (optional; when it dies, everyone who shared the
//                                                  kill has that chance of one of them, only from those
//                                                  for their class that they don't have yet;
//                                                  design/archive/dungeon-loot-draft.md)
//   rival: <monster> | <words>                    (optional; while that monster is dead, this one
//                                                  has a quarter fewer Hits, and looking at it
//                                                  adds the words; design/archive/border-draft.md)
//   lair: <room>                                  (optional; it waits in this room of a dungeon, instead
//                                                  of "spawn:", and is there once in each visit)
//   fits: hits 45% 100% 175% 275% | damage 70% 100% 100% 100% | levels 18 22 24 24 | kinds ordinary
//         ordinary ordinary tough                 (optional, with "lair:"; what it is for one, two, three
//                                                  and four players; any of the four parts may be left
//                                                  out; what it pays follows its hits). In a
//                                                  dungeon for up to 10, ten values in each part.
//                                                  Without "lair:", for a boss outside the dungeons:
//                                                  only hits and damage, and it grows as players join
//                                                  the fight (design/archive/boss-odds-draft.md)
//   bars: north | <words>                         (optional, with "lair:"; nobody walks or flees that way
//                                                  while it stands, unless hidden; the words say why)
//   splits: once | twice                          (optional; at half its Hits it pulls itself in two,
//                                                  unless fire stops it; server/slimes.js)
//   acid: yes                                     (optional; its blows may mark your armour, only the look)
//   mastercrafted: sure                           (optional; it always drops a mastercrafted item
//                                                  of its tier, the lighthouse's bosses)
//   description:
//     Indented lines.
//
//   item: <id>
//   name: <name, e.g. "a short sword">
//   kind: weapon | armour | shield | bag | ammo | potion | thing
//   weapon: dagger | club | sword | axe | mace | spear | greataxe | maul | staff
//           | bow | pistol | arquebus | blunderbuss            (weapons only)
//   slot: head | neck | shoulders | back | chest | wrists | hands | waist
//         | legs | feet | finger | trinket                    (armour only)
//   armour: <number>        (armour value of one piece)
//   shield: small | large   (shields only)
//   capacity: <number>      (bags only: extra items you can carry)
//   heals: <number>         (potions only: Hits it restores when drunk)
//   cures: poison           (potions only: drinking it ends poison; a potion needs heals: or cures:)
//   hastes: yes             (potions only: drinking it gives Haste, two turns a round for 3 rounds)
//   coats: venom            (things only: a dose for coating a weapon with "apply"; needs Use Poison, design/archive/player-conditions-draft.md)
//   nudges: fight | sneak | talk | pray | study   (grey zone: picking it up nudges the tally)
//   bonus: str +1, hea +1   (stat bonuses while worn; mastercrafted, rare and unique only)
//   weight: cloth | light | medium | heavy   (armour for the body; not jewellery)
//   light: lantern | torch  (a light you carry: lets you see in dark rooms)
//   effect: fire | frost | lightning   (weapons only: rare or unique, item level 15 or more)
//   level: <number>         (item level, default 1)
//   trade: yes              (a trade good: barter shops take it instead of coins)
//   quality: shoddy | good | mastercrafted | rare | unique    (default good)
//   unique: yes             (one to a character; can't be sold, given or dropped, only
//                            discarded; not the same as the quality; design/archive/sharing-draft.md)
//   value: 2 moons 5 bits   (what it's worth)
//   keywords: sword, blade  (optional)
//   description:
//     Indented lines.
//
//   adventure: <id>          (one of the things that may be behind a "door:"; each claim
//                             rolls one, server/lighthouse.js)
//   door: <room>             (the room with the door)
//   look:                    (what "look door" shows while it runs)
//     Indented lines.
//   outside: <old> | <new>   (the door's room reads the new words for the old while it runs)
//   rotten:                  (optional: the door has to be broken first, "bash door";
//     Indented lines.         what "look door" shows until it is)
//   unbroken: <old> | <new>   (optional: the door's room until it is broken)
//   text: <room>             (a room behind the door reads this way while it runs)
//     Indented lines.
//   detail: <room> | <word>, <word>   (something to look at in that room while it runs,
//     Indented lines.                 "look <word>"; not an item, it can't be taken)
//   captive: <room>          (somebody to free there, and take home; server/escort.js)
//   monsters: <room> | 2 of <monster>, <monster> | levels 16-18
//                            (that many, each picked at random, at most one that
//                             attacks on sight, each its own level in that range)
//   monsters: <room> | <monster>, then <monster>
//                            (these, at their own levels; one after "then" waits
//                             until the ones before it are dead)
const fs = require('fs');
const ITEMS = require('./items');
const TRAITS = require('./traits');
const { LEVEL_CAP } = require('./combat-rules');
const { STATS, LANGUAGES } = require('./ancestries');
const path = require('path');

// In compass order, then up and down, then in and out. The diagonals: the
// user's pick, 29 November 2026 (design/archive/diagonal-exits-draft.md). In and
// out (typed "enter" and "exit"): the user's pick, 3 December 2026, for
// going into a building (design/archive/fallen-coast-draft.md).
const DIRECTIONS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'up', 'down', 'in', 'out'];
const OPPOSITE_DIRECTION = {
  north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up',
  northeast: 'southwest', southwest: 'northeast', northwest: 'southeast', southeast: 'northwest',
  in: 'out', out: 'in',
};
// How a way reads in a sentence ("You flee outside") and in an exit list
// ("Exits: east, enter").
const WAY_WORD = { in: 'inside', out: 'outside' };
const wayWord = (dir) => WAY_WORD[dir] || dir;
const EXIT_WORD = { in: 'enter', out: 'exit' };
const exitWord = (dir) => EXIT_WORD[dir] || dir;
// What the room you leave sees: "Ana leaves north", "Ana goes inside".
const leavesWord = (dir) => (WAY_WORD[dir] ? `goes ${WAY_WORD[dir]}` : `leaves ${dir}`);
const LIGHT = ['sunlit', 'normal', 'dim', 'dark'];
const TERRAIN = ['city', 'indoors', 'wild', 'mine', 'tunnel'];
const REST = ['inn', 'campsite'];
const MONSTER_KINDS = ['weak', 'ordinary', 'tough', 'named'];
const POISON_KINDS = ['venom', 'numbing']; // design/archive/poison-draft.md
const APPROACHES = ['fight', 'sneak', 'talk', 'pray', 'study']; // the grey zone's five
const CLASS_IDS = Object.keys(require('./class-data').CLASSES);
// aggressive: attacks on sight. fast: closes two range bands a round.
// hunter: may follow you when you flee. gun-shy: may run from firearms.
// animal: carries no coins. harmless: never hits back (practice dummies).
// yields: at 0 Hits it gives up instead of dying, leaving no corpse.
const MONSTER_FLAGS = ['aggressive', 'fast', 'hunter', 'gun-shy', 'animal', 'harmless', 'yields', 'undead', 'huge'];
const ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const AREA_EXT = '.txt';

// Parse one file. Returns { area, rooms, errors }; nothing is checked
// against other files here.
function parseArea(text, file) {
  const errors = [];
  const err = (line, msg) => errors.push({ file, line, msg });
  // "old-sword = warrior/holy warrior, old-ring" ("gives:" and "prizes:").
  const itemsForClasses = (key, value, n) => value.split(',').map((s) => s.trim()).filter(Boolean).flatMap((part) => {
    const g = /^(\S+)(?:\s*=\s*(.+))?$/.exec(part);
    const classes = g && g[2] ? g[2].split('/').map((c) => c.trim()) : null;
    if (g && !(classes || []).some((c) => !CLASS_IDS.includes(c))) return [{ item: g[1], classes, line: n }];
    err(n, `Can't read ${key} "${part}". Write it like "old-sword = warrior/holy warrior, old-ring".`);
    return [];
  });
  const area = { id: null, name: null, line: 0 };
  const rooms = [];
  const monsters = [];
  const items = [];
  let room = null;
  let monster = null;
  let item = null;
  let current = null; // the room, monster, item or journey being read
  let journey = null;
  let adventure = null;
  const adventures = [];
  let inDescription = false;
  let textTo = null; // an adventure's "look:" or "text:" lines, instead of a description

  const lines = text.split(/\r?\n/);
  lines.forEach((raw, i) => {
    const n = i + 1;
    if (inDescription) {
      if (/^\s+\S/.test(raw)) { (textTo || current.description).push(raw.trim()); return; }
      if (raw.trim() === '') { (textTo || current.description).push(''); return; }
      inDescription = false;
      textTo = null;
    }
    const line = raw.trim();
    if (line === '' || line.startsWith('#')) return;
    const m = /^([a-z]+):\s*(.*)$/.exec(line);
    if (!m) return err(n, `Can't read this line: "${line}". Expected "field: value".`);
    const [, field, value] = m;

    if (field === 'area') {
      if (area.id) return err(n, 'A second "area:" line. Use one file per area.');
      if (!ID_RE.test(value)) return err(n, `Area id "${value}" must be lower-case letters, numbers and hyphens.`);
      area.id = value;
      area.line = n;
      return undefined;
    }
    if (field === 'room') {
      if (!ID_RE.test(value)) return err(n, `Room id "${value}" must be lower-case letters, numbers and hyphens.`);
      room = {
        id: value, line: n, name: null, light: 'normal', terrain: 'city', rest: null, menhir: false, healer: null, sign: null, writing: null, questDone: [], trainer: null, floor: [], floorLine: 0, exits: {}, exitLines: {}, description: [],
        shop: null, barter: false, buysNothing: false, sells: [], likes: [], dislikes: [], refuses: [], shopLine: 0, journeys: [], rope: null, ropeLine: 0, search: null, wanders: null, door: null, pass: null, dungeon: null, each: null, wayout: null, pen: null,
      };
      rooms.push(room);
      monster = null;
      item = null;
      journey = null;
      adventure = null;
      current = room;
      return undefined;
    }
    if (field === 'item') {
      if (!ID_RE.test(value)) return err(n, `Item id "${value}" must be lower-case letters, numbers and hyphens.`);
      item = {
        id: value, line: n, name: null, kind: null, weapon: null, slot: null, armour: 0, shield: null,
        level: 1, quality: 'good', value: 0, capacity: 0, heals: 0, cures: null, hastes: false, coats: null, nudges: null, bonus: {}, effect: null, weight: null, light: null, trade: false, unique: false, keywords: [], description: [],
      };
      items.push(item);
      room = null;
      monster = null;
      journey = null;
      adventure = null;
      current = item;
      return undefined;
    }
    if (item) {
      switch (field) {
        case 'name': item.name = value; break;
        case 'kind':
          if (!ITEMS.KINDS.includes(value)) err(n, `Kind must be one of: ${ITEMS.KINDS.join(', ')}.`);
          else item.kind = value;
          break;
        case 'weapon':
          if (!ITEMS.WEAPON_TYPES[value]) err(n, `Weapon must be one of: ${Object.keys(ITEMS.WEAPON_TYPES).join(', ')}.`);
          else item.weapon = value;
          break;
        case 'slot':
          if (!ITEMS.ARMOUR_SLOTS.includes(value)) err(n, `Slot must be one of: ${ITEMS.ARMOUR_SLOTS.join(', ')}.`);
          else item.slot = value;
          break;
        case 'shield':
          if (!ITEMS.SHIELDS[value]) err(n, `Shield must be one of: ${Object.keys(ITEMS.SHIELDS).join(', ')}.`);
          else item.shield = value;
          break;
        case 'quality':
          if (!ITEMS.QUALITIES.includes(value)) err(n, `Quality must be one of: ${ITEMS.QUALITIES.join(', ')}.`);
          else item.quality = value;
          break;
        case 'armour':
        case 'level':
        case 'heals':
        case 'capacity': {
          const v = Number(value);
          if (!Number.isInteger(v) || v < 0) err(n, `${field} must be a whole number, 0 or more.`);
          else item[field] = v;
          break;
        }
        case 'value': {
          const v = ITEMS.parseMoney(value);
          if (v === null) err(n, 'Value must be money, like "2 moons 5 bits", "1 tower" or "15 bits".');
          else item.value = v;
          break;
        }
        case 'keywords':
          item.keywords = value.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
          break;
        case 'nudges':
          if (!APPROACHES.includes(value)) err(n, `Nudges must be one of: ${APPROACHES.join(', ')}.`);
          else item.nudges = value;
          break;
        case 'bonus':
          // e.g. "bonus: str +1, hea +1"
          for (const part of value.split(',').map((s) => s.trim()).filter(Boolean)) {
            const b = /^([a-z]+)\s*([+-]\d+)$/.exec(part);
            if (!b || !STATS.includes(b[1]) || Number(b[2]) === 0) { err(n, `Can't read bonus "${part}". Write it like str +1 (stats: ${STATS.join(', ')}).`); continue; }
            item.bonus[b[1]] = (item.bonus[b[1]] || 0) + Number(b[2]);
            item.bonusLine = n;
          }
          break;
        case 'light':
          if (!ITEMS.LIGHTS.includes(value)) err(n, `Light must be one of: ${ITEMS.LIGHTS.join(', ')}.`);
          else item.light = value;
          break;
        case 'hastes':
          if (value !== 'yes' && value !== 'no') err(n, 'Hastes must be "yes" or "no".');
          else item.hastes = value === 'yes';
          break;
        case 'coats':
          if (value !== 'venom') err(n, 'Coats must be "venom".');
          else item.coats = value;
          break;
        case 'cures':
          if (value !== 'poison') err(n, 'Cures must be "poison".');
          else item.cures = value;
          break;
        case 'weight':
          if (!ITEMS.WEIGHTS.includes(value)) err(n, `Weight must be one of: ${ITEMS.WEIGHTS.join(', ')}.`);
          else item.weight = value;
          break;
        case 'trade':
          if (value !== 'yes' && value !== 'no') err(n, 'Trade must be "yes" or "no".');
          else item.trade = value === 'yes';
          break;
        case 'unique':
          if (value !== 'yes' && value !== 'no') err(n, 'Unique must be "yes" or "no".');
          else item.unique = value === 'yes';
          break;
        case 'effect':
          if (!ITEMS.ELEMENTS.includes(value)) err(n, `Effect must be one of: ${ITEMS.ELEMENTS.join(', ')}.`);
          else { item.effect = value; item.effectLine = n; }
          break;
        case 'description': inDescription = true; break;
        default: err(n, `Unknown field "${field}:" for an item.`);
      }
      return undefined;
    }
    if (field === 'adventure') {
      // One of the things that may be behind a door (server/lighthouse.js).
      if (!ID_RE.test(value)) return err(n, `Adventure id "${value}" must be lower-case letters, numbers and hyphens.`);
      adventure = { id: value, line: n, door: null, doorLine: n, look: [], texts: [], details: [], monsters: [], outside: null, rotten: null, rottenOutside: null };
      adventures.push(adventure);
      room = null;
      monster = null;
      item = null;
      journey = null;
      current = adventure;
      return undefined;
    }
    if (field === 'monster') {
      if (!ID_RE.test(value)) return err(n, `Monster id "${value}" must be lower-case letters, numbers and hyphens.`);
      monster = { id: value, line: n, name: null, level: null, hits: null, kind: 'ordinary', flags: [], spawns: [], loot: [], weak: [], resists: [], hurts: null, armour: null, swings: null, quick: false, called: null, attacks: 'natural', poison: null, burns: false, paralyses: false, slows: false, xpUpTo: null, patrol: null, arrives: null, leaves: null, greets: null, joins: null, wails: null, breathes: null, move: null, warns: null, lands: null, missed: null, together: null, shuts: null, hoard: null, gives: [], prizes: null, dies: null, rival: null, lair: null, fits: null, bars: null, splits: 0, acid: false, sureMastercrafted: false, keywords: [], description: [] };
      monsters.push(monster);
      room = null;
      item = null;
      adventure = null;
      current = monster;
      return undefined;
    }
    if (!current) {
      if (field === 'name') { area.name = value; return undefined; }
      return err(n, `"${field}:" must come after a "room:", "monster:" or "item:" line.`);
    }
    if (monster) {
      switch (field) {
        case 'name': monster.name = value; break;
        case 'level': {
          const lv = Number(value);
          if (!Number.isInteger(lv) || lv < 1 || lv > 100) err(n, 'Level must be a whole number from 1 to 100.');
          else monster.level = lv;
          break;
        }
        case 'lair':
          if (!value || /\s/.test(value)) err(n, 'Lair must be one room: "lair: the-gate".');
          else monster.lair = { room: value, line: n };
          break;
        case 'bars': {
          const b = /^([a-z]+)\s*\|\s*(.+)$/.exec(value);
          if (!b || !DIRECTIONS.includes(b[1])) err(n, 'Write bars like "bars: north | Tovik steps across the passage."');
          else monster.bars = { dir: b[1], text: b[2], line: n };
          break;
        }
        case 'fits': {
          const fits = readFits(value);
          if (!fits) err(n, 'Write fits with four values in each part, for one to four players (or ten, in a dungeon for up to 10): "fits: hits 45% 100% 175% 275% | damage 70% 100% 100% 100% | levels 18 22 24 24 | kinds ordinary ordinary ordinary tough".');
          else monster.fits = { ...fits, line: n };
          break;
        }
        case 'hits': {
          const hv = Number(value);
          if (!Number.isInteger(hv) || hv < 1) err(n, 'Hits must be a whole number, 1 or more: "hits: 2912".');
          else monster.hits = hv;
          break;
        }
        case 'kind':
          if (!MONSTER_KINDS.includes(value)) err(n, `Kind must be one of: ${MONSTER_KINDS.join(', ')}.`);
          else monster.kind = value;
          break;
        case 'flags':
          for (const f of value.split(',').map((s) => s.trim()).filter(Boolean)) {
            if (!MONSTER_FLAGS.includes(f)) err(n, `Unknown flag "${f}". Use: ${MONSTER_FLAGS.join(', ')}.`);
            else monster.flags.push(f);
          }
          break;
        case 'keywords':
          monster.keywords = value.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
          break;
        case 'loot':
          // e.g. "loot: wolf-pelt 50%, common/dagger 10%" - items it may drop.
          for (const part of value.split(',').map((s) => s.trim()).filter(Boolean)) {
            const lt = /^(\S+)\s+(\d+)%$/.exec(part);
            if (!lt || Number(lt[2]) < 1 || Number(lt[2]) > 100) { err(n, `Can't read loot "${part}". Write it like wolf-pelt 50%.`); continue; }
            monster.loot.push({ item: lt[1], chance: Number(lt[2]), line: n });
          }
          break;
        case 'attacks':
          if (!['weapon', 'spirit'].includes(value)) err(n, `Attacks must be "weapon" or "spirit" (leave it out for tooth and claw), not "${value}".`);
          else monster.attacks = value;
          break;
        case 'poison':
          if (!POISON_KINDS.includes(value)) err(n, `Poison must be one of: ${POISON_KINDS.join(', ')}.`);
          else monster.poison = value;
          break;
        case 'burns':
          if (value !== 'yes' && value !== 'no') err(n, 'Burns must be "yes" or "no".');
          else monster.burns = value === 'yes';
          break;
        case 'paralyses':
        case 'slows':
          if (value !== 'yes' && value !== 'no') err(n, `${field === 'paralyses' ? 'Paralyses' : 'Slows'} must be "yes" or "no".`);
          else monster[field] = value === 'yes';
          break;
        case 'experience': {
          // Karl's cellar rats (the user, 29 November 2026): "rats won't give
          // victory exp to pcs over level" 10.
          const up = /^up to level (\d+)$/.exec(value);
          if (!up || Number(up[1]) < 1) err(n, 'Experience must be written like "up to level 10".');
          else monster.xpUpTo = Number(up[1]);
          break;
        }
        case 'patrol': {
          // "patrol: gully-edge, wind-top | every 15 minutes": it walks these
          // rooms back and forth (the user's request, 3 December 2026,
          // design/archive/cliff-patrols-draft.md). Run by server/patrol.js.
          const pt = /^([^|]+)\|\s*every\s+(\d+)\s+minutes?$/.exec(value);
          const path = pt ? pt[1].split(',').map((x) => x.trim()).filter(Boolean) : [];
          if (!pt || path.length < 2 || Number(pt[2]) < 1) err(n, 'Patrol must be two rooms or more, then how often it moves: "patrol: gully-edge, wind-top | every 15 minutes".');
          else monster.patrol = { rooms: path, every: Number(pt[2]) * 60, line: n };
          break;
        }
        case 'arrives':
        case 'leaves': {
          // What the room sees: "<for one> | <for a group>" (the group's
          // words are optional).
          const parts = value.split('|').map((x) => x.trim());
          if (parts.length > 2 || !parts[0]) err(n, `${field === 'arrives' ? 'Arrives' : 'Leaves'} must be the words for one, then optionally " | " and the words for a group.`);
          else monster[field] = { one: parts[0], more: parts[1] || null };
          break;
        }
        case 'greets': monster.greets = value; break;
        case 'joins': monster.joins = value; break;
        case 'dies': monster.dies = value; break;
        case 'shuts': monster.shuts = value; break;
        case 'rival': {
          const rv = /^([a-z0-9/-]+)\s*\|\s*(\S.*)$/.exec(value);
          if (!rv) err(n, 'Rival must be a monster, then what shows on this one while it is dead: "rival: yaghra | His guards have gone."');
          else monster.rival = { id: rv[1], gone: rv[2], line: n };
          break;
        }
        case 'move': {
          const mv = /^(dodge|brace)\s*\|\s*(\d+)%(?:\s*\|\s*(down))?$/.exec(value);
          if (!mv || Number(mv[2]) < 1) err(n, 'Write "move: dodge | 50%" or "move: brace | 25% | down".');
          else monster.move = { answer: mv[1], pct: Number(mv[2]), down: Boolean(mv[3]), line: n };
          break;
        }
        case 'warns': monster.warns = value; break;
        case 'lands': monster.lands = value; break;
        case 'missed': monster.missed = value; break;
        case 'together': {
          const tg = /^([a-z0-9/-]+)\s*\|\s*(\S.*)$/.exec(value);
          if (!tg) err(n, 'Together must be a monster, then what happens once it is dead: "together: mate | She calls, and nobody comes."');
          else monster.together = { mate: tg[1], gone: tg[2], line: n };
          break;
        }
        case 'wails': {
          const wl = /^every\s+(\d+)\s+rounds?$/.exec(value);
          if (!wl || Number(wl[1]) < 1) err(n, 'Write "wails: every 3 rounds".');
          else monster.wails = Number(wl[1]);
          break;
        }
        case 'breathes': {
          const br = /^every\s+(\d+)\s+rounds?\s*\|\s*(\d+)%\s*\|(?:\s*frostbite\s+(\d+)%\s*\|)?\s*(\S.*)$/.exec(value);
          if (!br || Number(br[1]) < 1 || Number(br[2]) < 1) err(n, 'Write "breathes: every 4 rounds | 50% | Frost rolls over you."');
          else monster.breathes = { every: Number(br[1]), pct: Number(br[2]), bite: Number(br[3] || 0), text: br[4] };
          break;
        }
        case 'hoard':
          if (!value) err(n, 'Hoard must be a name, like "hoard: the heap of old gold".');
          else monster.hoard = value;
          monster.hoardLine = n;
          break;
        case 'gives':
          monster.gives.push(...itemsForClasses('gives', value, n));
          break;
        case 'prizes': {
          const pr = /^(\d+)%\s*\|\s*(\S.*)$/.exec(value);
          if (!pr || Number(pr[1]) < 1 || Number(pr[1]) > 100) err(n, 'Write "prizes: 35% | old-sword = warrior/holy warrior, old-ring".');
          else monster.prizes = { chance: Number(pr[1]), items: itemsForClasses('prizes', pr[2], n), line: n };
          break;
        }
        case 'splits': {
          const times = { once: 1, twice: 2 }[value];
          if (!times) err(n, 'Splits must be "once" or "twice".');
          else monster.splits = times;
          break;
        }
        case 'acid':
          if (value !== 'yes' && value !== 'no') err(n, 'Acid must be "yes" or "no".');
          else monster.acid = value === 'yes';
          break;
        case 'mastercrafted':
          if (value !== 'sure') err(n, 'Write "mastercrafted: sure" (it always drops a mastercrafted item of its tier).');
          else monster.sureMastercrafted = true;
          break;
        case 'weak':
        case 'resists':
          for (const e of value.split(',').map((s) => s.trim()).filter(Boolean)) {
            if (!ITEMS.ELEMENTS.includes(e)) err(n, `Unknown element "${e}". Use: ${ITEMS.ELEMENTS.join(', ')}.`);
            else monster[field].push(e);
          }
          break;
        // Strengths and weaknesses (traits.js, design/archive/boss-traits-draft.md).
        case 'hurts':
          monster.hurts = {};
          for (const part of value.split(',')) {
            const h = part.trim().match(/^([a-z]+) (\d+)%$/);
            if (!h || !TRAITS.KINDS.includes(h[1]) || Number(h[2]) < 1) err(n, 'Write hurts as how much of their damage blows, shots or spells do to it: "hurts: shots 130%, spells 70%".');
            else monster.hurts[h[1]] = Number(h[2]);
          }
          break;
        case 'armour':
        case 'swings': {
          const known = Object.keys(field === 'armour' ? TRAITS.ARMOUR : TRAITS.SWINGS);
          if (!known.includes(value)) err(n, `A monster's ${field} must be one of: ${known.join(', ')}.`);
          else monster[field] = value;
          break;
        }
        case 'quick':
          if (value !== 'yes') err(n, 'Write "quick: yes" (it is harder to hit).');
          else monster.quick = true;
          break;
        case 'called': monster.called = value; break;
        case 'spawn':
          // e.g. "spawn: cellar x2, yard" - a room, and optionally how many.
          // "x2 mixed": each refill rolls one that attacks on sight, a
          // waiting pair, or one of each (approved 27 November 2026,
          // design/archive/west-road-mix-draft.md). Only for pairs.
          // "x2 band 32": a war band of 2 or 3 that fight together, built for
          // a level-32 room (approved 28 November 2026,
          // design/archive/beast-wastes-draft.md): they show that level's danger
          // color, share one such monster's experience and coins, join
          // each other's fights and come back together.
          for (const part of value.split(',').map((s) => s.trim()).filter(Boolean)) {
            const sp = /^(\S+?)(?:\s+x(\d+))?(?:\s+(mixed)|\s+band\s+(\d+))?$/.exec(part);
            if (!sp) { err(n, `Can't read spawn "${part}". Write it like cellar x2 (or cellar x2 mixed, or cellar x2 band 32).`); continue; }
            const count = Number(sp[2] || 1);
            if (sp[3] && count !== 2) { err(n, `"mixed" only works on a pair: write ${sp[1]} x2 mixed.`); continue; }
            if (sp[4] && (count < 2 || count > 3)) { err(n, `A band is 2 or 3: write ${sp[1]} x2 band ${sp[4]} or ${sp[1]} x3 band ${sp[4]}.`); continue; }
            monster.spawns.push({ room: sp[1], count, mixed: Boolean(sp[3]), band: sp[4] ? Number(sp[4]) : null, line: n });
          }
          break;
        case 'description': inDescription = true; break;
        default: err(n, `Unknown field "${field}:" for a monster.`);
      }
      return undefined;
    }
    if (adventure) {
      switch (field) {
        case 'door': adventure.door = value; adventure.doorLine = n; break;
        case 'outside': {
          const o = value.split('|').map((x) => x.trim());
          if (o.length !== 2 || !o[0] || !o[1]) err(n, 'Write "outside: <the door room\'s old words> | <the new ones>".');
          else adventure.outside = { from: o[0], to: o[1], line: n };
          break;
        }
        case 'unbroken': {
          const o = value.split('|').map((x) => x.trim());
          if (o.length !== 2 || !o[0] || !o[1]) err(n, 'Write "unbroken: <the door room\'s old words> | <the new ones>".');
          else adventure.rottenOutside = { from: o[0], to: o[1], line: n };
          break;
        }
        case 'rotten':
          // The door has to be broken down first (adventure 3, the undead).
          if (value) err(n, 'Write what "look door" shows before it is broken on the indented lines under "rotten:".');
          adventure.rotten = [];
          textTo = adventure.rotten;
          inDescription = true;
          break;
        case 'look':
          if (value) err(n, 'Write what "look door" shows on the indented lines under "look:".');
          textTo = adventure.look;
          inDescription = true;
          break;
        case 'detail': {
          const parts = value.split('|').map((x) => x.trim());
          const words = (parts[1] || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
          if (parts.length !== 2 || !parts[0] || !words.length) { err(n, 'Write "detail: lamp-room | logbook, book", then indented lines.'); break; }
          const d = { room: parts[0], words, lines: [], line: n };
          adventure.details.push(d);
          textTo = d.lines;
          inDescription = true;
          break;
        }
        case 'text': {
          if (!value) { err(n, 'A text needs the room it is for: "text: lighthouse-ground", then indented lines.'); break; }
          const t = { room: value, lines: [], line: n };
          adventure.texts.push(t);
          textTo = t.lines;
          inDescription = true;
          break;
        }
        case 'monsters': {
          const parts = value.split('|').map((x) => x.trim());
          const random = parts[1] && /^(\d+)\s+of\s+(.+)$/.exec(parts[1]);
          if (random) {
            const lv = parts[2] && /^levels\s+(\d+)\s*-\s*(\d+)$/.exec(parts[2]);
            const pool = random[2].split(',').map((x) => x.trim()).filter(Boolean);
            if (parts.length !== 3 || !lv || !pool.length || Number(random[1]) < 1) err(n, 'Write random monsters like "monsters: lighthouse-ground | 2 of scaled-crawler, scaled-raider | levels 16-18".');
            else if (Number(lv[1]) < 1 || Number(lv[2]) > LEVEL_CAP || Number(lv[1]) > Number(lv[2])) err(n, `Monsters' levels must run low to high, from 1 to ${LEVEL_CAP}, like "levels 16-18".`);
            else adventure.monsters.push({ room: parts[0], count: Number(random[1]), pool, min: Number(lv[1]), max: Number(lv[2]), line: n });
          } else {
            const list = (parts[1] || '').split(',').map((x) => x.trim()).filter(Boolean)
              .map((x) => { const t = /^then\s+(\S+)$/.exec(x); return t ? { id: t[1], then: true } : { id: x, then: false }; });
            if (parts.length !== 2 || !parts[0] || !list.length || list.some((x) => /\s/.test(x.id)) || list[0].then) err(n, 'Write set monsters like "monsters: lighthouse-cellar | scaled-guard, then scaled-ritualist".');
            else adventure.monsters.push({ room: parts[0], fixed: list, line: n });
          }
          break;
        }
        case 'captive':
          // Somebody to free in that room and take home (server/escort.js).
          if (!value) err(n, 'A captive needs the room they are in: "captive: lighthouse-cellar".');
          else adventure.captive = { room: value, line: n };
          break;
        default: err(n, `Unknown field "${field}:" for an adventure.`);
      }
      return undefined;
    }
    if (field === 'journey') {
      if (!room) return err(n, '"journey:" must come after the room it starts from.');
      if (!/^[a-z]+$/.test(value)) return err(n, `A journey's word must be lower-case letters, like "tundra".`);
      journey = { word: value, line: n, to: null, description: [] };
      room.journeys.push(journey);
      current = journey;
      return undefined;
    }
    if (journey) {
      if (field === 'to') { journey.to = value; return undefined; }
      if (field === 'description') { inDescription = true; return undefined; }
      return err(n, `Unknown field "${field}:" for a journey (a journey comes last in its room).`);
    }
    switch (field) {
      case 'name': room.name = value; break;
      case 'light':
        if (!LIGHT.includes(value)) err(n, `Light must be one of: ${LIGHT.join(', ')}.`);
        else room.light = value;
        break;
      case 'terrain':
        if (!TERRAIN.includes(value)) err(n, `Terrain must be one of: ${TERRAIN.join(', ')}.`);
        else room.terrain = value;
        break;
      case 'rest':
        if (!REST.includes(value)) err(n, `Rest must be one of: ${REST.join(', ')}.`);
        else room.rest = value;
        break;
      case 'menhir':
        if (value !== 'yes' && value !== 'no') err(n, 'Menhir must be "yes" or "no".');
        else room.menhir = value === 'yes';
        break;
      case 'healer': room.healer = value; break;
      case 'sign': room.sign = value; break;
      case 'questdone': {
        // A room that looks different once you've finished a quest (the
        // user's yes, 29 November 2026: the ancestor post back in the
        // Winter Camp). The quest is checked by scripts/check-areas.js.
        const parts = value.split('|').map((x) => x.trim());
        if (parts.length !== 3 || parts.some((x) => !x)) err(n, 'Questdone must be a quest, the old words and the new ones: "questdone: stolen-post | an empty hole. | the post again."');
        else room.questDone.push({ quest: parts[0], from: parts[1], to: parts[2], line: n });
        break;
      }
      case 'writing': {
        // Something to read (the user's request, 29 November 2026: the
        // runes under the Serpent Stones).
        const parts = value.split('|').map((x) => x.trim());
        const words = (parts[0] || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
        const language = parts.length === 3 ? parts[1].toLowerCase() : null;
        const text = parts[parts.length - 1];
        if (parts.length < 2 || parts.length > 3 || !words.length || !text) err(n, 'Writing must be words, then an optional language, then the text: "writing: runes, rune | dwarvish | The runes read ...".');
        else if (language && !LANGUAGES[language]) err(n, `Writing's language must be one of: ${Object.keys(LANGUAGES).join(', ')}.`);
        else room.writing = { words, language, text };
        break;
      }
      case 'rope': {
        // "rope: east beast-wastes/below-wall": the east wall's rope (the
        // beast wastes, 28 November 2026). That direction, or "say rope",
        // has the guards lower you (or haul you up) to that room.
        const rp = /^(north|east|south|west|up|down)\s+(\S+)$/.exec(value);
        if (!rp) err(n, 'Rope must be a direction and a room, like "rope: east beast-wastes/below-wall".');
        else { room.rope = { dir: rp[1], to: rp[2] }; room.ropeLine = n; }
        break;
      }
      case 'search': {
        // "search: 34": wreckage here can be searched, worth about one
        // level-34 monster's coins (the beast wastes' salvage).
        const lv = Number(value);
        if (!Number.isInteger(lv) || lv < 1 || lv > LEVEL_CAP) err(n, `Search must be a level from 1 to ${LEVEL_CAP}, like "search: 34".`);
        else room.search = lv;
        break;
      }
      case 'wanders': {
        // "wanders: scaled-crawler, scaled-raider | levels 10-18": creatures
        // that come and go here (the user's request, 3 December 2026,
        // design/archive/scaled-ones-draft.md). Run by server/wander.js.
        const wd = /^([^|]+)\|\s*levels\s+(\d+)\s*-\s*(\d+)$/.exec(value);
        const kinds = wd ? wd[1].split(',').map((x) => x.trim()).filter(Boolean) : [];
        if (!wd || !kinds.length) err(n, 'Wanders must be monsters, then their levels: "wanders: scaled-crawler, scaled-raider | levels 10-18".');
        else if (Number(wd[2]) < 1 || Number(wd[3]) > LEVEL_CAP || Number(wd[2]) > Number(wd[3])) err(n, `Wanders' levels must run low to high, from 1 to ${LEVEL_CAP}, like "levels 10-18".`);
        else room.wanders = { monsters: kinds, min: Number(wd[2]), max: Number(wd[3]), line: n };
        break;
      }
      case 'dungeon': {
        // "dungeon: in | level 23 | the hill fort" (design/archive/hill-fort-draft.md).
        const d = /^([a-z]+)\s*\|\s*level\s+(\d+)\s*\|\s*([^|]+?)(?:\s*\|\s*up to (\d+))?(?:\s*\|\s*matches (\d+)\s*-\s*(\d+)(?:\s*,\s*eases (\d+)%)?)?$/.exec(value);
        if (!d || !DIRECTIONS.includes(d[1]) || (d[4] && Number(d[4]) < 1)) err(n, 'Write a dungeon like "dungeon: in | level 23 | the hill fort" (and "| up to 10", for more than four players, or "| matches 15-20", to fit the group\'s level).');
        else room.dungeon = { dir: d[1], level: Number(d[2]), name: d[3], ...(d[4] ? { most: Number(d[4]) } : {}), ...(d[5] ? { matches: { min: Number(d[5]), max: Number(d[6]), ...(d[7] ? { eases: Number(d[7]) } : {}) } } : {}), line: n };
        break;
      }
      case 'wayout': {
        const o = value.split('|').map((x) => x.trim());
        if (o.length !== 5 || !DIRECTIONS.includes(o[0]) || o.some((x) => !x)) err(n, 'Write a way out like "wayout: up | west-square/menhir | krupa | Krupa is in front of the ladder. | The ladder is clear."');
        else room.wayout = { dir: o[0], to: o[1], after: o[2], shut: o[3], open: o[4], line: n };
        break;
      }
      case 'pen': {
        const o = value.split('|').map((x) => x.trim());
        if (o.length !== 7 || o.some((x) => !x)) err(n, 'Write a pen like "pen: tiger | mastodon | <too soon> | <the calf is here> | <you open it> | <everybody hears> | <the pen is empty>".');
        else room.pen = { guard: o[0], mother: o[1], shut: o[2], here: o[3], opens: o[4], heard: o[5], empty: o[6], line: n };
        break;
      }
      case 'each': {
        const e = /^([^|]+)\|\s*levels\s+(\d+)\s*-\s*(\d+)$/.exec(value);
        const kinds = e ? e[1].split(',').map((x) => x.trim()).filter(Boolean) : [];
        if (!kinds.length) err(n, 'Write each like "each: robber, lookout | levels 22-24".');
        else if (Number(e[2]) < 1 || Number(e[3]) > LEVEL_CAP || Number(e[2]) > Number(e[3])) err(n, `Levels must run low to high, from 1 to ${LEVEL_CAP}, like "levels 22-24".`);
        else room.each = { monsters: kinds, min: Number(e[2]), max: Number(e[3]), line: n };
        break;
      }
      case 'pass': {
        const d = /^([a-z]+)\s*\|\s*level\s+(\d+)\s*\|\s*(\S.*)$/.exec(value);
        if (!d || !DIRECTIONS.includes(d[1])) err(n, 'Write a pass like "pass: east | level 100 | The wind turns you back."');
        else room.pass = { dir: d[1], level: Number(d[2]), text: d[3], line: n };
        break;
      }
      case 'door': {
        // "door: in | level 16 | A heavy door...": only players of that level
        // or more can force it (design/archive/lighthouse-draft.md).
        const d = /^([a-z]+)\s*\|\s*level\s+(\d+)\s*\|\s*(.+)$/.exec(value);
        if (!d || !DIRECTIONS.includes(d[1])) err(n, 'Write a door like "door: in | level 16 | A heavy door of oak."');
        else room.door = { dir: d[1], level: Number(d[2]), look: d[3], line: n };
        break;
      }
      case 'trainer':
        if (!CLASS_IDS.includes(value)) err(n, `Trainer must be one of: ${CLASS_IDS.join(', ')}.`);
        else room.trainer = value;
        break;
      case 'floor':
        room.floor = value.split(',').map((s) => s.trim()).filter(Boolean);
        room.floorLine = n;
        break;
      case 'shop':
        room.shop = value;
        room.shopLine = n;
        break;
      case 'barter':
        if (value !== 'goods') err(n, 'Barter must be "goods" (the shop takes trade goods instead of coins).');
        else room.barter = true;
        break;
      case 'buys':
        if (value !== 'nothing') err(n, 'Buys must be "nothing" (the shop never buys from players).');
        else room.buysNothing = true;
        break;
      case 'sells':
        // e.g. "sells: common/sword, common/shot x30" - x30 is a daily stock
        // (it runs out and refills each day); without it, never runs out.
        for (const part of value.split(',').map((s) => s.trim()).filter(Boolean)) {
          const s = /^(\S+?)(?:\s+x(\d+))?$/.exec(part);
          if (!s) { err(n, `Can't read "${part}". Write it like common/shot x30.`); continue; }
          room.sells.push({ item: s[1], stock: s[2] ? Number(s[2]) : null, line: n });
        }
        break;
      case 'likes':
      case 'dislikes':
      case 'refuses':
        room[field] = value.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).map((w) => ({ word: w, line: n }));
        break;
      case 'exits':
        for (const part of value.split(',').map((s) => s.trim()).filter(Boolean)) {
          const e = /^([a-z]+)\s*=\s*(\S+)$/.exec(part);
          if (!e) { err(n, `Can't read exit "${part}". Write it like north=west-square.`); continue; }
          const [, dir, target] = e;
          if (!DIRECTIONS.includes(dir)) { err(n, `"${dir}" isn't a direction. Use: ${DIRECTIONS.join(', ')}.`); continue; }
          if (room.exits[dir]) { err(n, `Two exits ${dir} from room "${room.id}".`); continue; }
          room.exits[dir] = target;
          room.exitLines[dir] = n;
        }
        break;
      case 'description': inDescription = true; break;
      default: err(n, `Unknown field "${field}:".`);
    }
    return undefined;
  });

  if (!area.id) err(1, 'The file needs an "area: <id>" line at the top.');
  const seen = new Set();
  for (const r of rooms) {
    if (seen.has(r.id)) err(r.line, `Room "${r.id}" appears twice in this file.`);
    seen.add(r.id);
    if (!r.name) err(r.line, `Room "${r.id}" has no "name:".`);
    while (r.description.length && r.description[r.description.length - 1] === '') r.description.pop();
    if (!r.description.length) err(r.line, `Room "${r.id}" has no description.`);
  }
  const seenMonsters = new Set();
  for (const m of monsters) {
    if (seenMonsters.has(m.id)) err(m.line, `Monster "${m.id}" appears twice in this file.`);
    seenMonsters.add(m.id);
    if (!m.name) err(m.line, `Monster "${m.id}" has no "name:".`);
    if (!m.level) err(m.line, `Monster "${m.id}" has no "level:".`);
    while (m.description.length && m.description[m.description.length - 1] === '') m.description.pop();
    if (!m.description.length) err(m.line, `Monster "${m.id}" has no description.`);
  }
  const seenItems = new Set();
  for (const t of items) {
    if (seenItems.has(t.id)) err(t.line, `Item "${t.id}" appears twice in this file.`);
    seenItems.add(t.id);
    if (!t.name) err(t.line, `Item "${t.id}" has no "name:".`);
    if (!t.kind) err(t.line, `Item "${t.id}" has no "kind:".`);
    if (t.kind === 'weapon' && !t.weapon) err(t.line, `Weapon "${t.id}" needs a "weapon:" type.`);
    if (t.kind === 'armour' && !t.slot) err(t.line, `Armour "${t.id}" needs a "slot:".`);
    if (t.kind === 'armour' && t.slot && !ITEMS.JEWELLERY_SLOTS.includes(t.slot) && !t.weight) err(t.line, `Armour "${t.id}" needs a "weight:" (${ITEMS.WEIGHTS.join(', ')}).`);
    if (t.weight && (t.kind !== 'armour' || ITEMS.JEWELLERY_SLOTS.includes(t.slot))) err(t.line, `Only body armour has a weight ("${t.id}").`);
    if (t.kind === 'shield' && !t.shield) err(t.line, `Shield "${t.id}" needs "shield: small" or "shield: large".`);
    if (t.kind === 'bag' && !t.capacity) err(t.line, `Bag "${t.id}" needs a "capacity:".`);
    if (t.kind === 'potion' && !t.heals && !t.cures && !t.hastes) err(t.line, `Potion "${t.id}" needs a "heals:" number, "cures: poison" or "hastes: yes".`);
    if (t.hastes && t.kind !== 'potion') err(t.line, `Only potions can give haste ("${t.id}").`);
    if (t.cures && t.kind !== 'potion') err(t.line, `Only potions can cure ("${t.id}").`);
    if (t.unique && (t.kind === 'ammo' || t.trade)) err(t.line, `Ammunition and trade goods can't be unique ("${t.id}").`);
    if (t.coats && t.kind !== 'thing') err(t.line, `Only things can coat a weapon ("${t.id}").`);
    // The user's rules for better gear (25 November 2026): bonuses from
    // mastercrafted up; effects on rare and unique weapons, level 15 up.
    if (Object.keys(t.bonus).length && !ITEMS.BONUS_QUALITIES.includes(t.quality)) {
      err(t.bonusLine, `Only ${ITEMS.BONUS_QUALITIES.join(', ')} items may carry a bonus ("${t.id}" is ${t.quality}).`);
    }
    if (t.effect) {
      if (t.kind !== 'weapon') err(t.effectLine, `Only weapons may carry an effect ("${t.id}" is ${t.kind || 'not a weapon'}).`);
      if (!ITEMS.EFFECT_QUALITIES.includes(t.quality)) err(t.effectLine, `Only ${ITEMS.EFFECT_QUALITIES.join(' and ')} weapons may carry an effect ("${t.id}" is ${t.quality}).`);
      if (t.level < ITEMS.EFFECT_MIN_LEVEL) err(t.effectLine, `Effects start at item level ${ITEMS.EFFECT_MIN_LEVEL} ("${t.id}" is level ${t.level}).`);
    }
    while (t.description.length && t.description[t.description.length - 1] === '') t.description.pop();
    if (!t.description.length) err(t.line, `Item "${t.id}" has no description.`);
  }
  for (const a of adventures) {
    while (a.look.length && a.look[a.look.length - 1] === '') a.look.pop();
    for (const t of a.texts) while (t.lines.length && t.lines[t.lines.length - 1] === '') t.lines.pop();
    if (!a.door) err(a.line, `Adventure "${a.id}" needs a "door:" (the room with the door).`);
    if (!a.look.length) err(a.line, `Adventure "${a.id}" needs a "look:" (what "look door" shows while it runs).`);
  }
  return { area, rooms, monsters, items, adventures, errors };
}

// Words a player can use to target a monster: its keywords, or else the
// words of its name without "a", "an" or "the".
function keywordsFor(m) {
  if (m.keywords.length) return m.keywords;
  return m.name.toLowerCase().split(/\s+/).filter((w) => !['a', 'an', 'the', 'of'].includes(w));
}

// Build the whole world from a set of { file: text }. Returns
// { rooms, errors }; rooms are keyed "<area>/<room>". If errors is not
// empty, the rooms should not be used.
function buildWorld(files, startRoom) {
  const errors = [];
  const parsed = [];
  const areaFiles = new Map();
  for (const [file, text] of Object.entries(files)) {
    const p = parseArea(text, file);
    errors.push(...p.errors);
    if (p.area.id) {
      if (areaFiles.has(p.area.id)) {
        errors.push({ file, line: p.area.line, msg: `Area "${p.area.id}" is also used by ${areaFiles.get(p.area.id)}.` });
      } else areaFiles.set(p.area.id, file);
    }
    parsed.push(p);
  }

  const rooms = {};
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const r of p.rooms) {
      rooms[`${p.area.id}/${r.id}`] = {
        id: `${p.area.id}/${r.id}`,
        area: p.area.id,
        areaName: p.area.name || p.area.id, // for the map's title
        name: r.name,
        light: r.light,
        terrain: r.terrain,
        rest: r.rest,
        menhir: r.menhir,
        healer: r.healer,
        sign: r.sign,
        writing: r.writing,
        questDone: r.questDone.map(({ quest, from, to }) => ({ quest, from, to })),
        rope: null, // resolved below: { dir, to }
        search: r.search,
        wanders: null, // resolved below, once monsters are known: { monsters, min, max }
        door: null, // resolved below: { dir, level, look, adventures }
        pass: null, // resolved below: { dir, level, text }
        dungeon: null, // resolved below: { dir, level, name, most, matches }
        each: null, // resolved below: { monsters, min, max }
        wayout: null, // resolved below: { dir, to, after, shut, open }
        pen: null, // resolved below: { guard, mother, shut, here, opens, heard, empty }
        trainer: r.trainer,
        floor: [], // filled in below, once items are known
        shop: null, // filled in below, once items are known
        description: r.description.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 '),
        exits: {},
        journeys: [], // resolved below: { word, to, text }
      };
    }
  }
  // Resolve exits: a plain room id means this area; "area/room" another.
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const r of p.rooms) {
      for (const [dir, target] of Object.entries(r.exits)) {
        const full = target.includes('/') ? target : `${p.area.id}/${target}`;
        if (!rooms[full]) {
          errors.push({ file: areaFiles.get(p.area.id), line: r.exitLines[dir], msg: `Exit ${dir} from "${r.id}" goes to "${target}", which doesn't exist.` });
        } else rooms[`${p.area.id}/${r.id}`].exits[dir] = full;
      }
      if (r.rope) {
        const full = r.rope.to.includes('/') ? r.rope.to : `${p.area.id}/${r.rope.to}`;
        if (!rooms[full]) errors.push({ file: areaFiles.get(p.area.id), line: r.ropeLine, msg: `The rope from "${r.id}" goes to "${r.rope.to}", which doesn't exist.` });
        else if (r.exits[r.rope.dir]) errors.push({ file: areaFiles.get(p.area.id), line: r.ropeLine, msg: `"${r.id}" already has an exit ${r.rope.dir}; the rope needs a direction of its own.` });
        else rooms[`${p.area.id}/${r.id}`].rope = { dir: r.rope.dir, to: full };
      }
    }
  }
  // "questdone:" words must be in the room's description.
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const r of p.rooms) {
      const room = rooms[`${p.area.id}/${r.id}`];
      for (const q of r.questDone) {
        if (!room.description.includes(q.from) && !r.journeys.some((j) => j.description.join(' ').replace(/\s+/g, ' ').includes(q.from))) errors.push({ file: areaFiles.get(p.area.id), line: q.line, msg: `The questdone words "${q.from}" aren't in the description of "${r.id}", or in a journey from it.` });
      }
    }
  }
  // Journeys ("travel <word>"), resolved like exits.
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const r of p.rooms) {
      for (const j of r.journeys) {
        const full = j.to && (j.to.includes('/') ? j.to : `${p.area.id}/${j.to}`);
        while (j.description.length && j.description[j.description.length - 1] === '') j.description.pop();
        if (!j.to) errors.push({ file: areaFiles.get(p.area.id), line: j.line, msg: `Journey "${j.word}" from "${r.id}" needs a "to:".` });
        else if (!rooms[full]) errors.push({ file: areaFiles.get(p.area.id), line: j.line, msg: `Journey "${j.word}" from "${r.id}" goes to "${j.to}", which doesn't exist.` });
        else if (!j.description.length) errors.push({ file: areaFiles.get(p.area.id), line: j.line, msg: `Journey "${j.word}" from "${r.id}" needs a description of the trip.` });
        else rooms[`${p.area.id}/${r.id}`].journeys.push({ word: j.word, to: full, text: j.description.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 ') });
      }
    }
  }
  // Items: keyed "<area>/<item>".
  const items = {};
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const t of p.items) {
      const id = `${p.area.id}/${t.id}`;
      items[id] = {
        id, name: t.name, kind: t.kind, weapon: t.weapon, slot: t.slot, armour: t.armour, shield: t.shield,
        level: t.level, quality: t.quality, value: t.value, capacity: t.capacity, heals: t.heals, cures: t.cures, hastes: t.hastes, coats: t.coats, nudges: t.nudges,
        bonus: t.bonus, effect: t.effect, weight: t.weight, light: t.light, trade: t.trade, unique: t.unique,
        keywords: keywordsFor(t),
        description: t.description.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 '),
      };
    }
  }
  // Items lying in rooms ("floor:"), resolved like exits.
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const r of p.rooms) {
      for (const word of r.floor) {
        const full = word.includes('/') ? word : `${p.area.id}/${word}`;
        if (!items[full]) errors.push({ file: areaFiles.get(p.area.id), line: r.floorLine, msg: `"${word}" on the floor of "${r.id}" isn't an item.` });
        else rooms[`${p.area.id}/${r.id}`].floor.push(full);
      }
    }
  }
  // Shops: a room with a "shop:" line. What it sells must be items; what
  // it likes, dislikes or refuses are item kinds, qualities or items.
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const r of p.rooms) {
      const hasShopLines = r.sells.length || r.likes.length || r.dislikes.length || r.refuses.length || r.barter || r.buysNothing;
      if (!r.shop) {
        if (hasShopLines) errors.push({ file: areaFiles.get(p.area.id), line: r.line, msg: `Room "${r.id}" has shop lines but no "shop:" name.` });
        continue;
      }
      const shop = { name: r.shop, barter: r.barter, buysNothing: r.buysNothing, sells: [], likes: [], dislikes: [], refuses: [] };
      for (const s of r.sells) {
        const full = s.item.includes('/') ? s.item : `${p.area.id}/${s.item}`;
        if (!items[full]) errors.push({ file: areaFiles.get(p.area.id), line: s.line, msg: `The shop in "${r.id}" sells "${s.item}", which isn't an item.` });
        else shop.sells.push({ item: full, stock: s.stock });
      }
      for (const list of ['likes', 'dislikes', 'refuses']) {
        for (const { word, line } of r[list]) {
          const full = word.includes('/') ? word : `${p.area.id}/${word}`;
          if (ITEMS.KINDS.includes(word) || ITEMS.QUALITIES.includes(word)) shop[list].push(word);
          else if (items[full]) shop[list].push(full);
          else errors.push({ file: areaFiles.get(p.area.id), line, msg: `"${word}" in ${list} isn't an item kind, a quality or an item.` });
        }
      }
      rooms[`${p.area.id}/${r.id}`].shop = shop;
    }
  }
  // Monsters: keyed "<area>/<monster>", with spawn rooms resolved like exits.
  const monsters = {};
  const spawns = [];
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const m of p.monsters) {
      const id = `${p.area.id}/${m.id}`;
      const loot = [];
      for (const l of m.loot) {
        const full = l.item.includes('/') ? l.item : `${p.area.id}/${l.item}`;
        if (!items[full]) errors.push({ file: areaFiles.get(p.area.id), line: l.line, msg: `Monster "${m.id}" drops "${l.item}", which isn't an item.` });
        else loot.push({ item: full, chance: l.chance });
      }
      const oneEach = (list, verb) => list.flatMap((g) => {
        const full = g.item.includes('/') ? g.item : `${p.area.id}/${g.item}`;
        if (!items[full]) errors.push({ file: areaFiles.get(p.area.id), line: g.line, msg: `Monster "${m.id}" ${verb} "${g.item}", which isn't an item.` });
        else if (!items[full].unique) errors.push({ file: areaFiles.get(p.area.id), line: g.line, msg: `Monster "${m.id}" ${verb} "${g.item}", which must be "unique: yes" (one for each player).` });
        else return [{ item: full, classes: g.classes }];
        return [];
      });
      const gives = oneEach(m.gives, 'gives');
      const prizes = m.prizes && { chance: m.prizes.chance, items: oneEach(m.prizes.items, 'has the prize') };
      if (prizes && m.flags.includes('yields') && !m.hoard) errors.push({ file: areaFiles.get(p.area.id), line: m.prizes.line, msg: `Monster "${m.id}" gives up instead of dying, so "prizes:" needs "hoard:" too: what it leaves them in.` });
      if (m.hoard && !m.flags.includes('yields')) errors.push({ file: areaFiles.get(p.area.id), line: m.hoardLine, msg: `Monster "${m.id}" has "hoard:", so it needs the flag "yields".` });
      if (gives.length && !m.hoard) errors.push({ file: areaFiles.get(p.area.id), line: m.gives[0].line, msg: `Monster "${m.id}" has "gives:", so it needs "hoard:" too.` });
      monsters[id] = {
        id, area: p.area.id, name: m.name, level: m.level, hits: m.hits, kind: m.kind, flags: m.flags, loot, weak: m.weak, resists: m.resists, attacks: m.attacks, poison: m.poison, burns: m.burns, paralyses: m.paralyses, slows: m.slows, xpUpTo: m.xpUpTo,
        patrol: null, // resolved below: { rooms, every }
        lair: null, fits: null, bars: null, // resolved below: a room id; { hits, damage, levels, kinds }
        arrives: m.arrives, leaves: m.leaves, greets: m.greets, joins: m.joins, wails: m.wails, breathes: m.breathes, move: null, shuts: m.shuts, hoard: m.hoard, gives, prizes, dies: m.dies, sureMastercrafted: m.sureMastercrafted, splits: m.splits, acid: m.acid,
        hurts: m.hurts, armour: m.armour, swings: m.swings, quick: m.quick, called: m.called,
        keywords: keywordsFor(m),
        description: m.description.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 '),
      };
      for (const s of m.spawns) {
        const full = s.room.includes('/') ? s.room : `${p.area.id}/${s.room}`;
        if (!rooms[full]) {
          errors.push({ file: areaFiles.get(p.area.id), line: s.line, msg: `Monster "${m.id}" spawns in "${s.room}", which doesn't exist.` });
        } else if (s.mixed && m.flags.includes('aggressive')) {
          errors.push({ file: areaFiles.get(p.area.id), line: s.line, msg: `Monster "${m.id}" already attacks on sight, so "mixed" does nothing. Take one of them out.` });
        } else if (s.band && s.band <= m.level) {
          errors.push({ file: areaFiles.get(p.area.id), line: s.line, msg: `Monster "${m.id}" is level ${m.level}, so a band built for level ${s.band} would be no harder than one of them. A band's level is the room's, above its members'.` });
        } else spawns.push({ monster: id, room: full, count: s.count, ...(s.mixed ? { mixed: true } : {}), ...(s.band ? { band: s.band } : {}) });
      }
    }
  }
  // Rivals ("rival:"): another monster, which must have a place to come back to.
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const m of p.monsters) {
      if (!m.rival) continue;
      const own = `${p.area.id}/${m.id}`;
      const full = m.rival.id.includes('/') ? m.rival.id : `${p.area.id}/${m.rival.id}`;
      const wrong = !monsters[full] ? 'isn\'t a monster' : full === own ? 'is itself' : !spawns.some((s) => s.monster === full) ? 'has no spawn line, so it never dies or comes back' : null;
      if (wrong) errors.push({ file: areaFiles.get(p.area.id), line: m.rival.line, msg: `Monster "${m.id}" has the rival "${m.rival.id}", which ${wrong}.` });
      else monsters[own].rival = { id: full, gone: m.rival.gone };
    }
  }
  // Patrols: every room must exist and be next to the one before it, and
  // the monster must spawn in the first room, and only there.
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const m of p.monsters) {
      if (!m.patrol) continue;
      const file = areaFiles.get(p.area.id);
      const full = m.patrol.rooms.map((r) => (r.includes('/') ? r : `${p.area.id}/${r}`));
      const missing = m.patrol.rooms.filter((r, i) => !rooms[full[i]]);
      if (missing.length) { errors.push({ file, line: m.patrol.line, msg: `Monster "${m.id}" patrols "${missing[0]}", which doesn't exist.` }); continue; }
      const gap = full.findIndex((r, i) => i > 0 && !Object.values(rooms[full[i - 1]].exits).includes(r));
      if (gap > 0) { errors.push({ file, line: m.patrol.line, msg: `Monster "${m.id}" patrols from "${m.patrol.rooms[gap - 1]}" to "${m.patrol.rooms[gap]}", but no exit joins them.` }); continue; }
      const mine = spawns.filter((s) => s.monster === `${p.area.id}/${m.id}`);
      if (mine.length !== 1 || mine[0].room !== full[0]) { errors.push({ file, line: m.patrol.line, msg: `Monster "${m.id}" patrols from "${m.patrol.rooms[0]}", so it needs one spawn line there ("spawn: ${m.patrol.rooms[0]}"), and no other.` }); continue; }
      if (mine[0].mixed) { errors.push({ file, line: m.patrol.line, msg: `A patrol can't be a mixed pair ("${m.id}").` }); continue; }
      monsters[`${p.area.id}/${m.id}`].patrol = { rooms: full, every: m.patrol.every };
    }
  }
  // Wandering monsters ("wanders:"): every one must be a monster.
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const r of p.rooms) {
      if (!r.wanders) continue;
      const full = r.wanders.monsters.map((x) => (x.includes('/') ? x : `${p.area.id}/${x}`));
      const missing = r.wanders.monsters.filter((x, i) => !monsters[full[i]]);
      if (missing.length) errors.push({ file: areaFiles.get(p.area.id), line: r.wanders.line, msg: `"${missing[0]}" wanders in "${r.id}", but isn't a monster.` });
      else rooms[`${p.area.id}/${r.id}`].wanders = { monsters: full, min: r.wanders.min, max: r.wanders.max };
    }
  }
  // Doors ("door:") and what may be behind them ("adventure:"), for
  // server/lighthouse.js (design/archive/lighthouse-draft.md).
  for (const p of parsed) {
    if (!p.area.id) continue;
    const file = areaFiles.get(p.area.id);
    for (const r of p.rooms) {
      if (!r.door) continue;
      const room = rooms[`${p.area.id}/${r.id}`];
      if (!room.exits[r.door.dir]) errors.push({ file, line: r.door.line, msg: `The door in "${r.id}" is on the way ${r.door.dir}, but there is no exit that way.` });
      else if (r.door.level < 1 || r.door.level > LEVEL_CAP) errors.push({ file, line: r.door.line, msg: `A door's level must be from 1 to ${LEVEL_CAP}.` });
      else room.door = { dir: r.door.dir, level: r.door.level, look: r.door.look, adventures: [] };
    }
  }
  for (const p of parsed) {
    if (!p.area.id) continue;
    const file = areaFiles.get(p.area.id);
    const full = (x) => (x.includes('/') ? x : `${p.area.id}/${x}`);
    for (const a of p.adventures || []) {
      if (!a.door) continue;
      const doorRoom = rooms[full(a.door)];
      if (!doorRoom || !doorRoom.door) { errors.push({ file, line: a.doorLine, msg: `Adventure "${a.id}": "${a.door}" isn't a room with a "door:" line.` }); continue; }
      const behind = roomsBehind(rooms, doorRoom.id);
      const bad = (x, line, what) => {
        if (behind.has(full(x))) return false;
        errors.push({ file, line, msg: `Adventure "${a.id}": ${what} "${x}" isn't a room behind the door of "${a.door}".` });
        return true;
      };
      const out = { id: a.id, look: a.look.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 '), texts: {}, details: [], monsters: [], outside: null, rotten: null, captive: null };
      if (a.captive && !bad(a.captive.room, a.captive.line, 'the captive in')) out.captive = full(a.captive.room);
      for (const d of a.details) {
        if (bad(d.room, d.line, 'the detail in')) continue;
        if (!d.lines.length) { errors.push({ file, line: d.line, msg: `Adventure "${a.id}": the detail in "${d.room}" has no indented lines.` }); continue; }
        out.details.push({ room: full(d.room), words: d.words, text: d.lines.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 ') });
      }
      if (a.rotten) {
        if (!a.rotten.length) errors.push({ file, line: a.line, msg: `Adventure "${a.id}": "rotten:" needs indented lines (what "look door" shows before it is broken).` });
        else out.rotten = { look: a.rotten.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 '), outside: null };
      }
      if (a.rottenOutside) {
        if (!out.rotten) errors.push({ file, line: a.rottenOutside.line, msg: `Adventure "${a.id}": "unbroken:" needs a "rotten:" too.` });
        else if (!doorRoom.description.includes(a.rottenOutside.from)) errors.push({ file, line: a.rottenOutside.line, msg: `Adventure "${a.id}": the words "${a.rottenOutside.from}" aren't in the description of "${a.door}".` });
        else out.rotten.outside = { from: a.rottenOutside.from, to: a.rottenOutside.to };
      }
      if (a.outside) {
        if (!doorRoom.description.includes(a.outside.from)) errors.push({ file, line: a.outside.line, msg: `Adventure "${a.id}": the words "${a.outside.from}" aren't in the description of "${a.door}".` });
        else out.outside = { from: a.outside.from, to: a.outside.to };
      }
      for (const t of a.texts) {
        if (bad(t.room, t.line, 'the text for')) continue;
        if (!t.lines.length) { errors.push({ file, line: t.line, msg: `Adventure "${a.id}": the text for "${t.room}" has no indented lines.` }); continue; }
        out.texts[full(t.room)] = t.lines.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 ');
      }
      for (const g of a.monsters) {
        if (bad(g.room, g.line, 'monsters in')) continue;
        const ids = (g.pool || g.fixed.map((x) => x.id)).map(full);
        const missing = ids.find((id) => !monsters[id]);
        if (missing) { errors.push({ file, line: g.line, msg: `Adventure "${a.id}": "${missing}" isn't a monster.` }); continue; }
        out.monsters.push(g.pool
          ? { room: full(g.room), count: g.count, pool: ids, min: g.min, max: g.max }
          : { room: full(g.room), fixed: g.fixed.map((x, i) => ({ id: ids[i], then: x.then })) });
      }
      if (doorRoom.door.adventures.some((x) => x.id === a.id)) errors.push({ file, line: a.line, msg: `Two adventures called "${a.id}" behind the same door.` });
      else doorRoom.door.adventures.push(out);
    }
  }
  resolveDungeons({ parsed, rooms, monsters, spawns, errors, areaFiles });
  if (startRoom && !rooms[startRoom]) errors.push({ file: '(world)', line: 0, msg: `The starting room "${startRoom}" doesn't exist.` });
  return { rooms, monsters, spawns, items, errors };
}

// "fits:" for a dungeon's monster: { hits, damage, levels, kinds }, each four
// values for one to four players (or as many as its dungeon takes, checked in
// resolveDungeons), or null if it can't be read.
function readFits(value) {
  const fits = {};
  let size = 0;
  for (const part of value.split('|')) {
    const [what, ...four] = part.trim().split(/\s+/);
    size = size || four.length;
    if (four.length < 4 || four.length !== size || fits[what]) return null;
    if (what === 'kinds') {
      if (four.some((k) => !MONSTER_KINDS.includes(k))) return null;
      fits.kinds = four;
    } else if (what === 'levels') {
      if (four.some((x) => !/^\d+$/.test(x) || Number(x) < 1 || Number(x) > 100)) return null;
      fits.levels = four.map(Number);
    } else if (what === 'hits' || what === 'damage') {
      if (four.some((x) => !/^[1-9]\d*%$/.test(x))) return null;
      fits[what] = four.map((x) => Number(x.slice(0, -1)));
    } else return null;
  }
  return fits;
}

// Dungeons (server/dungeon.js): the ways in, the "each:" rooms and the
// monsters with a "lair:". A dungeon must be closed: its way in is the only
// way in or out, and nothing in it spawns as in the open world.
function resolveDungeons({ parsed, rooms, monsters, spawns, errors, areaFiles }) {
  const inside = new Set();
  const mostIn = new Map(); // room inside -> how many players its dungeon takes
  const areas = parsed.filter((p) => p.area.id);
  const problem = (p, line, msg) => errors.push({ file: areaFiles.get(p.area.id), line, msg });
  const fullIn = (p) => (x) => (x.includes('/') ? x : `${p.area.id}/${x}`);
  for (const p of areas) {
    for (const r of p.rooms) {
      if (!r.dungeon) continue;
      const { dir, level, name, most, matches, line } = r.dungeon;
      const id = `${p.area.id}/${r.id}`;
      const room = rooms[id];
      if (!room.exits[dir]) { problem(p, line, `The dungeon in "${r.id}" is on the way ${dir}, but there is no exit that way.`); continue; }
      if (level < 1 || level > LEVEL_CAP) { problem(p, line, `A dungeon's level must be from 1 to ${LEVEL_CAP}.`); continue; }
      if (matches && (matches.min < 1 || matches.max > LEVEL_CAP || matches.min > matches.max)) { problem(p, line, `The levels a dungeon matches must run upward, from 1 to ${LEVEL_CAP}.`); continue; }
      const behind = roomsBehind(rooms, id, { dir });
      const leak = Object.values(rooms).find((o) => !behind.has(o.id) && o.id !== id && Object.values(o.exits).some((to) => behind.has(to)))
        || Object.entries(room.exits).map(([d, to]) => (d !== dir && behind.has(to) ? rooms[to] : null)).find(Boolean);
      if (leak) { problem(p, line, `The dungeon in "${r.id}" must have no other way in or out, but "${leak.id}" is joined to it.`); continue; }
      room.dungeon = { dir, level, name, ...(most ? { most } : {}), ...(matches ? { matches } : {}) };
      for (const b of behind) { inside.add(b); mostIn.set(b, most || 4); }
    }
    for (const r of p.rooms) {
      if (!r.pass) continue;
      const { dir, level, text, line } = r.pass;
      const room = rooms[`${p.area.id}/${r.id}`];
      if (!room.exits[dir]) problem(p, line, `The pass in "${r.id}" is on the way ${dir}, but there is no exit that way.`);
      else if (level < 1 || level > LEVEL_CAP) problem(p, line, `A pass's level must be from 1 to ${LEVEL_CAP}.`);
      else room.pass = { dir, level, text };
    }
  }
  for (const p of areas) {
    const full = fullIn(p);
    for (const r of p.rooms) {
      if (!r.wayout) continue;
      const { line, ...out } = r.wayout;
      const room = rooms[full(r.id)];
      out.to = full(out.to);
      out.after = full(out.after);
      if (!inside.has(room.id)) problem(p, line, `"wayout:" is only for rooms inside a dungeon, and "${r.id}" isn't in one.`);
      else if (room.exits[out.dir]) problem(p, line, `"${r.id}" has an ordinary exit ${out.dir} already.`);
      else if (!rooms[out.to] || inside.has(out.to)) problem(p, line, `The way out of "${r.id}" must lead to a room outside the dungeon, and "${out.to}" isn't one.`);
      else if (!monsters[out.after]) problem(p, line, `"${out.after}", in the way out of "${r.id}", isn't a monster.`);
      else room.wayout = out;
    }
    for (const r of p.rooms) {
      if (!r.pen) continue;
      const { line, ...pen } = r.pen;
      pen.guard = full(pen.guard);
      pen.mother = full(pen.mother);
      const missing = [pen.guard, pen.mother].find((id) => !monsters[id]);
      if (!inside.has(full(r.id))) problem(p, line, `"pen:" is only for rooms inside a dungeon, and "${r.id}" isn't in one.`);
      else if (missing) problem(p, line, `"${missing}", in the pen in "${r.id}", isn't a monster.`);
      else rooms[full(r.id)].pen = pen;
    }
    for (const r of p.rooms) {
      if (!r.each) continue;
      const ids = r.each.monsters.map(full);
      const missing = ids.findIndex((id) => !monsters[id]);
      if (!inside.has(full(r.id))) problem(p, r.each.line, `"each:" is only for rooms inside a dungeon, and "${r.id}" isn't in one.`);
      else if (missing >= 0) problem(p, r.each.line, `"${r.each.monsters[missing]}" in "${r.id}" isn't a monster.`);
      else rooms[full(r.id)].each = { monsters: ids, min: r.each.min, max: r.each.max };
    }
    for (const m of p.monsters) {
      const t = monsters[full(m.id)];
      const words = [m.warns, m.lands, m.missed];
      if (m.move) {
        if (words.some((x) => !x)) problem(p, m.move.line, `Monster "${m.id}" has "move:", so it needs "warns:", "lands:" and "missed:" too.`);
        else if (m.together && !monsters[full(m.together.mate)]) problem(p, m.together.line, `"${m.together.mate}", in "together:" for "${m.id}", isn't a monster.`);
        else {
          t.move = {
            answer: m.move.answer, pct: m.move.pct, down: m.move.down, warns: m.warns, lands: m.lands, missed: m.missed,
            together: m.together ? { mate: full(m.together.mate), gone: m.together.gone } : null,
          };
        }
      } else if (words.some(Boolean) || m.together) problem(p, m.line, `Monster "${m.id}" has words for a move, so it needs "move:" too.`);
      if (m.fits && !m.lair && (m.fits.levels || m.fits.kinds || !m.fits.hits || m.fits.hits.length !== 4)) problem(p, m.fits.line, `Monster "${m.id}" has no "lair:", so its "fits:" takes only hits and damage, four values each.`);
      if (m.fits && !m.lair && m.spawns.some((s) => s.band || s.mixed || s.count > 1)) problem(p, m.fits.line, `Monster "${m.id}" has "fits:", so it must be the only one of its kind.`);
      if (m.lair) {
        if (!inside.has(full(m.lair.room))) problem(p, m.lair.line, `Monster "${m.id}" has its lair in "${m.lair.room}", which isn't a room inside a dungeon.`);
        else t.lair = full(m.lair.room);
      }
      if (m.bars) {
        if (!t.lair) problem(p, m.bars.line, `Monster "${m.id}" has "bars:", so it needs a "lair:" too.`);
        else if (!rooms[t.lair].exits[m.bars.dir]) problem(p, m.bars.line, `Monster "${m.id}" bars the way ${m.bars.dir}, but there is no exit that way.`);
        else t.bars = { dir: m.bars.dir, text: m.bars.text };
      }
      if (m.fits) {
        const { line, ...fits } = m.fits;
        const want = mostIn.get(t.lair);
        const wrong = want && Object.values(fits).find((v) => v.length !== want);
        if (wrong) problem(p, line, `Monster "${m.id}" has ${wrong.length} values in "fits:", but its dungeon takes up to ${want}.`);
        t.fits = fits;
      }
      for (const s of m.spawns) if (inside.has(full(s.room))) problem(p, s.line, `Monster "${m.id}" spawns in "${s.room}", inside a dungeon. Use "lair:" there, or "each:" in the room.`);
    }
  }
}

// The rooms behind a door: every room reached through it without coming
// back through the room the door is in.
function roomsBehind(rooms, doorRoomId, door = (rooms[doorRoomId] || {}).door) {
  const room = rooms[doorRoomId];
  const seen = new Set();
  if (!room || !door || !room.exits[door.dir]) return seen;
  const todo = [room.exits[door.dir]];
  while (todo.length) {
    const id = todo.pop();
    if (seen.has(id) || id === doorRoomId || !rooms[id]) continue;
    seen.add(id);
    todo.push(...Object.values(rooms[id].exits));
  }
  return seen;
}

function readAreaFiles(dir) {
  const files = {};
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith(AREA_EXT)).sort()) {
    files[name] = fs.readFileSync(path.join(dir, name), 'utf8');
  }
  return files;
}

function loadWorld(dir, startRoom) {
  return buildWorld(readAreaFiles(dir), startRoom);
}

const formatError = (e) => (e.line ? `${e.file}, line ${e.line}: ${e.msg}` : `${e.file}: ${e.msg}`);

module.exports = {
  parseArea, buildWorld, loadWorld, readAreaFiles, formatError, roomsBehind,
  DIRECTIONS, OPPOSITE_DIRECTION, wayWord, exitWord, leavesWord, LIGHT, TERRAIN, REST, MONSTER_KINDS, MONSTER_FLAGS, AREA_EXT, APPROACHES,
};
