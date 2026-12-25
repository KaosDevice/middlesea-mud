// Boss moves (design/archive/boss-moves-draft.md, approved by the user on 23 December
// 2026, "Build it"): a boss with "move:" in its area file warns of its move,
// and WARNING seconds later it lands instead of its usual attack. "dodge"
// gets you clear of one aimed at you, "brace" keeps you up when it hits
// everybody. The right answer always works. Either answer uses your turn.
//
// The clock belongs to the fight, not to each player, so a group sees the
// warning together. It lives on the monster, in memory only:
//   m.moveAt   when the next move lands (combat.now)
//   m.warned   { at, who: Map(player -> their fight) } between warning and move
//   m.moved    its next attack has gone on the move
//   m.reeledAt when it last lost an attack to a stun
const R = require('./combat-rules');
const colour = (c, text) => `{${c}}${text}{/}`;

const EVERY_ROUNDS = 6;
const WARNING = 8; // seconds
const ANSWERS = ['dodge', 'brace'];

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const the = (name) => name.replace(/^(a|an)\s+/i, 'the ');
// {you} and {your} in the words, for the one it's aimed at and for the rest.
const forYou = (text) => text.replace(/\{you\}/g, 'you').replace(/\{your\}/g, 'your');
const forOthers = (text, name) => text.replace(/\{you\}/g, name).replace(/\{your\}/g, `${name}'s`);

class BossMoves {
  constructor(game) {
    this.game = game;
  }

  get combat() { return this.game.combat; }

  moveOf(m) {
    return (this.combat.templates[m.template] || {}).move || null;
  }

  fighters(m) {
    return [...this.game.players.values()].filter((p) => p.fight && p.fight.foes.has(m));
  }

  // ---------- The clock ----------

  // Before the players' rounds, so what lands counts for the round after it.
  tick() {
    const { combat } = this;
    for (const m of [...combat.monsters]) {
      const move = this.moveOf(m);
      if (!move) continue;
      const team = this.fighters(m);
      if (!team.length || m.hits <= 0) { this.reset(m); continue; }
      if (!m.moveAt) this.wait(m, team);
      if (m.warned && combat.now >= m.moveAt) {
        this.land(m, move);
        this.wait(m, team);
      } else if (!m.warned && !m.warnedFor && combat.now >= m.moveAt - WARNING) {
        this.warn(m, move, team);
      } else if (combat.now >= m.moveAt) {
        this.wait(m, team);
      }
    }
  }

  // The next one, six rounds from now.
  wait(m, team) {
    m.moveAt = this.combat.now + EVERY_ROUNDS * (team.length > 1 ? R.ROUND_GROUP : R.ROUND_SOLO);
    m.warned = null;
    m.warnedFor = false; // whether this one has had its warning (or can't happen)
  }

  reset(m) {
    m.moveAt = null;
    m.warned = null;
    m.warnedFor = false;
    m.moved = false;
    m.mateGone = false;
  }

  // The one it needs beside it ("together:"), or null if they're gone.
  mate(m, move) {
    return this.combat.monstersIn(m.room).find((x) => x.template === move.together.mate && x.hits > 0) || null;
  }

  warn(m, move, team) {
    m.warnedFor = true;
    if (move.together && !this.mate(m, move)) {
      if (!m.mateGone) for (const p of team) p.send(move.together.gone);
      m.mateGone = true;
      return;
    }
    const all = move.answer === 'brace';
    const aimed = all ? team : team.filter((p) => p === m.target);
    if (!aimed.length) return;
    m.warned = { at: this.combat.now, who: new Map(aimed.map((p) => [p, p.fight])) };
    for (const p of team) {
      p.fight.answer = null;
      p.send(colour('yellow', all || p === aimed[0] ? forYou(move.warns) : forOthers(move.warns, this.nameOf(aimed[0]))));
    }
  }

  // Stunned or held since the warning, or kept off by frost or an arrow from
  // the one it's after.
  stopped(x, since, player) {
    const e = x.effects || {};
    if (x.stunned || (x.reeledAt || -1) >= since || e.held > 0) return true;
    return Boolean(player && (e.frost > 0 || e.pinned > 0) && player.fight.foes.get(x) > 0);
  }

