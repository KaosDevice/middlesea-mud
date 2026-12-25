// Somebody to free and take home (the user's requests and picks, 4 and 23
// December 2026; design/archive/lighthouse-cultists-draft.md). First used by the
// lighthouse's cast-outs: an adventure with a "captive:" line has one person
// tied up in that room, rolled with the adventure: one of four trades, with
// a name from a short list, so it isn't the same person every time.
//
// - Once nothing from the tower stands in the room, anybody on the claim can
//   "free <name>". They walk a step behind whoever freed them, by any way
//   out in the open between the lighthouse and the West Gate, and run when
//   that player flees. "stay" and "come": they wait up to 10 minutes, and
//   nothing finds them.
// - They have 60 Hits and don't fight. A blow from a foe that has reached
//   somebody on the claim here has a 25% chance of going at them instead.
//   Mend, Challenge and Guard work for them.
// - Home: everybody on the claim at the gate with them is paid, every time.
// - It fails if they're killed, or if the one they're with dies, unless
//   somebody else on the claim is there to take over. If that player logs
//   out they wait 10 minutes. There's no time limit on the walk.
// - Nothing is saved: a restart ends it, as it ends the claim.
const R = require('./combat-rules');
const { isReady } = require('./characters');

const GATE = 'west-square/west-gate';
const HITS = 60;
const DEFENCE = 20; // as in sim/escort.js, which measured the walk
const SHARE = 25; // percent of blows that go at them
const WAIT = 10 * 60; // seconds
const HEAL_EVERY = 8; // seconds a Hit, as players
const PAY = { xp: 700, coins: 200 }; // 2 gold towers
const REACH = ['fallen-coast', 'west-road']; // the open country they'll walk through
const ALSO = ['west-square/menhir', GATE];

const CITY = ['Hynek', 'Tereza', 'Radim', 'Zdenka'];
const CAMPS = ['Eero', 'Ansa', 'Ilmari', 'Vilma'];

const TRADES = [
  {
    id: 'carter', what: 'a carter', names: CITY,
    look: 'A carter in a good coat with one sleeve torn off at the shoulder. There\'s axle grease on both hands, and it has got everywhere.',
    freed: '"They were very good about the wheel," says {name}. "That\'s what gets me."',
    walking: '"The cart lost a wheel near the watchtower," says {name}, "and some people stopped to help. I thanked them."',
    home: 'Captain Vorta puts a line through something on the slate. "The horse came back on its own on Tuesday," says Vorta. "It\'s eaten everything."',
  },
  {
    id: 'grandparent', what: 'a herder\'s grandparent', names: CAMPS,
    look: 'Old, and wrapped in three shawls, with a camp\'s beads in a thin white braid. The hands shake, but not much else does.',
    freed: '"I knew Aslak when he was a boy," says {name}. "He was no good at fishing then."',
    walking: '"I was going to the city for the winter," says {name}. "The others were faster. I told them to go on, so that\'s my own fault."',
    home: 'Two children come through the arch at a run, and stop, and then walk the rest of the way properly. {name} gives them each a hand.',
  },
  {
    id: 'runner', what: 'a militia runner', names: CITY,
    look: 'A militia runner, very young, in dark wool with no cloak. The boots are the best thing about the uniform.',
    freed: '"Have you seen a satchel?" says {name}. "About so big. I have to sign for it."',
    walking: '"It\'s the watchtower\'s reports," says {name}. "I was taking them back to the gate."',
    home: '"Satchel," says Captain Vorta, and holds out a hand. {name} explains. Vorta listens to all of it. "Go and get something hot," says Vorta.',
  },
  {
    id: 'picker', what: 'a driftwood picker', names: [...CITY.slice(2), ...CAMPS.slice(0, 2)],
    look: 'Somebody from the shanties under the wall, in sailcloth and odd gloves, with splinters in both cuffs.',
    freed: '"I had a whole armful," says {name}. "Good dry stuff. I suppose they\'ve burned it."',
    walking: '"The good wood went on along the shore," says {name}. "So I went on along the shore."',
    home: 'Somebody shouts down from the wall that {name} owes them for the loan of a sled. {name} shouts back. It goes on for some time.',
  },
];
const NAMES = [...new Set(TRADES.flatMap((t) => t.names))];

