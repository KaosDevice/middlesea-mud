// The game itself: who is in the world, where they are, and the commands.
// It knows nothing about the web; it talks to each player through send().
const { GameError } = require('./errors');
const { STATS, STAT_NAMES, ANCESTRIES } = require('./ancestries');
const { pools, isReady, effectiveStats, titleOf, WARDEN_LEVEL } = require('./characters');
const { garble, languageName } = require('./languages');
const { Combat, AREA_RESET_SECONDS } = require('./combat');
const { Inventory } = require('./inventory');
const I = require('./items');
const { Shops } = require('./shops');
const { Death } = require('./death');
const { CallBack } = require('./call-back');
const { Healing } = require('./healing');
const { Poison } = require('./poison');
const { Burning } = require('./burning');
const { Conditions } = require('./conditions');
const { UsePoison } = require('./use-poison');
const HELP_TOPICS = require('./help');
const { Zone, tally, classesOffered } = require('./zone');
const { Quests } = require('./quests');
const { Standing } = require('./standing');
const { Classes } = require('./classes');
const { Skills } = require('./skills');
const { Raises } = require('./raises');
const { Stealth } = require('./stealth');
const { Npcs, plain: plainText, readable } = require('./npcs');
const { SKILLS } = require('./class-data');
const { GameMap } = require('./map');
const { Wander } = require('./wander');
const { Patrol } = require('./patrol');
const { Lighthouse } = require('./lighthouse');
const { Escort } = require('./escort');
const { Slimes } = require('./slimes');
const { Dungeons } = require('./dungeon');
const { Gm } = require('./gm');
const { TestCharacters } = require('./test-characters');
const { BossMoves } = require('./boss-moves');
const { Giving } = require('./giving');
const { Groups, clean } = require('./groups');
const { FightPanel } = require('./fight-panel');
const { FightGear } = require('./fight-gear');
const { TravelGear } = require('./travel-gear');
const { YARD } = require('./zone-script');

// Moves typed as their own word ("heavy", "bash rat"); spells use "cast".
// Second wind costs nothing, but it's a move too.
const isMove = (s) => Boolean(s.verb && (s.pool === 'stamina' || (!s.pool && s.timing === 'action')));
const MOVE_VERBS = Object.values(SKILLS).filter(isMove).map((s) => s.verb);
const config = require('./config');
const { makeRng } = require('./rng');
const R = require('./combat-rules');

// The directions, in compass order (diagonals since 29 November 2026).
const { DIRECTIONS, OPPOSITE_DIRECTION, wayWord, exitWord, leavesWord } = require('./areas');
// Where you arrive from: "from the southwest", but "from below", "from outside".
const OPPOSITE = { ...OPPOSITE_DIRECTION, up: 'below', down: 'above', in: 'outside', out: 'inside' };
const NO_THE = ['below', 'above', 'outside', 'inside'];
// "enter" and "exit" (or "leave") go in and out of a building (3 December 2026).
const DIR_ALIASES = { n: 'north', e: 'east', s: 'south', w: 'west', u: 'up', d: 'down', ne: 'northeast', nw: 'northwest', se: 'southeast', sw: 'southwest', enter: 'in', exit: 'out', leave: 'out' };
// "nor" and "nort" still mean north, "sou" and "sout" south (the user's
// pick, "Still north"): the diagonals aren't matched by short forms; type
// ne, nw, se, sw or the full word.
const DIAGONALS = ['northeast', 'northwest', 'southeast', 'southwest'];

// Commands that work by their first 3 or more letters when only one starts
// that way ("kil", "att", "inv"): the user's pick, 27 November 2026, "Any
// command, 3+ letters". Moves you know are matched first ("hea" is Heavy
// blow). Commands that can't be undone (quit, start over, abandon, join,
// raise, sell, discard, give) are left out and need the full word.
const SHORT_COMMANDS = [
  ...DIRECTIONS.filter((d) => d.length > 2 && !DIAGONALS.includes(d)), 'look', 'say', 'who', 'score', 'language', 'languages', 'prompt',
  'kill', 'attack', 'consider', 'flee', 'numbers', 'inventory', 'equipment', 'wear', 'wield', 'hold',
  'remove', 'get', 'take', 'drop', 'loot', 'recover', 'cast', 'use', 'skills', 'learn', 'stand',
  'talk', 'accept', 'journal', 'quests', 'follow', 'hide', 'sneak', 'pray', 'read', 'heal', 'drink',
  'quaff', 'examine', 'list', 'trade', 'ask', 'buy', 'value', 'help', 'travel', 'search', 'map', 'appeal',
  'roll', 'apply', 'rest', 'sleep', 'return', 'tell', 'reply', 'group', 'chat', 'ignore', 'fight', 'standing',
  'dodge', 'brace', 'pitch', 'blow', 'listen', 'free', 'untie', 'stay', 'come', 'clean', 'open',
];
// Words that mean the same command, so "lan" isn't "language or languages?".
const SAME_COMMAND = { languages: 'language' };
// Short words that stay with the older command when a newer one shares
// them: "app" is still appeal ("appl" is apply, Use Poison), "stan" is stand,
// and "lis" is list.
const KEEP_SHORT = { app: 'appeal', stan: 'stand', lis: 'list' };

// The east wall's rope (the beast wastes, design/archive/beast-wastes-draft.md).
const ROPE_WAIT_SECONDS = 6;
const ROPE_GRUMBLES = [
  '"Again? Fine. Grab hold."',
  '"All right, all right, we heard you. Hold still."',
  '"Sergeant says you owe us a drink for this. Up you come."',
];
const ROPE_DOWN = 'The guards loop the rope under your arms, mutter about their backs, and lower you down the outside of the wall. The stones scrape past. Your boots touch frozen mud, and the rope jerks away upward.';
// What a character of level 100 is sent.
const WARDEN_LETTER = 'A letter catches up with you. It has the city\'s seal on it and Captain Vorta\'s handwriting. The council has voted, and the king has signed it. You are a Warden of Iron Torvah. There\'s no money in it. You can walk through any gate in the city, at any hour, and people will get up to let you in.';
// Salvage in the wrecks.
const SEARCH_EVERY_MS = 60 * 60 * 1000;
const SEARCH_GEAR_PCT = 20;
const FULL_WORD_ONLY = ['quit', 'start', 'abandon', 'join', 'raise', 'sell', 'discard', 'give', 'fast', 'gm'];

// The commands a word of 3 or more letters could be short for (none if it
// could also start a full-word-only command, e.g. "sel" or "qui").
function shortCommand(word) {
  const w = String(word || '').toLowerCase();
  if (w.length < 3 || FULL_WORD_ONLY.some((c) => c.startsWith(w))) return [];
  if (KEEP_SHORT[w]) return [KEEP_SHORT[w]];
  return [...new Set(SHORT_COMMANDS.filter((c) => c.startsWith(w)).map((c) => SAME_COMMAND[c] || c))];
}

// Regeneration out of a fight (draft combat numbers, section 5): Stamina and
// Power 1 point every 4 seconds, Hits 1 every 8 seconds; three times as
// fast in a room marked as an inn or campsite, and faster with each level past
// 40 (restSpeed in combat-rules.js).
const REGEN = { hitsEvery: 8, staminaEvery: 4, powerEvery: 4, restMultiplier: 3 };
const SAVE_EVERY_SECONDS = 10; // how often regeneration is written to disk
const SAVE_WALK_SECONDS = 5; // the longest a walked room waits to be written to disk

