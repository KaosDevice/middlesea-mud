// Dungeons for one to four players, or more where the area file says so
// ("| up to 10", the dragon's lair; design/archive/dragon-draft.md) (the user's request, 22 December 2026;
// notes 7.17; design/archive/hill-fort-draft.md, section 4, approved "Build it").
// Any room with a "dungeon:" line is a way in; everything behind that exit
// is the dungeon.
//
// - "enter" takes in everyone of the level standing there, up to 4. With
//   more than that, or to choose: "enter Anna, Bram", or "enter alone".
// - It is theirs until they have finished: nobody else gets in, and there is
//   no time limit. It resets 5 minutes after the last of them leaves, so
//   they can go back in after a death or a lost connection. A group that
//   types nothing for 15 minutes, outside a fight, is put out.
// - Its monsters are made when they go in, to fit how many went in ("each:"
//   rooms and "lair:" monsters with "fits:"), and don't come back.
// - One that "matches 15-20" also fits their level: its monsters are written
//   for the lowest, and go up by one for each level of the group's average
//   (rounded up) above that. A higher group finds the highest.
// - A "wayout:" is a way out and never in, open once its monster is dead
//   (the smugglers' ladder; design/archive/sewer-draft.md).
// - An hour between fresh visits, for each character.
// - Die inside and you come back at the way in with everything you carried,
//   and the usual experience penalty (notes 5.6; death.js).
//
// Claims and visits are in memory only: a server restart ends them both, so
// nobody waits an hour because the server stopped. GMs always get in and
// never wait; invisible GMs claim nothing. The lighthouse (lighthouse.js)
// has its own, older rules.
const { isReady } = require('./characters');
const { roomsBehind, leavesWord } = require('./areas');

const MOST = 4; // players in one dungeon, unless it says otherwise
const EMPTY = 5 * 60; // seconds with nobody inside, then it resets
const IDLE_MS = 15 * 60 * 1000; // a group that types nothing for this long is put out
const BETWEEN_MS = 60 * 60 * 1000; // between fresh visits, for each character

const keyOf = (player) => player.character.name.toLowerCase();
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]);

class Dungeons {
  // rng: its own dice (which monsters, and their levels).
  constructor(game, rng) {
    this.game = game;
    this.rng = rng;
    this.claims = new Map(); // way in -> { names, size, emptySince, dead }
    this.visits = new Map(); // "way in|name" -> when they last went in fresh (ms)
    this.cache = { rooms: null, map: new Map() };
  }

  get combat() { return this.game.combat; }

  now() { return this.game.clock().getTime(); }

  // The rooms inside, worked out once for each set of rooms.
  inside(doorId) {
    const { rooms } = this.game;
    if (this.cache.rooms !== rooms) this.cache = { rooms, map: new Map() };
    const { map } = this.cache;
    if (!map.has(doorId)) map.set(doorId, roomsBehind(rooms, doorId, (rooms[doorId] || {}).dungeon));
    return map.get(doorId);
  }

  // The way in of the dungeon a room belongs to, or null.
  doorFor(roomId) {
    for (const room of Object.values(this.game.rooms)) {
      if (room.dungeon && this.inside(room.id).has(roomId)) return room.id;
    }
    return null;
  }

  at(roomId, dir) {
    const d = (this.game.rooms[roomId] || {}).dungeon;
    return d && d.dir === dir ? d : null;
  }

  gm(player) { return Boolean(player.account && player.account.gm); }

  member(player, doorId) {
    const claim = this.claims.get(doorId);
    return Boolean(claim && claim.names.has(keyOf(player)));
  }

  // May this player be in this room? (Call back must not bring someone into
  // a visit that isn't theirs.)
  mayBeIn(player, roomId) {
    const door = this.doorFor(roomId);
    return !door || this.gm(player) || this.member(player, door);
  }

  // How long before they may go in fresh again, in ms.
  wait(player, doorId) {
    if (this.gm(player)) return 0;
    const last = this.visits.get(`${doorId}|${keyOf(player)}`);
    return last === undefined ? 0 : Math.max(0, last + BETWEEN_MS - this.now());
  }

  // Why the way in is shut to them while others are inside, or before their
  // time: a line, or null.
  shut(player, doorId) {
    const d = this.game.rooms[doorId].dungeon;
    if (this.gm(player) || this.member(player, doorId)) return null;
    if (this.claims.has(doorId)) return `Others are in ${d.name} now. Nobody else gets in until they've finished.`;
    if ((player.character.level || 1) < d.level) return `${cap(d.name)} is too dangerous for you yet. Come back at level ${d.level}.`;
    const ms = this.wait(player, doorId);
    if (ms) {
      const n = Math.ceil(ms / 60000);
      return `You were in ${d.name} less than an hour ago. You can go in again in ${n} minute${n === 1 ? '' : 's'}.`;
    }
    return null;
  }

