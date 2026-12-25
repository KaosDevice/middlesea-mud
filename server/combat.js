// Combat: monsters in the world, fights, range bands, Will rolls, fleeing,
// experience and levels. Formulas come from combat-rules.js, shared with
// the simulator. Build step 4, half A.
const { effectiveStats } = require('./characters');
const R = require('./combat-rules');
const traits = require('./traits');
const { pools, isReady } = require('./characters');
const { SKILLS } = require('./class-data');
const { wayWord } = require('./areas');
const { Sharing } = require('./sharing');

const AREA_RESET_SECONDS = 600; // areas refill every 10 minutes
const NAMED_RESET_SECONDS = 3600; // named monsters take an hour
const CORPSE_ROT_SECONDS = 300; // corpses rot after 5 minutes
const BAND_NAMES = ['melee', 'close', 'far'];

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const the = (name) => name.replace(/^(a|an)\s+/i, 'the ');
// Colour markers the web page turns into coloured text: {red}text{/}
const colour = (c, text) => `{${c}}${text}{/}`;
// A monster's danger color. An even match ("white") shows in plain text,
// so it isn't mistaken for the bold white of things you can use (the
// user's pick, 27 November 2026).
const danger = (c, text) => (c === 'white' ? text : colour(c, text));
// In fight messages a monster's name turns red once it is down to 25% of
// its Hits or less (and still alive).
const fightName = (m, capital = false) => {
  const n = capital ? cap(the(m.name)) : the(m.name);
  return m.hits > 0 && m.hits <= m.maxHits * 0.25 ? colour('red', n) : n;
};

const SPECIAL_CHANCE = 10;
// Mastercrafted drops (gear step, half B).
const DROPS_PER_TIER = 12;
const WEAPON_DROP_PCT = 15;
// Each class's main stats, as the combat simulator grows them.
const CLASS_MAIN = {
  warrior: ['str', 'hea', 'dex'], rogue: ['dex', 'str', 'hea'], scout: ['dex', 'hea', 'str'],
  mage: ['int', 'hea', 'wil'], priest: ['spi', 'dex', 'hea'], 'holy warrior': ['str', 'spi', 'hea'],
};
const { STATS } = require('./ancestries');
const ELEMENT_WORDS = {
  fire: { hit: 'Flames lick at {m}.', special: '{M} catches fire!' },
  frost: { hit: 'Frost bites into {m}.', special: '{M} is chilled to the bone, and slows.' },
  lightning: { hit: 'Lightning crackles over {m}.', special: '{M} is stunned by the shock!' },
};

class Combat {
  constructor(game, rng, fumbles = rng) {
    this.game = game;
    this.rng = rng;
    // Critical misses, dropped weapons, misfires and monster critical hits
    // roll their own dice (approved 27 November 2026,
    // design/archive/critical-misses-draft.md). So does the set-up of a "mixed"
    // pair (design/archive/west-road-mix-draft.md): a test that scripts the fight
    // dice gets NEVER here, which always rolls today's waiting pair.
    this.fumbles = fumbles;
    this.now = 0; // seconds since the server started
    this.sharing = new Sharing(game, this); // who shares a kill
    this.monsters = new Set(); // monster instances in the world
    this.templates = {};
    this.slots = []; // spawn places: { template, room, area, named, instance, diedAt }
    this.nextReset = new Map(); // area -> time of the next refill
    this.lastNo = new Map(); // room -> the last foe number given out there (numberFoe)
    this.corpses = new Map(); // room -> [{ name, rotAt }]
  }

  // ---------- The world's monsters ----------

  // Load (or reload) monster templates and spawn places, and fill every
  // place now. Monsters already in a fight are left alone.
  setWorld(templates = {}, spawns = []) {
    this.templates = templates;
    // A dungeon's monsters stay through a reload: a visit makes them only once.
    const visiting = (m) => m.dungeon && templates[m.template] && this.game.rooms[m.room];
    for (const m of [...this.monsters]) if (!m.target && !visiting(m)) this.monsters.delete(m);
    this.slots = [];
    for (const s of spawns) {
      // A "mixed" pair shares a group: the room fills only once both are
      // gone, and rolls its set-up then.
      // A war band shares one too (its level is the room's, s.band).
      const group = s.mixed ? { slots: [] } : s.band ? { slots: [], band: s.band } : null;
      for (let i = 0; i < s.count; i++) {
        const t = templates[s.monster];
        const slot = { template: s.monster, room: s.room, area: t.area, named: t.kind === 'named', instance: null, diedAt: null, group };
        if (group) group.slots.push(slot);
        this.slots.push(slot);
      }
    }
    for (const slot of this.slots) {
      this.fillSlot(slot);
      if (!this.nextReset.has(slot.area)) this.nextReset.set(slot.area, this.now + AREA_RESET_SECONDS);
    }
    for (const room of [...this.corpses.keys()]) if (!this.game.rooms[room]) this.corpses.delete(room);
  }

  fillSlot(slot) {
    if (slot.group) return this.fillGroup(slot.group);
    if (slot.instance || !this.game.rooms[slot.room]) return undefined;
    slot.instance = this.spawn(slot.template, slot.room, slot);
    return undefined;
  }

  // A mixed pair (the user's idea, 27 November 2026: "chance of aggro
  // single, waiting multiples, one aggro one wait multiples"; equal odds).
  // Nothing comes back while one of the pair is still alive.
  fillGroup(group) {
    if (group.band) return this.fillBand(group);
    const [a, b] = group.slots;
    if (a.instance || b.instance || !this.game.rooms[a.room]) return;
    const roll = this.fumbles.range(1, 3);
    if (roll === 1) { // a waiting pair (what NEVER always rolls)
      a.instance = this.spawn(a.template, a.room, a);
      b.instance = this.spawn(b.template, b.room, b);
    } else if (roll === 2) { // one that attacks on sight
      a.instance = this.spawn(a.template, a.room, a, { aggressive: true });
    } else { // one waits, one attacks on sight
      a.instance = this.spawn(a.template, a.room, a);
      b.instance = this.spawn(b.template, b.room, b, { aggressive: true });
    }
  }

  // A war band (approved 28 November 2026, design/archive/beast-wastes-draft.md):
  // all its members come back together, once none is left alive. Each one
  // carries the band (its level and size) for danger color, pay and
  // joining fights.
  fillBand(group) {
    if (group.slots.some((s) => s.instance) || !this.game.rooms[group.slots[0].room]) return;
    const band = { level: group.band, size: group.slots.length, group };
    for (const slot of group.slots) slot.instance = this.spawn(slot.template, slot.room, slot, { band });
  }

  // The level a monster counts as for danger color and pay: a war band
  // member counts as its band.
  dangerLevel(m) {
    return m.band ? m.band.level : m.level;
  }

  // The other living members of a monster's war band.
  bandmates(m) {
    if (!m.band) return [];
    return m.band.group.slots.map((s) => s.instance).filter((o) => o && o !== m && this.monsters.has(o));
  }

  // opts.aggressive: this one attacks on sight, whatever its template says.
  // opts.band: it belongs to a war band.
  // opts.level: its level, instead of the template's (wandering monsters,
  // design/archive/scaled-ones-draft.md: their level is set when they turn up).
  // opts.tag(m): called before it can attack, to mark it (a wanderer).
  // opts.kind, opts.hitsPct, opts.damagePct: a dungeon's monster, made to fit
  // how many went in (dungeon.js); its pay follows its Hits.
  spawn(templateId, roomId, slot = null, opts = {}) {
    const t = this.templates[templateId];
    const level = opts.level || t.level;
    const kind = opts.kind || t.kind;
    const stats = R.monsterStats(level, kind, t.flags.includes('huge'));
    const m = {
      template: templateId, name: t.name, keywords: t.keywords, description: t.description,
      level, kind, flags: opts.aggressive && !t.flags.includes('aggressive') ? [...t.flags, 'aggressive'] : t.flags,
      hits: t.hits || stats.hits, maxHits: t.hits || stats.maxHits, min: stats.min, max: stats.max,
      attack: stats.attack, defence: stats.defence, armourRed: stats.armourRed,
      speed: t.flags.includes('fast') ? 2 : 1,
      room: roomId, target: null, slot, band: opts.band || null, patrol: Boolean(t.patrol),
    };
    traits.shape(m, t); // a boss's strengths and weaknesses
    if (opts.hitsPct && opts.hitsPct !== 100) {
      m.hits = m.maxHits = Math.round((m.maxHits * opts.hitsPct) / 100);
      m.pays = opts.hitsPct / 100;
    }
    if (opts.damagePct && opts.damagePct !== 100) {
      m.min = Math.floor((m.min * opts.damagePct) / 100);
      m.max = Math.floor((m.max * opts.damagePct) / 100);
    }
    if (this.fitsFight(m)) this.setStrength(m); // for one, until somebody joins in
    if (opts.tag) opts.tag(m);
    this.monsters.add(m);
    // An aggressive monster appearing next to someone attacks them (not
    // anyone hidden: they don't see them).
    this.attackOnArrival(m);
    return m;
  }

  // An aggressive monster that has just come into a room (spawned, or a
  // patrol stepping in) attacks someone there who isn't hidden.
  attackOnArrival(m) {
    if (!m.flags.includes('aggressive') || m.target || !this.monsters.has(m)) return;
    const victim = this.game.inRoom(m.room).find((p) => isReady(p.character) && !this.game.unseen(p) && !this.heldOff(p));
    if (victim) this.ambush(victim, m);
  }

  // Attackers on sight hold off from someone with a quest task to do in
  // this room, so sneaking, praying or reading gets its chance; until they
  // start a fight here or finish the task (the user: "Yes, hold off", 15
  // December 2026, notes 7.10). Everyone else is attacked as usual.
  heldOff(player) {
    const q = this.game.quests;
    return Boolean(q) && !this.inFight(player) && (q.tasksHere(player.character, player.character.room).length > 0 || q.tasks.waiting(player.character));
  }

  // Rivals (a monster's "rival:", design/archive/border-draft.md, section 5): while
  // one is dead, the other has a quarter fewer Hits, until the dead one is
  // back. A fight that has already started doesn't change, so this is only
  // settled while nobody is fighting it: when a fight starts, or on a look.
  rivalDead(m) {
    const { rival } = this.templates[m.template] || {};
    return Boolean(rival) && this.slots.some((s) => s.template === rival.id && !s.instance && s.diedAt !== null);
  }

  // A monster's Hits unhurt: by its level and kind, or its own "hits:" line,
  // and for a boss that fits the fight, by how many are in it.
  fullHits(m) {
    const full = (this.templates[m.template] || {}).hits || R.monsterStats(m.level, m.kind, m.flags.includes('huge')).maxHits;
    return this.fitsFight(m) ? Math.round((full * this.fitPct(m, 'hits')) / 100) : full;
  }