// The full command list ("help commands"); "help" itself shows the help
// topics (server/help.js). One command per line.
const HELP = [
  'Commands:',
  '(Most also work by their first three letters or more: kil, att, inv. quit, start over, abandon, join, raise, sell, discard and give need the whole word.)',
  'look (l): look around the room you are in.',
  'north, east, south, west, up, down (n, e, s, w, u, d): walk that way.',
  'northeast, northwest, southeast, southwest (ne, nw, se, sw): walk that way, where there is one.',
  'enter (or in), exit (or out, leave): go into a building, or back out, where there is a door. (In a group, leave means leave the group.)',
  'say <words>, or \'<words>: speak to everyone in the room.',
  'tell <name> <words> (t): speak to one player, wherever they are. reply <words> (r): answer the last one who did.',
  'chat <words>: speak to everybody playing. chat off, chat on: stop or start seeing it.',
  'ignore <name>: no more tells, chat or invitations from them; again to undo it. ignore: who you\'re ignoring.',
  'group <name>: ask somebody to join your group. group yes, group no: answer. group: who\'s in it.',
  'group say <words> (or gt <words>): speak to your group. leave (or group leave): leave it.',
  'group remove <name>, group leader <name>: for the leader: take somebody out, or hand it over.',
  'follow <name>: walk where one of your group walks. follow: stop.',
  'language: list your languages. language <name>: speak that one.',
  'score: your character, stats and pools.',
  'kill <monster> (k, or attack): start a fight. Your basic attack then happens every round.',
  'fight: who you\'re fighting, how hurt they look and how far away. Each has a number: kill 2, bash 2, cast firebolt 2.',
  'consider <monster> (con): how dangerous is it?',
  'flee: try to run out a random exit.',
  'dodge: get out of the way of a boss\'s move aimed at you. brace: keep your feet when one hits everybody. (help dodge)',
  'numbers on / numbers off: show damage figures in fights.',
  'inventory (i): what you carry, and your coins.',
  'equipment (eq): what you wear and hold.',
  'wear / wield / hold <item>: put it on or take it in hand. remove <item>: take it off.',
  'get <item>, get all: pick things up. drop <item>: put it down.',
  'give <item> to <player>: hand something over. give 3 moons to <player>: give coins. Both of you must be here, and not in a fight.',
  'discard <item>: destroy a unique item you carry (it asks first). They can\'t be dropped, sold or given away.',
  'loot: take everything from a corpse. get <item> from corpse: just that.',
  'recover: once an hour, move your own corpse to West Square.',
  'return: when a priest is calling you back from death, go to them.',
  'drink <potion>: drink a healing draught, remedy, antidote or swiftness draught. In a fight it costs your attack that round.',
  'heal: at the Temple of Ilomadar, be healed for a copper bit a Hit, and cured of poison for a silver moon.',
  'roll: drop and roll to put out flames when you\'re burning. In a fight it costs your attack that round.',
  'stand: get up. rest (or sit, sleep): says how resting works; there is nothing to do but wait.',
  'talk <someone>: talk to a mentor or a quest giver. follow <someone>: choose your mentor (once).',
  'accept [number or a word from its title]: take the work you were just offered. journal (j): your quests. journal work: who has work near your level. abandon <quest>: drop one.',
  'standing: what the city, the camps and the free giants think of you.',
  'sneak, pray, read <something>: other ways to solve a problem (in the grey zone, and in some quests).',
  'apply <poison>: (rogues and scouts with Use Poison) coat your weapon with venom. In a fight it costs your attack that round.',
  'hide: (rogues and scouts) hide; your next "kill" is a strike from hiding. sneak <direction>: move while hidden.',
  'fast start: on your cot, if this account already has a level 5+ character: a few questions, then on to the fog at level 5.',
  'start over: in the fog only, go back to level 1 and begin the grey zone again.',
  'join: at a trainer, take up their class (priests and holy warriors name a god: join krakatal).',
  'skills: what your class knows and can still learn. learn <skill>: at your trainer.',
  'raise <stat> <stat>: spend a stat raise (every 5 levels): +1 to two different stats.',
  'cast (or cas) <spell> [target]: cast a spell (cast firebolt rat, cas fir rat, cas mag self). Moves use their own word, or its first three letters: heavy (hea), bash, aim... "help skills" explains more.',
  'examine <item or monster> (exa): look closely.',
  'In a shop: list or trade (what it sells; list all for older tiers too), buy <item> (buy shot 20 for ammunition), sell <item>, value <item>. At a barter shop, prices are in trade goods (help barter).',
  'talk (in a shop): talk to the shopkeeper. ask <number>: ask what they offered.',
  'Barter: some traders out in the regions (Brannoc, in the tribe lands) take trade goods, not coins. Hides, pelts and tusks from the animals there are trade goods (examine shows it); each counts as one. list shows prices in goods, and buy takes them from your pack.',
  'prompt on / prompt off: show or hide the status line.',
  'travel <place>: some rooms start a journey to another region (look tells you where you can go). The journey is instant and free. travel on its own lists the places from here.',
  'Journeys so far: the Old Watchtower (west of the city) to the near tundra; the near tundra\'s Tundra\'s Edge on to the tribe lands; the tribe lands\' Sledge Camp to the northern sea; the northern sea\'s Sled Landing to the deep ice; the deep ice\'s Tally House to the halls below the engine; the city\'s Dockside, by ship, to the Giant\'s Rampart; the east wall, by pony, to the Empire\'s border; Dockside, by boat and sled, or the Wardens\' Post below the engine, to what\'s behind the Last Door; Dockside, by whaler\'s boat, to the island of Keelrest. The beast wastes are walked into: down the east wall on the guards\' rope, or through the old mines\' Beast Tunnel. You can also walk on to the border from their Eastward Lookout.',
  'say rope: at the east wall, have the guards lower you down, or haul you back up.',
  'clean <item>, clean all: have slime cleaned off your things, at the smithy on Harbour Road.',
  'free <someone>: undo somebody\'s bonds, once nothing stands in the way. stay, come: tell them to wait, or to walk with you again. (help escort)',
  'search: search wreckage (on the beast wastes\' shore, and on the northern sea) for coins and gear, once an hour in each place.',
  'pitch tent: if you have Aila\'s small tent, make a resting place out in the wilds for ten minutes, once an hour.',
  'blow whistle [camp or windbreak]: if you have Osku\'s whistle, be fetched to a camp from anywhere outdoors on the northern sea or the deep ice, once an hour.',
  'listen <direction>: if you have Tessik\'s glass, hear which monsters are in the next room, and how hard they would be for you.',
  'map: a map of the rooms you have seen on this floor of the area you are in (@ is you). The web page also shows it in a box beside the text.',
  'appeal <what\'s wrong>: ask the GMs for help when you\'re stuck (a stuck corpse, a bug). appeal on its own shows yours and any answers.',
  'who: see who is in the world.',
  'help (or ?): the help topics. help <topic> (or ? <topic>): one topic. help commands: this list.',
  'quit: leave the world. Your place is saved.',
].join('\n');

const GM_HELP = [
  'GM commands:',
  'gm set hits|stamina|power <number>: set your current value.',
  'gm goto <area/room>: jump to a room. The test area is proving-ground/yard.',
  'gm spawn <monster>: make a monster appear here, e.g. gm spawn wolf.',
  'gm level <number>: set your level.',
  'gm remake <level> [class] [god] [plain]: turn the test character you are playing into another one, ready to play, at the camp for its level. Its old gear, money and quests are replaced. E.g. gm remake 60, gm remake 60 priest praxas. "plain" is shop gear. Make test characters on the GM screen.',
  'gm give <item> [count]: give yourself an item, e.g. gm give sword, gm give shot 20.',
  'gm hide: your next "kill" is an opening strike from hiding (test hook).',
  'gm scare <monster>: as if shot by a firearm; gun-shy monsters may run (test hook).',
  'gm tally: your grey-zone tally and the classes it would offer.',
  'gm invis: be invisible to players (not in rooms or "who"; monsters ignore you; your speech shows as "A voice says"). Type it again to be seen. Lasts after logging out.',
  'gm kill <monster>: it dies at once and counts as your kill (corpse, loot, experience). gm kill all: every monster here.',
  'gm revive <player | me>: full Hits, Stamina and Power, and no half experience. Players anywhere, by name.',
  'gm revive <monster | all>: heal it (or all here) to full; if none is alive here, a dead one comes back now.',
  'gm heal <player | me>: clear every condition (half experience, stunned, lost turns, poison, burning, paralysis, slow). Players anywhere, by name.',
].join('\n');

class Game {
  constructor({
    accounts, rooms, startRoom, monsters = {}, spawns = [], items = {}, kit = config.KIT,
    rng = makeRng(Date.now() >>> 0), fumbles = makeRng((Date.now() + 1) >>> 0), clock = () => new Date(),
    wanders = makeRng((Date.now() + 2) >>> 0), tower = makeRng((Date.now() + 3) >>> 0), captives = makeRng((Date.now() + 4) >>> 0),
    luck = makeRng((Date.now() + 5) >>> 0),
  }) {
    this.accounts = accounts;
    this.rooms = rooms;
    this.startRoom = startRoom;
    this.kit = kit;
    this.clock = clock;
    this.players = new Map(); // lower-case character name -> player
    this.inventory = new Inventory(this);
    this.inventory.setTemplates(items);
    this.inventory.restock(rooms);
    this.sinceRestock = 0;
    this.shops = new Shops(this, accounts.store, clock);
    this.combat = new Combat(this, rng, fumbles);
    this.combat.setWorld(monsters, spawns);
    // Wandering monsters and patrols (design/archive/scaled-ones-draft.md,
    // design/archive/cliff-patrols-draft.md). The wanderers roll their own dice.
    this.wander = new Wander(this, wanders);
    this.patrol = new Patrol(this);
    // The lighthouse's door and claims (design/archive/lighthouse-draft.md), with its own dice.
    this.lighthouse = new Lighthouse(this, tower);
    // Whoever is freed there, on the walk home (design/archive/lighthouse-cultists-draft.md).
    this.escort = new Escort(this, captives);
    // Dungeons for one to four players (design/archive/hill-fort-draft.md).
    this.dungeons = new Dungeons(this, tower);
    this.death = new Death(this);
    this.healing = new Healing(this);
    this.poison = new Poison(this);
    this.burning = new Burning(this);
    this.conditions = new Conditions(this);
    this.slimes = new Slimes(this);
    this.usePoison = new UsePoison(this);
    this.zone = new Zone(this);
    this.quests = new Quests(this, undefined, luck);
    this.standing = new Standing(this); // what the city, the camps and the free giants think of you
    this.classes = new Classes(this);
    this.skills = new Skills(this);
    this.callBack = new CallBack(this);
    this.raises = new Raises(this);
    this.stealth = new Stealth(this);
    this.giving = new Giving(this);
    this.groups = new Groups(this); // groups, tells and chat (design/archive/groups-draft.md)
    this.panel = new FightPanel(this); // the page's foes and skill buttons (design/archive/fight-panel-draft.md)
    this.npcs = new Npcs(this);
    // The map (step 10): a person is a quest giver, trainer, healer or the grey zone's mentors.
    this.map = new GameMap(this, (id) => {
      const r = this.rooms[id];
      return Boolean(r && (r.trainer || r.healer || id === YARD || this.quests.peopleIn(id).length));
    });
    // The GM screen's game side and players' appeals (step 10).
    this.gmScreen = new Gm(this, accounts.store, clock);
    this.testCharacters = new TestCharacters(this); // design/archive/test-characters-draft.md
    this.bossMoves = new BossMoves(this); // design/archive/boss-moves-draft.md
    this.fightGear = new FightGear(this); // Sumi's arm guard and the mare's bell (design/archive/side-stories-draft.md)
    this.travelGear = new TravelGear(this); // Aila's tent, Osku's whistle and Tessik's glass (design/archive/side-stories-draft.md)
  }

