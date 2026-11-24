// The game itself: who is in the world, where they are, and the commands.
// It knows nothing about the web; it talks to each player through send().
const { GameError } = require('./errors');

const DIRECTIONS = ['north', 'east', 'south', 'west', 'up', 'down'];
const OPPOSITE = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'below', down: 'above' };
const DIR_ALIASES = { n: 'north', e: 'east', s: 'south', w: 'west', u: 'up', d: 'down' };

// One command per line, so it reads well on a narrow phone screen too.
const HELP = [
  'Commands:',
  'look (l): look around the room you are in.',
  'north, east, south, west, up, down (n, e, s, w, u, d): walk that way.',
  'say <words>, or \'<words>: speak to everyone in the room.',
  'who: see who is in the world.',
  'help: this list.',
  'quit: leave the world. Your place is saved.',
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
    const player = { account, character, send, close };
    this.players.set(key, player);
    this.save(player);
    if (!old) this.toRoom(character.room, `${character.name} appears.`, player);
    send(`Welcome to Iron Torvah, ${character.name}. Type "help" for commands.`);
    this.look(player);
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
    this.accounts.save(player.account);
  }

  inRoom(roomId, except) {
    return [...this.players.values()].filter((p) => p.character.room === roomId && p !== except);
  }

  toRoom(roomId, text, except) {
    for (const p of this.inRoom(roomId, except)) p.send(text);
  }

  command(player, line) {
    const text = String(line || '').trim();
    if (!text) return;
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
      case 'help': return player.send(HELP);
      case 'quit':
        player.send('Farewell. Your place is saved.');
        this.leave(player);
        return player.close();
      default:
        return player.send(`Unknown command "${verb}". Type "help" for a list.`);
    }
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

  say(player, words) {
    const said = String(words || '').trim();
    if (!said) return player.send('Say what?');
    player.send(`You say, "${said}"`);
    this.toRoom(player.character.room, `${player.character.name} says, "${said}"`, player);
  }

  who(player) {
    const names = [...this.players.values()].map((p) => p.character.name).sort();
    player.send(`In the world (${names.length}): ${names.join(', ')}.`);
  }
}

module.exports = { Game };