  // Bosses outside the dungeons fit the fight (the user's pick, 23 December
  // 2026: "Fit the group"; design/archive/boss-odds-draft.md): with "fits:" and no
  // "lair:", one is as strong as the number of players who have fought it, or
  // healed someone fighting it, since the fight began (m.fitFor, their
  // names). It grows as they join, keeps the wounds it has, and never gets
  // weaker until the fight is over. What it pays doesn't change.
  fitsFight(m) {
    const t = this.templates[m.template] || {};
    return Boolean(t.fits) && !t.lair && !m.brood; // (a slime in pieces grows no more)
  }

  // Its share of an ordinary boss's Hits or damage now. Past four players,
  // each one adds as many Hits as the fourth did.
  fitPct(m, what) {
    const four = this.templates[m.template].fits[what];
    if (!four) return 100;
    const n = Math.max(1, m.fitFor ? m.fitFor.size : 0);
    if (n <= 4) return four[n - 1];
    return what === 'hits' ? four[3] + (n - 4) * Math.max(0, four[3] - four[2]) : four[3];
  }

  // Bring its Hits and damage to what fullHits() and fitPct() say now.
  // share: 1, or less while its rival is dead.
  setStrength(m, share = 1) {
    const full = Math.floor(this.fullHits(m) * share);
    m.hits = Math.max(1, m.hits + full - m.maxHits);
    m.maxHits = full;
    const { min, max } = R.monsterStats(m.level, m.kind);
    const pct = this.fitPct(m, 'damage');
    m.min = Math.floor((min * pct) / 100);
    m.max = Math.floor((max * pct) / 100);
  }

  // This player joins the fight against it, with a blow or by healing.
  joinsFight(m, player) {
    if (!this.fitsFight(m)) return;
    const name = player.character.name.toLowerCase();
    if (m.fitFor && m.fitFor.has(name)) return;
    const share = m.maxHits < this.fullHits(m) ? 1 - R.RIVAL.fewer : 1;
    m.fitFor = (m.fitFor || new Set()).add(name);
    if (m.fitFor.size < 2) return;
    this.setStrength(m, share);
    const n = m.fitFor.size;
    this.game.toRoom(m.room, `${cap(the(m.name))} fights harder, now that there are ${['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n - 2] || n} of you.`);
  }

  settleRival(m) {
    const t = this.templates[m.template] || {};
    if (!t.rival || this.busy(m)) return;
    const full = this.fullHits(m);
    const most = this.rivalDead(m) ? Math.floor(full * (1 - R.RIVAL.fewer)) : full;
    if (m.maxHits === most) return;
    const unhurt = m.hits >= m.maxHits;
    m.maxHits = most;
    m.hits = unhurt ? most : Math.min(m.hits, most);
  }

  // Is anyone fighting this monster (or it them)?
  busy(m) {
    if (m.target) return true;
    return [...this.game.players.values()].some((p) => p.fight && p.fight.foes.has(m));
  }

  monstersIn(roomId) {
    return [...this.monsters].filter((m) => m.room === roomId);
  }

  // player (optional): a monster with that name already fighting them
  // comes first (the user's pick, 28 November 2026: "Fighting you first",
  // so "kill wolf" hits the wolf that attacked, not the one waiting).
  find(roomId, word, player = null) {
    const w = String(word || '').trim().toLowerCase();
    if (!w) return null;
    // A foe's number in the fight here ("kill 2").
    if (/^\d+$/.test(w)) return this.monstersIn(roomId).find((m) => m.fightNo === Number(w) && this.fought(m)) || null;
    const named = this.monstersIn(roomId).filter((m) => m.keywords.includes(w) || m.keywords.some((k) => k.startsWith(w)));
    const foes = player && player.fight ? player.fight.foes : null;
    return (foes && named.find((m) => foes.has(m))) || named[0] || null;
  }

  // Lines for "look": monsters (coloured by danger) and corpses.
  describeRoom(player, roomId) {
    const level = player.character.level || 1;
    const lines = this.monstersIn(roomId).map((m) => {
      const fighting = m.target ? (m.target === player ? ', fighting you'
        : this.game.invisible(m.target) ? ', fighting something you can\'t see' : `, fighting ${m.target.character.name}`) : '';
      return `${danger(R.colourFor(level, this.dangerLevel(m)), cap(m.name))} is here${fighting}.`;
    });
    // Dead monsters show gray (the user's pick, 27 November 2026).
    for (const c of this.corpses.get(roomId) || []) lines.push(`${colour('grey', cap(c.name))} lies here.`);
    return lines;
  }

  // ---------- Fights ----------

  inFight(player) {
    return Boolean(player.fight && player.fight.foes.size);
  }

  newFight() {
    return { foes: new Map(), target: null, roundIn: 0, rounds: 0, stunned: false, skipNext: false, atZero: false, zeroUsed: false, luckyUsed: false };
  }

  // Is anybody fighting this monster?
  fought(m) {
    return [...this.game.players.values()].some((p) => p.fight && p.fight.foes.has(m));
  }

  // A foe's number, for telling three rats apart ("kill 2"): the same for
  // everybody fighting in the room, and not used again until they've all
  // stopped (design/archive/fight-panel-draft.md).
  numberFoe(m) {
    if (this.fought(m)) return;
    const going = this.monstersIn(m.room).some((o) => o !== m && this.fought(o))
      || this.game.inRoom(m.room).some((p) => this.inFight(p));
    const last = going ? this.lastNo.get(m.room) || 0 : 0;
    m.fightNo = last + 1;
    this.lastNo.set(m.room, m.fightNo);
  }

  // Add a monster to a player's fight at a range band (2 far, 1 close, 0 melee).
  engage(player, monster, band) {
    if (!player.fight) {
      player.fight = this.newFight();
      if (this.game.usePoison) this.game.usePoison.startFight(player); // a coat of venom put on beforehand
    }
    this.settleRival(monster);
    this.joinsFight(monster, player);
    const f = player.fight;
    const room = this.game.rooms[player.character.room];
    // Tunnels and narrow places have no "far".
    const start = room && room.terrain === 'tunnel' ? Math.min(band, 1) : band;
    if (!f.foes.has(monster)) {
      this.numberFoe(monster);
      f.foes.set(monster, start);
    }
    if (!monster.target) monster.target = player;
    if (!f.target) f.target = monster;
    // War band members help each other: the rest of the band in the room
    // joins, at the same range.
    for (const o of this.bandmates(monster)) {
      if (o.room !== monster.room || f.foes.has(o) || o.target) continue;
      this.game.toRoom(o.room, `${cap(the(o.name))} joins the fight!`);
      this.engage(player, o, band);
    }
    // A slime in pieces: fighting one is fighting them all (slimes.js).
    for (const o of monster.brood ? this.game.slimes.others(monster) : []) if (!f.foes.has(o)) this.engage(player, o, band);
    this.rouseDungeon(player, monster, band);
  }

  // A dungeon's monsters in one room fight together, spread over the
  // visitors who are there (dungeon.js).
  rouseDungeon(player, monster, band) {
    const { dungeons } = this.game;
    if (!dungeons || !monster.dungeon) return;
    for (const o of dungeons.mates(monster)) {
      if (o.target || !this.monsters.has(o)) continue;
      const victim = dungeons.victimFor(o, player);
      const wasFighting = this.inFight(victim);
      victim.send(`${cap(the(o.name))} joins the fight, and comes for you!`);
      this.game.toRoom(o.room, `${cap(the(o.name))} joins the fight, and goes for ${victim.character.name}!`, victim);
      o.target = victim;
      this.engage(victim, o, band);
      if (!wasFighting && victim !== player) victim.fight.roundIn = this.roundLength(victim);
    }
  }

  ambush(player, monster) {
    const wasFighting = this.inFight(player);
    // Said first, so a war band's "joins the fight!" comes after it.
    player.send(`${colour('red', cap(monster.name))} attacks you!`);
    this.game.toRoom(player.character.room, `${cap(monster.name)} attacks ${player.character.name}!`, player);
    this.engage(player, monster, 1); // attackers on sight start at close
    if (!wasFighting) player.fight.roundIn = 2; // a moment to react
  }

  // A player arrives in a room: aggressive monsters there attack, unless
  // the player is hidden (the user's choice: they don't see you).
  onEnter(player) {
    // Wandering monsters may turn up (server/wander.js); hidden players
    // still roll, though the ones that attack on sight don't see them.
    if (this.game.wander) this.game.wander.onEnter(player);
    if (!isReady(player.character) || this.game.unseen(player)) return;
    const held = this.heldOff(player);
    for (const m of this.monstersIn(player.character.room)) {
      if (m.flags.includes('aggressive') && !m.target) { if (!held) this.ambush(player, m); }
      else if (!m.target && (this.templates[m.template] || {}).greets) player.send(this.templates[m.template].greets);
    }
  }

  roundLength(player) {
    const others = this.game.inRoom(player.character.room, player).some((p) => this.inFight(p));
    return others ? R.ROUND_GROUP : R.ROUND_SOLO;
  }

  // ---------- Commands ----------

  // A monster's name for fight messages ("the wolf", red when nearly dead).
  name(m, capital = false) {
    return fightName(m, capital);
  }

  // setup(fight): optional; readies a move or spell before the first round
  // (e.g. "firebolt rat" starts a fight with a Firebolt).
  kill(player, word, setup = null) {
    if (!isReady(player.character)) return player.send('Set up this character first.');
    if (!word) return player.send('Kill what?');
    const m = this.find(player.character.room, word, player);
    if (!m) return player.send(`You don't see "${word}" here.`);
    // One that waits behind others (an adventure's "then", the lighthouse's
    // ritualist): not while they stand (the user's pick, 4 December 2026).
    const shield = this.shieldOf(m);
    if (shield) return player.send(`${cap(the(shield.name))} stands between you and ${the(m.name)}.`);
    const wasFighting = this.inFight(player);
    // Opening strike from hiding ("hide", rogues and scouts): the first
    // blow gets +20% to hit and double damage. The fight starts in melee
    // with a hand weapon, at close with a bow or a loaded gun (the user's
    // choice; a bow loses its range in melee). Fights you start otherwise
    // begin at far.
    const fromHiding = !wasFighting && player.hidden;
    player.hidden = false;
    const ranged = this.game.inventory.weapon(player.character, 'ranged');
    const shooting = ranged && (!ranged.firearm || this.game.inventory.shots(player.character) > 0);
    this.engage(player, m, fromHiding ? (shooting ? 1 : 0) : 2);
    player.fight.target = m;
    if (setup) setup(player.fight);
    if (player.fight.sanct) player.fight.sanct.waits = false; // "kill": they mean to attack
    if (wasFighting) return player.send(`You turn your attention to ${the(m.name)}.`);
    if (fromHiding) {
      player.fight.opening = true;
      player.send(`You strike at ${the(m.name)} from hiding!`);
    } else player.send(`You attack ${the(m.name)}!`);
    this.game.toRoom(player.character.room, `${player.character.name} attacks ${the(m.name)}!`, player);
    // The first round happens straight away; the command itself then shows
    // the prompt, so the round doesn't add a second one.
    this.round(player, { prompt: false });
    if (player.fight) player.fight.roundIn = this.roundLength(player);
    return undefined;
  }