  // "cast mage armour rat": the longest run of words naming one of your
  // skills, then the target.
  useSkill(player, text) {
    const words = text.split(/\s+/).filter(Boolean);
    for (let k = Math.min(3, words.length); k >= 1; k--) {
      const name = words.slice(0, k).join(' ');
      const id = this.skills.find(player.character, name);
      const exact = id && (SKILLS[id].verb === name || SKILLS[id].name.toLowerCase() === name || id === name);
      if (exact) return this.skills.use(player, name, words.slice(k).join(' '));
    }
    return this.skills.use(player, words[0] || '', words.slice(1).join(' '));
  }

  // Where someone stranded (their room gone) is put: the Hall while in
  // the grey zone, West Square once through the fog.
  homeRoom(ch) {
    const out = config.ARRIVAL_ROOM;
    if (ch.zone && ch.zone.done && this.rooms[out]) return out;
    return this.startRoom;
  }

  // A move typed by the start of its word: 3 letters or more, one of the
  // moves you know, and only one. Not letters that could start "stand",
  // "start" or "quit" ("sta" and "qui"), so those still need "stance" and
  // "quickshot". "hea" is Heavy blow ("heal" is typed in full).
  shortMove(player, word) {
    const w = String(word || '').toLowerCase();
    if (w.length < 3 || !player.character.className) return null;
    if (['stand', 'start', 'quit'].some((c) => c.startsWith(w))) return null;
    const known = (player.character.skills || []).map((id) => SKILLS[id]).filter((s) => s && isMove(s));
    const hits = known.filter((s) => s.verb.startsWith(w));
    return hits.length === 1 ? hits[0].verb : null;
  }

  // Put a character into the world. send(text) delivers text to them;
  // close() ends their connection; status(data), if given, feeds the web
  // page's status bar.
  enter(account, characterName, rawSend, close = () => {}, status = null) {
    // NPC names show sky blue in everything a player reads (npcs.js).
    const send = (text) => rawSend(this.npcs.color(text));
    const character = this.accounts.findCharacter(account, characterName);
    if (!character) throw new GameError('No character by that name on this account.');
    const key = character.name.toLowerCase();

    // The same character logging in again takes over the old connection.
    const old = this.players.get(key);
    if (old) {
      old.send('You have logged in from somewhere else. This connection is closing.');
      this.players.delete(key);
      old.close();
    }

    if (!this.rooms[character.room]) character.room = this.homeRoom(character);
    // Behind the lighthouse's door with no claim of yours: you wake outside it.
    character.room = this.lighthouse.arrival(character);
    character.room = this.dungeons.arrival(character); // the same for a dungeon
    // Everyone set up gets the starting kit once, including older characters.
    this.inventory.giveKit(character, this.kit);
    // A unique item left lying when they last played comes back to them.
    const looseLines = this.inventory.returnLoose(character);
    // The grey zone: waking on a cot, or older characters sent through it.
    const zoneLines = this.zone.onEnter({ character, account });
    const player = { account, character, send, close, status, regen: { hits: 0, stamina: 0, power: 0 }, sinceSave: 0, lastCommand: this.clock().getTime() };
    this.players.set(key, player);
    this.save(player);
    if (!old) this.toRoom(character.room, `${character.name} appears.`, player);
    this.groups.back(player);
    send(`Welcome to Iron Torvah, ${character.name}. Type "help" for commands.`);
    if (zoneLines.length) send(zoneLines.join('\n'));
    for (const line of looseLines) send(line);
    // Stat raises waiting to be spent, including older characters' back pay.
    for (const line of this.raises.scoreLines(character)) send(line);
    this.look(player);
    this.gmScreen.deliver(character.name); // answers to appeals sent while away
    this.prompt(player);
    return player;
  }

  // Swap in a freshly loaded set of rooms (live reload). Anyone standing in
  // a room that no longer exists is moved to the starting room.
  replaceRooms(rooms, world = null) {
    this.rooms = rooms;
    this.map.setRooms(rooms);
    if (world) {
      this.inventory.setTemplates(world.items);
      this.combat.setWorld(world.monsters, world.spawns);
    }
    this.inventory.restock(rooms);
    this.death.roomsReplaced();
    for (const player of this.players.values()) {
      if (!rooms[player.character.room]) {
        player.character.room = this.homeRoom(player.character);
        this.save(player);
        player.send('The world shifts around you, and you find yourself somewhere familiar.');
        this.look(player);
      }
    }
  }

  // quit: they typed "quit", rather than the connection dropping.
  leave(player, { quit = false } = {}) {
    const key = player.character.name.toLowerCase();
    if (this.players.get(key) !== player) return; // already replaced or gone
    this.combat.disengage(player);
    this.players.delete(key);
    this.save(player);
    this.toRoom(player.character.room, `${player.character.name} fades away.`, player);
    this.escort.left(player);
    this.groups.gone(player, quit);
  }

  // Autosave: the character lives inside its account's save file.
  save(player) {
    player.sinceSave = 0;
    player.saveIn = null; // nothing walked is waiting now
    this.accounts.save(player.account);
  }

  // Walking and sneaking don't write the save file at every room: it waits a
  // few seconds, and any other save (a fight, an item, leaving) takes it along.
  // If the server is stopped, at most those last seconds of walking are lost.
  saveSoon(player) {
    if (!player.saveIn) player.saveIn = SAVE_WALK_SECONDS;
  }

  // The walked rooms that have waited long enough, in a fight or out of one.
  walkSaveTick(player, seconds) {
    if (!player.saveIn) return;
    player.saveIn -= seconds;
    if (player.saveIn <= 0) this.save(player);
  }

  // Called once a second by the server (or by tests with any number of
  // seconds). guard(what, run) runs one part: the server's catches an error
  // and logs it, so a fault in one part (or for one player) doesn't stop the
  // rest. Without a guard, an error is thrown, so tests see it.
  tick(seconds, guard = (what, run) => run()) {
    this.combat.tick(seconds, guard);
    guard('wandering monsters', () => this.wander.tick());
    guard('patrols', () => this.patrol.tick());
    guard('the lighthouse', () => this.lighthouse.tick());
    guard('escorts', () => this.escort.tick(seconds));
    guard('dungeons', () => this.dungeons.tick());
    guard('the rope', () => this.ropeTick());
    guard('travel gear', () => this.travelGear.tick());
    guard('fight gear', () => this.fightGear.tick());
    guard('dropped items', () => this.inventory.tick());
    // Items lying in rooms ("floor:") come back when areas refill.
    this.sinceRestock += seconds;
    if (this.sinceRestock >= AREA_RESET_SECONDS) {
      this.sinceRestock = 0;
      guard('restocking rooms', () => this.inventory.restock(this.rooms));
    }
    for (const player of this.players.values()) guard('resting and conditions', () => this.restTick(player, seconds));
    for (const player of this.players.values()) guard('saving after a walk', () => this.walkSaveTick(player, seconds));
    guard('groups', () => this.groups.tick());
    guard('the fight panel', () => this.panel.tick());
  }

  // One player's second out of a fight: poison, burning and the other
  // conditions, then Hits, Stamina and Power coming back.
  restTick(player, seconds) {
    const ch = player.character;
    if (!isReady(ch)) return;
    if (this.combat.inFight(player)) return; // only Stamina, per round, mid-fight
    // Out of a fight, poison ticks every 6 seconds (a fight ticks it each round).
    if (ch.poison) {
      player.poisonClock = (player.poisonClock || 0) + seconds;
      let died = false;
      while (ch.poison && player.poisonClock >= R.ROUND_SOLO) {
        player.poisonClock -= R.ROUND_SOLO;
        if (this.poison.tick(player)) { died = true; break; }
      }
      if (!ch.poison) player.poisonClock = 0;
      this.sendStatus(player);
      if (died) return;
    } else player.poisonClock = 0;
    // Burning ticks the same way (burning half B).
    if (ch.burning) {
      player.burnClock = (player.burnClock || 0) + seconds;
      let died = false;
      while (ch.burning && player.burnClock >= R.ROUND_SOLO) {
        player.burnClock -= R.ROUND_SOLO;
        if (this.burning.tick(player)) { died = true; break; }
      }
      if (!ch.burning) player.burnClock = 0;
      this.sendStatus(player);
      if (died) return;
    } else player.burnClock = 0;
    // Paralysis and slow count down the same way (conditions half A).
    if (this.conditions.ticking(ch)) {
      player.condClock = (player.condClock || 0) + seconds;
      while (this.conditions.ticking(ch) && player.condClock >= R.ROUND_SOLO) {
        player.condClock -= R.ROUND_SOLO;
        this.conditions.tick(player);
      }
      if (!this.conditions.ticking(ch)) player.condClock = 0;
      this.sendStatus(player);
    } else player.condClock = 0;
    // Out of a fight, a round passes every 6 seconds for spells cast
    // beforehand (Mage Armour, Blessing).
    if (player.effects) {
      player.effectClock = (player.effectClock || 0) + seconds;
      const hasted = player.effects.haste > 0;
      let ticked = false;
      while (player.effectClock >= R.ROUND_SOLO) {
        player.effectClock -= R.ROUND_SOLO;
        this.skills.tickRound(player);
        this.skills.tickLast(player);
        ticked = true;
      }
      if (hasted && ticked) this.sendStatus(player); // the status bar's "Hasted (n)" counts down
    }
    const max = pools(ch);
    const room = this.rooms[ch.room];
    const rate = (this.restsWell(room) ? REGEN.restMultiplier : 1) * R.restSpeed(ch.level);
    let changed = false;
    for (const [pool, every] of [['hits', REGEN.hitsEvery], ['stamina', REGEN.staminaEvery], ['power', REGEN.powerEvery]]) {
      if (ch[pool] >= max[pool]) { player.regen[pool] = 0; continue; }
      player.regen[pool] += (seconds * rate) / every;
      const whole = Math.floor(player.regen[pool]);
      if (whole > 0) {
        player.regen[pool] -= whole;
        ch[pool] = Math.min(max[pool], ch[pool] + whole);
        changed = true;
      }
    }
    player.sinceSave += seconds;
    if (changed) { player.dirty = true; this.sendStatus(player); }
    this.burnTorches(player, seconds);
    if (player.dirty && player.sinceSave >= SAVE_EVERY_SECONDS) {
      player.dirty = false;
      this.save(player);
    }
  }

