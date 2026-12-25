// Ready-made test characters for GMs (design/archive/test-characters-draft.md,
// approved by the user on 23 December 2026, "Build it"): a character of any
// class and level with its skills, stat raises and gear, made from the GM
// screen, and changed while playing with "gm remake".
//
// They are marked "test: true" in the save. Everything here refuses to touch
// a character without that mark.
const { GameError } = require('./errors');
const { STATS } = require('./ancestries');
const { pools } = require('./characters');
const { CLASSES, GODS } = require('./class-data');
const { STAT_CAP } = require('./raises');
const I = require('./items');
const R = require('./combat-rules');

const LEAST = 5;
const DROPS = 6; // mastercrafted drops in each five levels: what the bosses are set for (boss-gear-draft.md)
const COINS = 1000; // 10 gold towers
const JUST_UNDER = 10; // stories this close under your level are left to play
const PACK = [['common/healing-draught', 5], ['common/torch', 3]];
const GEARS = { found: 'found gear', plain: 'plain shop gear' };

// What the fights were tuned with (sim/rules.js; a test keeps them the same):
// stats before any raise, and the ones raised, in turn. weight: armour.
const BUILDS = {
  warrior: { stats: { str: 13, dex: 11, hea: 12, int: 5, spi: 5, wil: 14 }, grow: ['str', 'hea', 'dex'], weight: 'heavy', weapons: ['sword'], off: 'common/kite-shield' },
  rogue: { stats: { str: 9, dex: 15, hea: 11, int: 6, spi: 5, wil: 14 }, grow: ['dex', 'str', 'hea'], weight: 'light', weapons: ['dagger', 'dagger'] },
  scout: { stats: { str: 8, dex: 15, hea: 11, int: 6, spi: 5, wil: 15 }, grow: ['dex', 'hea', 'str'], weight: 'light', weapons: ['bow'] },
  mage: { stats: { str: 5, dex: 10, hea: 10, int: 15, spi: 5, wil: 15 }, grow: ['int', 'hea', 'wil'], weight: 'cloth', weapons: ['staff'] },
  priest: { stats: { str: 10, dex: 9, hea: 11, int: 5, spi: 14, wil: 11 }, grow: ['spi', 'dex', 'hea'], weight: 'medium', weapons: ['mace'], off: 'common/buckler' },
  'holy warrior': { stats: { str: 12, dex: 10, hea: 12, int: 5, spi: 12, wil: 9 }, grow: ['str', 'spi', 'hea'], weight: 'heavy', weapons: ['mace'], off: 'common/kite-shield' },
};

// The camp that suits each level (the draft, section 4), highest first.
const CAMPS = [
  [90, 'last-door/doorway'], [80, 'border/way-house'], [70, 'rampart/low-door'], [60, 'below/wardens-post'],
  [50, 'deep-ice/windbreak'], [40, 'northern-sea/hunters-camp'], [30, 'beast-wastes/gulls-promise'],
  [20, 'tribe-lands/crossing-camp'], [15, 'old-mines/miners-rest'], [10, 'near-tundra/winter-camp'],
  [LEAST, 'west-square/pig-and-shield'],
];