  // The first still standing of the ones a monster waits behind, if any.
  shieldOf(m) {
    return (m.waitsFor || []).find((o) => this.monsters.has(o)) || null;
  }

  // Once the ones it waits behind are all down, it joins: it attacks on
  // sight from now on, starting with whoever downed the last of them.
  joinWhenFree(dead, killer) {
    for (const o of [...this.monsters]) {
      if (!o.waitsFor || !o.waitsFor.includes(dead) || this.shieldOf(o)) continue;
      o.waitsFor = null;
      if (!o.flags.includes('aggressive')) o.flags = [...o.flags, 'aggressive'];
      const t = this.templates[o.template] || {};
      if (t.joins) this.game.toRoom(o.room, t.joins);
      if (o.target) continue;
      const here = killer && killer.character && killer.character.room === o.room && isReady(killer.character) && !this.game.unseen(killer);
      if (here) this.ambush(killer, o); else this.attackOnArrival(o);
    }
  }

  // Look, examine and consider all show the same for a creature (the
  // user's wish, 27 November 2026): what it looks like, then how tough it
  // is next to you.
  describe(player, m) {
    this.settleRival(m);
    // What shows that its rival is dead (while it's weaker for it).
    const { rival } = this.templates[m.template] || {};
    const shaken = rival && m.maxHits < this.fullHits(m) ? ` ${rival.gone}` : '';
    const c = R.colourFor(player.character.level || 1, this.dangerLevel(m));
    // "Fair" is judged for a rested fighter. Said while you are badly hurt
    // (under 60% of your Hits), a fair-or-harder fight gets a plain warning.
    const ch = player.character;
    const hurt = c !== 'grey' && c !== 'green' && ch.hits < 0.6 * pools(ch).hits ? ' You are hurt: rest before you fight it.' : '';
    const known = traits.words(this.templates[m.template]);
    return `${cap(m.name)}: ${m.description}${shaken}\n${this.howHard(player, m)}${known ? ` ${known}` : ''}${hurt}`;
  }

  // How hard it would be for this player, in a sentence. Also what Tessik's
  // glass tells you (travel-gear.js).
  howHard(player, m) {
    const c = R.colourFor(player.character.level || 1, this.dangerLevel(m));
    const band = m.band ? ` One of a war band of ${m.band.size === 2 ? 'two' : 'three'}.` : '';
    // One that fits the fight is never easy for its level, however many come.
    const fitted = this.fitsFight(m) && (c === 'white' || c === 'yellow');
    const party = !this.fitsFight(m) && m.flags.includes('huge') && c !== 'red' && (player.character.level || 1) - m.level <= R.CONSIDER_HUGE.within;
    return `${danger(c, cap(the(m.name)))} ${fitted ? R.CONSIDER_FITS : party ? R.CONSIDER_HUGE.words : R.CONSIDER[c]}.${band}`;
  }

  consider(player, word) {
    if (!word) return player.send('Consider what?');
    const m = this.find(player.character.room, word);
    if (!m) return player.send(`You don't see "${word}" here.`);
    return player.send(this.describe(player, m));
  }

  // opts.blink: the mage's Blink (the class balance): flee at the chance for
  // having nothing in melee. A failed Blink has already cost its round and
  // Power, so it doesn't lose the next round as a failed flee does.
  flee(player, opts = {}) {
    if (!this.inFight(player)) return player.send('You aren\'t fighting anyone.');
    const f = player.fight;
    const blink = Boolean(opts.blink);
    // A failed try uses your round, so only one try per round.
    if (!blink && f.fleeTriedRound === f.rounds) return player.send('You\'re still trying to get away. Wait for the next round.');
    f.fleeTriedRound = f.rounds;
    const inMelee = blink ? 0 : [...f.foes.values()].filter((b) => b === 0).length;
    const chance = R.fleeChance(effectiveStats(player.character).dex, inMelee);
    // Not through a way that's blocked (grey zone), nor out of the zone.
    const here = player.character.room;
    const zone = this.game.zone;
    const exits = Object.entries(this.game.rooms[here].exits)
      .filter(([dir, to]) => !zone || (!zone.blocked(player, dir) && !(zone.inZone(here) && !zone.inZone(to))))
      .filter(([dir]) => !this.game.lighthouse || !this.game.lighthouse.blocked(player, dir))
      .filter(([dir]) => !this.game.passShut || !this.game.passShut(player, dir))
      .filter(([dir]) => !this.game.dungeons || (!this.game.dungeons.blocked(player, dir) && !this.game.dungeons.barred(player, dir)))
      .map(([dir]) => dir);
    if (!exits.length) return player.send(blink ? 'You blink, but there is nowhere to go!' : 'There is nowhere to run!');
    if (!this.rng.pct(chance)) {
      if (blink) return player.send('You blink, but the fight holds you fast!');
      f.skipNext = true;
      return player.send('You try to flee, but can\'t get away!');
    }
    const dir = exits[this.rng.range(0, exits.length - 1)];
    // Hunters fighting you may follow (half the time each), still hurt.
    // A patrolling monster doesn't follow anyone indoors (design/archive/cliff-patrols-draft.md:
    // the sea roc stays out of the lighthouse).
    const indoors = (this.game.rooms[this.game.rooms[here].exits[dir]] || {}).terrain === 'indoors';
    const followers = [...f.foes.keys()]
      .filter((m) => m.target === player && m.flags.includes('hunter'))
      .filter((m) => !(m.patrol && indoors))
      // Nothing from inside the lighthouse follows anyone out of its door.
      .filter((m) => !(this.game.lighthouse && this.game.lighthouse.staysIn(m, here, this.game.rooms[here].exits[dir])))
      .filter((m) => !(this.game.dungeons && this.game.dungeons.staysIn(m, here, this.game.rooms[here].exits[dir])))
      .filter(() => this.rng.pct(50))
      .map((m) => ({ m, hits: m.hits, hurtBy: m.hurtBy, healedBy: m.healedBy }));
    const way = wayWord(dir); // "outside", not "out"
    player.send(blink ? `You blink out of the fight and away ${way}!` : `You flee ${way}!`);
    this.leftFight(player);
    this.disengage(player);
    this.game.moveTo(player, dir, blink ? `${player.character.name} vanishes in a blink, away ${way}!` : `${player.character.name} flees ${way}!`);
    for (const { m, hits, hurtBy, healedBy } of followers) {
      if (!this.monsters.has(m) || m.target) continue;
      this.game.toRoom(m.room, `${cap(the(m.name))} runs after ${player.character.name}!`);
      m.room = player.character.room;
      m.hits = hits;
      m.hurtBy = hurtBy; // still the same fight
      m.healedBy = healedBy;
      const wasFighting = this.inFight(player);
      this.engage(player, m, 1);
      m.target = player;
      player.send(`${colour('red', cap(the(m.name)))} follows you!`);
      this.game.toRoom(m.room, `${cap(m.name)} chases ${player.character.name} in.`, player);
      if (!wasFighting) player.fight.roundIn = this.roundLength(player);
    }
    return undefined;
  }

  // ---------- Morale (gun-shy monsters) ----------

  // Called when a firearm hits a monster (firearms arrive with items in
  // build step 5). Gun-shy monsters may run: 30%, or 60% if the shot took
  // a third of their Hits. Returns true if it ran.
  moraleCheck(m, dmg) {
    if (!m.flags.includes('gun-shy') || m.hits <= 0) return false;
    const chance = dmg >= m.maxHits / 3 ? 60 : 30;
    if (!this.rng.pct(chance)) return false;
    this.runOff(m);
    return true;
  }

  // Out of every fight it's in, alive (it ran, or it has gone).
  leavesFights(m) {
    for (const p of this.game.players.values()) {
      if (!p.fight || !p.fight.foes.has(m)) continue;
      p.fight.foes.delete(m);
      if (p.fight.target === m) p.fight.target = null;
      if (!p.fight.foes.size) { p.fight = null; p.send('The fight is over.'); }
    }
  }

  // A shaken monster leaves the room for 3 rounds, then may come back.
  runOff(m) {
    const room = m.room;
    const target = m.target;
    this.game.toRoom(room, `${cap(the(m.name))} flees in terror!`);
    this.leavesFights(m);
    m.target = null;
    m.challenge = null;
    m.away = { room, until: this.now + 3 * R.ROUND_SOLO, target };
    m.room = null;
  }

  // After its time away: half the time it creeps back and picks the fight
  // up again; otherwise it is gone (and its area will refill it later).
  returnFromAway(m) {
    const { room, target } = m.away;
    m.away = null;
    if (!this.game.rooms[room] || !this.rng.pct(50)) {
      this.monsters.delete(m);
      if (m.slot) { m.slot.instance = null; m.slot.diedAt = this.now; }
      return;
    }
    m.room = room;
    this.game.toRoom(room, `${cap(m.name)} creeps back in.`);
    if (target && this.game.players.get(target.character.name.toLowerCase()) === target && target.character.room === room) {
      const wasFighting = this.inFight(target);
      this.engage(target, m, 2);
      m.target = target;
      if (!wasFighting) target.fight.roundIn = this.roundLength(target);
    }
  }

  // They fell or fled. A foe with "shuts:" (Kethis, and the
  // other named foes, in the dungeons and out) won't have them back while
  // others fight on (design/archive/dragon-draft.md, section 5). Losing your
  // connection doesn't count.
  leftFight(player) {
    if (!player.fight) return;
    for (const m of player.fight.foes.keys()) {
      if ((this.templates[m.template] || {}).shuts) (m.out = m.out || new Set()).add(player.character.name);
    }
  }

  // What keeps them out of the room that way, or null.
  shutOut(player, dir) {
    const m = this.monstersIn(this.game.rooms[player.character.room].exits[dir]).find((x) => x.out && x.out.has(player.character.name));
    const on = m && [...this.game.players.values()].some((p) => p.fight && p.fight.foes.has(m));
    return on ? `${this.templates[m.template].shuts} (You can't go back in until this fight is over.)` : null;
  }