  inRoom(roomId, except) {
    return [...this.players.values()].filter((p) => p.character.room === roomId && p !== except);
  }

  toRoom(roomId, text, except) {
    if (this.namesInvisible(text)) return; // nobody sees what an invisible GM does
    // Nobody sees what a hidden player does (the user's pick, 30 November
    // 2026). Messages about a player's own action leave that player out
    // (except); attacking, walking and speaking bring them out of hiding
    // first, so those are still seen.
    if (except && except.hidden) return;
    for (const p of this.inRoom(roomId, except)) p.send(text);
  }

  // "gm invis" (the user's pick, 29 November 2026, "Fully unseen"): a GM
  // account's character with gmInvisible set (saved, so it lasts until
  // "gm invis" again). Others don't see them in rooms or "who", nor any
  // room message that names them; monsters that attack on sight ignore
  // them; their speech shows as "A voice says...".
  invisible(player) {
    return Boolean(player && player.character.gmInvisible && player.account && player.account.gm);
  }

  // Not seen by others here: hidden (rogues, scouts) or an invisible GM.
  unseen(player) {
    return Boolean(player.hidden) || this.invisible(player);
  }

  // Does a room message name an invisible GM who is in the world?
  namesInvisible(text) {
    for (const p of this.players.values()) {
      if (!this.invisible(p)) continue;
      const name = p.character.name.replace(/[^A-Za-z]/g, '');
      if (name && new RegExp(`\\b${name}\\b`, 'i').test(String(text))) return true;
    }
    return false;
  }

  // What the web page's status bar shows (approved 26 November 2026, notes
  // 7.6). Exits are the same ones "look" gives, even in the dark; the room
  // name is only shown when you can see.
  statusData(player) {
    const ch = player.character;
    const max = pools(ch);
    const level = ch.level || 1;
    const room = this.rooms[ch.room];
    return {
      name: ch.name,
      level,
      className: ch.className || null,
      hits: ch.hits, maxHits: max.hits,
      stamina: ch.stamina || 0, maxStamina: max.stamina || 0,
      power: ch.power || 0, maxPower: max.power || 0,
      xp: ch.xp || 0,
      xpNext: level >= R.LEVEL_CAP ? null : R.experienceToNext(level),
      coins: ch.coins || 0,
      money: I.formatMoney(ch.coins || 0), // as "inventory" writes it
      wealth: I.shortMoney(ch.coins || 0), // the info bar's short form
      room: room ? (this.canSee(player) ? room.name : 'Darkness') : '',
      ...(this.invisible(player) ? { invisible: true } : {}), // "gm invis": the bar says so
      // Poison: rounds left, and "Poisoned" (venom) or "Numbed" (numbing).
      ...(ch.poison ? { poisoned: ch.poison.rounds, poisonWord: this.poison.statusWord(ch) } : {}),
      ...(ch.burning ? { burning: ch.burning.rounds } : {}), // burning: rounds left
      ...(ch.paralysis ? { paralyzed: ch.paralysis.rounds } : {}), // paralysis: rounds left
      ...(ch.slow ? { slowed: ch.slow.rounds } : {}), // slow: rounds left
      ...(this.usePoison.coated(player) ? { venomCoat: true } : {}), // your weapon is coated
      ...(player.effects && player.effects.haste > 0 ? { hasted: player.effects.haste } : {}), // haste: rounds left
      exits: room ? DIRECTIONS.filter((d) => room.exits[d] || (room.rope && room.rope.dir === d) || this.dungeons.wayOut(player, d)) : [],
      map: this.map.box(player), // the map box (step 10)
      gear: this.inventory.gearList(ch), // the gear list under the map
      ...this.groups.status(player), // the Group box, or an invitation
      ...this.panel.status(player), // the Foes box and the skill buttons
    };
  }

  // Sends the status bar's data, for connections that have one (the web page).
  sendStatus(player) {
    const ch = player.character;
    if (!player.status || !isReady(ch) || !this.players.has(ch.name.toLowerCase())) return;
    const data = this.statusData(player);
    player.panelSent = this.panel.key(data); // so the panel's tick knows what's shown
    player.status(data);
  }

  // After each reply: the status bar's data, then the text status line for
  // set-up characters with it on. On the web page the line is off unless
  // the player typed "prompt on" there (the bar shows the same numbers).
  prompt(player) {
    const ch = player.character;
    this.map.see(player); // a room lit since you arrived goes on your map too
    this.sendStatus(player);
    const wanted = player.status ? ch.webPrompt === true : ch.prompt !== false;
    if (!isReady(ch) || !wanted || !this.players.has(ch.name.toLowerCase())) return;
    const max = pools(ch);
    const parts = [`Hits ${ch.hits}/${max.hits}`];
    if (max.stamina) parts.push(`Stamina ${ch.stamina}/${max.stamina}`);
    if (max.power) parts.push(`Power ${ch.power}/${max.power}`);
    player.send(`[${parts.join('  ')}]`);
  }

  command(player, line) {
    const text = String(line || '').trim();
    if (!text) return;
    player.lastCommand = this.clock().getTime(); // the GM screen's Idle column
    this.runCommand(player, text);
    this.prompt(player);
  }

