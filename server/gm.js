// The GM screen's game side (build step 10; design/archive/gm-screen-draft.md,
// approved 28 November 2026): watching who's online, broadcasting,
// spawning, giving and moving, and players' appeals. Players see what
// happens in the world, never a GM's name ("Seen as the world").
//
// Appeals live in data/appeals.json and the GM log in data/gm-log.json, so
// both survive a restart. The web routes are in server/index.js; the page
// is public/gm.html.
const { isReady, pools } = require('./characters');
const I = require('./items');
const { GameError } = require('./errors');

const MAX_TEXT = 300; // a broadcast, an appeal or an answer
const MAX_OPEN_APPEALS = 3; // per character
const KEEP_CLOSED = 100;
const KEEP_LOG = 500;

// Player text never carries color codes ({red}...) into anyone's screen.
const clean = (text) => String(text || '').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

class Gm {
  constructor(game, store, clock = () => new Date()) {
    this.game = game;
    this.store = store;
    this.clock = clock;
    this.started = clock().getTime();
    this.appeals = (store && store.loadJson('appeals')) || { next: 1, open: [], closed: [] };
    this.log = (store && store.loadJson('gm-log')) || [];
  }

  saveAppeals() { if (this.store) this.store.saveJson('appeals', this.appeals); }

  // A line in the GM log (and back to the screen).
  record(gmName, text) {
    this.log.push({ at: this.clock().toISOString(), gm: gmName, text });
    if (this.log.length > KEEP_LOG) this.log.splice(0, this.log.length - KEEP_LOG);
    if (this.store) this.store.saveJson('gm-log', this.log);
    return text;
  }

  player(name) {
    const p = this.game.players.get(String(name || '').toLowerCase());
    if (!p) throw new GameError(`${name || 'That player'} isn't in the world.`);
    return p;
  }

  roomName(id) {
    const r = this.game.rooms[id];
    return r ? `${r.name}, ${r.areaName || r.area}` : id;
  }

  // ---------- Watching ----------

  snapshot() {
    const now = this.clock().getTime();
    const players = [...this.game.players.values()].map((p) => {
      const ch = p.character;
      const max = pools(ch);
      const doing = [];
      if (this.game.combat.inFight(p)) {
        const foes = [...p.fight.foes.keys()].map((m) => m.name); // monster -> range band
        doing.push(`fighting ${foes.join(' and ')}`);
      }
      if (p.hidden) doing.push('hidden');
      if (this.game.invisible(p)) doing.push('invisible (GM)');
      if (isReady(ch) && !this.game.canSee(p)) doing.push('in the dark');
      return {
        name: ch.name,
        account: p.account.name,
        level: ch.level || 1,
        className: ch.className || null,
        room: ch.room,
        where: this.roomName(ch.room),
        hits: ch.hits || 0,
        maxHits: max.hits || 0,
        doing: doing.join(', '),
        idle: Math.max(0, Math.round((now - (p.lastCommand || now)) / 1000)),
      };
    }).sort((a, b) => a.name.localeCompare(b.name));
    // Where each patrol is (design/archive/cliff-patrols-draft.md, addition 5).
    const patrols = this.game.patrol ? this.game.patrol.where().map((p) => ({
      name: p.name,
      where: p.room ? this.roomName(p.room) : '',
      heading: p.heading || '',
      nextStep: p.nextStep,
    })) : [];
    return {
      players,
      patrols,
      uptime: Math.round((now - this.started) / 1000),
      appeals: this.appeals.open,
      log: this.log.slice(-8).reverse(),
    };
  }

  // More about one player (looking only).
  detail(name) {
    const p = this.player(name);
    const ch = p.character;
    const max = pools(ch);
    const inv = this.game.inventory;
    const quests = this.game.quests;
    return {
      name: ch.name,
      account: p.account.name,
      ancestry: ch.ancestry,
      level: ch.level || 1,
      className: ch.className || null,
      where: this.roomName(ch.room),
      hits: `${ch.hits}/${max.hits}`,
      stamina: max.stamina ? `${ch.stamina}/${max.stamina}` : null,
      power: max.power ? `${ch.power}/${max.power}` : null,
      xp: ch.xp || 0,
      money: I.formatMoney(ch.coins || 0),
      wearing: ch.equipment ? inv.equipped(ch).map(([slot, item]) => `${slot}: ${inv.name(item)}`) : [],
      carrying: (ch.inventory || []).map((item) => inv.name(item)),
      standing: this.game.standing.scoreLines(ch).join('') || null,
      quests: Object.keys(quests.state(ch).active || {}).map((id) => (quests.quest(id) || { title: id }).title),
    };
  }

  // The pick lists: monsters, items and rooms, by name.
  lists() {
    const area = (id) => id.split('/')[0];
    const areaNames = {};
    for (const r of Object.values(this.game.rooms)) areaNames[r.area] = r.areaName || r.area;
    const monsters = Object.entries(this.game.combat.templates)
      .map(([id, t]) => ({ id, label: `${t.name} (level ${t.level}, ${areaNames[area(id)] || area(id)})`, level: t.level }))
      .sort((a, b) => a.level - b.level || a.label.localeCompare(b.label));
    const items = Object.entries(this.game.inventory.templates)
      .map(([id, t]) => ({ id, label: `${t.name} (${areaNames[area(id)] || area(id)})` }))
      .sort((a, b) => a.label.localeCompare(b.label));
    const rooms = Object.entries(this.game.rooms)
      .map(([id, r]) => ({ id, label: `${r.name}, ${r.areaName || r.area}` }))
      .sort((a, b) => a.label.localeCompare(b.label));
    return { monsters, items, rooms };
  }