  // End a player's fight. A monster that was after them turns on anyone
  // else still fighting it (keeping its wounds); with nobody left, it
  // stops and catches its breath (heals).
  disengage(player) {
    if (!player.fight) return;
    for (const m of player.fight.foes.keys()) {
      if (m.target !== player) continue;
      m.challenge = null;
      const other = [...this.game.players.values()].find((p) => p !== player && p.fight && p.fight.foes.has(m));
      if (other) {
        m.target = other;
      } else {
        if (!this.monsters.has(m)) continue; // it has run back into another piece
        if (m.brood) this.game.slimes.unite(m);
        m.target = null;
        m.hits = m.maxHits;
        if (m.fitFor) { // and it's as strong as for one again
          const share = m.maxHits < this.fullHits(m) ? 1 - R.RIVAL.fewer : 1;
          m.fitFor = null;
          this.setStrength(m, share);
        }
        m.out = null; // everyone may try again
        m.healedBy = null;
        m.hurtBy = null; // a new fight: who shares the kill starts again
        if (m.effects) { m.effects.slowed = null; m.effects.slowOver = false; m.effects.held = 0; } // Slow and holds last the fight, no longer
      }
    }
    player.fight = null;
  }

  // ---------- A round ----------

  // One turn for the player: the action or spell q if it can be done,
  // otherwise a normal attack (or closing in, or reloading). Returns q if
  // it was used.
  playerTurn(player, q) {
    const f = player.fight;
    if (!f || !f.foes.size) return null;
    if (!f.target || !f.foes.has(f.target)) f.target = [...f.foes.entries()].sort((a, b) => a[1] - b[1])[0][0];
    const skills = this.game.skills;
    if (q && skills && skills.takeTurn(player, q)) {
      if (skills.isAttack(q.id)) skills.leaveSanctuary(player);
      return q;
    }
    if (!f.foes.size) return null;
    if (!f.target || !f.foes.has(f.target)) f.target = [...f.foes.entries()].sort((a, b) => a[1] - b[1])[0][0];
    const t = f.target;
    const band = f.foes.get(t);
    const w = this.chooseWeapon(player, band);
    if (w && w.firearm && f.reloading) {
      f.reloadingNow = true; // a hit this round means reloading again
      player.send('You reload.');
    } else if (f.sanct && f.sanct.waits) { // under Sanctuary: the usual attack waits
      if (f.sanct.said !== f.rounds) player.send('You hold back, and the hush holds. ("kill" or a move ends the sanctuary.)');
      f.sanct.said = f.rounds;
    } else if (!w) {
      f.foes.set(t, band - 1);
      player.send(band - 1 === 0 ? `You close to melee with ${fightName(t)}.` : `You close in on ${fightName(t)}.`);
    } else {
      this.attackRound(player, t, w, band);
    }
    return null;
  }

  round(player, { prompt = true } = {}) {
    const f = player.fight;
    if (!f) return;
    if (!f.foes.size) { // everything it was fighting died to someone else
      player.fight = null;
      player.send('The fight is over.');
      return;
    }
    const ch = player.character;
    f.rounds++;

    // The player acts. Paralysis or slow may take the turn (conditions half
    // A); haste gives a second turn (the second piece). With both haste and
    // slow, you act once a round, as normal (they cancel out).
    const hasted = Boolean(player.effects && player.effects.haste > 0);
    const evened = hasted && Boolean(ch.slow);
    const cowers = this.wail(player);
    const answered = f.spent; // "dodge" or "brace" (boss-moves.js)
    f.spent = false;
    this.breath(player);
    if (!player.fight) return; // the breath dropped them
    if (this.game.conditions && this.game.conditions.turnLost(player, { ignoreSlow: evened })) {
      // frozen, or slowed this round
    } else if (cowers) {
      // cowering from a wail: this round's turn is lost
    } else if (f.stunned) {
      f.stunned = false;
      player.send('You struggle back to your feet.');
    } else if (answered) {
      // this round's turn went on the answer; a move that's waiting stays ready
    } else if (f.skipNext) {
      f.skipNext = false;
    } else if (f.lose > 0) { // a critical miss last round
      f.lose--;
      player.send('You get your balance back.');
    } else {
      // A move or spell waiting for your turn goes first (build step 7).
      const q = f.queued;
      f.queued = null;
      const used = this.playerTurn(player, q);
      // Haste: a second turn. A damage spell or Mend is cast again;
      // anything else, a normal attack.
      const skills = this.game.skills;
      if (hasted && !evened && player.fight === f && f.foes.size && !f.lose && !f.stunned) {
        this.playerTurn(player, used && skills && skills.repeats(used.id) ? { ...used } : null);
      }
    }

    // Monsters fighting this player act: move in, then up to three attack.
    let attackers = 0;
    for (const [m, band] of [...f.foes.entries()]) {
      if (!player.fight) break; // the player fell
      if (m.target !== player || !this.monsters.has(m)) continue;
      if (m.moved) { m.moved = false; continue; } // its move was its attack (boss-moves.js)
      if (m.effects && m.effects.held > 0) { // a priest's hold or a scout's snare: it can't move or attack
        player.send(`${fightName(m, true)} strains against the ${m.effects.heldBy || 'hold'}.`);
        continue;
      }
      if (m.effects && m.effects.slowed) { // a mage's Slow or a Hamstring: every other round, the first lost
        if (!m.effects.slowed.acts) {
          m.effects.slowed.acts = true;
          player.send(`${fightName(m, true)} moves sluggishly.`);
          continue;
        }
        m.effects.slowed.acts = false;
      }
      if (band > 0) {
        if (m.effects && m.effects.frost > 0) { // Frost grip: it can't move closer
          player.send(`${fightName(m, true)} struggles against the frost.`);
          continue;
        }
        if (m.effects && m.effects.pinned > 0) { // Pinning shot
          player.send(`${fightName(m, true)} is pinned where it stands.`);
          continue;
        }
        const next = Math.max(0, band - m.speed);
        if (next === 0 && this.game.fightGear && this.game.fightGear.turnsRound(player, fightName(m))) { // the mare's bell
          f.foes.set(m, 1);
          continue;
        }
        f.foes.set(m, next);
        player.send(next === 0 ? `${fightName(m, true)} closes to melee with you.` : `${fightName(m, true)} closes in.`);
        if (next === 0 && this.game.skills) this.game.skills.springSnare(player, m);
        continue;
      }
      if (f.unseen) { player.send(`${fightName(m, true)} looks around for you.`); continue; } // Vanish
      if (f.sanct) { player.send(`${fightName(m, true)} can't bring itself to strike you.`); continue; } // Sanctuary
      if (attackers >= R.MAX_ATTACKERS) continue;
      if (m.flags.includes('harmless')) continue; // practice dummies never hit back
      if (m.stunned) { // Shield bash, or a lightning weapon
        m.stunned = false;
        m.reeledAt = this.now;
        player.send(`${fightName(m, true)} is still reeling.`);
        continue;
      }
      if (m.skip > 0) { // its critical miss (or picking its weapon back up)
        m.skip--;
        player.send(m.skip === 0 && m.disarmed ? `${fightName(m, true)} snatches up its weapon.` : `${fightName(m, true)} gathers itself.`);
        if (m.skip === 0) m.disarmed = false;
        continue;
      }
      attackers++;
      this.monsterAttacks(m, player);
    }

    if (!player.fight) return;
    f.unseen = false;
    this.elementsTick(player);
    if (!player.fight) return;
    // A long spell that wasn't spoiled lands; effects count down a round.
    if (this.game.skills) {
      this.game.skills.finishCasting(player);
      this.game.skills.tickRound(player);
    }
    // Venom burns at the end of each round (poison half A); it can kill.
    if (this.game.poison && this.game.poison.tick(player)) return;
    // Burning, the same way (burning half B); it can kill too.
    if (this.game.burning && this.game.burning.tick(player)) return;
    if (this.game.skills) this.game.skills.tickLast(player);
    // Slow and paralysis's safe rounds count down (conditions half A).
    if (this.game.conditions) this.game.conditions.tick(player, { inFight: true });
    // A reload takes the round after firing; a hit during it means
    // reloading again next round.
    if (f.reloadingNow) {
      if (f.reloadSpoiled) player.send('The blow spoils your reload!');
      else f.reloading = false;
      f.reloadingNow = false;
      f.reloadSpoiled = false;
    }
    if (f.rounds % R.STAMINA_EVERY_ROUNDS === 0) {
      const max = pools(ch);
      if (ch.stamina < max.stamina) ch.stamina += 1;
    }
    if (!f.foes.size) {
      player.fight = null;
      player.send('The fight is over.');
    }
    if (prompt) this.game.prompt(player);
  }

  // A foe that wails (the lighthouse's dead keeper, adventure 3; the user's
  // pick "Cower, lose a round"): every few rounds of your fight with it, a
  // Will roll (elves +10%, as their ancestry promises), or you cower and
  // lose this round's turn. The wail doesn't use its attack. Returns true
  // if you cower. Its own dice (fumbles), so the fight's dice aren't shifted.
  wail(player) {
    const f = player.fight;
    const m = [...f.foes.keys()].find((x) => this.monsters.has(x) && x.hits > 0 && (this.templates[x.template] || {}).wails);
    if (!m || f.rounds % this.templates[m.template].wails !== 0) return false;
    const ch = player.character;
    const name = cap(the(m.name));
    player.send(`${name} wails, a long, hollow sound like wind through a broken wall.`);
    const elf = /-elf$/.test(ch.ancestry || '') ? 10 : 0;
    if (this.fumbles.pct(R.willChance(effectiveStats(ch).wil, elf + this.unshaken(player)))) {
      player.send('You set your teeth and stand firm.');
      return false;
    }
    player.send(colour('red', 'Terror grips you, and you cower!'));
    this.game.toRoom(ch.room, `${ch.name} cowers from ${the(m.name)}.`, player);
    return true;
  }

  // A foe that breathes (the white dragon; design/archive/dragon-draft.md, section 5,
  // approved 22 December 2026): every few rounds of your fight with it, its
  // breath hits you, whoever it's attacking. A Health roll halves it. Armour
  // doesn't help; Sanctuary, or holding or stunning it, does. Its own dice
  // (fumbles), so the fight's dice aren't shifted. Frostbite ("bite") lowers the
  // most you can be healed to, until your fight ends (skills.js, mostHits).
  breath(player) {
    const f = player.fight;
    const m = [...f.foes.keys()].find((x) => this.monsters.has(x) && x.hits > 0 && (this.templates[x.template] || {}).breathes);
    if (!m || f.sanct || m.stunned || (m.effects && m.effects.held > 0)) return;
    const { every, pct, bite, text } = this.templates[m.template].breathes;
    if (f.rounds % every !== 0) return;
    const ch = player.character;
    const full = R.monsterStats(m.level, m.kind); // the same however many went in
    let dmg = this.fumbles.range(Math.floor((full.min * pct) / 100), Math.floor((full.max * pct) / 100));
    const braced = this.fumbles.pct(R.willChance(effectiveStats(ch).hea));
    if (braced) dmg = Math.floor(dmg / 2);
    player.send(`${colour('red', text)}${braced ? ' You hunch up and take the worst of it on your back.' : ''}${ch.numbers ? ` (${dmg})` : ''}`);
    ch.hits -= dmg;
    player.dirty = true;
    if (bite && this.game.skills) {
      f.bitten = (f.bitten || 0) + bite;
      player.send(`Frostbite: until this fight ends, you can't be healed above ${this.game.skills.mostHits(player)} Hits.`);
    }
    if (ch.hits > 0) return;
    if (this.game.skills && this.game.skills.stands(player)) { player.send('It should have dropped you. You don\'t go down.'); return; }
    ch.hits = 0;
    this.falls(player, m);
  }