  runCommand(player, text) {
    // Answering the fast-start questions: numbers go to the questionnaire.
    if (this.zone.fastInput(player, text)) return undefined;
    if (text.startsWith("'")) return this.say(player, text.slice(1));
    // "?" is a shortcut for "help" ("? barter"): the user's addition.
    if (text.startsWith('?')) return player.send(this.help(player, text.slice(1)));
    const space = text.indexOf(' ');
    const verb = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const rest = space === -1 ? '' : text.slice(space + 1).trim();

    const dir = DIR_ALIASES[verb] || (DIRECTIONS.includes(verb) ? verb : null);
    // In a group, "leave" leaves it; otherwise it's a way out of a building.
    if (verb === 'leave' && this.groups.of(player)) return this.groups.leave(player);
    // Paralyzed: only talking, looking and checking things (conditions half A).
    if (this.conditions.frozen(player.character) && !this.frozenMayUse(verb)) return player.send('You can\'t move! You\'re paralyzed.');
    if (dir) return this.move(player, dir, rest);
    // "prime pump", "clear bowl": a story task here that you do in order.
    if (this.quests.tasks.command(player, verb, rest)) return undefined;
    // "bash door" or "break door": breaking a rotten door (the lighthouse,
    // adventure 3). "bash" with anything else is still Shield bash.
    if ((verb === 'bash' || verb === 'break') && this.lighthouse.isDoorWord(player, rest)) {
      if (!this.canSee(player)) return player.send('It\'s too dark to see the door. You need a light.');
      return this.lighthouse.bash(player);
    }
    if (verb === 'break') return player.send(rest ? `You can't break "${rest}".` : 'Break what?');
    if (MOVE_VERBS.includes(verb)) return this.skills.use(player, verb, rest);

    switch (verb) {
      case 'l':
      case 'look': {
        // "look <thing>" (or "look at <thing>") is the same as examine.
        const thing = rest.replace(/^at\s+/i, '').trim();
        if (!thing) return this.look(player);
        if (!this.canSee(player)) return player.send('It\'s too dark to see anything. You need a light.');
        const door = this.lighthouse.lookDoor(player, thing);
        if (door) return player.send(door);
        const detail = this.lighthouse.lookDetail(player, thing);
        if (detail) return player.send(detail);
        const captive = this.escort.describe(player, thing);
        if (captive) return player.send(captive);
        return this.inventory.examine(player, thing);
      }
      case 'say': return this.say(player, rest);
      case 't':
      case 'tell': return this.groups.tell(player, rest);
      case 'r':
      case 'reply': return this.groups.reply(player, rest);
      case 'chat': return this.groups.chat(player, rest);
      case 'ignore': return this.groups.ignore(player, rest);
      case 'group': return this.groups.command(player, rest);
      case 'gt': return this.groups.say(player, rest);
      case 'search': return this.search(player);
      case 'open': return this.dungeons.openPen(player, rest);
      case 'pitch': return this.travelGear.pitch(player, rest);
      case 'listen': return this.travelGear.listen(player, rest);
      case 'blow': return this.travelGear.blow(player, rest);
      case 'who': return this.who(player);
      case 'map': return player.send(this.map.text(player));
      case 'appeal': return this.gmScreen.appeal(player, rest);
      case 'score': return this.score(player);
      case 'standing': return this.standing.show(player);
      case 'language':
      case 'languages': return this.language(player, rest);
      case 'prompt': return this.setPrompt(player, rest);
      case 'k':
      case 'kill':
      case 'attack': return this.combat.kill(player, rest);
      case 'con':
      case 'consider': return this.combat.consider(player, rest);
      case 'fight': return rest ? this.combat.kill(player, rest) : this.panel.text(player);
      case 'flee': return this.combat.flee(player);
      case 'dodge':
      case 'brace': return this.bossMoves.answer(player, verb);
      case 'numbers': return this.setNumbers(player, rest);
      case 'i':
      case 'inv':
      case 'inventory': return this.inventory.inventory(player);
      case 'eq':
      case 'equipment': return this.inventory.equipment(player);
      case 'wear':
      case 'wield':
      case 'hold': return this.inventory.wear(player, rest);
      case 'remove': return this.inventory.remove(player, rest);
      case 'get':
      case 'take': return this.inventory.get(player, rest);
      case 'drop': return this.inventory.drop(player, rest);
      case 'give': return this.giving.give(player, rest);
      case 'discard': return this.inventory.discard(player, rest);
      case 'loot': return this.inventory.loot(player, rest);
      case 'recover': return this.death.recover(player);
      case 'return': return this.callBack.answer(player);
      case 'cast':
      case 'cas': // the user's short form, 27 November 2026
      case 'use': return this.useSkill(player, rest);
      case 'raise': return this.raises.raise(player, rest);
      case 'join': return this.classes.join(player, rest);
      case 'skills': return this.classes.skills(player);
      case 'learn': return this.classes.learn(player, rest);
      case 'stand': return this.zone.stand(player);
      case 'talk': {
        const who = rest.replace(/^to\s+/i, '');
        return this.escort.talk(player, who) || this.quests.talk(player, who) || this.shops.talk(player, who) || this.classes.talk(player, who) || this.zone.talk(player, who);
      }
      case 'free':
      case 'untie': return this.escort.free(player, rest);
      case 'stay': return this.escort.stay(player, rest);
      case 'come': return this.escort.come(player, rest);
      case 'accept': return this.quests.accept(player, rest);
      case 'j':
      case 'journal':
      case 'quests': return this.quests.journal(player, rest);
      case 'abandon': return this.quests.abandon(player, rest);
      // A mentor in the grey zone; one of your group outside it.
      case 'follow': return this.quests.follow(player, rest) || (this.groups.inZone(player) ? this.zone.follow(player, rest) : this.groups.follow(player, rest));
      case 'hide': return this.stealth.hide(player);
      case 'sneak': {
        // "sneak <direction>" moves hidden; a plain "sneak" solves grey-zone
        // tasks, for everyone.
        const d = DIR_ALIASES[rest.toLowerCase()] || (DIRECTIONS.includes(rest.toLowerCase()) ? rest.toLowerCase() : null);
        if (d) return this.stealth.sneak(player, d);
        if (rest) return player.send(`"${rest}" isn't a direction. Sneak in a direction: north, northeast, east, southeast, south, southwest, west, northwest, up, down, in or out.`);
        return this.quests.task(player, 'sneak') || this.zone.sneak(player);
      }
      case 'pray': return this.quests.task(player, 'pray') || this.zone.pray(player);
      case 'read':
        if (!this.canSee(player)) return player.send('It\'s too dark to read anything. You need a light.');
        return (rest && this.quests.task(player, 'study', rest)) || this.zone.read(player, rest);
      case 'fast':
        if (/^start\b/i.test(rest)) return this.zone.fastStart(player, rest.replace(/^start\s*/i, ''));
        break;
      case 'start':
        if (/^over\b/i.test(rest)) return this.zone.startOver(player, rest.replace(/^over\s*/i, ''));
        break;
      case 'rest':
      case 'sit':
      case 'sleep': return this.restHint(player);
      case 'heal': return this.healing.heal(player);
      case 'roll': return this.burning.roll(player); // put out burning
      case 'apply': return this.usePoison.apply(player, rest); // coat your weapon with venom
      case 'drink':
      case 'quaff': return this.healing.drink(player, rest);
      case 'exa':
      case 'examine':
        if (!this.canSee(player)) return player.send('It\'s too dark to see anything. You need a light.');
        if (this.lighthouse.lookDoor(player, rest)) return player.send(this.lighthouse.lookDoor(player, rest));
        if (this.lighthouse.lookDetail(player, rest)) return player.send(this.lighthouse.lookDetail(player, rest));
        if (this.escort.describe(player, rest)) return player.send(this.escort.describe(player, rest));
        return this.inventory.examine(player, rest);
      case 'list':
      case 'trade': return this.shops.list(player, rest);
      case 'ask': return this.quests.tasks.ask(player, rest) || this.standing.ask(player, rest) || this.shops.ask(player, rest);
      case 'buy': return this.shops.buy(player, rest);
      case 'clean': return this.slimes.clean(player, rest);
      case 'sell': return this.shops.sell(player, rest);
      case 'value': return this.shops.value(player, rest);
      case 'help': return player.send(this.help(player, rest));
      case 'gm': if (player.account.gm) return this.gm(player, rest); break;
      case 'travel': return this.travel(player, rest);
      case 'quit':
        player.send('Farewell. Your place is saved.');
        this.leave(player, { quit: true });
        return player.close();
      default: break;
    }
    // A move you know, by the first 3 or more letters of its word ("hea
    // rat"): the user's yes, 27 November 2026.
    const short = this.shortMove(player, verb);
    if (short) return this.skills.use(player, short, rest);
    // Any other command by its first 3 or more letters.
    const matches = shortCommand(verb);
    if (matches.length === 1) return this.runCommand(player, rest ? `${matches[0]} ${rest}` : matches[0]);
    if (matches.length > 1) return player.send(`"${verb}" could be ${matches.slice(0, -1).join(', ')} or ${matches[matches.length - 1]}. Type a few more letters.`);
    return player.send(`Unknown command "${verb}". Type "help" (or "?") for the help topics, or "help commands" for every command.`);
  }

  // A word a paralyzed player may still use, in full or by its first
  // letters ("inv", "sco").
  frozenMayUse(verb) {
    if (this.conditions.allowedFrozen(verb)) return true;
    const matches = shortCommand(verb);
    return matches.length === 1 && this.conditions.allowedFrozen(matches[0]);
  }

  // "help": the topics; "help <topic>"; "help commands"; "help gm" (GMs).
  help(player, rest = '') {
    const word = String(rest).trim().toLowerCase();
    const gm = Boolean(player.account.gm);
    if (!word) return HELP_TOPICS.topicList(gm);
    if (word === 'commands' || word === 'command') return HELP;
    if (word === 'gm' && gm) return GM_HELP;
    const topic = HELP_TOPICS.findTopic(word);
    return topic ? HELP_TOPICS.topicText(topic) : HELP_TOPICS.notFound(word);
  }

  // "travel <place>": a described journey to another region, instant and
  // free, with no encounters on the way (step 9; the user's picks).
  travel(player, rest) {
    const room = this.rooms[player.character.room];
    const journeys = (room && room.journeys) || [];
    if (!journeys.length) return player.send('There\'s nowhere to travel to from here.');
    const w = String(rest || '').trim().toLowerCase();
    if (!w) return player.send(`From here you can travel: ${journeys.map((j) => j.word).join(', ')}.`);
    const j = journeys.find((x) => x.word === w) || journeys.find((x) => x.word.startsWith(w));
    if (!j) return player.send(`You can't travel to "${rest.trim()}" from here. You can travel: ${journeys.map((x) => x.word).join(', ')}.`);
    if (this.combat.inFight(player)) return player.send('You\'re fighting! Use "flee" to get away first.');
    this.stealth.reveal(player, 'You step out of hiding.');
    const name = player.character.name;
    player.send(this.sinceQuests(player, room, j.text));
    return this.moveTo(player, null, `${name} sets off on a long journey.`, j.to, `${name} arrives from a long journey.`);
  }

  // ---------- The east wall's rope (the beast wastes, approved 28 November 2026) ----------
  // On the wall, the rope's direction (or "say rope") has the guards lower
  // you down the outside. At the bottom, "say rope" (or "up") has them haul
  // you back up, after a few seconds and a grumble. Never into a fight.
  rope(player) {
    const ch = player.character;
    const room = this.rooms[ch.room];
    if (!room || !room.rope) return player.send('There\'s no rope here.');
    if (this.combat.inFight(player)) return player.send('The guards won\'t lower a rope into a fight.');
    if (player.ropePending) return player.send('Hold on. The guards are coming.');
    this.stealth.reveal(player, 'Shouting gives you away. You are no longer hidden.');
    const name = ch.name;
    if (room.rope.dir === 'up') {
      player.send(`A guard calls down: ${ROPE_GRUMBLES[this.combat.fumbles.range(0, ROPE_GRUMBLES.length - 1)]}`);
      player.ropePending = { from: room.id, to: room.rope.to, at: this.combat.now + ROPE_WAIT_SECONDS };
      return undefined;
    }
    player.send(ROPE_DOWN);
    return this.moveTo(player, null, `The guards lower ${name} down the outside of the wall.`, room.rope.to, `${name} comes down the wall on a rope.`);
  }

  // Called each tick: the guards haul up anyone still waiting at the rope.
  ropeTick() {
    for (const player of this.players.values()) {
      const p = player.ropePending;
      if (!p) continue;
      if (player.character.room !== p.from) { player.ropePending = null; continue; }
      if (this.combat.inFight(player)) {
        player.ropePending = null;
        player.send('The rope jerks back up out of reach. The guards won\'t haul anyone out of a fight.');
        continue;
      }
      if (this.combat.now < p.at) continue;
      player.ropePending = null;
      player.send('The rope drops down beside you. You grab hold, and the guards haul you up the wall, hand over hand.');
      this.moveTo(player, null, `The guards haul ${player.character.name} up the wall.`, p.to, `The guards haul ${player.character.name} up over the parapet, grumbling.`);
    }
  }