const keyOf = (p) => p.character.name.toLowerCase();
const red = (text) => `{red}${text}{/}`;

class Escort {
  // rng: its own dice, so a scripted fight or tower isn't shifted.
  constructor(game, rng) {
    this.game = game;
    this.rng = rng;
    this.all = []; // everybody tied up, walking or waiting
  }

  get now() { return this.game.combat.now; }

  words(c, text) { return text.replace(/\{name\}/g, c.name); }

  // ---------- The tower ----------

  // A claim has rolled an adventure with a "captive:" room.
  start(door, room, names) {
    const trade = TRADES[this.rng.range(0, TRADES.length - 1)];
    // Not a name somebody here already goes by.
    const taken = (n) => this.all.some((c) => c.name === n) || this.game.players.has(n.toLowerCase());
    const free = trade.names.filter((n) => !taken(n));
    const list = free.length ? free : trade.names;
    const c = {
      captive: true, // skills.js: Mend is on one of these, not on a player
      name: list[this.rng.range(0, list.length - 1)], trade, door, room, names,
      hits: HITS, heal: 0, freed: false, with: null, last: null, until: null, guard: null,
    };
    c.character = { name: c.name }; // what a spell on a friend reads
    this.all.push(c);
    return c;
  }

  // The tower changes. Whoever is still tied up goes with it; somebody freed
  // and waiting inside is put outside. (One walking goes with their player.)
  reset(door, inside) {
    this.all = this.all.filter((c) => c.door !== door || c.freed);
    for (const c of this.all) if (!c.with && inside.has(c.room)) c.room = door;
  }

  // ---------- Who's here ----------

  // Part of this rescue: on the claim (or a GM).
  mine(c, player) {
    return isReady(player.character) && (c.names.has(keyOf(player)) || Boolean(player.account && player.account.gm));
  }

  here(room) { return this.all.filter((c) => c.room === room); }

  find(player, word) {
    const w = String(word || '').trim().toLowerCase().replace(/^the\s+/, '');
    const list = this.here(player.character.room);
    if (!w) return null;
    return list.find((c) => c.name.toLowerCase() === w)
      || list.find((c) => w === 'captive' || c.trade.id === w || c.trade.what.replace(/^an? /, '') === w)
      || (w.length > 2 && list.find((c) => c.name.toLowerCase().startsWith(w))) || null;
  }

  // "come" with no name: the only one here.
  pick(player, word) {
    if (String(word || '').trim()) return this.find(player, word);
    const list = this.here(player.character.room);
    return list.length === 1 ? list[0] : null;
  }

  // Is somebody from the tower still on their feet in the room?
  keeper(c) {
    return this.game.combat.monstersIn(c.room).find((m) => m.tower === c.door) || null;
  }

  describeRoom(player, roomId) {
    return this.here(roomId).map((c) => {
      if (!c.freed) return `${c.name}, ${c.trade.what}, is strapped to the flat stone.${this.keeper(c) || !this.mine(c, player) ? '' : ` (Type "free ${c.name.toLowerCase()}".)`}`;
      if (c.with === keyOf(player)) return `${c.name}, ${c.trade.what}, is with you.`;
      const lead = c.with && this.game.players.get(c.with);
      if (lead) return `${c.name}, ${c.trade.what}, is with ${this.game.unseen(lead) ? 'somebody' : lead.character.name}.`;
      return `${c.name}, ${c.trade.what}, is waiting here.${this.mine(c, player) ? ` (Type "come ${c.name.toLowerCase()}".)` : ''}`;
    });
  }

