// Patrols: monsters with a "patrol:" line walk a row of rooms back and
// forth (the user's request and picks, 3 December 2026; notes 6.5,
// design/archive/cliff-patrols-draft.md). First used by the scaled scouts and the
// sea roc on the Fallen Coast's cliff top.
//
// - A patrol (one monster, or a war band moving together) starts in the
//   first room of its line and steps one room every so often (15 minutes
//   on the cliff top), turning at each end. It keeps walking whether or
//   not anyone is near.
// - If its time comes in a fight, it finishes the fight first, then moves.
// - If a hunter on patrol has chased someone off its path, its next step
//   takes it back to where it left the path. It never follows anyone
//   indoors (server/combat.js, flee).
// - Killed, it comes back at its area's usual refill, in its first room,
//   and starts again (a war band once none of it is left, as now). After
//   a restart every patrol starts again from its first room.
const { OPPOSITE_DIRECTION } = require('./areas');
const { fillLine } = require('./wander');

class Patrol {
  constructor(game) {
    this.game = game;
    this.state = new Map(); // patrol (a war band's group, or a slot) -> { index, dir, nextStep }
  }

  get combat() { return this.game.combat; }

  // Every patrol in the world: [{ owner, template }].
  patrols() {
    const seen = new Set();
    const out = [];
    for (const slot of this.combat.slots) {
      const t = this.combat.templates[slot.template];
      if (!t || !t.patrol) continue;
      const owner = slot.group || slot;
      if (seen.has(owner)) continue;
      seen.add(owner);
      out.push({ owner, template: t });
    }
    return out;
  }

  members(owner) {
    return (owner.slots || [owner]).map((s) => s.instance).filter((m) => m && this.combat.monsters.has(m));
  }

  // The way from one room to the next one ("west"), if an exit joins them.
  way(from, to) {
    const r = this.game.rooms[from];
    const e = r && Object.entries(r.exits).find(([, there]) => there === to);
    return e ? e[0] : null;
  }

  tick() {
    const now = this.combat.now;
    const all = this.patrols();
    const owners = new Set(all.map((p) => p.owner));
    for (const owner of [...this.state.keys()]) if (!owners.has(owner)) this.state.delete(owner); // after a reload
    for (const { owner, template } of all) {
      const live = this.members(owner);
      if (!live.length) { this.state.delete(owner); continue; } // gone: it starts again when it comes back
      let st = this.state.get(owner);
      if (!st) { this.state.set(owner, { index: 0, dir: 1, nextStep: now + template.patrol.every }); continue; }
      if (now < st.nextStep) continue;
      if (live.some((m) => this.combat.busy(m) || m.away)) continue; // finishing a fight
      this.step(st, live, template);
      st.nextStep = now + template.patrol.every;
    }
  }

  // One step: back onto the path after a chase, or on to the next room.
  step(st, live, template) {
    const rooms = template.patrol.rooms;
    const off = live.filter((m) => m.room !== rooms[st.index]);
    if (off.length) {
      for (const m of off) this.move([m], m.room, rooms[st.index], template, '{The} heads back the way it came.');
      return;
    }
    if (!rooms[st.index + st.dir]) st.dir = -st.dir;
    const from = rooms[st.index];
    st.index += st.dir;
    this.move(live, from, rooms[st.index], template);
  }

  // Move monsters together from one room to another, with the lines each
  // room sees; then any that attack on sight go for someone there.
  move(group, from, to, template, leaving = null) {
    const way = this.way(from, to);
    const ways = { to: way, from: way && OPPOSITE_DIRECTION[way] };
    const names = group.map((m) => m.name);
    const leaveLines = leaving ? { one: leaving, more: leaving } : template.leaves;
    this.game.toRoom(from, fillLine(leaveLines, names, ways, { one: '{The} leaves {to}.', more: '{Count} of them leave {to}.' }));
    for (const m of group) m.room = to;
    this.game.toRoom(to, fillLine(template.arrives, names, ways));
    for (const m of group) this.combat.attackOnArrival(m);
  }

  // For the GM screen: where each patrol is and which way it goes next.
  where() {
    return this.patrols().map(({ owner, template }) => {
      const live = this.members(owner);
      const st = this.state.get(owner);
      const rooms = template.patrol.rooms;
      const room = live.length ? live[0].room : null;
      let heading = null;
      if (st && room === rooms[st.index]) {
        const dir = rooms[st.index + st.dir] ? st.dir : -st.dir;
        heading = this.way(room, rooms[st.index + dir]);
      }
      const size = (owner.slots || [owner]).length;
      const named = (n) => (n > 1 ? `${n} ${template.name.replace(/^(a|an)\s+/i, '')}s` : template.name);
      return {
        name: live.length ? named(live.length) : `${named(size)} (dead, back at the next refill)`,
        room,
        heading,
        nextStep: st ? Math.max(0, Math.round(st.nextStep - this.combat.now)) : null,
      };
    });
  }
}

module.exports = { Patrol };