  // ---------- Salvage ("search", the beast wastes' wrecks) ----------
  // Once an hour per character in each place; only with no monster there.
  // Finds coins worth about one monster of the room's level, and one time
  // in five a gear-list piece of the room's tier: item level 30 or 35 in the
  // beast wastes (approved 28 November 2026), 40 or 45 on the northern sea
  // (approved 15 December 2026).
  search(player) {
    const ch = player.character;
    const room = this.rooms[ch.room];
    if (!room || !room.search) return player.send('You search about, but there\'s nothing here worth taking.');
    if (!this.canSee(player)) return player.send('It\'s too dark to search. You need a light.');
    if (this.combat.inFight(player)) return player.send('Not in the middle of a fight!');
    const m = this.combat.monstersIn(ch.room)[0];
    if (m) return player.send(`Not with ${m.name.replace(/^(a|an)\s+/i, 'the ')} here.`);
    const now = this.clock().getTime();
    ch.searched = ch.searched || {};
    if (ch.searched[room.id] && now - ch.searched[room.id] < SEARCH_EVERY_MS) {
      return player.send('You\'ve picked this wreckage over already. Come back in an hour or so.');
    }
    ch.searched[room.id] = now;
    this.stealth.reveal(player, 'You step out of hiding.');
    const coins = R.coinsFor(room.search, 'ordinary', (a, b) => this.combat.fumbles.range(a, b));
    ch.coins = (ch.coins || 0) + coins;
    player.send(`You search the wreckage and find ${I.formatMoney(coins)}.`);
    this.toRoom(ch.room, `${ch.name} searches the wreckage.`, player);
    if (this.combat.fumbles.pct(SEARCH_GEAR_PCT)) {
      const tier = Math.max(30, Math.min(45, Math.floor(room.search / 5) * 5)); // a gear tier every 5 levels
      const ids = Object.keys(this.inventory.templates).filter((id) => id.startsWith(`gear/t${tier}-`));
      if (ids.length) {
        const item = { t: ids[this.combat.fumbles.range(0, ids.length - 1)] };
        this.inventory.setUp(ch);
        if (this.inventory.fits(ch, [item])) {
          ch.inventory.push(item);
          player.send(`Under the timbers you find ${this.inventory.name(item)}.`);
        } else {
          this.inventory.putOnFloor(ch.room, item);
          player.send(`Under the timbers you find ${this.inventory.name(item)}, but you have no room for it, so it stays on the ground.`);
        }
      }
    }
    this.save(player);
    return undefined;
  }

  // ---------- Darkness (step 9; approved 26 November 2026) ----------
  // A dark room needs a light: a lantern or a burning torch carried by
  // anyone there lights it for everyone (Claude's addition, approved).
  // Dwarves see in the dark (Darksight).
  carriesLight(ch) {
    return (ch.inventory || []).some((i) => {
      const t = this.inventory.t(i);
      return t && (t.light === 'lantern' || (t.light === 'torch' && (i.burnt || 0) < I.TORCH_SECONDS));
    });
  }

  roomIsLit(roomId) {
    const room = this.rooms[roomId];
    if (!room || room.light !== 'dark') return true;
    return [...this.players.values()].some((p) => p.character.room === roomId && this.carriesLight(p.character));
  }

  canSee(player) {
    const ch = player.character;
    return ch.ancestry === 'dwarf' || this.roomIsLit(ch.room);
  }

  // Torches burn only while their carrier is in a dark room, and only
  // when they carry no lantern; the first torch burns down first.
  burnTorches(player, seconds) {
    const ch = player.character;
    const room = this.rooms[ch.room];
    if (!room || room.light !== 'dark') return;
    const lights = (ch.inventory || []).filter((i) => { const t = this.inventory.t(i); return t && t.light; });
    if (!lights.length || lights.some((i) => this.inventory.t(i).light === 'lantern')) return;
    const torch = lights.find((i) => (i.burnt || 0) < I.TORCH_SECONDS);
    if (!torch) return;
    torch.burnt = (torch.burnt || 0) + seconds;
    if (torch.burnt >= I.TORCH_SECONDS) {
      ch.inventory.splice(ch.inventory.indexOf(torch), 1);
      player.send('Your torch gutters out.');
      this.save(player);
    }
  }

  // A room's words, or a journey's from it, with the ones that change once
  // you've finished a quest ("questdone:").
  sinceQuests(player, room, text) {
    const done = (player.character.quests && player.character.quests.done) || {};
    return (room.questDone || []).reduce((t, q) => (done[q.quest] ? t.replace(q.from, q.to) : t), text);
  }

  look(player) {
    const room = this.rooms[player.character.room];
    const exits = DIRECTIONS.filter((d) => room.exits[d] || this.dungeons.wayOut(player, d)).map(exitWord);
    if (!this.canSee(player)) {
      const dark = [`It is pitch dark. You can feel your way: exits ${exits.length ? exits.join(', ') : 'none'}.`];
      if (this.combat.monstersIn(player.character.room).length) dark.push('Something moves in the dark.');
      if (this.inRoom(player.character.room, player).some((p) => !this.unseen(p)) || this.escort.here(player.character.room).length) dark.push('You hear someone breathing nearby.');
      dark.push('(You need a light to see here: a lantern or a torch.)');
      return player.send(dark.join('\n'));
    }
    this.map.see(player); // seen with light: on your map (step 10)
    // Hidden players and invisible GMs aren't seen by others.
    const others = this.inRoom(player.character.room, player).filter((p) => !this.unseen(p)).map((p) => p.character.name);
    // A room with a sign: the signpost in its description is something you can read.
    // Behind a claimed door, the adventure's words (design/archive/lighthouse-draft.md).
    let description = this.sinceQuests(player, room, this.lighthouse.text(room.id) || room.description);
    if (room.sign) description = readable(description, ['signpost', 'sign']);
    if (room.writing) description = readable(description, room.writing.words);
    const lines = [room.name, plainText(description), `Exits: ${exits.length ? exits.join(', ') : 'none'}.`];
    if (room.rope) {
      lines.push(room.rope.dir === 'up'
        ? 'The guards\' rope is far above. Type "say rope" (or "up") to be hauled back up.'
        : `The guards will lower you on the rope: type "${room.rope.dir}" (or "say rope").`);
    }
    if (room.search) lines.push('There is wreckage here you could "search".');
    if (room.shop) {
      const keeper = this.shops.keeperHere(player);
      lines.push(keeper
        ? `This is ${room.shop.name}. Type "list" (or "trade") to see what's for sale, or "talk" to talk to ${keeper.name}.`
        : `This is ${room.shop.name}. Type "list" (or "trade") to see what's for sale.`);
    }
    if ((room.journeys || []).length) {
      const words = room.journeys.map((j) => `"travel ${j.word}"`);
      const typed = words.length > 1 ? `${words.slice(0, -1).join(', ')} or ${words[words.length - 1]}` : words[0];
      lines.push(`From here you can travel: ${room.journeys.map((j) => j.word).join(', ')}. (Type ${typed}.)`);
    }
    lines.push(...this.dungeons.describeRoom(player, player.character.room));
    lines.push(...this.healing.describeRoom(player.character.room));
    lines.push(...this.classes.describeRoom(player, player.character.room));
    lines.push(...this.zone.describeRoom(player, player.character.room));
    lines.push(...this.quests.describeRoom(player, player.character.room));
    lines.push(...this.standing.describeRoom(player, player.character.room));
    lines.push(...this.travelGear.describeRoom(player.character.room));
    lines.push(...this.escort.describeRoom(player, player.character.room));
    if (others.length) lines.push(`Here: ${others.join(', ')}.`);
    if (player.hidden) lines.push('You are hidden.');
    if (this.invisible(player)) lines.push('You are invisible (GM).');
    lines.push(...this.combat.describeRoom(player, player.character.room));
    lines.push(...this.death.describeRoom(player, player.character.room));
    lines.push(...this.inventory.describeFloor(player.character.room));
    player.send(lines.join('\n'));
  }

  // words: what was typed after the direction ("enter Anna, Bram", at a dungeon).
  // led: they're following somebody (groups.js), not walking by themselves.
  move(player, dir, words = '', led = false) {
    const from = player.character.room;
    const result = this.step(player, dir, words);
    if (player.character.room !== from) this.groups.walked(player, from, dir, led);
    return result;
  }

  step(player, dir, words) {
    const from = player.character.room;
    const rope = this.rooms[from].rope;
    if (!this.rooms[from].exits[dir] && rope && rope.dir === dir) return this.rope(player);
    if (!this.rooms[from].exits[dir]) {
      if (this.dungeons.leave(player, dir)) return undefined;
      const lying = this.zone.blocked(player, dir);
      return player.send(lying || 'You can\'t go that way.');
    }
    // An invisible GM walks out of fights and through every way block (the
    // user's picks, 29 November 2026); walls and missing exits still stop them.
    if (this.invisible(player)) {
      if (this.combat.inFight(player)) {
        this.combat.disengage(player);
        player.send('You walk away from the fight.');
      }
      const z = player.character.zone;
      if (z && z.lying) z.lying = false; // off the cot without "stand"
    } else {
      if (this.combat.inFight(player)) return player.send('You\'re fighting! Use "flee" to get away.');
      const blocked = this.zone.blocked(player, dir) || this.quests.blocked(player, dir);
      if (blocked) return player.send(blocked);
      // The lighthouse's door: barred, or forced and claimed.
      if (this.lighthouse.enter(player, dir)) return undefined;
      const inTheWay = this.passShut(player, dir) || this.dungeons.barred(player, dir);
      if (inTheWay) return player.send(inTheWay);
      // A dungeon's way in: who goes, or why not.
      if (this.dungeons.enter(player, dir, words)) return undefined;
    }
    // Walking normally gives you away (use "sneak <direction>").
    this.stealth.reveal(player, 'You step out of hiding.');
    this.zone.beforeMove(player, from, this.rooms[from].exits[dir]);
    return this.moveTo(player, dir, `${player.character.name} ${leavesWord(dir)}.`, null, null, { soon: true });
  }

