// Death (build step 6, half A): corpses, menhirs, the experience penalty
// and "recover".
//
// When you die, everything you carry (coins included) stays on your corpse
// where you fell; what you wear stays on you. The corpse never rots and
// only you can loot it. You come back at the nearest menhir (counted in
// rooms walked) with a quarter of your Hits, and earn half experience for
// 30 minutes of real time. "recover" moves your corpse to West Square,
// once an hour.
//
// A corpse is saved on its owner's character, as
//   corpses: [{ name, room, coins, items, diedAt }]
// so it survives restarts and is there whether you are logged in or not.
const { pools } = require('./characters');
const config = require('./config');

const PENALTY_MS = 30 * 60 * 1000; // half experience for 30 minutes
const RECOVER_EVERY_MS = 60 * 60 * 1000; // "recover" once an hour

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const the = (name) => name.replace(/^(a|an)\s+/i, 'the ');
const minutes = (ms) => Math.max(1, Math.ceil(ms / 60000));

class Death {
  constructor(game, { firstMenhir = config.FIRST_MENHIR, recoverRoom = config.RECOVER_ROOM } = {}) {
    this.game = game;
    this.firstMenhir = firstMenhir;
    this.recoverRoom = recoverRoom;
    // Characters who have a corpse somewhere: lower-case name -> { account, character }.
    // Built from the save files, so offline players' corpses show too.
    this.owners = new Map();
    const accounts = game.accounts;
    for (const key of new Set(accounts.characterOwner ? accounts.characterOwner.values() : [])) {
      const account = accounts.load(key);
      for (const ch of (account && account.characters) || []) {
        if (Array.isArray(ch.corpses) && ch.corpses.length) this.owners.set(ch.name.toLowerCase(), { account, character: ch });
      }
    }
  }

  now() {
    return this.game.clock().getTime();
  }

  // ---------- Where corpses are ----------

  // Every player corpse in a room: [{ owner, corpse }].
  corpsesIn(roomId) {
    const found = [];
    for (const { character } of this.owners.values()) {
      for (const corpse of character.corpses || []) if (corpse.room === roomId) found.push({ owner: character, corpse });
    }
    return found;
  }

  // Lines for "look".
  describeRoom(player, roomId) {
    return this.corpsesIn(roomId).map(({ owner, corpse }) => (owner === player.character ? 'Your corpse lies here.' : `${cap(corpse.name)} lies here.`));
  }

  // The player's own corpses here that still hold something, oldest first.
  ownCorpsesHere(player) {
    const ch = player.character;
    return (ch.corpses || []).filter((c) => c.room === ch.room && (c.coins || c.items.length));
  }

  // Someone else's corpse here, if any (for the "only they can loot it" message).
  othersCorpseHere(player) {
    return this.corpsesIn(player.character.room).find(({ owner }) => owner !== player.character) || null;
  }

  // Take away a player's corpses that are now empty.
  tidy(player) {
    const ch = player.character;
    if (!Array.isArray(ch.corpses)) return;
    const empty = ch.corpses.filter((c) => !c.coins && !c.items.length);
    if (!empty.length) return;
    ch.corpses = ch.corpses.filter((c) => !empty.includes(c));
    for (const c of empty) {
      if (c.room === ch.room) player.send('With nothing left on it, your corpse fades away.');
    }
    if (!ch.corpses.length) this.owners.delete(ch.name.toLowerCase());
  }

  // ---------- Menhirs ----------

  // The nearest menhir in rooms walked, following exits. With no walking
  // route to any menhir, the first menhir (outside the West Gate); in a
  // world without that room, the starting room.
  nearestMenhir(from) {
    const rooms = this.game.rooms;
    const seen = new Set([from]);
    const queue = [from];
    while (queue.length) {
      const id = queue.shift();
      const room = rooms[id];
      if (!room) continue;
      if (room.menhir) return id;
      for (const next of Object.values(room.exits)) {
        if (!seen.has(next)) { seen.add(next); queue.push(next); }
      }
    }
    if (rooms[this.firstMenhir]) return this.firstMenhir;
    return this.game.startRoom;
  }

  // ---------- Dying ----------

  dies(player, killer) {
    const game = this.game;
    const ch = player.character;
    const where = ch.room;
    player.send(`${cap(the(killer.name))} strikes you down. Everything goes dark...`);
    game.toRoom(where, `${ch.name} falls to ${the(killer.name)} and dies!`, player);
    if (game.escort) game.escort.fell(player); // somebody they were taking home
    game.combat.leftFight(player);
    game.combat.disengage(player);
    ch.poison = null; // dying clears poison (design/archive/poison-draft.md)
    ch.burning = null; // and puts out burning (design/archive/burning-draft.md)
    ch.paralysis = null; // and ends paralysis and slow (design/archive/conditions-draft.md)
    delete ch.paralysisSafe;
    ch.slow = null;

    // In the grey zone death is gentler (the user's choice): you keep your
    // gear and get no experience penalty, and wake at the zone's menhir
    // (or, with none in reach, on your cot in the Hall).
    if (game.zone && game.zone.inZone(where)) return this.diesInZone(player, where);

    // Where a priest's Call back can bring you back to (call-back.js).
    ch.lastDeath = { room: where, at: this.now() };

    // In a dungeon you come back at the way in with everything you carried
    // (notes 5.6), with the same penalty and a quarter of your Hits.
    const wayIn = game.dungeons && game.dungeons.doorFor(where);
    if (wayIn) return this.diesInDungeon(player, wayIn);

    // What you carry, coins included, stays on your corpse. Carrying
    // nothing leaves no corpse (it would only lie there for ever).
    game.inventory.setUp(ch);
    if (!Array.isArray(ch.corpses)) ch.corpses = [];
    const leftBehind = ch.coins > 0 || ch.inventory.length > 0;
    if (leftBehind) {
      ch.corpses.push({ name: `the corpse of ${ch.name}`, room: where, coins: ch.coins, items: ch.inventory, diedAt: new Date(this.now()).toISOString() });
      ch.inventory = [];
      ch.coins = 0;
      this.owners.set(ch.name.toLowerCase(), { account: player.account, character: ch });
    }

    // Back at the nearest menhir with a quarter of your Hits, and half
    // experience for 30 minutes.
    ch.hits = Math.ceil(pools(ch).hits / 4);
    player.regen.hits = 0;
    ch.penaltyUntil = this.now() + PENALTY_MS;
    const menhir = this.nearestMenhir(where);
    const atMenhir = Boolean(game.rooms[menhir] && game.rooms[menhir].menhir);
    player.send([
      'You have died.',
      atMenhir
        ? 'You wake on the cold ground beside a standing stone, gasping, with a quarter of your Hits.'
        : 'You wake somewhere familiar, gasping, with a quarter of your Hits.',
      leftBehind
        ? 'Everything you carried lies on your corpse where you fell. Go back for it, or use "recover".'
        : 'You carried nothing, so nothing was left behind.',
      'For the next 30 minutes you earn half experience.',
    ].join('\n'));
    game.moveTo(player, null, null, menhir, atMenhir ? `${ch.name} stumbles away from the menhir, gasping.` : `${ch.name} arrives, gasping.`);
    game.prompt(player);
  }