  // For fleeing and sneaking: only a visit already begun can be walked into.
  blocked(player, dir) {
    const here = player.character.room;
    if (!this.at(here, dir) || this.game.invisible(player) || this.member(player, here)) return null;
    if (this.gm(player) && this.claims.has(here)) return null;
    return this.shut(player, here) || 'Not on the run: type "enter" to go in.';
  }

  // Can this player go in with the others?
  ready(p, doorId) {
    return isReady(p.character) && !this.game.invisible(p) && !this.combat.inFight(p) && !this.shut(p, doorId);
  }

  // Walking in (from game.move; invisible GMs never get here). words: what
  // came after "enter". Returns true if it dealt with the move.
  enter(player, dir, words = '') {
    const { game } = this;
    const here = player.character.room;
    const d = this.at(here, dir);
    if (!d) return false;
    if (this.member(player, here) || (this.gm(player) && this.claims.has(here))) return false; // in and out as normal
    const most = d.most || MOST;
    const no = this.shut(player, here);
    if (no) { player.send(no); return true; }

    const w = String(words || '').trim();
    let others;
    if (/^alone$/i.test(w)) others = [];
    else if (w) {
      others = [];
      for (const name of w.split(/\s*,\s*|\s+and\s+|\s+/i).filter((x) => x && !/^and$/i.test(x))) {
        const p = game.inRoom(here).find((o) => keyOf(o) === name.toLowerCase());
        if (p === player) continue;
        if (!p || game.unseen(p)) { player.send(`You don't see "${name}" here.`); return true; }
        if (!this.ready(p, here)) { player.send(this.combat.inFight(p) ? `${p.character.name} is fighting.` : `${p.character.name} can't go in yet.`); return true; }
        if (!others.includes(p)) others.push(p);
      }
      if (others.length > most - 1) { player.send(`At most ${most} of you can go in, you included.`); return true; }
    } else {
      // Your group, if you have one; otherwise everyone here.
      others = game.inRoom(here, player).filter((p) => this.ready(p, here) && game.groups.goesWith(player, p));
      if (others.length > most - 1) {
        player.send(`There are more than ${most} of ${game.groups.of(player) ? 'your group' : 'you'} here, and at most ${most} can go in. Say who goes with you: "enter <name>, <name>", or "enter alone".`);
        return true;
      }
    }
    this.begin(player, others, dir, d);
    return true;
  }

  begin(player, others, dir, d) {
    const { game } = this;
    const here = player.character.room;
    const team = [player, ...others];
    const { name } = player.character;
    const left = game.inRoom(here, player).filter((p) => !others.includes(p));
    this.start(here, team.map((p) => p.character.name));
    player.send(others.length ? `You lead the way into ${d.name}, with ${list(others.map((p) => p.character.name))}.` : `You go into ${d.name} alone.`);
    for (const p of others) p.send(`${name} leads the way into ${d.name}, and you go in together.`);
    for (const p of left) p.send(`${name} goes into ${d.name}${others.length ? ` with ${list(others.map((o) => o.character.name))}` : ''}.`);
    for (const p of team) {
      game.stealth.reveal(p, 'You step out of hiding.');
      if (game.players.get(keyOf(p)) === p && p.character.room === here) game.moveTo(p, dir, null);
    }
  }

  // Start a visit: who, how many, and the monsters to fit them.
  start(doorId, names) {
    const { most, matches } = this.game.rooms[doorId].dungeon;
    const up = matches ? this.levelFor(names, matches) - matches.min : 0;
    const ease = 1 - (((matches && matches.eases) || 0) * ((matches ? matches.min + up : 0) % 5)) / 100;
    const claim = { names: new Set(names.map((n) => n.toLowerCase())), size: Math.min(most || MOST, names.length), emptySince: this.combat.now, dead: new Set() };
    this.claims.set(doorId, claim);
    for (const n of claim.names) this.visits.set(`${doorId}|${n}`, this.now());
    const inside = this.inside(doorId);
    const { templates } = this.combat;
    const tag = (m) => { m.dungeon = doorId; };
    const at = claim.size - 1;
    for (const t of Object.values(templates)) {
      if (!t.lair || !inside.has(t.lair)) continue;
      const f = t.fits || {};
      this.combat.spawn(t.id, t.lair, null, {
        tag, level: (f.levels ? f.levels[at] : t.level) + up, kind: f.kinds ? f.kinds[at] : t.kind,
        hitsPct: (f.hits ? f.hits[at] : 100) * ease, damagePct: f.damage ? f.damage[at] : 100,
      });
    }
    for (const id of inside) {
      const { each } = this.game.rooms[id];
      if (!each) continue;
      for (let i = 0; i < claim.size; i++) {
        const kind = each.monsters[this.rng.range(0, each.monsters.length - 1)];
        this.combat.spawn(kind, id, null, { tag, level: this.rng.range(each.min, each.max) + up });
      }
    }
    return claim;
  }