  describe(player, word) {
    const c = this.find(player, word);
    return c ? `${c.name}, ${c.trade.what}: ${c.trade.look} (${this.health(c)})` : null;
  }

  health(c) { return `${c.hits} of ${HITS} Hits`; }

  // For "journal": who you're taking home, and where they are.
  journal(player) {
    return this.all.filter((c) => c.freed && this.mine(c, player) && (c.names.has(keyOf(player)) || c.with === keyOf(player))).map((c) => {
      const lead = c.with && this.game.players.get(c.with);
      const where = c.with === keyOf(player) ? 'with you'
        : lead ? `with ${lead.character.name}` : `waiting at ${this.game.rooms[c.room].name}`;
      return `  Taking ${c.name} home (${c.trade.what}, ${this.health(c)}, ${where}): walk to the West Gate together.`;
    });
  }

  // ---------- Commands ----------

  free(player, word) {
    if (!String(word || '').trim() && !this.here(player.character.room).length) return player.send('Free whom?');
    if (!this.game.canSee(player)) return player.send('It\'s too dark to see the buckles. You need a light.');
    const c = this.pick(player, word);
    if (!c) return player.send(word ? `You don't see "${word}" here.` : 'Free whom?');
    if (c.freed) return player.send(`${c.name} is free already.`);
    if (!this.mine(c, player)) return player.send('You weren\'t the one who came in for them.');
    const k = this.keeper(c);
    if (k) return player.send(`${this.game.combat.name(k, true)} is between you and the stone.`);
    if (this.game.combat.inFight(player)) return player.send('Not while you\'re fighting!');
    c.freed = true;
    this.goWith(c, player);
    player.send(`You undo the straps. ${this.words(c, c.trade.freed)}\n(${c.name} will walk with you. Take them to the West Gate. "stay" and "come" work, and so does "help escort".)`);
    this.game.toRoom(c.room, `${player.character.name} undoes the straps, and ${c.name} sits up.`, player);
    return undefined;
  }

  goWith(c, player) {
    c.with = keyOf(player);
    c.last = c.with;
    c.until = null;
  }

  waits(c) {
    c.with = null;
    c.until = this.now + WAIT;
  }

  stay(player, word) {
    const c = this.pick(player, word);
    if (!c || !c.freed) return player.send(word ? `Nobody called "${word}" is walking with you.` : 'There\'s nobody with you to tell.');
    if (!this.mine(c, player)) return player.send(`${c.name} isn't with you.`);
    if (!c.with) return player.send(`${c.name} is already waiting.`);
    if (this.game.combat.inFight(player)) return player.send('Not in the middle of a fight!');
    this.waits(c);
    c.last = keyOf(player);
    player.send(`${c.name} finds a place out of sight and sits down. (They'll wait ten minutes. Come back and type "come ${c.name.toLowerCase()}".)`);
    this.game.toRoom(c.room, `${c.name} finds a place out of sight and sits down.`, player);
    return undefined;
  }

  come(player, word) {
    const c = this.pick(player, word);
    if (!c || !c.freed) return player.send(word ? `Nobody called "${word}" is waiting here.` : 'There\'s nobody here waiting for you.');
    if (!this.mine(c, player)) return player.send(`${c.name} doesn't know you, and stays put.`);
    if (c.with === keyOf(player)) return player.send(`${c.name} is already with you.`);
    if (this.game.combat.inFight(player)) return player.send('Not in the middle of a fight!');
    this.goWith(c, player);
    player.send(`${c.name} gets up and comes with you.`);
    this.game.toRoom(c.room, `${c.name} goes with ${player.character.name}.`, player);
    return undefined;
  }