  diesInDungeon(player, wayIn) {
    const game = this.game;
    const ch = player.character;
    const { name } = game.rooms[wayIn].dungeon;
    ch.hits = Math.ceil(pools(ch).hits / 4);
    player.regen.hits = 0;
    ch.penaltyUntil = this.now() + PENALTY_MS;
    player.send([
      'You have died.',
      `You wake outside ${name}, gasping, with a quarter of your Hits.`,
      'You still have everything you carried. You can go back in: type "enter". Once nobody has been inside for 5 minutes, it starts afresh.',
      'For the next 30 minutes you earn half experience.',
    ].join('\n'));
    game.moveTo(player, null, null, wayIn, `${ch.name} stumbles out of ${name}, gasping.`);
    game.prompt(player);
  }

  diesInZone(player, where) {
    const game = this.game;
    const ch = player.character;
    ch.hits = Math.ceil(pools(ch).hits / 4);
    player.regen.hits = 0;
    const menhir = this.nearestMenhir(where);
    const atMenhir = game.zone.inZone(menhir) && game.rooms[menhir].menhir;
    const to = atMenhir ? menhir : game.startRoom;
    player.send([
      'You have died.',
      atMenhir
        ? 'You wake on the cold ground beside a standing stone, gasping, with a quarter of your Hits.'
        : 'You wake on your cot in the grey hall, gasping, with a quarter of your Hits.',
      'Here, you keep everything you carried, and nothing else is lost. Out in the world, death costs more.',
    ].join('\n'));
    game.moveTo(player, null, null, to, `${ch.name} wakes with a gasp.`);
    game.prompt(player);
  }

  // ---------- The experience penalty ----------

  penaltyLeft(ch) {
    return ch.penaltyUntil ? Math.max(0, ch.penaltyUntil - this.now()) : 0;
  }

  // Experience earned while the penalty lasts is halved (rounded up).
  experience(ch, amount) {
    if (!this.penaltyLeft(ch)) return { amount, halved: false };
    return { amount: Math.ceil(amount / 2), halved: true };
  }

  // Lines for "score".
  scoreLines(ch) {
    const lines = [];
    const left = this.penaltyLeft(ch);
    if (left) lines.push(`You died recently: half experience for ${minutes(left)} more minute${minutes(left) === 1 ? '' : 's'}.`);
    for (const c of ch.corpses || []) {
      const room = this.game.rooms[c.room];
      lines.push(`Your corpse lies in ${room ? room.name : 'a place that is gone'}.`);
    }
    return lines;
  }

  // ---------- recover ----------

  recover(player) {
    const game = this.game;
    const ch = player.character;
    const corpses = ch.corpses || [];
    const to = game.rooms[this.recoverRoom] ? this.recoverRoom : game.startRoom;
    const toName = game.rooms[to].name;
    if (!corpses.length) return player.send('You have no corpse to recover.');
    if (corpses.every((c) => c.room === to)) return player.send(`Your corpse is already in ${toName}.`);
    const since = ch.recoveredAt ? this.now() - ch.recoveredAt : Infinity;
    if (since < RECOVER_EVERY_MS) {
      const wait = minutes(RECOVER_EVERY_MS - since);
      return player.send(`You can only recover your corpse once an hour. Try again in ${wait} minute${wait === 1 ? '' : 's'}.`);
    }
    for (const c of corpses) {
      if (c.room === to) continue;
      game.toRoom(c.room, `${cap(c.name)} fades away.`, c.room === ch.room ? player : null);
      c.room = to;
    }
    game.toRoom(to, `${cap(corpses[0].name)} appears.`, player);
    ch.recoveredAt = this.now();
    game.save(player);
    return player.send(`Your corpse is carried to ${toName}. Go there and "loot" it.`);
  }

  // After the area files reload: a corpse in a room that no longer exists
  // moves to West Square.
  roomsReplaced() {
    const game = this.game;
    const to = game.rooms[this.recoverRoom] ? this.recoverRoom : game.startRoom;
    for (const { account, character } of this.owners.values()) {
      let moved = false;
      for (const c of character.corpses || []) if (!game.rooms[c.room]) { c.room = to; moved = true; }
      if (moved) game.accounts.save(account);
    }
  }
}

module.exports = { Death, PENALTY_MS, RECOVER_EVERY_MS };