  // A holy warrior's Unshaken, for every Will roll.
  unshaken(player) {
    return this.game.skills ? this.game.skills.unshaken(player) : 0;
  }

  // Damage words by how much of the target's Hits a blow took.
  hitWords(dmg, maxHits) {
    const share = dmg / maxHits;
    if (share < 0.1) return ['graze', 'grazes', ''];
    if (share < 0.25) return ['hit', 'hits', ''];
    if (share < 0.4) return ['hit', 'hits', ' hard'];
    return ['maul', 'mauls', ''];
  }

  // Which weapon to use against a target at a range band, or null to
  // move in instead. A ranged weapon (with shot and powder, for guns) is
  // used at a distance; in melee, your hand weapon, else the ranged one,
  // else your fists.
  chooseWeapon(player, band) {
    const ch = player.character;
    const inv = this.game.inventory;
    const main = inv.weapon(ch, 'main');
    let ranged = inv.weapon(ch, 'ranged');
    if (ranged && ranged.firearm && inv.shots(ch) <= 0 && !(player.fight && player.fight.reloading)) ranged = null;
    if (band > 0) return ranged;
    return main || ranged || R.UNARMED;
  }

  // Weapon skill grows by itself (the user's choices; R.weaponSkill). It
  // adds to attack and defence, and a point of damage for every 5.
  weaponSkill(ch) {
    return R.weaponSkill(ch.level);
  }

  attackValue(ch) {
    return effectiveStats(ch).dex + this.weaponSkill(ch) + Math.floor((ch.level || 1) / 2) + R.classAttack(ch.className, ch.level);
  }

  // Defence: Dexterity, weapon skill, half your level and a shield;
  // priests and holy warriors add their Spirit bonus (a priest's gear counts half).
  defenceValue(ch) {
    const s = effectiveStats(ch);
    return s.dex + this.weaponSkill(ch) + Math.floor((ch.level || 1) / 2) + this.game.inventory.shieldBonus(ch)
      + R.spiritDefence(ch.className, (ch.stats && ch.stats.spi) || 0, s.spi);
  }

  // Your basic attack for the round, with any moves readied for it (Heavy
  // blow, Aimed shot, Precise strike, Cleave, Quick shot), then Divine
  // Inspiration's extra blow and your off-hand weapon.
  attackRound(player, t, w, band) {
    const ch = player.character;
    const f = player.fight;
    const skills = this.game.skills;
    const e = (skills && skills.effects(player)) || {};
    const next = f.next || {};
    const melee = w.place !== 'ranged';
    // moves: the names of the moves used, for the attack's message (the
    // user's wish, 27 November 2026: say what you attack with).
    const opts = { mod: 0, mult: 1, critExtra: 0, moves: [] };
    // Use a readied move if it fits this attack and can be paid for.
    const useMove = (id, fits) => {
      if (!next[id] || !fits) return false;
      delete next[id];
      const skill = SKILLS[id];
      if ((ch[skill.pool] || 0) < skill.amount) { player.send(skills.short(ch, skill)); return false; }
      ch[skill.pool] -= skill.amount;
      opts.moves.push(skill.name);
      return true;
    };
    const opening = Boolean(f.opening);
    if (!opening && useMove('heavy-blow', melee)) { opts.mod -= 10; opts.mult = 1.5; }
    if (useMove('aimed-shot', !melee)) opts.mod += 15;
    if (useMove('precise-strike', true)) opts.critExtra += 20;
    // Finishing blow: stays readied until the target is nearly done.
    if (useMove('finishing-blow', t.hits < t.maxHits * R.FINISHING.under)) opts.mult *= R.FINISHING.mult;
    if (useMove('heartseeker', !melee)) { f.heartUsed = true; opts.sure = true; opts.sureCrit = true; }
    // Judgment: a spell, so it can misfire (and is used up).
    let judged = false;
    if (useMove('judgment', true)) {
      f.judgeUsed = true;
      if (skills.misfired(player, SKILLS.judgment)) opts.moves.pop();
      else { judged = true; opts.sure = true; opts.mult *= R.JUDGMENT.mult; }
    }
    const cleave = useMove('cleave', melee);
    const quick = !f.quickUsed && useMove('quick-shot', !melee && !w.firearm);
    if (quick) f.quickUsed = true; // once per fight

    // Oath strike: waits for a blow that lands, and is paid for then.
    if (next['oath-strike']) {
      if (skills.canPay(ch, SKILLS['oath-strike'])) opts.oath = true;
      else { delete next['oath-strike']; player.send(skills.short(ch, SKILLS['oath-strike'])); }
    }

    const hit = this.playerAttacks(player, t, w, band, opts);
    if (judged && hit && this.monsters.has(t) && t.hits > 0) {
      t.stunned = true; // as a Shield bash
      player.send(`${fightName(t, true)} reels from the judgment.`);
    }
    if (!player.fight) return;
    // Pinning shot: paid when an arrow or a shot lands on something still at
    // a distance; until then it stays readied.
    if (next['pinning-shot'] && hit && !melee && band > 0 && this.monsters.has(t) && t.hits > 0 && !f.pinUsed) {
      const skill = SKILLS['pinning-shot'];
      delete next['pinning-shot'];
      if (!skills.canPay(ch, skill)) player.send(skills.short(ch, skill));
      else {
        skills.pay(ch, skill);
        f.pinUsed = true; // once a fight
        skills.monsterEffects(t).pinned = R.PINNED.rounds;
        player.send(`Your shot pins ${the(t.name)} where it stands. (It can't move closer for ${R.PINNED.rounds} rounds.)`);
      }
    }
    // Hamstring: paid when a melee blow lands on a foe not yet tried.
    if (next.hamstring && hit && melee && band === 0 && this.monsters.has(t) && t.hits > 0) skills.hamstring(player, t);
    // Sunder: paid when a blow lands; it stays readied while the target's
    // armor is still split from the last one.
    if (next.sunder && hit && this.monsters.has(t) && t.hits > 0) skills.sunder(player, t);
    // Cleave: a hit also strikes a second foe in melee.
    if (cleave && hit) {
      const other = [...f.foes.entries()].find(([m, b]) => m !== t && b === 0 && this.monsters.has(m));
      if (other) { player.send('You carry the blow through!'); this.playerAttacks(player, other[0], w, 0); }
    }
    // Quick shot: a second arrow.
    if (quick && this.monsters.has(t) && t.hits > 0) this.playerAttacks(player, t, w, f.foes.get(t));
    // Rapid fire: a second arrow, at the nearest other foe.
    if (!melee && !w.firearm && (ch.skills || []).includes('rapid-fire') && player.fight) {
      const other = [...f.foes.entries()].filter(([m]) => m !== t && this.monsters.has(m) && m.hits > 0).sort((a, b) => a[1] - b[1])[0];
      if (other && this.rng.pct(R.RAPID_FIRE_PCT)) {
        player.send('You loose a second arrow!');
        this.playerAttacks(player, other[0], w, other[1]);
      }
    }
    // Divine Inspiration: an extra melee blow each round.
    if (melee && band === 0 && e.inspire > 0 && this.monsters.has(t) && t.hits > 0) this.playerAttacks(player, t, w, 0);
    // Two weapons: an off-hand blow in melee.
    if (melee && band === 0 && this.monsters.has(t) && t.hits > 0) {
      const off = this.game.inventory.weapon(ch, 'off');
      if (off && (ch.skills || []).includes('two-weapons')) this.playerAttacks(player, t, off, 0, { offhand: true });
    }
    // Battle rhythm: now and then one more main-hand blow, at the same foe
    // or, if it's down, another at hand. Once a round; not after a fumble.
    if (melee && band === 0 && (ch.skills || []).includes('battle-rhythm') && player.fight === f && !f.lose && f.rhythmRound !== f.rounds) {
      f.rhythmRound = f.rounds;
      const up = ([m, b]) => b === 0 && this.monsters.has(m) && m.hits > 0;
      const same = f.foes.has(t) && up([t, f.foes.get(t)]);
      const other = same ? t : ([...f.foes.entries()].find(up) || [])[0];
      if (other && this.rng.pct(R.RHYTHM_PCT)) {
        player.send('You find your rhythm, and strike again!');
        this.playerAttacks(player, other, w, 0);
      }
    }
  }