  // ---------- Acting ----------

  broadcast(gmName, text) {
    const words = clean(text);
    if (!words) throw new GameError('Type a message first.');
    for (const p of this.game.players.values()) {
      p.send(`{yellow}A voice carries across Iron Torvah: "${words}"{/}`);
    }
    return this.record(gmName, `Broadcast: "${words}"`);
  }

  // Spawn a monster in a room (or where a player is). It stays until killed.
  spawn(gmName, monsterId, { room, player } = {}) {
    const t = this.game.combat.templates[monsterId];
    if (!t) throw new GameError('Pick a monster.');
    const roomId = player ? this.player(player).character.room : room;
    if (!this.game.rooms[roomId]) throw new GameError('Pick a room.');
    this.game.toRoom(roomId, `${capital(t.name)} arrives.`);
    this.game.combat.spawn(monsterId, roomId);
    for (const p of this.game.inRoom(roomId)) this.game.prompt(p);
    return this.record(gmName, `Spawned ${t.name} in ${this.roomName(roomId)}.`);
  }

  give(gmName, name, itemId, count) {
    const p = this.player(name);
    const t = this.game.inventory.templates[itemId];
    if (!t) throw new GameError('Pick an item.');
    const item = { t: itemId };
    if (t.kind === 'ammo') item.n = Number(count) > 0 ? Math.floor(Number(count)) : 10;
    this.game.inventory.setUp(p.character);
    if (this.game.inventory.secondUnique(p.character, item)) throw new GameError(`${p.character.name} already has ${this.game.inventory.name(item)}, and it's unique.`);
    p.character.inventory.push(item);
    this.game.save(p);
    const named = this.game.inventory.name(item);
    p.send(`You find ${named} in your pack.`);
    this.game.prompt(p);
    return this.record(gmName, `Gave ${named} to ${p.character.name}.`);
  }

  move(gmName, name, roomId) {
    const p = this.player(name);
    if (!this.game.rooms[roomId]) throw new GameError('Pick a room.');
    const ch = p.character;
    if (this.game.combat.inFight(p)) this.game.combat.disengage(p);
    p.ropePending = null;
    p.send('The world blurs around you, and you find yourself somewhere else.');
    this.game.moveTo(p, null, `${ch.name} vanishes.`, roomId, `${ch.name} appears.`);
    this.game.prompt(p);
    return this.record(gmName, `Moved ${ch.name} to ${this.roomName(roomId)}.`);
  }

  // ---------- Appeals ----------

  // "appeal <words>" from a player; "appeal" alone lists theirs.
  appeal(player, text) {
    const ch = player.character;
    const mine = this.appeals.open.filter((a) => a.character === ch.name);
    const words = clean(text);
    if (!words) {
      if (!mine.length) return player.send('You have no open appeals. Type "appeal <what\'s wrong>" to ask the GMs for help.');
      const lines = ['Your open appeals:'];
      for (const a of mine) {
        lines.push(`  ${a.id}. "${a.text}"${a.answer ? ` Answer: "${a.answer}"` : ' (waiting for an answer)'}`);
      }
      return player.send(lines.join('\n'));
    }
    if (mine.length >= MAX_OPEN_APPEALS) {
      return player.send(`You already have ${MAX_OPEN_APPEALS} open appeals. A GM will answer when they can.`);
    }
    const a = {
      id: this.appeals.next++,
      character: ch.name,
      account: player.account.name,
      room: ch.room,
      where: this.roomName(ch.room),
      text: words,
      at: this.clock().toISOString(),
      answer: null,
      delivered: false,
    };
    this.appeals.open.push(a);
    this.saveAppeals();
    return player.send('Your appeal is sent. A GM will answer when they can.');
  }

  find(id) {
    const a = this.appeals.open.find((x) => x.id === Number(id));
    if (!a) throw new GameError('No open appeal with that number.');
    return a;
  }

  answer(gmName, id, text) {
    const a = this.find(id);
    const words = clean(text);
    if (!words) throw new GameError('Type an answer first.');
    a.answer = words;
    a.answeredAt = this.clock().toISOString();
    a.delivered = false;
    this.deliver(a.character);
    this.saveAppeals();
    return this.record(gmName, `Answered appeal ${a.id} from ${a.character}: "${words}"`);
  }

  close(gmName, id) {
    const a = this.find(id);
    this.appeals.open.splice(this.appeals.open.indexOf(a), 1);
    a.closedAt = this.clock().toISOString();
    this.appeals.closed.push(a);
    if (this.appeals.closed.length > KEEP_CLOSED) this.appeals.closed.splice(0, this.appeals.closed.length - KEEP_CLOSED);
    this.saveAppeals();
    return this.record(gmName, `Closed appeal ${a.id} from ${a.character}.`);
  }

  // Send any answers waiting for this character, if they're online.
  deliver(characterName) {
    const p = this.game.players.get(String(characterName).toLowerCase());
    if (!p) return;
    let sent = false;
    for (const a of [...this.appeals.open, ...this.appeals.closed]) {
      if (a.character === p.character.name && a.answer && !a.delivered) {
        p.send(`{yellow}An answer to your appeal: "${a.answer}"{/}`);
        a.delivered = true;
        sent = true;
      }
    }
    if (sent) this.saveAppeals();
  }
}

module.exports = { Gm, MAX_TEXT, MAX_OPEN_APPEALS };
