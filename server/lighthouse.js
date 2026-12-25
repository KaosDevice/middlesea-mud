// The lighthouse: a door only players of a level can force, and a claim
// on what's behind it (the user's request and picks, 4 December 2026;
// notes 6.5, "The lighthouse adventures"; design/archive/lighthouse-draft.md).
// Written for any room with a "door:" line and the "adventure:" blocks
// behind it; first used by the broken lighthouse on the Fallen Coast.
//
// - Under the door's level: "The door is barricaded from the inside."
// - The first player of the level to go in (the claim) rolls one of the
//   door's adventures, each as likely. Everyone of the level standing in
//   the room goes in with them; they are the claim list. Only they can go
//   in and out until the reset; anyone else is told it's barricaded.
// - The reset: 30 minutes after the claim (a warning at 28), once no fight
//   is running inside. Everyone inside is put out in the door's room, with
//   anything lying inside; the monsters go; the rooms read as built again.
// - Monsters from inside don't follow anyone out. GMs always get in;
//   invisible GMs claim nothing. A server restart ends every claim.
const { isReady, effectiveStats } = require('./characters');
const { roomsBehind } = require('./areas');
const R = require('./combat-rules');

const STAY = 30 * 60; // seconds from the claim to the reset (the user's pick after measuring)
const WARN = 28 * 60; // the warning (Claude's addition, approved with the draft)
const BARRED = 'The door is barricaded from the inside.'; // the user's words
const WARNING = 'Somewhere below, the stones groan. The tower won\'t stand much longer.';
const SHUDDER = 'The tower shudders. Dust pours from the ceiling, and you stumble out onto the headland as the door slams behind you.';
// Adventure 3, the rotten door (design/archive/lighthouse-undead-draft.md): "bash
// door" or "break door", one try every 3 seconds, 40% + 5% a point of
// Strength bonus, never under 20% or over 90% (the user's pick and Claude's
// approved additions).
const ROTTEN = 'The door won\'t give: something heavy is piled against it inside. But the oak is soft and black with rot. You could break it down: type "bash door".';
const BASH_WAIT = 3;
const bashChance = (str) => Math.min(90, Math.max(20, 40 + 5 * R.statBonus(str)));

class Lighthouse {
  // rng: its own dice (the roll, which monsters, their levels), so a test
  // that scripts the fight dice isn't shifted.
  constructor(game, rng) {
    this.game = game;
    this.rng = rng;
    this.claims = new Map(); // door room -> { adventure, names, at, warned }
    this.behindCache = { rooms: null, map: new Map() };
  }

  get combat() { return this.game.combat; }

  // The rooms behind a door, worked out once for each set of rooms.
  behind(doorRoomId) {
    if (this.behindCache.rooms !== this.game.rooms) this.behindCache = { rooms: this.game.rooms, map: new Map() };
    const map = this.behindCache.map;
    if (!map.has(doorRoomId)) map.set(doorRoomId, roomsBehind(this.game.rooms, doorRoomId));
    return map.get(doorRoomId);
  }

  // The door room a room lies behind, if any.
  doorFor(roomId) {
    for (const room of Object.values(this.game.rooms)) {
      if (room.door && this.behind(room.id).has(roomId)) return room.id;
    }
    return null;
  }

  isDoor(roomId, dir) {
    const room = this.game.rooms[roomId];
    return Boolean(room && room.door && room.door.dir === dir);
  }

  gm(player) { return Boolean(player.account && player.account.gm); }

  // On the claim list (or a GM): may go in and out as normal.
  allowed(player, doorRoomId) {
    if (this.gm(player)) return true;
    const claim = this.claims.get(doorRoomId);
    return Boolean(claim && claim.names.has(player.character.name.toLowerCase()));
  }

  // For fleeing and sneaking: a reason the door stops you, or null. Only
  // the claim list (and GMs) pass; nobody forces the door on the run.
  blocked(player, dir) {
    const here = player.character.room;
    if (!this.isDoor(here, dir) || this.game.invisible(player) || this.allowed(player, here)) return null;
    const room = this.game.rooms[here];
    if (this.claims.has(here) || (player.character.level || 1) < room.door.level) return BARRED;
    return 'The door is wedged shut. Force it open: type "enter".';
  }