  // One blow. Returns true if it hit. opts: mod (to hit), mult (damage),
  // critExtra, sure (it can't miss), sureCrit (it's a critical blow), offhand (the second weapon: -20% to hit, half Strength
  // bonus, +5% critical chance; as in the simulator).
  playerAttacks(player, m, w = this.chooseWeapon(player, 0), band = 0, opts = {}) {
    const ch = player.character;
    const s = effectiveStats(ch);
    const attack = this.attackValue(ch);
    const f = player.fight;
    const skills = this.game.skills;
    const e = (skills && player.effects) || {};
    const opening = Boolean(f && f.opening) && !opts.offhand && !opts.riposte;
    if (f && !opts.offhand && !opts.riposte) f.opening = false;
    if (f) f.unseen = false; // striking gives you away (a hasted Vanish)
    if (f && f.sanct) skills.leaveSanctuary(player);
    if (w.firearm) {
      this.game.inventory.useShot(ch);
      if (f) f.reloading = true;
    }
    // Range: ranged weapons +10% at far; long guns -10% in melee.
    // Fighting in the dark without a light: -20% to hit (the user's pick).
    const dark = this.game.canSee && !this.game.canSee(player) ? -20 : 0;
    // Numbing poison (poison half B): -20% to hit while it lasts.
    const numb = this.game.poison ? this.game.poison.toHitMod(ch) : 0;
    // Level gap (the class balance): -3% a level the monster is above you, more past 50.
    let mod = (opening ? 20 : 0) + (opts.mod || 0) + (e.bless > 0 ? 10 : 0) + (opts.offhand ? -20 : 0) + dark + numb
      - R.levelGap(m.level, ch.level);
    if (w.place === 'ranged' && band === 2) mod += 10;
    if (w.firearm && w.twoHanded && band === 0) mod -= 10;
    // What you attack with: "with your knotted club", "with your fists",
    // and any moves used, e.g. " (Heavy blow)".
    const weaponWord = w.name ? `your ${w.name.replace(/^(a|an|the|some)\s+/i, '')}` : 'your fists';
    const withWhat = ` with ${weaponWord}${opts.offhand ? ' in your off hand' : ''}`;
    const movesUsed = () => ((opts.moves || []).length ? ` (${opts.moves.join(', ')})` : '');
    const its = this.templates[m.template];
    const kind = w.place === 'ranged' || w.firearm ? 'shots' : 'blows';
    const shot = w.firearm ? `Your shot from ${weaponWord}` : null;
    if (!opts.sure && !this.rng.pct(R.hitChance(attack, m.defence, mod))) {
      player.send(shot ? `${shot} misses ${fightName(m)}.${movesUsed()}` : `You miss ${fightName(m)}${withWhat}.${movesUsed()}`);
      traits.notice(player, its, kind, false);
      if (f) this.criticalMiss(player, w, opts);
      return false;
    }
    // Damage: the weapon, plus Strength (Dexterity for bows; nothing for
    // guns; half Strength for the off hand), plus weapon skill.
    let bonus = w.firearm ? 0 : w.dexBonus ? R.statBonus(s.dex) : R.statBonus(s.str);
    if (opts.offhand) bonus = Math.floor(R.statBonus(s.str) / 2);
    const close = w.closeBonus && band <= 1 ? w.closeBonus : 0; // blunderbuss
    const skillDmg = Math.floor(this.weaponSkill(ch) / 5);
    // Priests and holy warriors: extra damage on every weapon blow (the class balance).
    const holy = R.holyWeaponDamage(ch.className, ch.level);
    const steady = w.place === 'ranged' && (ch.skills || []).includes('steady-hand') ? R.steadyHand(ch.level) : 0;
    let dmg = (this.rng.range(w.min, w.max) + bonus + close + skillDmg + holy + steady) * (!opening ? 1 : (ch.skills || []).includes('deep-cut') ? R.DEEP_CUT_MULT : R.OPENING_MULT);
    dmg = Math.floor(dmg * (opts.mult || 1) * traits.share(its, kind));
    // Critical blows: rogues get a dagger's extra chance (as in the
    // simulator); the off hand +5%; Precise strike +20%.
    const weaponCrit = (ch.className === 'rogue' && w.crit) ? w.crit : 0;
    const crit = Boolean(opts.sureCrit) || this.rng.pct(R.critChance(s.dex, weaponCrit + (opts.offhand ? 5 : 0) + (opts.critExtra || 0)));
    if (crit) dmg = Math.floor(dmg * 1.5);
    // Half-orc Fierce: +10% damage when below half Hits.
    if (ch.ancestry === 'half-orc' && ch.hits < pools(ch).hits / 2) dmg = Math.round(dmg * 1.1);
    if (opts.oath) dmg += skills.oathLands(player, m, opts);
    // Kindle: +1-3 fire, doubled against a monster weak to fire and none
    // against one that resists it (design/archive/burning-draft.md, the user's
    // picks, 29 November 2026). Mark prey: +2 on your marked target.
    // Against the undead, x1.5 (adventure 3, the user's pick).
    if (e.kindle > 0) dmg += Math.floor(this.rng.range(1, 3) * this.elementMult(m, 'fire') * (m.flags.includes('undead') ? R.UNDEAD_HOLY : 1));
    if (e.kindle > 0 && this.game.slimes) this.game.slimes.seared(m);
    if (m.effects && m.effects.mark && m.effects.mark.by === player) dmg += 2;
    dmg = Math.max(1, dmg - this.armourOf(m));
    m.hits -= dmg;
    this.sharing.hurt(m, player, dmg);
    const [verb, , extra] = this.hitWords(dmg, m.maxHits);
    const num = ch.numbers ? ` (${dmg})` : '';
    const how = w.firearm ? `${shot} ${verb === 'maul' ? 'tears into' : 'hits'} ${fightName(m)}${verb === 'hit' ? extra : ''}` : `You ${verb} ${fightName(m)}${extra}${withWhat}`;
    player.send(`${crit ? 'A critical blow! ' : ''}${how}.${movesUsed()}${num}`);
    traits.notice(player, its, kind, true);
    if (w.effect && !opts.offhand && m.hits > 0) this.element(player, m, w);
    if (this.game.usePoison && m.hits > 0) this.game.usePoison.hit(player, m); // a venom-coated weapon
    if (m.hits <= 0) { this.monsterDies(m, player); return true; }
    if (w.firearm) this.moraleCheck(m, dmg); // gun-shy monsters may run
    return true;
  }

  // What a monster's armor takes off each blow or spell (less when Sundered).
  armourOf(m) {
    return m.effects && m.effects.sunder > 0 ? Math.floor(m.armourRed * (1 - R.SUNDER.share)) : m.armourRed;
  }

  // Riposte: a blow in melee missed; strike back with the main weapon, or
  // fists (never a bow or a gun).
  riposte(player, m) {
    const ch = player.character;
    const f = player.fight;
    if (!f || !(ch.skills || []).includes('riposte') || !this.monsters.has(m) || m.hits <= 0) return;
    if (f.stunned || ch.paralysis || !this.rng.pct(R.RIPOSTE_PCT)) return;
    player.send('You strike back!');
    this.playerAttacks(player, m, this.game.inventory.weapon(ch, 'main') || R.UNARMED, 0, { riposte: true });
  }

  // A monster's missed blow may be a critical miss too (5%): it loses its
  // next attack; 1 in 10 of those, a monster with a weapon drops it (and
  // loses another attack picking it up), tooth and claw hurts itself for
  // 1-3 Hits, and a spirit only loses the attack.
  monsterCriticalMiss(m, player) {
    if (!this.fumbles.pct(R.CRIT_MISS_PCT)) return undefined;
    const name = fightName(m, true);
    const attacks = (this.templates[m.template] || {}).attacks || 'natural';
    m.skip = 1;
    if (attacks !== 'spirit' && this.fumbles.pct(R.FUMBLE_PCT)) {
      if (attacks === 'weapon') {
        m.skip = 2;
        m.disarmed = true;
        return player.send(`${name}'s weapon clatters to the ground.`);
      }
      const hurt = this.fumbles.range(R.SELF_INJURY[0], R.SELF_INJURY[1]);
      m.hits -= hurt;
      player.send(`${name} overreaches and hurts itself.${player.character.numbers ? ` (${hurt})` : ''}`);
      if (m.hits <= 0) this.monsterDies(m, player);
      return undefined;
    }
    return player.send(`${name} lunges, misses and stumbles.`);
  }

  // A missed blow may be a critical miss (5%): you lose your next turn; 1
  // in 10 of those knock your weapon to the floor at your feet (the user's
  // picks, 27 November 2026). Fists can't be dropped.
  criticalMiss(player, w, opts = {}) {
    const f = player.fight;
    if (!f || !this.fumbles.pct(R.CRIT_MISS_PCT)) return;
    f.lose = 1;
    const ch = player.character;
    const slot = opts.offhand ? 'off' : w.place === 'ranged' ? 'ranged' : 'main';
    const item = w.name && ch.equipment && ch.equipment[slot];
    if (item && this.fumbles.pct(R.FUMBLE_PCT)) {
      delete ch.equipment[slot];
      item.fumbled = slot; // picking it up puts it back in your hand
      item.fumbledBy = ch.name;
      // A unique weapon stays its owner's (design/archive/sharing-draft.md).
      if (this.game.inventory.isUnique(item)) {
        this.game.inventory.leaveFor(ch, item, ch.room);
        this.game.save(player);
      } else this.game.inventory.dropToFloor(ch.room, item);
      const name = this.game.inventory.name(item);
      const t = this.game.inventory.t(item) || {};
      const word = (t.keywords && t.keywords[0]) || (t.weapon) || name.replace(/\s*\(.*\)$/, '').split(/\s+/).pop();
      player.send(`Your ${name.replace(/^(a|an|the|some)\s+/i, '')} flies out of your hand and lands at your feet! (You lose your next turn. "get ${word}" to pick it up; in a fight that uses your turn.)`);
      this.game.toRoom(ch.room, `${ch.name}'s ${name.replace(/^(a|an|the|some)\s+/i, '')} goes flying.`, player);
      return;
    }
    player.send(w.place === 'ranged' || w.firearm
      ? 'Your shot goes badly wrong, and you fumble the next one. (You lose your next turn.)'
      : 'You swing wide and lose your footing. (You lose your next turn.)');
  }

  // Weapon effects (gear step; numbers approved 25 November 2026): extra
  // element damage 1 to (2 + item level / 10), ignoring armour, doubled
  // against a monster weak to it and none against one that resists; on 10%
  // of hits a special: fire burns 3 rounds, frost chills (-20% to hit you)
  // 3 rounds, lightning stuns (it loses its next attack).
  elementMult(m, el) {
    const t = this.templates[m.template] || {};
    if ((t.resists || []).includes(el)) return 0;
    return (t.weak || []).includes(el) ? 2 : 1;
  }

  elementRoll(w) {
    return this.rng.range(1, 2 + Math.floor((w.itemLevel || 1) / 10));
  }

  element(player, m, w) {
    const ch = player.character;
    const el = w.effect;
    const mult = this.elementMult(m, el);
    const name = fightName(m);
    if (!mult) {
      player.send(`${cap(name)} shrugs off the ${el}.`);
    } else {
      const dmg = this.elementRoll(w) * mult;
      if (el === 'fire' && this.game.slimes) this.game.slimes.seared(m);
      m.hits -= dmg;
      this.sharing.hurt(m, player, dmg);
      const num = ch.numbers ? ` (${dmg})` : '';
      player.send(`${ELEMENT_WORDS[el].hit.replace('{m}', name)}${mult > 1 ? ' It is weak to it!' : ''}${num}`);
    }
    if (m.hits <= 0 || !mult || !this.rng.pct(SPECIAL_CHANCE)) return;
    m.effects = m.effects || {};
    if (el === 'fire') m.effects.burn = { rounds: 3, w, by: player };
    if (el === 'frost') m.effects.chill = 3;
    if (el === 'lightning') m.stunned = true;
    player.send(ELEMENT_WORDS[el].special.replace('{M}', fightName(m, true)));
  }