const a = (w) => (/^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
const tierOf = (level) => Math.floor(level / 5) * 5;

// Stats and raises at a level, by the game's own rules: a raise every 5 levels,
// +1 to two different stats, none above 25; the main stats in turn.
function statsAt(cls, level) {
  const { grow } = BUILDS[cls];
  const stats = { ...BUILDS[cls].stats };
  const rest = STATS.filter((s) => !grow.includes(s));
  const raises = [];
  for (let i = 0; i < Math.floor(level / 5); i++) {
    const order = [...grow.map((_, j) => grow[(2 * i + j) % grow.length]), ...rest];
    const pair = order.filter((s) => stats[s] < STAT_CAP).slice(0, 2);
    for (const s of pair) stats[s] += 1;
    raises.push(pair);
  }
  return { stats, raises };
}

// The newest set from the shops, with no bonuses.
function plainGear(cls, level, weapons = BUILDS[cls].weapons) {
  const b = BUILDS[cls];
  const tier = tierOf(level);
  const eq = {};
  for (const s of ['chest', 'legs', 'head', 'hands', 'feet']) eq[s] = { t: `gear/t${tier}-${b.weight}-${s}` };
  eq[weapons[0] === 'bow' ? 'ranged' : 'main'] = { t: `gear/t${tier}-${weapons[0]}` };
  if (weapons[1]) eq.off = { t: `gear/t${tier}-${weapons[1]}` };
  if (b.off) eq.off = { t: b.off };
  return eq;
}

// What someone has found by this level: every tier's mastercrafted drops from
// the game's own code, and the best for each place, over the plain gear given.
// Shared with the simulator (sim/group-skills.js), which the bosses were set
// with, so the order of the dice matters. main: the class's main stats; a point
// of the first counts 1, of the others 0.6, of the rest 0.1, and 4 armor 1.
function foundGear(game, owner, cls, level, plain, { drops = DROPS, main = BUILDS[cls].grow } = {}) {
  const view = (i) => I.itemView(game.inventory.templates[i.t], i);
  const worth = (i) => {
    const v = view(i);
    return I.armourValue(v) / 4 + Object.entries(v.bonus || {}).reduce((sum, [s, n]) => sum + (s === 'dex' ? Math.min(n, R.GEAR_DEX_CAP) : n) * (s === main[0] ? 1 : main.includes(s) ? 0.6 : 0.1), 0);
  };
  const top = tierOf(level);
  const found = [];
  for (let t = 5; t <= top; t += 5) {
    const n = t < top ? drops : Math.round((drops * (level - top)) / 5);
    for (let i = 0; i < n; i++) found.push(game.combat.mastercraftedItem(t, () => owner));
  }
  const eq = { ...plain };
  const usable = found.filter((i) => i && view(i).kind === 'armour' && I.mayWearWeight(cls, view(i).weight)).sort((x, y) => worth(y) - worth(x));
  for (const i of usable) {
    const s = view(i).slot;
    const places = ['finger', 'trinket'].includes(s) ? [`${s}1`, `${s}2`] : [s];
    const free = places.find((x) => !eq[x] || (!eq[x].q && worth(eq[x]) < worth(i)));
    if (free) eq[free] = i;
  }
  for (const s of ['main', 'off', 'ranged']) { // a weapon of their own kind and tier
    const i = eq[s] && found.find((f) => f && f.t === eq[s].t);
    if (i) eq[s] = { t: i.t, q: 'mastercrafted' };
  }
  return eq;
}

class TestCharacters {
  constructor(game) {
    this.game = game;
  }

  // ---------- Checking what was asked for ----------

  // { cls, god, level, gear, start } from the page or a typed command.
  check({ className, god, level, gear = 'found', start = 'camp' } = {}) {
    const cls = String(className || '').trim().toLowerCase();
    if (!Object.hasOwn(BUILDS, cls)) throw new GameError(`Pick a class: ${Object.keys(BUILDS).join(', ')}.`);
    const g = String(god || '').trim().toLowerCase() || null;
    if (CLASSES[cls].god && !(g && Object.hasOwn(GODS, g))) throw new GameError(`${a(cls).replace(/^./, (c) => c.toUpperCase())} needs a god: ${Object.keys(GODS).join(', ')}.`);
    const n = Number(level);
    if (!Number.isInteger(n) || n < LEAST || n > R.LEVEL_CAP) throw new GameError(`Give a level from ${LEAST} to ${R.LEVEL_CAP}.`);
    if (!Object.hasOwn(GEARS, gear)) throw new GameError('Pick found gear or plain shop gear.');
    const room = start === 'camp' ? this.camp(n) : start;
    if (start !== 'camp' && !this.doors(n).some((d) => d.id === start)) throw new GameError('That dungeon is too high for this level.');
    if (!this.game.rooms[room]) throw new GameError('That starting place isn\'t in the world.');
    return { cls, god: CLASSES[cls].god ? g : null, level: n, gear, room };
  }

  camp(level) {
    return CAMPS.find(([from]) => level >= from)[1];
  }

  // The dungeon doors open to this level.
  doors(level = R.LEVEL_CAP) {
    return Object.values(this.game.rooms).filter((r) => r.dungeon && r.dungeon.level <= level)
      .map((r) => ({ id: r.id, name: r.dungeon.name, level: r.dungeon.level })).sort((x, y) => x.level - y.level);
  }

  // Stories done before: those more than ten levels under this one, and any
  // that a story from there up to this level needs first.
  storiesDone(level) {
    const { quests } = this.game.quests.script;
    const stories = Object.entries(quests).filter(([, q]) => !q.daily);
    const done = new Set(stories.filter(([, q]) => q.level < level - JUST_UNDER).map(([id]) => id));
    for (const [, q] of stories.filter(([, x]) => x.level <= level)) {
      for (let id = q.after; id; id = (quests[id] || {}).after) done.add(id);
    }
    return [...done];
  }

  // ---------- Making ----------

  // Everything about the character but its name, in place.
  build(ch, { cls, god, level, gear, room }) {
    const { game } = this;
    for (const k of Object.keys(ch)) if (!['name', 'created', 'mapped', 'numbers', 'prompt', 'webPrompt'].includes(k)) delete ch[k];
    const { stats, raises } = statsAt(cls, level);
    const at = game.clock().toISOString();
    Object.assign(ch, {
      test: true, room, ancestry: 'human', stats, raises, languages: ['common', 'dwarvish'], speaking: 'common',
      level, xp: 0, className: cls, god, caster: CLASSES[cls].caster,
      skills: game.classes.skillsFor(cls, god).filter((s) => s.level <= level).map((s) => s.id),
      zone: { started: true, done: true, met: [], tasks: {}, items: [], itemIds: [], offered: [cls] },
      kitGiven: true, classKit: true, coins: COINS, inventory: [], equipment: {},
      quests: { active: {}, done: Object.fromEntries(this.storiesDone(level).map((id) => [id, at])) },
    });
    if (ch.prompt === undefined) ch.prompt = true;
    const weapons = cls === 'holy warrior' && god === 'praxas' ? ['sword'] : BUILDS[cls].weapons;
    const plain = plainGear(cls, level, weapons);
    ch.equipment = gear === 'found' ? foundGear(game, { character: ch }, cls, level, plain) : plain;
    for (const [id, n] of PACK) for (let i = 0; i < n; i++) ch.inventory.push({ t: id });
    const max = pools(ch);
    Object.assign(ch, { hits: max.hits, stamina: max.stamina, power: max.power });
  }

  describe(ch, gear) {
    return `level ${ch.level} ${ch.className}${ch.god ? ` of ${GODS[ch.god].name}` : ''}, in ${GEARS[gear]}, at ${this.game.gmScreen.roomName(ch.room)}`;
  }

  // From the GM screen: a new one on the GM's own account.
  make(account, body) {
    this.gmOnly(account);
    const want = this.check(body);
    const ch = this.game.accounts.createCharacter(account, body.name);
    this.build(ch, want);
    this.game.accounts.save(account);
    return this.game.gmScreen.record(account.name, `Made the test character ${ch.name}: ${this.describe(ch, want.gear)}.`);
  }

  // "gm remake 60", "gm remake 60 mage", "gm remake 60 priest praxas", with
  // "plain" at the end for shop gear.
  remake(player, text) {
    const { game } = this;
    const ch = player.character;
    this.gmOnly(player.account);
    if (!ch.test) return player.send('GM: this isn\'t a test character, so it can\'t be remade. Make one on the GM screen.');
    if (game.combat.inFight(player)) return player.send('GM: finish the fight first, or flee.');
    const words = String(text || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const gear = words[words.length - 1] === 'plain' ? 'plain' : 'found';
    if (gear === 'plain') words.pop();
    const level = words.shift();
    const lastGod = Object.hasOwn(GODS, words[words.length - 1] || '') ? words.pop() : null;
    let want;
    try {
      want = this.check({ level, className: words.join(' ') || ch.className, god: lastGod || ch.god, gear });
    } catch (err) {
      if (!(err instanceof GameError)) throw err;
      return player.send(`GM: ${err.message} For example: gm remake 60, gm remake 60 mage, gm remake 60 priest praxas.`);
    }
    // Out of where they stand, then made anew, then into the camp.
    const from = ch.room;
    this.forget(ch);
    this.build(ch, want);
    Object.assign(player, { effects: {}, fight: null, hidden: false, ropePending: null, choice: null, discarding: null, regen: { hits: 0, stamina: 0, power: 0 } });
    const to = ch.room;
    ch.room = from;
    player.send(`GM: you are now a ${this.describe({ ...ch, room: to }, want.gear)}.`);
    game.gmScreen.record(player.account.name, `Remade the test character ${ch.name}: ${this.describe({ ...ch, room: to }, want.gear)}.`);
    return game.moveTo(player, null, `${ch.name} vanishes.`, to, `${ch.name} appears.`);
  }

  // ---------- Deleting ----------

  // The GM's own test characters, for the page.
  list(account) {
    return account.characters.filter((c) => c.test)
      .map((c) => ({ name: c.name, label: `${c.name}, level ${c.level} ${c.className}${c.god ? ` of ${GODS[c.god].name}` : ''}` }));
  }

  delete(account, name) {
    this.gmOnly(account);
    const ch = this.game.accounts.findCharacter(account, name);
    if (!ch) throw new GameError('You have no character by that name.');
    if (!ch.test) throw new GameError(`${ch.name} isn't a test character, so it can't be deleted here.`);
    if (this.game.players.has(ch.name.toLowerCase())) throw new GameError(`${ch.name} is in the world. Quit first.`);
    this.forget(ch);
    this.game.accounts.deleteCharacter(account, ch);
    return this.game.gmScreen.record(account.name, `Deleted the test character ${ch.name}.`);
  }

  // Nothing of theirs is left lying about: corpses and dropped unique items.
  forget(ch) {
    this.game.death.owners.delete(ch.name.toLowerCase());
    this.game.inventory.returnLoose(ch);
  }

  gmOnly(account) {
    if (!account || !account.gm) throw new GameError('This page is for GMs.');
  }

  // What the page's box offers.
  options(account) {
    return {
      classes: Object.keys(BUILDS).map((id) => ({ id, god: Boolean(CLASSES[id].god) })),
      gods: Object.entries(GODS).map(([id, g]) => ({ id, name: g.name })),
      least: LEAST, most: R.LEVEL_CAP,
      camps: CAMPS.map(([from, id]) => ({ from, name: this.game.gmScreen.roomName(id) })),
      doors: this.doors(),
      mine: this.list(account),
    };
  }
}

module.exports = { TestCharacters, BUILDS, CAMPS, DROPS, PACK, statsAt, plainGear, foundGear };