  // Walking through a door (from game.move; invisible GMs never get here).
  // Returns true if it dealt with the move.
  enter(player, dir) {
    const here = player.character.room;
    if (!this.isDoor(here, dir)) return false;
    const room = this.game.rooms[here];
    const claim = this.claims.get(here);
    if (claim) {
      // A rotten door (adventure 3): it has to be broken down first.
      if (claim.rotten && !this.game.invisible(player) && (this.gm(player) || (player.character.level || 1) >= room.door.level)) {
        player.send(ROTTEN);
        return true;
      }
      if (this.allowed(player, here)) return false; // in and out as normal
      player.send(BARRED);
      return true;
    }
    if (!this.gm(player) && (player.character.level || 1) < room.door.level) {
      player.send(BARRED);
      return true;
    }
    this.claim(player, dir);
    return true;
  }

  // Can this player go in with the one forcing the door?
  joins(p, doorRoom) {
    return isReady(p.character) && !this.game.invisible(p) && !this.combat.inFight(p)
      && (this.gm(p) || (p.character.level || 1) >= doorRoom.door.level);
  }

  // The first one through: everyone of the level here goes in together
  // (only their group, if they have one).
  claim(player, dir) {
    const game = this.game;
    const here = player.character.room;
    const room = game.rooms[here];
    const others = game.inRoom(here, player).filter((p) => this.joins(p, room) && game.groups.goesWith(player, p));
    const left = game.inRoom(here, player).filter((p) => !others.includes(p));
    const name = player.character.name;
    const claim = this.start(here, [player, ...others].map((p) => p.character.name));
    if (claim.rotten) {
      // Adventure 3: the door won't give, but it's rotten. Nobody goes in
      // until it's broken; the claim list is made then.
      player.send(ROTTEN);
      if (!player.hidden) game.toRoom(here, `${name} puts a shoulder to the door, but it won't give.`, player);
      return;
    }
    player.send(others.length ? 'You put your shoulder to the door and it gives. The others go in with you.' : 'You put your shoulder to the door and it gives.');
    for (const p of others) p.send(`${name} forces the door, and you follow them inside.`);
    if (!player.hidden) for (const p of left) p.send(`${name} forces the door and goes inside, but it slams shut behind them.`);
    for (const p of [player, ...others]) {
      game.stealth.reveal(p, 'You step out of hiding.');
      if (game.players.get(p.character.name.toLowerCase()) === p && p.character.room === here) game.moveTo(p, dir, null);
    }
  }

  // Start a claim: roll the adventure (or take the one given; false for
  // none, an empty tower, for tests), put in its monsters, note the time.
  start(doorRoomId, names, adventureId) {
    const door = this.game.rooms[doorRoomId].door;
    let adventure = null;
    if (adventureId !== false && door.adventures.length) {
      adventure = adventureId ? door.adventures.find((a) => a.id === adventureId)
        : door.adventures[this.rng.range(0, door.adventures.length - 1)];
    }
    const rotten = Boolean(adventure && adventure.rotten);
    const claim = { adventure, names: new Set(rotten ? [] : names.map((n) => n.toLowerCase())), at: this.combat.now, warned: false, rotten };
    this.claims.set(doorRoomId, claim);
    if (adventure && !rotten) this.spawnAll(doorRoomId, adventure);
    // Somebody to free and take home (adventure 2, the cast-outs).
    if (adventure && adventure.captive) this.game.escort.start(doorRoomId, adventure.captive, claim.names);
    return claim;
  }

  spawnAll(doorRoomId, adventure) {
    for (const group of adventure.monsters) this.spawnGroup(doorRoomId, group);
  }

  // "bash door" or "break door" (adventure 3): is the word the door here?
  isDoorWord(player, word) {
    const room = this.game.rooms[player.character.room];
    return Boolean(room && room.door && /^(the\s+)?([a-z-]+\s+)?door$/i.test(String(word || '').trim()));
  }