  // At the end of a player's round: foes they set alight burn, whoever the
  // monster is attacking. Chill is one count shared by everybody, so it only
  // goes down on the round of the player being attacked, which is when the
  // monster strikes.
  elementsTick(player) {
    const f = player.fight;
    if (!f) return;
    for (const m of [...f.foes.keys()]) {
      const e = m.effects;
      if (!e || !this.monsters.has(m)) continue;
      if (e.burn && e.burn.by === player) {
        const dmg = this.elementRoll(e.burn.w) * this.elementMult(m, 'fire');
        m.hits -= dmg;
        this.sharing.hurt(m, player, dmg);
        player.send(`${fightName(m, true)} burns.${player.character.numbers ? ` (${dmg})` : ''}`);
        if (--e.burn.rounds <= 0) e.burn = null;
        if (m.hits <= 0) { this.monsterDies(m, player); continue; }
      }
      if (m.target === player && e.chill > 0 && --e.chill === 0) player.send(`${fightName(m, true)} shakes off the chill.`);
      if (e.venom && this.game.usePoison && this.game.usePoison.tick(player, m)) continue; // your venom, whoever it's attacking
    }
  }

  monsterAttacks(m, player) {
    // Somebody you're taking home may be the one it goes for (escort.js).
    if (this.game.escort && this.game.escort.takesBlow(player, m)) return undefined;
    const ch = player.character;
    const f = player.fight;
    const name = fightName(m, true);
    const inv = this.game.inventory;
    const e = player.effects || {};
    const me = m.effects || {};
    const defence = this.defenceValue(ch);
    // Evade, Dirty trick, Rebuke and Mage Armour make it harder to hit you
    // (Mage Armour's -10%: the mage fix, 28 November 2026).
    const mod = (e.evade > 0 ? -10 : 0) + (me.trick > 0 ? -10 : 0) + (me.rebuke > 0 ? -10 : 0) + (me.chill > 0 ? -20 : 0)
      + (e.armour > 0 ? -R.MAGE_ARMOUR_DODGE : 0)
      + R.levelGap(m.level, ch.level); // level gap (the class balance): +3% a level it is above you, more past 50
    if (!this.rng.pct(R.hitChance(m.attack, defence, mod))) {
      player.send(`${name} misses you.`);
      this.monsterCriticalMiss(m, player);
      return this.riposte(player, m);
    }
    // Armour takes a quarter of its total off every blow; Mage Armour,
    // Iron stance and Rebuke take off more. At least 1 gets through.
    let reduce = Math.floor(inv.armourTotal(ch) / 4);
    if (e.armour > 0 && this.game.skills) reduce += this.game.skills.mageArmour(ch);
    if (e.stance > 0) reduce += 2;
    if (e.wall > 0) reduce += R.SHIELD_WALL.less;
    if (me.rebuke > 0) reduce += 2;
    const deals = traits.blow(m, this.templates[m.template]);
    let raw = this.rng.range(deals.min, deals.max);
    // Monster critical hits: 3%, half as much damage again (the user's pick).
    if (this.fumbles.pct(R.MONSTER_CRIT_PCT)) {
      raw = Math.floor(raw * 1.5);
      player.send(`${name} lands a vicious blow!`);
    }
    let dmg = Math.max(1, raw - reduce);
    if (this.game.skills) dmg = this.game.skills.guarded(player, dmg); // a holy warrior's Guard
    if (f.ward && this.game.skills) dmg = this.game.skills.soaks(player, dmg, name); // a mage's Ward
    if (dmg <= 0) return undefined; // all of it soaked
    if (this.game.fightGear && this.game.fightGear.takesBlow(player, dmg, name)) return undefined; // Sumi's arm guard
    if (f.reloadingNow) f.reloadSpoiled = true; // any hit spoils a reload
    const max = pools(ch).hits;
    if (this.game.skills) this.game.skills.maybeSpoil(player); // a hit may spoil a spell

    const last = e.last > 0; // a warrior's Last stand: nothing below 1 Hit
    if (f.atZero && !last) return this.falls(player, m); // the next hit after staying up drops you
    // Endure (Ilomadar): once, a blow that would drop you leaves you at 1.
    if (!last && ch.hits - dmg <= 0 && e.endure > 0 && !e.endureUsed) {
      e.endureUsed = true;
      ch.hits = 1;
      player.send(`${name}'s blow should have dropped you, but you endure! (1 Hit left.)`);
      return undefined;
    }
    if (!last && ch.hits - dmg <= 0) {
      // Halfling Lucky: once per fight, that hit misses instead.
      if (ch.ancestry === 'halfling' && !f.luckyUsed) {
        f.luckyUsed = true;
        player.send(`${name}'s blow should have dropped you, but luck is with you: it misses!`);
        return undefined;
      }
      if (!f.zeroUsed && this.rng.pct(R.willChance(effectiveStats(ch).wil, -10 + this.unshaken(player)))) {
        f.zeroUsed = true;
        f.atZero = true;
        ch.hits = 0;
        player.send(`${name} beats you down to nothing, but you stay on your feet by will alone!`);
        return undefined;
      }
      ch.hits = 0;
      return this.falls(player, m);
    }

    ch.hits -= dmg;
    const [, verbs, extra] = this.hitWords(dmg, max);
    const num = ch.numbers ? ` (${dmg})` : '';
    player.send(`${name} ${verbs} you${extra}.${num}`);
    if (ch.hits <= 0 && this.game.skills.stands(player)) player.send('It should have dropped you. You don\'t go down.');
    if (this.game.poison) this.game.poison.bitten(player, m); // a venomous bite may poison
    if (this.game.burning) this.game.burning.hit(player, m); // a flame attack may set you alight
    if (this.game.slimes) this.game.slimes.hit(player, m); // its acid may mark your armour
    if (this.game.conditions) this.game.conditions.hit(player, m); // it may paralyse or slow you
    // A big blow: roll Will or lose your next round. Dwarves are Steady.
    if (dmg >= Math.ceil(max / 3)) {
      const steady = ch.ancestry === 'dwarf' ? 10 : 0;
      if (!this.rng.pct(R.willChance(effectiveStats(ch).wil, steady + this.unshaken(player)))) {
        f.stunned = true;
        player.send('The blow knocks you off your feet!');
      }
    }
    if (this.game.skills) this.game.skills.struck(player, m, dmg); // Forgefire and Verdict
    return undefined;
  }

  // Mastercrafted drops (gear step, half B; approved 26 November 2026,
  // design/gear-draft.md, section 6). Monsters of level 5 and up may leave
  // a mastercrafted item of their tier (level rounded down to 5): the
  // chance gives about 12 drops while levelling through a tier, tripled
  // for tough and named monsters. Mostly armour and jewellery, carrying
  // +1 (tiers 10-15), +2 (20-30) or +3 (35-40), +4 (45-50), +5 (55-60), +6 (65-70), +7 (75-80), +8 (85-90) or +9 (95-100) to one stat, three times
  // in four one of the killer's class's main stats; now and then a weapon
  // (+1 damage, no bonus). Tier 5 items carry no bonus.
  dropChance(tier, kind) {
    let kills = 0;
    for (let L = tier; L < tier + 5; L++) kills += R.experienceToNext(L) / (10 * L);
    return Math.min(100, (100 * DROPS_PER_TIER * (kind === 'tough' || kind === 'named' ? 3 : 1)) / kills);
  }

  // ownerOf: who the item is for, when a kill is shared (sharing.js).
  mastercraftedDrop(m, killer, ownerOf = () => killer) {
    const tier = Math.min(100, Math.floor(m.level / 5) * 5);
    if (tier < 5) return null;
    // "mastercrafted: sure": always (the lighthouse's bosses, the user's pick "Both").
    const sure = (this.templates[m.template] || {}).sureMastercrafted;
    if (!sure && !this.rng.pct(this.dropChance(tier, m.kind))) return null;
    return this.mastercraftedItem(tier, ownerOf);
  }

  // One mastercrafted item of a tier, for whoever ownerOf gives it to.
  mastercraftedItem(tier, ownerOf) {
    const ids = Object.keys(this.game.inventory.templates).filter((id) => id.startsWith(`gear/t${tier}-`));
    const kind = this.rng.pct(WEAPON_DROP_PCT) ? 'weapon' : 'armour';
    const pool = ids.filter((id) => this.game.inventory.templates[id].kind === kind);
    if (!pool.length) return null;
    const id = pool[this.rng.range(0, pool.length - 1)];
    const item = { t: id, q: 'mastercrafted' };
    const owner = ownerOf(item);
    const bonus = tier >= 95 ? 9 : tier >= 85 ? 8 : tier >= 75 ? 7 : tier >= 65 ? 6 : tier >= 55 ? 5 : tier >= 45 ? 4 : tier >= 35 ? 3 : tier >= 20 ? 2 : tier >= 10 ? 1 : 0;
    if (bonus && this.game.inventory.templates[id].kind === 'armour') {
      const main = CLASS_MAIN[owner && owner.character && owner.character.className];
      const stats = main && this.rng.pct(75) ? main : STATS;
      item.b = { [stats[this.rng.range(0, stats.length - 1)]]: bonus };
    }
    return item;
  }

  // Experience for a kill. A war band pays, between all its members, what
  // one monster of the band's level would (the user's pick, "One between
  // them", 28 November 2026).
  experienceFor(player, m) {
    const level = player.character.level || 1;
    // "experience: up to level N" in the area file: none above that level.
    const t = this.templates[m.template];
    if (t && t.xpUpTo && level > t.xpUpTo) return 0;
    return this.experienceAt(level, m);
  }

  // What it pays a character of this level.
  experienceAt(level, m) {
    if (m.pays) return Math.round(R.experienceFor(level, m) * m.pays); // a dungeon's boss: by its Hits
    if (!m.band) return R.experienceFor(level, m) * (m.flags && m.flags.includes('huge') ? R.HUGE : 1);
    return Math.round(R.experienceFor(level, { level: m.band.level, kind: m.kind }) / m.band.size);
  }

  // What one that gives up leaves you to take from ("hoard:", "gives:";
  // design/archive/dragon-draft.md, section 6): its coins, shared as usual, and for
  // everyone who fought it one item they don't have yet, first those meant
  // for their class. Those who fell in the fight get theirs too, if they
  // climb back up for it before it's gone.
  leaveHoard(m, killer, helpers) {
    const { game } = this;
    const t = this.templates[m.template];
    const inv = game.inventory;
    const coins = Math.round(R.coinsFor(m.level, m.kind, (a, b) => this.rng.range(a, b)) * (m.pays || 1));
    const fell = [...game.players.values()].filter((p) => !helpers.includes(p) && this.sharing.fought(m, p) && game.dungeons.member(p, m.dungeon));
    const owners = new Map();
    for (const p of [...helpers, ...fell]) {
      const ch = p.character;
      const lacks = (t.gives || []).filter((g) => !inv.owns(ch, g.item));
      const fits = lacks.filter((g) => (!g.classes || g.classes.includes(ch.className)) && game.classes.mayWield(ch, inv.templates[g.item]));
      const pool = fits.length ? fits : lacks;
      if (pool.length) owners.set({ t: pool[this.rng.range(0, pool.length - 1)].item }, p);
    }
    // Prefect Shu: what a dead boss would have dropped (design/archive/park-draft.md).
    if (t.sureMastercrafted) {
      const next = this.sharing.turns(m, helpers);
      this.mastercraftedDrop(m, killer, (item) => { const p = next(item); owners.set(item, p); return p; });
    }
    for (const [item, p] of this.prizesFor(t, helpers)) owners.set(item, p);
    const heap = { name: t.hoard, hoard: true, rotAt: this.now + CORPSE_ROT_SECONDS, coins, items: [...owners.keys()] };
    this.sharing.setAside(heap, helpers, killer, owners, CORPSE_ROT_SECONDS);
    this.corpses.set(m.room, [...(this.corpses.get(m.room) || []), heap]);
    this.sharing.tellHoard(heap, helpers, fell, cap(the(m.name)));
  }

