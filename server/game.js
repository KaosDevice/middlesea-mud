// The game itself: who is in the world, where they are, and the commands.
// It knows nothing about the web; it talks to each player through send().
const { GameError } = require('./errors');
const { STATS, STAT_NAMES, ANCESTRIES } = require('./ancestries');
const { pools, isReady } = require('./characters');
const { garble, languageName } = require('./languages');

const DIRECTIONS = ['north', 'east', 'south', 'west', 'up', 'down'];
const OPPOSITE = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'below', down: 'above' };
const DIR_ALIASES = { n: 'north', e: 'east', s: 'south', w: 'west', u: 'up', d: 'down' };

// Regeneration out of a fight (draft combat numbers, section 5): Stamina and
// Power 1 point every 4 seconds, Hits 1 every 8 seconds; three times as
// fast in a room marked as an inn or campsite.
const REGEN = { hitsEvery: 8, staminaEvery: 4, powerEvery: 4, restMultiplier: 3 };
const SAVE_EVERY_SECONDS = 10; // how often regeneration is written to disk

// One command per line, so it reads well on a narrow phone screen too.
const HELP = [
  'Commands:',
  'look (l): look around the room you are in.',
  'north, east, south, west, up, down (n, e, s, w, u, d): walk that way.',
  'say <words>, or \'<words>: speak to everyone in the room.',
  'language: list your languages. language <name>: speak that one.',
  'score: your character, stats and pools.',
  'prompt on / prompt off: show or hide the status line.',
  'who: see who is in the world.',
  'help: this list.',
  'quit: leave the world. Your place is saved.',
].join('\n');

const GM_HELP = [
  'GM commands:',
  'gm set hits|stamina|power <number>: set your current value.',
  'gm goto <area/room>: jump to a room.',
].join('\n');

class Game {
  constructor({ accounts, rooms, startRoom }) {
    this.accounts = accounts;
    this.rooms = rooms;
    this.startRoom = startRoom;
    this.players = new Map(); // lower-case character name -> player
  }

  // Put a character into the world. send(text) delivers text to them;
  // close() ends their connection.
  enter(account, characterName, send, close = () => {}) {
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

    if (!this.rooms[character.room]) character.room = this.startRoom;
    const player = { account, character, send, close, regen: { hits: 0, stamina: 0, power: 0 }, sinceSave: 0 };
    this.players.set(key, player);
    this.save(player);
    if (!old) this.toRoom(character.room, `${character.name} appears.`, player);
    send(`Welcome to Iron Torvah, ${character.name}. Type "help" for commands.`);
    this.look(player);
    this.prompt(player);
    return player;
  }

  // Swap in a freshly loaded set of rooms (live reload). Anyone standing in
  // a room that no longer exists is moved to the starting room.
  replaceRooms(rooms) {
    this.rooms = rooms;
    for (const player of this.players.values()) {
      if (!rooms[player.character.room]) {
        player.character.room = this.startRoom;
        this.save(player);
        player.send('The world shifts around you, and you find yourself somewhere familiar.');
        this.look(player);
      }
    }
  }

  leave(player) {
    const key = player.character.name.toLowerCase();
    if (this.players.get(key) !== player) return; // already replaced or gone
    this.players.delete(key);
    this.save(player);
    this.toRoom(player.character.room, `${player.character.name} fades away.`, player);
  }

  // Autosave: the character lives inside its account's save file.
  save(player) {
    player.sinceSave = 0;
    this.accounts.save(player.account);
  }

  // Called once a second by the server (or by tests with any number of
  // seconds). Handles regeneration.
  tick(seconds) {
    for (const player of this.players.values()) {
      const ch = player.character;
      if (!isReady(ch)) continue;
      const max = pools(ch);
      const room = this.rooms[ch.room];
      const rate = room && room.rest ? REGEN.restMultiplier : 1;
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
      if (changed) player.dirty = true;
      if (player.dirty && player.sinceSave >= SAVE_EVERY_SECONDS) {
        player.dirty = false;
        this.save(player);
      }
    }
  }

  inRoom(roomId, except) {
    return [...this.players.values()].filter((p) => p.character.room === roomId && p !== except);
  }

  toRoom(roomId, text, except) {
    for (const p of this.inRoom(roomId, except)) p.send(text);
  }

  // The status line after each reply, for set-up characters with it on.
  prompt(player) {
    const ch = player.character;
    if (!isReady(ch) || ch.prompt === false || !this.players.has(ch.name.toLowerCase())) return;
    const max = pools(ch);
    const parts = [`Hits ${ch.hits}/${max.hits}`];
    if (max.stamina) parts.push(`Stamina ${ch.stamina}/${max.stamina}`);
    if (max.power) parts.push(`Power ${ch.power}/${max.power}`);
    player.send(`[${parts.join('  ')}]`);
  }