  // Returns false if it wasn't them you meant.
  talk(player, word) {
    const c = this.find(player, word);
    if (!c) return false;
    if (c.freed) player.send(this.words(c, c.trade.walking));
    else player.send(this.keeper(c) ? `"Him first," ${c.name} whispers. "Then the buckles."` : `"The buckles," says ${c.name}. "Please."`);
    return true;
  }

  // ---------- Walking ----------

  goes(roomId) {
    const r = this.game.rooms[roomId];
    if (!r) return false;
    return ALSO.includes(roomId) || (REACH.includes(roomId.split('/')[0]) && (r.terrain === 'wild' || this.game.lighthouse.doorFor(roomId) !== null));
  }

  // A player has gone from one room to another (game.moveTo, before they look
  // round). dir: the way they walked, or null if they were moved. quiet: they
  // sneaked.
  moved(player, from, to, dir, quiet) {
    const k = keyOf(player);
    for (const c of this.all) {
      if (c.with !== k || c.room !== from || from === to) continue;
      if (!quiet && ((dir && this.goes(to)) || to === c.door)) { c.room = to; continue; }
      this.waits(c);
      player.send(quiet ? `${c.name} can't creep like that, and stays behind. (They'll wait ten minutes.)`
        : `${c.name} won't go that way, and stays behind. (They'll wait ten minutes.)`);
    }
  }

  // ---------- Fights ----------

  // The one a foe's blow at this player might go at instead, if any.
  beside(player) {
    return this.here(player.character.room).find((c) => c.freed && c.with && this.mine(c, player)) || null;
  }

  // Does this blow go at them? Returns true if it's dealt with.
  takesBlow(player, m) {
    if (!this.all.length || m.challenge) return false;
    const c = this.beside(player);
    if (!c || !this.rng.pct(SHARE)) return false;
    const name = this.game.combat.name(m, true);
    const tell = (text) => { for (const p of this.game.inRoom(c.room)) p.send(text); };
    if (!this.rng.pct(R.hitChance(m.attack, DEFENCE))) { tell(`${name} goes for ${c.name}, and misses.`); return true; }
    let dmg = this.rng.range(m.min, m.max);
    dmg = this.guarded(c, dmg);
    c.hits = Math.max(0, c.hits - dmg);
    if (c.hits > 0) { tell(`${name} hits ${red(c.name)}! (${this.health(c)} left.)`); return true; }
    tell(`${name} hits ${red(c.name)}, who goes down and doesn't get up. ${c.name} is dead.`);
    for (const p of this.game.players.values()) {
      if (!this.mine(c, p) || p.character.room !== c.room) continue;
      p.character.lostCaptive = c.name; // Vorta has something to say about it
      this.game.save(p);
    }
    this.drop(c);
    return true;
  }

  drop(c) { this.all = this.all.filter((x) => x !== c); }

  // "guard <name>": half of each blow at them lands on you. True if it was them.
  // pay: takes its Stamina; false if you haven't enough.
  guard(player, word, pay) {
    const c = this.find(player, word);
    if (!c || !c.freed) return false;
    const { combat } = this.game;
    if (!combat.inFight(player) || this.beside(player) !== c) { player.send(`Nothing here is after ${c.name}.`); return true; }
    if (player.fight.stunned) { player.send('You have no time for that this round. Wait for the next one.'); return true; }
    if (!pay()) return true;
    c.guard = { by: player, until: this.now + R.GUARD.rounds * combat.roundLength(player) };
    player.send(`You step in front of ${c.name}. (Guard: half of each blow lands on you, ${R.GUARD.rounds} rounds.)`);
    return true;
  }

  guarded(c, dmg) {
    const g = c.guard;
    const share = Math.floor(dmg / 2);
    if (!g || share < 1) return dmg;
    const ch = g.by.character;
    if (this.now > g.until || this.game.players.get(keyOf(g.by)) !== g.by || ch.room !== c.room || ch.hits - share < 1) { c.guard = null; return dmg; }
    ch.hits -= share;
    g.by.send(`You take part of a blow meant for ${c.name}.${ch.numbers ? ` (${share})` : ''}`);
    this.game.sendStatus(g.by);
    return dmg - share;
  }