  // A dungeon boss's own pieces ("prizes:"; design/archive/dungeon-loot-draft.md):
  // everyone who shared the kill rolls for themselves, and only gets one meant
  // for their class that they don't have yet. Returns [item, player] pairs.
  prizesFor(t, helpers) {
    const inv = this.game.inventory;
    const won = [];
    for (const p of t.prizes ? helpers : []) {
      if (!this.rng.pct(t.prizes.chance)) continue;
      const ch = p.character;
      const pool = t.prizes.items.filter((g) => (!g.classes || g.classes.includes(ch.className)) && !inv.owns(ch, g.item)
        && this.game.classes.mayWield(ch, inv.templates[g.item]));
      if (pool.length) won.push([{ t: pool[this.rng.range(0, pool.length - 1)].item }, p]);
    }
    return won;
  }

  // Gone without a fight, corpse or loot (the cinder-wight, prayed to ash).
  // It comes back like any other monster.
  goesAway(m) {
    this.monsters.delete(m);
    if (m.slot) { m.slot.instance = null; m.slot.diedAt = this.now; }
  }

  monsterDies(m, killer) {
    if (m.brood && this.game.slimes.pieceDies(m, killer)) return; // there are more pieces of it
    const room = m.room;
    const helpers = this.sharing.helpers(m, killer);
    const shared = helpers.length > 1;
    this.monsters.delete(m);
    if (this.game.dungeons) this.game.dungeons.died(m);
    if (m.slot) { m.slot.instance = null; m.slot.diedAt = this.now; }
    if (m.flags.includes('yields')) {
      // Sparring partners and dummies give up: no corpse, no loot.
      killer.send(`${cap(the(m.name))} is beaten.`);
      this.game.toRoom(room, `${cap(the(m.name))} is beaten.`, killer);
      // What the room sees when it gives up (Asta, in Shut-Gate Keep).
      const { dies, hoard } = this.templates[m.template] || {};
      if (dies) { killer.send(dies); this.game.toRoom(room, dies, killer); }
      if (hoard) this.leaveHoard(m, killer, helpers);
    } else {
      // What it leaves: coins (animals carry none) and any loot it rolls.
      const t = this.templates[m.template] || { loot: [] };
      // A war band member carries its share of one band-level monster's coins.
      const coins = m.flags.includes('animal') ? 0
        : m.band ? Math.floor(R.coinsFor(m.band.level, m.kind, (a, b) => this.rng.range(a, b)) / m.band.size)
          : Math.round(R.coinsFor(m.level, m.kind, (a, b) => this.rng.range(a, b)) * (m.pays || (m.flags.includes('huge') ? R.HUGE : 1)));
      const items = (t.loot || []).filter((l) => this.rng.pct(l.chance)).map((l) => ({ t: l.item }));
      // A shared kill: each item is for one helper (sharing.js).
      const owners = new Map();
      const next = shared ? this.sharing.turns(m, helpers) : () => killer;
      const ownerOf = (item) => { const p = next(item); owners.set(item, p); return p; };
      // Unique items first, since not everyone may have them.
      const unique = (i) => (this.game.inventory.isUnique(i) ? 0 : 1);
      [...items].sort((a, b) => unique(a) - unique(b)).forEach(ownerOf);
      const found = this.mastercraftedDrop(m, killer, ownerOf);
      if (found) items.push(found);
      for (const [item, p] of this.prizesFor(t, helpers)) { items.push(item); owners.set(item, p); }
      const list = this.corpses.get(room) || [];
      const corpse = { name: `the corpse of ${m.name}`, rotAt: this.now + CORPSE_ROT_SECONDS, coins, items };
      if (shared) this.sharing.setAside(corpse, helpers, killer, owners);
      list.push(corpse);
      this.corpses.set(room, list);
      killer.send(`${cap(the(m.name))} dies.`);
      this.game.toRoom(room, `${cap(the(m.name))} dies.`, killer);
      // What the room sees after ("dies:", the drowned captain's crew).
      if (t.dies) { killer.send(t.dies); this.game.toRoom(room, t.dies, killer); }
      if (shared) this.sharing.tell(corpse, helpers);
    }
    // Everyone who hurt it, or healed someone fighting it, earns their share of the experience, and the
    // whole kill for quests (and, in the grey zone, may solve a task by
    // fighting). For everyone else fighting it, the fight is just over.
    // Worked out before anyone is paid: a share can raise a level, and that
    // mustn't change the next player's.
    const pay = new Map(helpers.map((p) => [p, this.sharing.experience(p, m, helpers)]));
    for (const p of this.game.players.values()) {
      if (p.fight && p.fight.foes.has(m)) {
        p.fight.foes.delete(m);
        if (p.fight.target === m) p.fight.target = null;
      }
      if (!helpers.includes(p)) continue;
      this.game.gainExperience(p, pay.get(p));
      if (this.game.zone) this.game.zone.onKill(p, m, room);
      if (this.game.quests) this.game.quests.onKill(p, m, room);
      if (this.game.standing) this.game.standing.onKill(p, m);
    }
    this.joinWhenFree(m, killer);
  }

  // ---------- GM kill and revive (the user's picks, 29 November 2026) ----------

  // "gm kill": it dies at once and counts as a real kill ("Counts as a
  // real kill"): corpse, coins, loot, and experience and quest credit for
  // the GM (shared with anyone else who hurt it), as if the GM had fought it.
  gmKill(player, m) {
    if (!player.fight) player.fight = this.newFight();
    if (!player.fight.foes.has(m)) player.fight.foes.set(m, 0);
    this.sharing.hurt(m, player, m.hits);
    m.hits = 0;
    this.monsterDies(m, player);
    if (player.fight && !player.fight.foes.size) player.fight = null;
  }

  // "gm revive" for monsters ("Heal or bring back"): living ones here with
  // that name (or all, for "all") are healed to full; if none is alive,
  // dead ones from this room's spawn places come back now. Returns the
  // names healed and brought back.
  gmRevive(roomId, word) {
    const all = word === 'all';
    const w = String(word || '').toLowerCase();
    const matches = (keywords) => all || keywords.includes(w) || keywords.some((k) => k.startsWith(w));
    const healed = [];
    const living = this.monstersIn(roomId).filter((m) => matches(m.keywords));
    for (const m of all ? living : living.slice(0, 1)) {
      m.hits = m.maxHits;
      m.stunned = false;
      healed.push(m.name);
    }
    const back = [];
    if (all || !living.length) {
      const empty = this.slots.filter((s) => s.room === roomId && !s.instance && this.templates[s.template]
        && matches(this.templates[s.template].keywords));
      for (const slot of all ? empty : empty.slice(0, 1)) {
        // A war band member rejoins the band still standing, if any.
        let band = null;
        if (slot.group && slot.group.band) {
          const mate = slot.group.slots.map((s) => s.instance).find((o) => o && o.band);
          band = mate ? mate.band : { level: slot.group.band, size: slot.group.slots.length, group: slot.group };
        }
        slot.instance = this.spawn(slot.template, roomId, slot, { band });
        slot.diedAt = null;
        this.game.toRoom(roomId, `${cap(slot.instance.name)} is here again.`);
        back.push(slot.instance.name);
      }
    }
    return { healed, back };
  }

  // Death itself (corpse, menhir, penalty) is in death.js.
  falls(player, killer) {
    this.game.death.dies(player, killer);
  }

  // ---------- Time ----------

  // guard: see game.tick. An error in one fight leaves the others going.
  tick(seconds, guard = (what, run) => run()) {
    this.now += seconds;
    if (this.game.slimes) guard('slimes', () => this.game.slimes.tick());
    if (this.game.bossMoves) guard('boss moves', () => this.game.bossMoves.tick());
    for (const player of [...this.game.players.values()]) guard('a fight', () => this.fightTick(player, seconds));
    guard('monsters coming back', () => {
      for (const m of [...this.monsters]) if (m.away && this.now >= m.away.until) this.returnFromAway(m);
    });
    guard('corpses', () => this.rotCorpses());
    guard('refilling areas', () => this.refillAreas());
  }

  fightTick(player, seconds) {
    // A friend killed the last of them: their fight is over too, or the next one
    // would start with its once-a-fight skills used (design/archive/keep-no-priest-draft.md).
    if (player.fight && !player.fight.foes.size) {
      player.fight = null;
      player.send('The fight is over.');
    }
    if (!this.inFight(player)) return;
    player.fight.roundIn -= seconds;
    while (player.fight && player.fight.roundIn <= 0) {
      try {
        this.round(player);
      } finally { // even after an error, or the missed rounds would all come at once later
        if (player.fight) player.fight.roundIn += this.roundLength(player);
      }
    }
  }

  rotCorpses() {
    for (const [room, list] of this.corpses) {
      const left = list.filter((c) => c.rotAt > this.now);
      for (const c of list) if (c.hoard && !left.includes(c)) this.game.toRoom(room, `There's nothing left of ${c.name}.`);
      if (list.some((c) => !c.hoard && !left.includes(c))) this.game.toRoom(room, 'A corpse rots away.');
      if (left.length) this.corpses.set(room, left); else this.corpses.delete(room);
    }
  }

  refillAreas() {
    for (const [area, at] of this.nextReset) {
      if (this.now < at) continue;
      this.nextReset.set(area, this.now + AREA_RESET_SECONDS);
      for (const slot of this.slots) {
        if (slot.area !== area || slot.instance) continue;
        if (slot.named && slot.diedAt !== null && this.now - slot.diedAt < NAMED_RESET_SECONDS) continue;
        this.fillSlot(slot);
      }
    }
  }
}

module.exports = { Combat, AREA_RESET_SECONDS, NAMED_RESET_SECONDS, CORPSE_ROT_SECONDS, BAND_NAMES };