  // A way only for those of a level ("pass:", the north pass): what turns
  // this player back, or null. The same for a fight they're out of
  // ("shuts:", the dragon). GMs always get through.
  passShut(player, dir) {
    const { pass } = this.rooms[player.character.room];
    if (player.account && player.account.gm) return null;
    if (!pass || pass.dir !== dir) return this.combat.shutOut(player, dir);
    return (player.character.level || 1) < pass.level ? `${pass.text} (Only those of level ${pass.level} get through here.)` : null;
  }

  // Move a player out of the room by an exit (or straight to a room), with
  // the message the room they leave sees (none if null) and, optionally,
  // the one the room they reach sees. Used by walking, fleeing and dying.
  // quiet: nobody sees you go or come (sneaking). soon: an ordinary step,
  // which can wait a few seconds to be saved (saveSoon).
  moveTo(player, dir, leaveMessage, toRoom = null, arriveMessage = null, { quiet = false, soon = false } = {}) {
    const from = player.character.room;
    const to = toRoom || this.rooms[from].exits[dir];
    if (leaveMessage && !quiet) this.toRoom(from, leaveMessage, player);
    player.character.room = to;
    this.escort.moved(player, from, to, dir, quiet);
    player.shopMenu = null; // a shopkeeper's menu closes when you leave
    if (soon) this.saveSoon(player); else this.save(player);
    if (quiet) {
      this.look(player);
      this.quests.onEnter(player);
      return this.combat.onEnter(player);
    }
    let arrival = arriveMessage || `${player.character.name} arrives.`;
    if (dir && !arriveMessage) {
      arrival = NO_THE.includes(OPPOSITE[dir])
        ? `${player.character.name} arrives from ${OPPOSITE[dir]}.`
        : `${player.character.name} arrives from the ${OPPOSITE[dir]}.`;
    }
    this.toRoom(to, arrival, player);
    this.look(player);
    this.quests.onEnter(player);
    this.combat.onEnter(player);
  }

  // Experience and levels. Experience counts towards the next level and
  // starts again from 0 at each new level.
  gainExperience(player, amount) {
    const ch = player.character;
    if (!isReady(ch) || amount <= 0) return;
    // Halved for 30 minutes after dying; then human Quick learners: +10%.
    const { amount: earned, halved } = this.death.experience(ch, amount);
    const total = ch.ancestry === 'human' ? Math.round(earned * 1.1) : earned;
    ch.xp = (ch.xp || 0) + total;
    player.send(`You gain ${total} experience${halved ? ' (halved: you died recently)' : ''}.`);
    while ((ch.level || 1) < R.LEVEL_CAP && ch.xp >= R.experienceToNext(ch.level || 1)) {
      ch.xp -= R.experienceToNext(ch.level || 1);
      this.setLevel(player, (ch.level || 1) + 1);
      player.send(`You have reached level ${ch.level}!`);
      const raise = this.raises.levelLine(ch);
      if (raise) player.send(raise);
      if (ch.level === WARDEN_LEVEL) this.madeWarden(player);
    }
    this.save(player);
  }

  // Level 100 (design/archive/last-door-draft.md, section 6): the title, a letter,
  // and a line to everybody else playing.
  madeWarden(player) {
    const name = player.character.name;
    player.send(WARDEN_LETTER);
    if (this.invisible(player) || player.character.test) return;
    for (const p of this.players.values()) if (p !== player) p.send(`Iron Torvah has a new Warden: ${name}.`);
  }

  // "look <player>": who they are, and their title. Null if there's nobody
  // of that name to be seen here.
  describePlayer(player, word) {
    const w = String(word || '').trim().toLowerCase();
    const p = ['me', 'self', 'myself'].includes(w) ? player : this.players.get(w);
    if (!p || (p !== player && (p.character.room !== player.character.room || this.unseen(p)))) return null;
    const ch = p.character;
    if (!isReady(ch)) return null;
    const what = `${ANCESTRIES[ch.ancestry].name.toLowerCase()}${ch.className ? ` ${ch.className}` : ''}`;
    return `${ch.name}${titleOf(ch) ? `, ${titleOf(ch)}` : ''}: ${/^[aeiou]/.test(what) ? 'an' : 'a'} ${what}.${this.slimes.wearsPitted(ch) ? ' Slime has pitted some of the armor.' : ''}`;
  }

  // Changing level raises the maximum pools; current values rise with them.
  setLevel(player, level) {
    const ch = player.character;
    const before = pools(ch);
    ch.level = level;
    const after = pools(ch);
    for (const k of ['hits', 'stamina', 'power']) ch[k] = Math.max(0, Math.min(after[k], (ch[k] || 0) + after[k] - before[k]));
  }

  setNumbers(player, value) {
    const v = value.toLowerCase();
    if (v !== 'on' && v !== 'off') return player.send('Use "numbers on" or "numbers off".');
    player.character.numbers = v === 'on';
    this.save(player);
    return player.send(`Damage numbers ${v}.`);
  }

  // Speech in the speaker's current language. Listeners who know it read
  // it; others see gibberish. Common is shown without a language name.
  say(player, words) {
    const said = clean(words);
    if (!said) return player.send('Say what?');
    this.stealth.reveal(player, 'Speaking gives you away. You are no longer hidden.');
    const lang = player.character.speaking || 'common';
    // An invisible GM's words come from nowhere (the user's pick).
    const name = this.invisible(player) ? 'A voice' : player.character.name;
    if (lang === 'common') {
      player.send(`You say, "${said}"`);
      this.toRoom(player.character.room, `${name} says, "${said}"`, player);
      // NPCs don't hear an invisible GM (the user's pick, "Spoken words
      // only"): no say-tasks, and the rope guards don't hear "say rope".
      if (this.invisible(player)) return undefined;
      if (this.quests.task(player, 'talk')) return undefined;
      // "say rope" at the east wall: the guards lower you, or haul you up.
      const room = this.rooms[player.character.room];
      if (room && room.rope && /\brope\b/i.test(said)) return this.rope(player);
      return this.zone.onSay(player);
    }
    const langName = languageName(lang);
    player.send(`You say in ${langName}, "${said}"`);
    for (const p of this.inRoom(player.character.room, player)) {
      const knows = (p.character.languages || ['common']).includes(lang);
      p.send(knows ? `${name} says in ${langName}, "${said}"` : `${name} says something in ${langName}: "${garble(said, lang)}"`);
    }
    return undefined;
  }

  language(player, wanted) {
    const ch = player.character;
    const known = ch.languages || ['common'];
    const speaking = ch.speaking || 'common';
    if (!wanted) {
      return player.send(`You know: ${known.map(languageName).join(', ')}. You are speaking ${languageName(speaking)}.`);
    }
    const id = known.find((l) => l === wanted.toLowerCase() || languageName(l).toLowerCase() === wanted.toLowerCase());
    if (!id) return player.send(`You don't know a language called "${wanted}".`);
    ch.speaking = id;
    this.save(player);
    return player.send(`You are now speaking ${languageName(id)}.`);
  }

  score(player) {
    const ch = player.character;
    if (!isReady(ch)) return player.send(`${ch.name} hasn't been set up yet.`);
    const a = ANCESTRIES[ch.ancestry];
    const max = pools(ch);
    const es = effectiveStats(ch);
    const level = ch.level || 1;
    const progress = level >= R.LEVEL_CAP ? 'the highest level' : `${ch.xp || 0}/${R.experienceToNext(level)} experience to level ${level + 1}`;
    const lines = [
      `${ch.name}, ${a.name}, level ${level}${ch.className ? ` ${ch.className}` : ' (no class yet)'}; ${progress}`,
      ...(titleOf(ch) ? [`Title: ${titleOf(ch)}`] : []),
      STATS.map((s) => { const g = es[s] - ch.stats[s]; return `${STAT_NAMES[s]} ${es[s]}${g ? ` (${g > 0 ? '+' : ''}${g} from gear)` : ''}`; }).join(', '),
      `Hits ${ch.hits}/${max.hits}${max.stamina ? `, Stamina ${ch.stamina}/${max.stamina}` : ''}${max.power ? `, Power ${ch.power}/${max.power}` : ''}`,
      `Traits: ${a.traits.map((t) => `${t.name} (${t.text})`).join('; ')}`,
      `Languages: ${(ch.languages || ['common']).map(languageName).join(', ')}. Speaking ${languageName(ch.speaking || 'common')}.`,
      ...this.raises.scoreLines(ch),
      ...this.classes.scoreLines(ch, player),
      ...this.zone.scoreLines(ch),
      ...this.standing.scoreLines(ch),
      ...this.death.scoreLines(ch),
      ...this.poison.scoreLines(ch),
      ...this.burning.scoreLines(ch),
      ...this.conditions.scoreLines(ch),
      ...this.usePoison.scoreLines(player),
      ...(player.effects && player.effects.haste > 0 ? [`Hasted: two turns a round, ${player.effects.haste} round${player.effects.haste === 1 ? '' : 's'} left.`] : []),
    ];
    return player.send(lines.join('\n'));
  }

  // An inn, a campsite, or a room where somebody has pitched a tent.
  restsWell(room) {
    return Boolean(room && (room.rest || this.travelGear.tentIn(room.id)));
  }

  // "rest", "sit" and "sleep": there is nothing to do, you recover on your
  // own. Said so plainly (and where is quicker), instead of "Unknown command".
  restHint(player) {
    const seconds = Math.round(REGEN.hitsEvery / R.restSpeed(player.character.level));
    const room = this.rooms[player.character.room];
    const here = this.restsWell(room)
      ? 'This is a place for resting: you recover three times as fast here.'
      : 'An inn or a campsite (each region has one) is three times as fast.';
    return player.send(`There is nothing to type: just wait, and your Hits, Stamina and Power come back by themselves (a Hit about every ${seconds} seconds). ${here}`);
  }