  hurt(c) { return c.hits < HITS; }

  isHere(player, c) { return this.all.includes(c) && c.room === player.character.room; }

  mended(player, c, amount) {
    const healed = Math.min(HITS - c.hits, amount);
    c.hits += healed;
    player.send(`Your Mend heals ${c.name} for ${healed} Hit${healed === 1 ? '' : 's'}. (${this.health(c)}.)`);
    this.game.toRoom(c.room, `${player.character.name} casts Mend on ${c.name}.`, player);
  }

  // ---------- How it ends ----------

  // Somebody else on the claim, here, to take over from them.
  other(c, player) {
    return this.game.inRoom(c.room, player).find((p) => c.names.has(keyOf(p)) && isReady(p.character) && p.character.hits >= 0) || null;
  }

  handOver(c, p, why) {
    this.goWith(c, p);
    p.send(`${why} ${c.name} is with you now.`);
  }

  // A player has died (death.js), still in the room they fell in.
  fell(player) {
    const k = keyOf(player);
    for (const c of [...this.all]) {
      if (!c.freed || (c.with || c.last) !== k) continue;
      const p = this.other(c, player);
      if (p) { this.handOver(c, p, `${player.character.name} is down.`); continue; }
      player.send(c.room === player.character.room
        ? `${c.name} runs for the road, and gets home without you.`
        : `${c.name} hears you fall, runs for the road, and gets home without you.`);
      this.drop(c);
    }
  }

  // A player has left the game: they wait, unless somebody else is there.
  left(player) {
    const k = keyOf(player);
    for (const c of this.all) {
      if (c.with !== k) continue;
      const p = this.other(c, player);
      if (p) this.handOver(c, p, `${player.character.name} is gone.`);
      else this.waits(c);
    }
  }

  // The next time you talk to Vorta after somebody was killed on the way.
  news(player) {
    const name = player.character.lostCaptive;
    if (!name) return;
    delete player.character.lostCaptive;
    this.game.save(player);
    player.send(`Captain Vorta has heard about ${name}. "I'll tell the family," says Vorta. "You got them out of that cellar. I'll say that too."`);
  }

  // Home. A tick after they reach the gate, so whoever follows is there too.
  home(c) {
    this.drop(c);
    const text = this.words(c, c.trade.home);
    for (const p of this.game.inRoom(c.room)) {
      p.send(text);
      if (!c.names.has(keyOf(p)) || !isReady(p.character)) continue;
      p.character.coins = (p.character.coins || 0) + PAY.coins;
      p.send(`Captain Vorta counts out 2 gold towers for you. "For bringing ${c.name} in," says Vorta.`);
      this.game.gainExperience(p, PAY.xp);
      this.game.sendStatus(p);
    }
  }

  tick(seconds) {
    for (const c of [...this.all]) {
      if (!c.freed) continue;
      if (c.room === GATE) { this.home(c); continue; }
      if (!c.with && this.now >= c.until) {
        for (const p of this.game.players.values()) if (c.names.has(keyOf(p))) p.send(`${c.name} has got tired of waiting, and has set off for the city alone.`);
        this.drop(c);
        continue;
      }
      if (c.hits >= HITS || (c.with && this.game.inRoom(c.room).some((p) => this.mine(c, p) && this.game.combat.inFight(p)))) { c.heal = 0; continue; }
      c.heal += (seconds * (this.game.restsWell(this.game.rooms[c.room]) ? 3 : 1)) / HEAL_EVERY;
      const whole = Math.floor(c.heal);
      c.heal -= whole;
      c.hits = Math.min(HITS, c.hits + whole);
    }
  }
}

module.exports = { Escort, TRADES, NAMES, HITS, WAIT, PAY, GATE, SHARE };