  // "bash door" / "break door": a Strength roll to break a rotten door, one
  // try every few seconds (the user's pick, "bash/break door, retry").
  bash(player) {
    const game = this.game;
    const ch = player.character;
    const here = ch.room;
    const room = game.rooms[here];
    const claim = this.claims.get(here);
    if (!this.gm(player) && (ch.level || 1) < room.door.level) return player.send(BARRED);
    if (!claim) return player.send('The door is wedged shut from the other side. Force it open: type "enter".');
    if (!claim.rotten) return player.send(this.allowed(player, here) ? 'The door is already broken. Type "enter" to go in.' : BARRED);
    if (this.combat.inFight(player)) return player.send('Not while you\'re fighting!');
    const now = this.combat.now;
    if (player.bashAt !== undefined && now - player.bashAt < BASH_WAIT) return player.send('You\'re still catching your breath.');
    player.bashAt = now;
    game.stealth.reveal(player, 'You step out of hiding.');
    if (!this.rng.pct(bashChance(effectiveStats(ch).str))) {
      player.send('You throw your weight against the door. The planks groan but hold.');
      game.toRoom(here, `${ch.name} throws their weight against the door. It groans but holds.`, player);
      return undefined;
    }
    this.breakDoor(player);
    return undefined;
  }

  // The rotten door gives: everyone of the level here goes in, the undead
  // wake, and one on the ground floor comes for you at once.
  breakDoor(player) {
    const game = this.game;
    const here = player.character.room;
    const room = game.rooms[here];
    const claim = this.claims.get(here);
    const others = game.inRoom(here, player).filter((p) => this.joins(p, room) && game.groups.goesWith(player, p));
    const left = game.inRoom(here, player).filter((p) => !others.includes(p));
    const name = player.character.name;
    claim.rotten = false;
    claim.names = new Set([player, ...others].map((p) => p.character.name.toLowerCase()));
    this.spawnAll(here, claim.adventure);
    // Woken: one on the first floor in faces you, armed or not (Claude's
    // addition, approved with the draft).
    const first = room.exits[room.door.dir];
    const waking = [...this.combat.monsters].filter((m) => m.tower === here && m.room === first && !m.waitsFor);
    if (waking.length && !waking.some((m) => m.flags.includes('aggressive'))) waking[0].flags = [...waking[0].flags, 'aggressive'];
    player.send('With a crack of rotten wood the door bursts inward. Something shuffles in the dark beyond.');
    for (const p of others) p.send(`${name} smashes the door in, and you follow them inside.`);
    for (const p of left) p.send(`${name} smashes the door in and goes inside, but something heaves the broken boards back across the doorway behind them.`);
    for (const p of [player, ...others]) {
      game.stealth.reveal(p, 'You step out of hiding.');
      if (game.players.get(p.character.name.toLowerCase()) === p && p.character.room === here) game.moveTo(p, room.door.dir, null);
    }
  }

  // One "monsters:" line of an adventure.
  spawnGroup(doorRoomId, group) {
    const templates = this.combat.templates;
    const tag = (m) => { m.tower = doorRoomId; };
    if (group.fixed) {
      let before = [];
      for (const { id, then } of group.fixed) {
        const m = this.combat.spawn(id, group.room, null, { tag: (x) => { tag(x); if (then) x.waitsFor = before; } });
        before = [...before, m];
      }
      return;
    }
    // As on the shore: at most one that attacks on sight.
    const clawed = (id) => templates[id].flags.includes('aggressive');
    const kinds = [];
    for (let i = 0; i < group.count; i++) {
      const armed = group.pool.filter((id) => !clawed(id));
      const pool = kinds.some(clawed) && armed.length ? armed : group.pool;
      kinds.push(pool[this.rng.range(0, pool.length - 1)]);
    }
    for (const id of kinds) this.combat.spawn(id, group.room, null, { level: this.rng.range(group.min, group.max), tag });
  }

  // What a room behind a claimed door reads as now, or null for its own.
  text(roomId) {
    const door = this.doorFor(roomId);
    const claim = door && this.claims.get(door);
    if (claim && claim.adventure && claim.adventure.texts[roomId]) return claim.adventure.texts[roomId];
    return this.doorRoomText(roomId);
  }

  // The door's own room while an adventure runs ("outside:"), or null.
  doorRoomText(roomId) {
    const claim = this.claims.get(roomId);
    const a = claim && claim.adventure;
    const o = a && (claim.rotten ? a.rotten.outside : a.outside);
    return o ? this.game.rooms[roomId].description.replace(o.from, o.to) : null;
  }

