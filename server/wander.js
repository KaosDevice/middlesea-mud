// Wandering monsters: creatures that come and go in a room with a
// "wanders:" line (the user's request and picks, 3 December 2026; notes
// 6.5, design/archive/scaled-ones-draft.md). First used by the scaled ones on the
// Fallen Coast's shore.
//
// - A room with nobody in it rolls nothing. When a player walks in, and
//   every 2 minutes while one stays, a room with none of its wanderers in
//   it rolls 25%.
// - A group is 1 (60%), 2 (30%) or 3 (10%), each picked at random from the
//   room's list, with at most one that attacks on sight (the user's pick,
//   "At most one clawed per group").
// - Their level: the highest-level player in the room, minus 1 for each
//   extra monster, then 1 up or down at random, kept within the room's
//   levels.
// - Each stays 15 minutes, then leaves. If its time runs out in a fight,
//   it finishes the fight first.
// - Invisible GMs roll nothing and don't count. Hidden players still roll
//   (the ones that attack on sight don't see them).
const { isReady } = require('./characters');

const CHANCE = 25; // percent, each roll
const ROLL_EVERY = 120; // seconds between rolls while someone stays
const STAY = 15 * 60; // seconds before a wanderer leaves
const COUNT_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const the = (name) => name.replace(/^(a|an)\s+/i, 'the ');
const list = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

// Fill in a monster's "arrives:" or "leaves:" words (server/areas.js lists
// the words in braces). lines: { one, more } or null. names: the monsters'
// names, one or more. ways: { from, to }.
function fillLine(lines, names, ways = {}, fallback = { one: '{Name} arrives.', more: '{Count} creatures arrive: {list}.' }) {
  const set = lines || fallback;
  const text = names.length > 1 ? (set.more || fallback.more) : set.one;
  const count = COUNT_WORDS[names.length] || String(names.length);
  const words = {
    Name: cap(names[0]), name: names[0], The: cap(the(names[0])), the: the(names[0]),
    Count: cap(count), count, list: list(names), from: ways.from || 'somewhere', to: ways.to || 'away',
  };
  return text.replace(/\{(Name|name|The|the|Count|count|list|from|to)\}/g, (all, w) => words[w]);
}

class Wander {
  // rng: its own dice, so a test that scripts the fight dice isn't shifted.
  constructor(game, rng) {
    this.game = game;
    this.rng = rng;
    this.nextRoll = new Map(); // room -> time of its next roll
  }

  get combat() { return this.game.combat; }

  // The players who count in a room: set up and not invisible GMs.
  watchers(roomId) {
    return this.game.inRoom(roomId).filter((p) => isReady(p.character) && !this.game.invisible(p));
  }

  // Are any of the room's wanderers in it now?
  present(room) {
    return this.combat.monstersIn(room.id).some((m) => room.wanders.monsters.includes(m.template));
  }

  onEnter(player) {
    const room = this.game.rooms[player.character.room];
    if (!room || !room.wanders || !isReady(player.character) || this.game.invisible(player)) return;
    if (this.present(room)) return;
    this.nextRoll.set(room.id, this.combat.now + ROLL_EVERY);
    this.roll(room);
  }

  // One roll for a room: maybe a group turns up.
  roll(room) {
    if (!this.rng.pct(CHANCE)) return;
    const r = this.rng.range(1, 100);
    const size = r <= 60 ? 1 : r <= 90 ? 2 : 3;
    const templates = this.combat.templates;
    const clawed = (id) => templates[id].flags.includes('aggressive');
    const kinds = [];
    for (let i = 0; i < size; i++) {
      const armed = room.wanders.monsters.filter((id) => !clawed(id));
      const pool = kinds.some(clawed) && armed.length ? armed : room.wanders.monsters;
      kinds.push(pool[this.rng.range(0, pool.length - 1)]);
    }
    const top = Math.max(...this.watchers(room.id).map((p) => p.character.level || 1));
    const level = Math.max(room.wanders.min, Math.min(room.wanders.max, top - (size - 1) + this.rng.range(-1, 1)));
    // The room sees them arrive before any of them attacks.
    this.game.toRoom(room.id, fillLine(templates[kinds[0]].arrives, kinds.map((id) => templates[id].name)));
    const leaveAt = this.combat.now + STAY;
    for (const id of kinds) {
      this.combat.spawn(id, room.id, null, { level, tag: (m) => { m.wander = { leaveAt }; } });
    }
  }

  tick() {
    const now = this.combat.now;
    for (const room of Object.values(this.game.rooms)) {
      if (!room.wanders) continue;
      if (!this.watchers(room.id).length || this.present(room)) { this.nextRoll.delete(room.id); continue; }
      const at = this.nextRoll.get(room.id);
      if (at === undefined) { this.nextRoll.set(room.id, now + ROLL_EVERY); continue; }
      if (now < at) continue;
      this.nextRoll.set(room.id, now + ROLL_EVERY);
      this.roll(room);
    }
    // Their 15 minutes are up: they leave, once any fight is over.
    for (const m of [...this.combat.monsters]) {
      if (!m.wander || now < m.wander.leaveAt || !m.room || this.combat.busy(m)) continue;
      this.combat.monsters.delete(m);
      const t = this.combat.templates[m.template] || {};
      this.game.toRoom(m.room, fillLine(t.leaves, [m.name], {}, { one: '{The} leaves.', more: '{Count} creatures leave.' }));
    }
  }
}

module.exports = { Wander, fillLine, CHANCE, ROLL_EVERY, STAY };