  command(player, line) {
    const text = String(line || '').trim();
    if (!text) return;
    this.runCommand(player, text);
    this.prompt(player);
  }

  runCommand(player, text) {
    if (text.startsWith("'")) return this.say(player, text.slice(1));
    const space = text.indexOf(' ');
    const verb = (space === -1 ? text : text.slice(0, space)).toLowerCase();
    const rest = space === -1 ? '' : text.slice(space + 1).trim();

    const dir = DIR_ALIASES[verb] || (DIRECTIONS.includes(verb) ? verb : null);
    if (dir) return this.move(player, dir);

    switch (verb) {
      case 'l':
      case 'look': return this.look(player);
      case 'say': return this.say(player, rest);
      case 'who': return this.who(player);
      case 'score': return this.score(player);
      case 'language':
      case 'languages': return this.language(player, rest);
      case 'prompt': return this.setPrompt(player, rest);
      case 'help': return player.send(player.account.gm ? `${HELP}\n\n${GM_HELP}` : HELP);
      case 'gm': if (player.account.gm) return this.gm(player, rest); break;
      case 'quit':
        player.send('Farewell. Your place is saved.');
        this.leave(player);
        return player.close();
      default: break;
    }
    return player.send(`Unknown command "${verb}". Type "help" for a list.`);
  }

  look(player) {
    const room = this.rooms[player.character.room];
    const exits = DIRECTIONS.filter((d) => room.exits[d]);
    const others = this.inRoom(player.character.room, player).map((p) => p.character.name);
    const lines = [room.name, room.description, `Exits: ${exits.length ? exits.join(', ') : 'none'}.`];
    if (others.length) lines.push(`Here: ${others.join(', ')}.`);
    player.send(lines.join('\n'));
  }

  move(player, dir) {
    const from = player.character.room;
    const to = this.rooms[from].exits[dir];
    if (!to) return player.send('You can\'t go that way.');
    this.toRoom(from, `${player.character.name} leaves ${dir}.`, player);
    player.character.room = to;
    this.save(player);
    const arrival = OPPOSITE[dir] === 'below' || OPPOSITE[dir] === 'above'
      ? `${player.character.name} arrives from ${OPPOSITE[dir]}.`
      : `${player.character.name} arrives from the ${OPPOSITE[dir]}.`;
    this.toRoom(to, arrival, player);
    this.look(player);
  }

  // Speech in the speaker's current language. Listeners who know it read
  // it; others see gibberish. Common is shown without a language name.
  say(player, words) {
    const said = String(words || '').trim();
    if (!said) return player.send('Say what?');
    const lang = player.character.speaking || 'common';
    const name = player.character.name;
    if (lang === 'common') {
      player.send(`You say, "${said}"`);
      return this.toRoom(player.character.room, `${name} says, "${said}"`, player);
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
    const lines = [
      `${ch.name}, ${a.name}, level ${ch.level || 1}${ch.className ? ` ${ch.className}` : ' (class chosen at level 5)'}`,
      STATS.map((s) => `${STAT_NAMES[s]} ${ch.stats[s]}`).join(', '),
      `Hits ${ch.hits}/${max.hits}${max.stamina ? `, Stamina ${ch.stamina}/${max.stamina}` : ''}${max.power ? `, Power ${ch.power}/${max.power}` : ''}`,
      `Traits: ${a.traits.map((t) => `${t.name} (${t.text})`).join('; ')}`,
      `Languages: ${(ch.languages || ['common']).map(languageName).join(', ')}. Speaking ${languageName(ch.speaking || 'common')}.`,
    ];
    return player.send(lines.join('\n'));
  }

  setPrompt(player, value) {
    const v = value.toLowerCase();
    if (v !== 'on' && v !== 'off') return player.send('Use "prompt on" or "prompt off".');
    player.character.prompt = v === 'on';
    this.save(player);
    return player.send(`Status line ${v}.`);
  }

  // GM cheats, for testing. Only accounts marked "gm": true in their save
  // file can use them; everyone else gets "Unknown command".
  gm(player, rest) {
    const [what, a, b] = rest.split(/\s+/);
    const ch = player.character;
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
      if (!this.rooms[a]) return player.send(`GM: no room "${a}". Rooms are written area/room, e.g. east-square/pig-and-shield.`);
      this.toRoom(ch.room, `${ch.name} vanishes.`, player);
      ch.room = a;
      this.save(player);
      this.toRoom(a, `${ch.name} appears.`, player);
      return this.look(player);
    }
    return player.send(GM_HELP);
  }

  who(player) {
    const names = [...this.players.values()].map((p) => p.character.name).sort();
    player.send(`In the world (${names.length}): ${names.join(', ')}.`);
  }
}

module.exports = { Game, REGEN };