  land(m, move) {
    const { at, who } = m.warned;
    m.warned = null;
    // Those who were warned, and are still in the same fight with it.
    const left = [...who].filter(([p, f]) => p.fight === f && f.foes.has(m)).map(([p]) => p);
    if (!left.length) return;
    const one = move.answer === 'dodge' ? left[0] : null;
    const mate = move.together ? this.mate(m, move) : null;
    if (this.stopped(m, at, one) || (move.together && (!mate || this.stopped(mate, at)))) {
      for (const p of this.fighters(m)) p.send(`${cap(the(m.name))} can't go through with it.`);
      return;
    }
    m.moved = true;
    for (const p of left) {
      const f = p.fight;
      if (!f) continue;
      const { answer } = f;
      f.answer = null;
      if (answer) f.spent = true; // right or wrong, it uses your turn
      if (f.sanct) { p.send('The hush holds, and it passes you by. (Sanctuary)'); continue; }
      if (answer === move.answer) {
        p.send(forYou(move.missed));
        if (one) this.tellRest(m, p, `${this.nameOf(p)} gets clear.`);
      } else this.hit(p, m, move, one);
    }
  }

  // Armour doesn't help, as with the dragon's breath. Its own dice (fumbles),
  // so the fight's dice aren't shifted.
  hit(player, m, move, one) {
    const { combat } = this;
    const ch = player.character;
    const full = R.monsterStats(m.level, m.kind); // the same however many went in
    const dmg = combat.fumbles.range(Math.floor((full.min * move.pct) / 100), Math.floor((full.max * move.pct) / 100));
    player.send(`${colour('red', forYou(move.lands))}${ch.numbers ? ` (${dmg})` : ''}`);
    if (one) this.tellRest(m, player, forOthers(move.lands, this.nameOf(player)));
    ch.hits -= dmg;
    player.dirty = true;
    if (move.down) player.fight.lose = Math.max(player.fight.lose || 0, 1);
    if (ch.hits > 0) return;
    if (this.game.skills.stands(player)) { player.send('It should have dropped you. You don\'t go down.'); return; }
    ch.hits = 0;
    combat.falls(player, m);
  }

  nameOf(player) {
    return this.game.invisible(player) ? 'somebody unseen' : player.character.name;
  }

  tellRest(m, player, text) {
    for (const p of this.fighters(m)) if (p !== player) p.send(cap(text));
  }

  // ---------- The players ----------

  // The boss whose move is on its way to this player, or null.
  coming(player) {
    if (!player.fight) return null;
    return [...player.fight.foes.keys()].find((m) => m.warned && m.warned.who.get(player) === player.fight) || null;
  }

  // Why "dodge" or "brace" would do nothing now, or null.
  why(player) {
    if (!this.combat.inFight(player)) return 'You aren\'t fighting anyone.';
    if (this.game.conditions.frozen(player.character)) return 'You can\'t move! You\'re paralyzed.';
    return this.coming(player) ? null : 'Nothing is coming at you just now.';
  }

  answer(player, how) {
    const why = this.why(player);
    if (why) return player.send(why);
    const f = player.fight;
    if (f.answer === how) return player.send(`You're ready to ${how}.`);
    const changed = Boolean(f.answer);
    f.answer = how;
    return player.send(`${changed ? 'You change your mind, and get' : 'You get'} ready to ${how}.`);
  }

  // The page's two buttons, in a fight with a boss that has a move. Both,
  // always, so they don't give the answer away.
  buttons(player) {
    if (!player.fight || ![...player.fight.foes.keys()].some((m) => this.combat.monsters.has(m) && this.moveOf(m))) return null;
    const why = this.why(player);
    return ANSWERS.map((a) => ({ type: a, ...(why ? { why } : {}), ...(player.fight.answer === a ? { lit: true } : {}) }));
  }
}

module.exports = { BossMoves, ANSWERS, EVERY_ROUNDS, WARNING };