  setPrompt(player, value) {
    const v = value.toLowerCase();
    if (v !== 'on' && v !== 'off') return player.send('Use "prompt on" or "prompt off".');
    // The web page keeps its own setting, since it has the status bar.
    if (player.status) player.character.webPrompt = v === 'on';
    else player.character.prompt = v === 'on';
    this.save(player);
    return player.send(`Status line ${v}.`);
  }

  // GM cheats, for testing. Only accounts marked "gm": true in their save
  // file can use them; everyone else gets "Unknown command".
  gm(player, rest) {
    const [what, a, b] = rest.split(/\s+/);
    const ch = player.character;
    const arg = rest.slice((what || '').length).trim(); // everything after the GM word
    if (what === 'invis' || what === 'invisible') return this.gmInvis(player);
    if (what === 'kill') return this.gmKill(player, arg);
    if (what === 'revive') return this.gmRevive(player, arg);
    if (what === 'heal') return this.gmHeal(player, arg);
    if (what === 'remake') return this.testCharacters.remake(player, arg);
    if (what === 'set' && ['hits', 'stamina', 'power'].includes(a)) {
      if (!isReady(ch)) return player.send('Set up this character first.');
      const n = Number(b);
      if (!Number.isInteger(n) || n < 0) return player.send('Give a whole number, 0 or more.');
      const max = pools(ch)[a];
      ch[a] = Math.min(n, max);
      player.regen[a] = 0;
      this.save(player);
      return player.send(`GM: ${a} set to ${ch[a]}/${max}.`);
    }
    if (what === 'goto' && a) {
      if (!this.rooms[a]) return player.send(`GM: no room "${a}". Rooms are written area/room, e.g. west-square/pig-and-shield.`);
      if (this.combat.inFight(player)) this.combat.disengage(player);
      this.toRoom(ch.room, `${ch.name} vanishes.`, player);
      ch.room = a;
      this.save(player);
      this.toRoom(a, `${ch.name} appears.`, player);
      this.look(player);
      return this.combat.onEnter(player);
    }
    if (what === 'spawn' && a) {
      const ids = Object.keys(this.combat.templates);
      const id = ids.find((t) => t === a) || ids.find((t) => t.endsWith(`/${a}`));
      if (!id) return player.send(`GM: no monster "${a}". Known: ${ids.map((t) => t.split('/')[1]).join(', ') || 'none'}.`);
      const m = this.combat.spawn(id, ch.room);
      return player.send(`GM: ${m.name} appears.`);
    }
    if (what === 'give' && a) {
      const ids = Object.keys(this.inventory.templates);
      const id = ids.find((t) => t === a) || ids.find((t) => t.endsWith(`/${a}`));
      if (!id) return player.send(`GM: no item "${a}".`);
      const item = { t: id };
      if (this.inventory.templates[id].kind === 'ammo') item.n = Number(b) > 0 ? Number(b) : 10;
      this.inventory.setUp(ch);
      const second = this.inventory.secondUnique(ch, item);
      if (second) return player.send(`GM: ${second}`);
      ch.inventory.push(item);
      this.save(player);
      return player.send(`GM: you now have ${this.inventory.name(item)}.`);
    }
    // Test hooks for half B until firearms (step 5) and sneaking (step 7).
    if (what === 'hide') {
      player.hidden = true;
      return player.send('GM: you are hidden. Your next "kill" is an opening strike.');
    }
    if (what === 'scare' && a) {
      const m = this.combat.find(ch.room, a);
      if (!m) return player.send(`GM: no "${a}" here.`);
      if (!m.flags.includes('gun-shy')) return player.send(`GM: ${m.name} isn't gun-shy.`);
      // As if a firearm shot took a third of its Hits: 60% it runs.
      const ran = this.combat.moraleCheck(m, Math.ceil(m.maxHits / 3));
      return player.send(ran ? 'GM: it ran.' : 'GM: it held its nerve.');
    }
    if (what === 'tally') {
      const t = tally(ch.zone);
      return player.send(`GM: tally ${Object.entries(t).map(([k, v]) => `${k} ${v}`).join(', ')}. Classes offered: ${classesOffered(t).join(', ')}.`);
    }
    if (what === 'level' && a) {
      const n = Number(a);
      if (!Number.isInteger(n) || n < 1 || n > R.LEVEL_CAP) return player.send(`GM: give a level from 1 to ${R.LEVEL_CAP}.`);
      if (!isReady(ch)) return player.send('Set up this character first.');
      this.setLevel(player, n);
      ch.xp = 0;
      this.save(player);
      return player.send(`GM: you are now level ${n}.`);
    }
    return player.send(GM_HELP);
  }

  // ---------- gm invis, kill, revive, heal (the user's picks, 29 November 2026) ----------

  gmInvis(player) {
    const ch = player.character;
    if (!ch.gmInvisible) {
      // Out of any fight at once; the monsters act as if you'd left
      // (the user's picks, "Like you left").
      const fighting = this.combat.inFight(player);
      if (fighting) this.combat.disengage(player);
      if (this.groups.of(player)) this.groups.leave(player);
      this.toRoom(ch.room, `${ch.name} vanishes.`, player); // said while still seen
      ch.gmInvisible = true;
      this.save(player);
      return player.send(`GM: you are invisible${fighting ? ', and out of the fight' : ''}. Type "gm invis" again to be seen.`);
    }
    ch.gmInvisible = false;
    this.save(player);
    this.toRoom(ch.room, `${ch.name} appears.`, player);
    return player.send('GM: you are visible again.');
  }

  // A player in the world by character name; "me", "self" or "myself" is you.
  gmPlayer(player, word) {
    const w = String(word || '').toLowerCase();
    if (['me', 'self', 'myself'].includes(w)) return player;
    return this.players.get(w) || null;
  }

  gmKill(player, word) {
    const ch = player.character;
    if (!isReady(ch)) return player.send('Set up this character first.');
    if (!word) return player.send('GM: kill what? "gm kill <monster>", or "gm kill all" for every monster here.');
    const targets = word.toLowerCase() === 'all'
      ? this.combat.monstersIn(ch.room)
      : [this.combat.find(ch.room, word, player)].filter(Boolean);
    if (!targets.length) return player.send(word.toLowerCase() === 'all' ? 'GM: there are no monsters here.' : `GM: no "${word}" here.`);
    for (const m of targets) if (this.combat.monsters.has(m)) this.combat.gmKill(player, m);
    return undefined;
  }

  gmRevive(player, word) {
    if (!word) return player.send('GM: revive whom? "gm revive <player>", "gm revive me", "gm revive <monster>" or "gm revive all".');
    const w = word.toLowerCase();
    const target = w === 'all' ? null : this.gmPlayer(player, w);
    if (target) {
      const tc = target.character;
      if (!isReady(tc)) return player.send(`GM: ${tc.name} hasn't been set up yet.`);
      const max = pools(tc);
      tc.hits = max.hits;
      tc.stamina = max.stamina || 0;
      tc.power = max.power || 0;
      tc.penaltyUntil = null; // the half experience after dying ends
      target.regen = { hits: 0, stamina: 0, power: 0 };
      this.save(target);
      target.send('A warmth washes over you. You are fully restored.');
      if (target !== player) player.send(`GM: ${tc.name} is fully restored.`);
      this.sendStatus(target);
      return undefined;
    }
    const { healed, back } = this.combat.gmRevive(player.character.room, w);
    if (!healed.length && !back.length) {
      return player.send(`GM: no player "${word}" in the world, and no monster "${word}" here (living or dead).`);
    }
    const done = [];
    if (healed.length) done.push(`healed ${healed.join(', ')}`);
    if (back.length) done.push(`brought back ${back.join(', ')}`);
    return player.send(`GM: ${done.join('; ')}.`);
  }

  // Clears every condition (the user's pick, "Every condition"). Hits,
  // Stamina and Power are left alone: that's "gm revive". When a new
  // condition is added to the game (poison, paralysis), clear it here too.
  gmHeal(player, word) {
    if (!word) return player.send('GM: heal whom? "gm heal <player>" or "gm heal me".');
    const target = this.gmPlayer(player, word);
    if (!target) return player.send(`GM: no player "${word}" in the world.`);
    target.character.penaltyUntil = null; // half experience after dying
    this.poison.cure(target.character); // poison (venom or numbing)
    this.burning.putOut(target.character); // burning
    this.conditions.unfreeze(target.character); // paralysis
    this.conditions.unslow(target.character); // slow
    const f = target.fight;
    if (f) {
      f.stunned = false; // stunned or knocked down
      f.skipNext = false; // a lost round (a failed flee, a potion)
      f.lose = 0; // turns lost to a critical miss
    }
    this.save(target);
    target.send('A calm settles over you. Whatever ailed you is gone.');
    if (target !== player) player.send(`GM: ${target.character.name} is healed of every condition.`);
    return undefined;
  }

  // Invisible GMs aren't listed, except to themselves and other GMs.
  who(player) {
    const names = [...this.players.values()]
      .filter((p) => !this.invisible(p) || p === player || player.account.gm)
      .map((p) => `${p.character.name}${titleOf(p.character) ? ` (${titleOf(p.character)})` : ''}${p.character.test ? ' (test)' : ''}${this.invisible(p) ? ' (invisible)' : ''}`).sort();
    player.send(`In the world (${names.length}): ${names.join(', ')}.`);
  }
}

module.exports = { Game, REGEN, SHORT_COMMANDS, FULL_WORD_ONLY, shortCommand };
