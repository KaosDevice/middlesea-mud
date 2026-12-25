// Character creation rules and the numbers that come from a character's
// stats: point buy, ancestry adjustments, Hits, Stamina and Power.
const { GameError } = require('./errors');
const { STATS, STAT_NAMES, LANGUAGES, ANCESTRIES } = require('./ancestries');
const { GEAR_DEX_CAP, classExtraHits } = require('./combat-rules');

const BASE = 5;
const POINTS = 30;
const MIN = 1;
const MAX_AT_CREATION = 20;

const named = (s) => STAT_NAMES[s] || s;

// The ancestry's adjustments, including the player's own choices.
function adjustments(ancestryId, choices = {}) {
  const a = ANCESTRIES[ancestryId];
  const adj = Object.fromEntries(STATS.map((s) => [s, 0]));
  for (const s of a.plus) adj[s] += 1;
  for (const s of a.minus) adj[s] -= 1;
  const plus = Array.isArray(choices.plus) ? choices.plus : [];
  const minus = Array.isArray(choices.minus) ? choices.minus : [];

  if (a.choice === 'human' || a.choice === 'half-orc') {
    const wantPlus = a.choice === 'human' ? 2 : 1;
    const wantMinus = a.choice === 'human' ? 2 : 1;
    if (plus.length !== wantPlus || minus.length !== wantMinus) {
      throw new GameError(`${a.name}: choose ${wantPlus} stat${wantPlus > 1 ? 's' : ''} for +1 and ${wantMinus} for -1.`);
    }
    for (const s of [...plus, ...minus]) if (!STATS.includes(s)) throw new GameError(`Unknown stat "${s}".`);
    if (new Set(plus).size !== plus.length || new Set(minus).size !== minus.length) {
      throw new GameError('Choose different stats; the same stat can\'t be picked twice.');
    }
    if (plus.some((s) => minus.includes(s))) throw new GameError('No stat can get both a +1 and a -1.');
    if (a.choice === 'half-orc' && [...plus, ...minus].some((s) => s === 'str' || s === 'wil')) {
      throw new GameError('Half-orcs\' free +1 and -1 can\'t go on Strength or Will.');
    }
    for (const s of plus) adj[s] += 1;
    for (const s of minus) adj[s] -= 1;
  } else if (plus.length || minus.length) {
    throw new GameError(`${a.name}s don't choose their own adjustments.`);
  }
  return adj;
}

// Check a full character build and return what to save, or throw.
// build = { ancestry, spend: { str: n, ... }, choices: { plus, minus }, extraLanguage }
function buildCharacter(build) {
  if (!build || typeof build !== 'object') throw new GameError('Missing character details.');
  const a = ANCESTRIES[build.ancestry];
  if (!a) throw new GameError('Choose an ancestry.');

  const spend = build.spend || {};
  let total = 0;
  for (const s of STATS) {
    const n = spend[s] ?? 0;
    if (!Number.isInteger(n) || n < 0) throw new GameError(`Points for ${named(s)} must be a whole number, 0 or more.`);
    total += n;
  }
  if (total !== POINTS) throw new GameError(`Spend exactly ${POINTS} points (you have spent ${total}).`);

  const adj = adjustments(build.ancestry, build.choices);
  const stats = {};
  for (const s of STATS) {
    stats[s] = BASE + (spend[s] ?? 0) + adj[s];
    if (stats[s] > MAX_AT_CREATION) throw new GameError(`${named(s)} would be ${stats[s]}; the most at creation is ${MAX_AT_CREATION}.`);
    if (stats[s] < MIN) throw new GameError(`${named(s)} would be ${stats[s]}; the least is ${MIN}.`);
  }

  const languages = ['common'];
  if (a.language) languages.push(a.language);
  if (build.ancestry === 'human') {
    const extra = build.extraLanguage;
    if (!LANGUAGES[extra] || extra === 'common') throw new GameError('Humans choose one extra language.');
    languages.push(extra);
  } else if (build.extraLanguage) {
    throw new GameError('Only humans choose an extra language.');
  }

  return { ancestry: build.ancestry, stats, languages };
}

// Pools. Before a class is chosen (level 5) everyone has Hits and Stamina;
// casters (mages: arcane, priests: divine) swap Stamina for Power when they
// choose their class. Holy warriors keep full Stamina and get a smaller
// Power pool: half of (Spirit + level), rounded down (the user's choice).
function pools(ch) {
  const level = ch.level || 1;
  const caster = ch.caster === 'arcane' || ch.caster === 'divine';
  const holy = ch.caster === 'holy';
  const st = effectiveStats(ch);
  // Dawn elves' City arcana: +2 Power once they have a Power pool.
  const arcana = ch.ancestry === 'dawn-elf' ? 2 : 0;
  let power = 0;
  if (caster) power = (ch.caster === 'arcane' ? st.int : st.spi) + level + arcana;
  else if (holy) power = Math.floor((st.spi + level) / 2) + arcana;
  return {
    // Rogues, priests and holy warriors get extra Hits (the class balance,
    // 30 November 2026); Stamina is unchanged.
    hits: st.str + st.hea + level + classExtraHits(ch.className, level),
    stamina: caster ? 0 : st.str + st.hea + level,
    power,
  };
}

// Gear bonuses (gear step, 25 November 2026): worn items can carry stat
// bonuses ("bonus: str +1"). The item templates are handed over by the
// inventory when the world loads.
let itemTemplates = {};
function setItemTemplates(templates) {
  itemTemplates = templates || {};
}

// What worn gear adds to each stat.
function gearBonus(ch) {
  const total = {};
  for (const item of Object.values((ch && ch.equipment) || {})) {
    const t = item && require('./items').itemView(itemTemplates[item.t], item);
    for (const [s, n] of Object.entries((t && t.bonus) || {})) total[s] = (total[s] || 0) + n;
  }
  // Gear adds at most +2 Dexterity (the class balance, 30 November 2026).
  if (total.dex > GEAR_DEX_CAP) total.dex = GEAR_DEX_CAP;
  return total;
}

// Your stats with your worn gear's bonuses. Raises use the stats without
// gear (ch.stats); everything else uses these. Gear can lift a stat above
// the raise cap of 25 (Claude's addition, approved).
function effectiveStats(ch) {
  const b = gearBonus(ch);
  return Object.fromEntries(STATS.map((s) => [s, ((ch.stats && ch.stats[s]) || 0) + (b[s] || 0)]));
}

// The title at the last level (design/archive/last-door-draft.md, section 6). It
// changes no rule.
const WARDEN_LEVEL = 100;
const titleOf = (ch) => ((ch && ch.level) >= WARDEN_LEVEL ? 'Warden of Iron Torvah' : null);

const isReady = (ch) => Boolean(ch && ch.ancestry && ch.stats);

module.exports = {
  buildCharacter, adjustments, pools, isReady, effectiveStats, gearBonus, setItemTemplates, titleOf, WARDEN_LEVEL,
  BASE, POINTS, MIN, MAX_AT_CREATION,
};