  // The level a dungeon that "matches" is made for: the group's average,
  // rounded up, kept to what it matches.
  levelFor(names, { min, max }) {
    const levels = names.map((n) => this.game.players.get(n.toLowerCase())).filter(Boolean).map((p) => p.character.level || 1);
    if (!levels.length) return min;
    return Math.max(min, Math.min(max, Math.ceil(levels.reduce((a, b) => a + b, 0) / levels.length)));
  }

  // The way out of this room ("wayout:") if it's open to them now, or null.
  wayOut(player, dir = null) {
    const { wayout } = this.game.rooms[player.character.room] || {};
    if (!wayout || (dir && wayout.dir !== dir)) return null;
    return this.gm(player) || this.fallen(player.character.room, wayout.after) ? wayout : null;
  }

  // Trying a way out. Returns true if there is one that way, open or not.
  leave(player, dir) {
    const { game } = this;
    const { wayout } = game.rooms[player.character.room];
    if (!wayout || wayout.dir !== dir) return false;
    if (game.combat.inFight(player)) player.send('You\'re fighting! Use "flee" to get away.');
    else if (!this.wayOut(player, dir)) player.send(wayout.shut);
    else {
      game.stealth.reveal(player, 'You step out of hiding.');
      game.moveTo(player, dir, `${player.character.name} ${leavesWord(dir)}.`, wayout.to);
    }
    return true;
  }

  // The others in the room that fight alongside this one.
  mates(m) {
    if (!m.dungeon) return [];
    return this.combat.monstersIn(m.room).filter((o) => o !== m && o.dungeon === m.dungeon);
  }

  // When a group is roused, each of the others goes for whichever of the
  // visitors in the room has the fewest on them (as the fights were measured).
  victimFor(m, player) {
    const here = this.game.inRoom(m.room).filter((p) => p === player || (isReady(p.character) && !this.game.unseen(p) && this.member(p, m.dungeon)));
    const on = (p) => [...this.combat.monsters].filter((o) => o.target === p).length;
    return here.reduce((best, p) => (on(p) < on(best) ? p : best), player);
  }

  // A monster that bars a way ("bars:", Tovik at the gate): its words, or
  // null. Someone hidden can slip by.
  barred(player, dir) {
    if (player.hidden) return null;
    const { templates } = this.combat;
    const m = this.combat.monstersIn(player.character.room).find((o) => o.dungeon && ((templates[o.template] || {}).bars || {}).dir === dir);
    return m ? templates[m.template].bars.text : null;
  }

  // Has this one been killed in the visit going on in this room's dungeon?
  // (Olen goes home once Grell is dead.)
  fallen(roomId, template) {
    // At the way in too: Tuuli goes home once Prefect Shu is beaten.
    const claim = this.claims.get(this.doorFor(roomId) || roomId);
    return Boolean(claim && claim.dead.has(template));
  }

  // ---------- A pen ("pen:"; the mastodon's calf, design/archive/park-draft.md) ----------

  // Has it been let out, or has its mother come for it herself?
  penEmpty(roomId) {
    const { pen } = this.game.rooms[roomId];
    const claim = this.claims.get(this.doorFor(roomId));
    return Boolean(claim && (claim.penOpen || claim.dead.has(pen.mother)));
  }

  // "open pen": the young one goes, and its mother leaves whatever she's doing.
  openPen(player, rest) {
    const { game } = this;
    const { room } = player.character;
    const { pen } = game.rooms[room];
    const word = String(rest || '').trim().toLowerCase().replace(/^(the|a)\s+/, '');
    if (!word) return player.send('Open what?');
    if (!pen || !['pen', 'gate', 'calf', 'bar', 'calf pen', 'pen gate'].includes(word)) return player.send(`You can't open "${rest}".`);
    if (this.combat.inFight(player)) return player.send('You\'re busy fighting!');
    if (this.penEmpty(room)) return player.send(pen.empty);
    const claim = this.claims.get(this.doorFor(room));
    if (!claim) return player.send(pen.shut);
    if (this.combat.monstersIn(room).some((m) => m.template === pen.guard)) return player.send(pen.shut);
    game.stealth.reveal(player, 'You step out of hiding.');
    claim.penOpen = true;
    player.send(pen.opens);
    game.toRoom(room, `${player.character.name} opens the pen.`, player);
    for (const m of [...this.combat.monsters]) {
      if (m.template !== pen.mother || m.dungeon !== this.doorFor(room)) continue;
      this.combat.monsters.delete(m);
      this.combat.leavesFights(m);
    }
    for (const p of game.players.values()) if (this.inside(this.doorFor(room)).has(p.character.room) && isReady(p.character)) p.send(pen.heard);
    return undefined;
  }