  // "look <word>" at something an adventure puts in a room ("detail:", the
  // drowned keeper's logbook), while it runs; null if nothing.
  lookDetail(player, word) {
    const roomId = player.character.room;
    const door = this.doorFor(roomId);
    const claim = door && this.claims.get(door);
    if (!claim || claim.rotten || !claim.adventure) return null;
    const w = String(word || '').trim().toLowerCase().replace(/^the\s+/, '');
    const d = (claim.adventure.details || []).find((x) => x.room === roomId && x.words.includes(w));
    return d ? d.text : null;
  }

  // "look door" in a room with a door.
  lookDoor(player, word) {
    const room = this.game.rooms[player.character.room];
    if (!room || !room.door || !/^(the\s+)?([a-z-]+\s+)?door$/i.test(String(word || '').trim())) return null;
    const claim = this.claims.get(room.id);
    if (claim && claim.rotten) return claim.adventure.rotten.look;
    return (claim && claim.adventure && claim.adventure.look) || room.door.look;
  }

  // A monster from behind a door doesn't follow anyone out through it.
  staysIn(m, fromRoom, toRoom) {
    if (!m.tower) return false;
    return this.behind(m.tower).has(fromRoom) && !this.behind(m.tower).has(toRoom);
  }

  // Players in the rooms behind a door.
  playersInside(doorRoomId) {
    const inside = this.behind(doorRoomId);
    return [...this.game.players.values()].filter((p) => inside.has(p.character.room));
  }

  // Is a fight running behind the door?
  fighting(doorRoomId) {
    const inside = this.behind(doorRoomId);
    if (this.playersInside(doorRoomId).some((p) => this.combat.inFight(p))) return true;
    return [...this.combat.monsters].some((m) => (m.tower === doorRoomId || inside.has(m.room)) && this.combat.busy(m));
  }

  tick() {
    const now = this.combat.now;
    for (const [door, claim] of [...this.claims]) {
      if (!this.game.rooms[door] || !this.game.rooms[door].door) { this.claims.delete(door); continue; } // gone after a reload
      if (!claim.warned && now - claim.at >= WARN) {
        claim.warned = true;
        for (const p of this.playersInside(door)) p.send(WARNING);
      }
      if (now - claim.at >= STAY && !this.fighting(door)) this.reset(door);
    }
  }

  // Back to base: the monsters go, anything lying inside and everyone
  // inside is put out in the door's room, and the rooms read as built.
  reset(doorRoomId) {
    const game = this.game;
    const inside = this.behind(doorRoomId);
    for (const m of [...this.combat.monsters]) {
      if (m.tower === doorRoomId || inside.has(m.room) || (m.away && inside.has(m.away.room))) this.combat.monsters.delete(m);
    }
    // Nothing is lost (Claude's addition): items, monsters' corpses and
    // players' corpses are moved out.
    const floor = game.inventory.floor;
    const corpses = this.combat.corpses;
    for (const id of inside) {
      if (floor.has(id)) { floor.set(doorRoomId, [...(floor.get(doorRoomId) || []), ...floor.get(id)]); floor.delete(id); }
      if (corpses.has(id)) { corpses.set(doorRoomId, [...(corpses.get(doorRoomId) || []), ...corpses.get(id)]); corpses.delete(id); }
    }
    for (const { account, character } of game.death.owners.values()) {
      let moved = false;
      for (const c of character.corpses || []) if (inside.has(c.room)) { c.room = doorRoomId; moved = true; }
      if (moved) game.accounts.save(account);
    }
    this.claims.delete(doorRoomId);
    this.game.escort.reset(doorRoomId, inside);
    for (const p of this.playersInside(doorRoomId)) {
      p.send(SHUDDER);
      game.moveTo(p, null, null, doorRoomId);
    }
  }

  // Logging in behind a door with no claim of yours (after a reset or a
  // restart): you wake outside it.
  arrival(character) {
    const door = this.doorFor(character.room);
    if (!door) return character.room;
    const claim = this.claims.get(door);
    return claim && claim.names.has(character.name.toLowerCase()) ? character.room : door;
  }

  // For the GM screen and tests: each claimed door and its time left.
  where() {
    return [...this.claims].map(([door, claim]) => ({
      door,
      adventure: claim.adventure ? claim.adventure.id : null,
      names: [...claim.names],
      left: Math.max(0, Math.round(claim.at + STAY - this.combat.now)),
    }));
  }
}

module.exports = { Lighthouse, STAY, WARN, BARRED, WARNING, SHUDDER, ROTTEN, BASH_WAIT, bashChance };