  died(m) {
    const claim = m.dungeon && this.claims.get(m.dungeon);
    if (claim) claim.dead.add(m.template);
  }

  // Nothing follows anyone out of a dungeon.
  staysIn(m, fromRoom, toRoom) {
    return Boolean(m.dungeon) && this.inside(m.dungeon).has(fromRoom) && !this.inside(m.dungeon).has(toRoom);
  }

  // A line for "look" at the way in.
  describeRoom(player, roomId) {
    const { pen } = this.game.rooms[roomId] || {};
    if (pen) return [this.penEmpty(roomId) ? pen.empty : pen.here];
    const d = (this.game.rooms[roomId] || {}).dungeon;
    const out = this.wayOut(player);
    if (out) return [`${out.open} (Type "${out.dir}" to leave that way. You can't come back in by it.)`];
    if (!d) return [];
    if (this.member(player, roomId)) return [`You can still go back into ${d.name}: type "enter".`];
    if (this.claims.has(roomId)) return [`Others are in ${d.name} now.`];
    return [`This is the way into ${d.name}, for 1 to ${d.most || MOST} players of level ${d.level} or more.${d.matches ? ` What's inside matches your group's level, from ${d.matches.min} to ${d.matches.max}.` : ''} Type "enter" to go in with ${this.game.groups.of(player) ? 'those of your group who are here' : 'everyone here'}, "enter <name>, <name>" to choose who, or "enter alone".`];
  }

  // The visitors who are inside now.
  visitors(doorId) {
    const inside = this.inside(doorId);
    return [...this.game.players.values()].filter((p) => inside.has(p.character.room) && this.member(p, doorId));
  }

  tick() {
    for (const [doorId, claim] of [...this.claims]) {
      if (!(this.game.rooms[doorId] || {}).dungeon) { // gone after a reload
        for (const m of [...this.combat.monsters]) if (m.dungeon === doorId) this.combat.monsters.delete(m);
        this.claims.delete(doorId);
        continue;
      }
      const here = this.visitors(doorId);
      if (here.length) {
        claim.emptySince = this.combat.now;
        const asleep = here.every((p) => !this.combat.inFight(p) && this.now() - p.lastCommand >= IDLE_MS);
        if (!asleep) continue;
        for (const p of here) {
          p.send('After standing about for so long, you go back outside.');
          this.game.moveTo(p, null, null, doorId);
        }
      } else if (this.combat.now - claim.emptySince >= EMPTY) this.reset(doorId);
    }
  }

  // The visit is over: its monsters go, and anything (or anyone) left inside
  // is put out at the way in, so nothing is lost.
  reset(doorId) {
    const { game } = this;
    const inside = this.inside(doorId);
    this.claims.delete(doorId);
    for (const p of [...game.players.values()]) {
      if (!inside.has(p.character.room) || game.invisible(p)) continue;
      game.combat.disengage(p);
      p.send(`The visit to ${game.rooms[doorId].dungeon.name} is over, and you are outside again.`);
      game.moveTo(p, null, null, doorId);
    }
    for (const m of [...this.combat.monsters]) if (m.dungeon === doorId || inside.has(m.room)) this.combat.monsters.delete(m);
    const { floor } = game.inventory;
    const { corpses } = this.combat;
    for (const lying of [floor, corpses]) {
      for (const id of inside) {
        if (!lying.has(id)) continue;
        lying.set(doorId, [...(lying.get(doorId) || []), ...lying.get(id)]);
        lying.delete(id);
      }
    }
    for (const { account, character } of game.death.owners.values()) {
      let moved = false;
      for (const c of character.corpses || []) if (inside.has(c.room)) { c.room = doorId; moved = true; }
      if (moved) game.accounts.save(account);
    }
  }

  // Logging in inside a dungeon whose visit isn't yours (after a reset or a
  // restart): you wake at the way in.
  arrival(character) {
    const door = this.doorFor(character.room);
    if (!door) return character.room;
    const claim = this.claims.get(door);
    return claim && claim.names.has(character.name.toLowerCase()) ? character.room : door;
  }
}

module.exports = { Dungeons, MOST, EMPTY, IDLE_MS, BETWEEN_MS };
