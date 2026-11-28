// Items: what they are, where they go on you, how much room they take,
// what they do in a fight, and money. Build step 5, half A.
const R = require('./combat-rules');

const KINDS = ['weapon', 'armour', 'shield', 'bag', 'ammo', 'potion', 'thing'];
const QUALITIES = ['shoddy', 'good', 'mastercrafted', 'rare', 'unique'];
// Quality changes weapon damage (both ends) and each armour piece's value.
const QUALITY_BONUS = { shoddy: -1, good: 0, mastercrafted: 1, rare: 2, unique: 3 };
// Weapon effects (gear step, approved 25 November 2026): rare and unique
// weapons from item level 15.
const ELEMENTS = ['fire', 'frost', 'lightning'];
const EFFECT_MIN_LEVEL = 15;
// Qualities that may carry stat bonuses, and those that may carry effects.
const BONUS_QUALITIES = ['mastercrafted', 'rare', 'unique'];
const EFFECT_QUALITIES = ['rare', 'unique'];
// Armour weights (gear step, half B, approved 26 November 2026). Each
// class wears its own weight and anything lighter; characters without a
// class yet may wear any. Jewellery (neck, finger, trinket) has no weight.
const WEIGHTS = ['cloth', 'light', 'medium', 'heavy'];
// Lights (step 9, the old mines; approved 26 November 2026): carried, not
// worn. A lantern never runs out; a torch burns 30 minutes in the dark.
const LIGHTS = ['lantern', 'torch'];
const TORCH_SECONDS = 30 * 60;
const CLASS_WEIGHT = { mage: 'cloth', rogue: 'light', scout: 'light', priest: 'medium', warrior: 'heavy', 'holy warrior': 'heavy' };
const JEWELLERY_SLOTS = ['neck', 'finger', 'trinket'];
const mayWearWeight = (className, weight) => !className || !weight || !CLASS_WEIGHT[className]
  || WEIGHTS.indexOf(weight) <= WEIGHTS.indexOf(CLASS_WEIGHT[className]);
// What "examine" says about each effect.
const EFFECT_TEXT = {
  fire: 'It burns: each hit adds fire damage, and now and then sets the target alight.',
  frost: 'It is bitterly cold: each hit adds frost damage, and now and then chills the target so it struggles to hit you.',
  lightning: 'It crackles: each hit adds lightning damage, and now and then stuns the target.',
};

// Worn slots, after the classic World of Warcraft layout. Rings and
// trinkets have two places each.
const ARMOUR_SLOTS = ['head', 'neck', 'shoulders', 'back', 'chest', 'wrists', 'hands', 'waist', 'legs', 'feet', 'finger', 'trinket'];
const DOUBLE_SLOTS = { finger: ['finger1', 'finger2'], trinket: ['trinket1', 'trinket2'] };
const ALL_SLOTS = [
  'head', 'neck', 'shoulders', 'back', 'chest', 'wrists', 'hands', 'waist', 'legs', 'feet',
  'finger1', 'finger2', 'trinket1', 'trinket2', 'main', 'off', 'ranged',
];
const SLOT_NAMES = {
  main: 'main hand', off: 'off hand', ranged: 'ranged', finger1: 'finger', finger2: 'finger',
  trinket1: 'trinket', trinket2: 'trinket',
};

// Weapons: the combat draft's table, plus the club, maul, axe and pistol.
// "place" is where it goes: main (one hand), both (two hands), ranged.
const WEAPON_TYPES = {
  dagger: { min: 1, max: 4, place: 'main', crit: 5 },
  club: { min: 2, max: 6, place: 'main' },
  sword: { min: 2, max: 6, place: 'main' },
  axe: { min: 2, max: 6, place: 'main' },
  mace: { min: 2, max: 6, place: 'main' },
  spear: { min: 2, max: 8, place: 'both' },
  greataxe: { min: 3, max: 10, place: 'both' },
  maul: { min: 3, max: 10, place: 'both' },
  staff: { min: 1, max: 5, place: 'both' },
  bow: { min: 2, max: 6, place: 'ranged', twoHanded: true, dexBonus: true },
  pistol: { min: 4, max: 10, place: 'ranged', firearm: true, slots: 2 },
  arquebus: { min: 6, max: 16, place: 'ranged', twoHanded: true, firearm: true, slots: 4 },
  blunderbuss: { min: 5, max: 14, place: 'ranged', twoHanded: true, firearm: true, slots: 4, closeBonus: 3 },
};
const SHIELDS = { small: 3, large: 5 };

const CARRY_BASE = 10; // items carried loose, before bags
const MAX_BAGS = 4;
const SHOTS_PER_SLOT = 10;

// ---------- Money: 10 copper bits = 1 silver moon; 10 moons = 1 gold tower ----------

function formatMoney(bits) {
  if (!bits) return 'nothing';
  const towers = Math.floor(bits / 100);
  const moons = Math.floor((bits % 100) / 10);
  const b = bits % 10;
  const parts = [];
  if (towers) parts.push(`${towers} gold tower${towers > 1 ? 's' : ''}`);
  if (moons) parts.push(`${moons} silver moon${moons > 1 ? 's' : ''}`);
  if (b) parts.push(`${b} copper bit${b > 1 ? 's' : ''}`);
  return parts.join(', ');
}

// The info bar's short form (the user's wish, 27 November 2026: "Wealth:
// #g,#s,#c" to save space): always all three, zeros too.
function shortMoney(bits) {
  const n = bits || 0;
  return `Wealth: ${Math.floor(n / 100)}g,${Math.floor((n % 100) / 10)}s,${n % 10}c`;
}

// "2 moons 5 bits", "1 tower", "15 bits", or a plain number of bits.
function parseMoney(text) {
  const t = String(text).trim().toLowerCase();
  if (/^\d+$/.test(t)) return Number(t);
  let total = 0;
  let matched = false;
  const re = /(\d+)\s*(towers?|gold|moons?|silver|bits?|copper)/g;
  let m;
  while ((m = re.exec(t))) {
    matched = true;
    const n = Number(m[1]);
    if (/^(tower|gold)/.test(m[2])) total += n * 100;
    else if (/^(moon|silver)/.test(m[2])) total += n * 10;
    else total += n;
  }
  return matched ? total : null;
}

// ---------- Items ----------

// The places an item can go on you.
function slotsFor(t) {
  if (t.kind === 'weapon') return [WEAPON_TYPES[t.weapon].place === 'ranged' ? 'ranged' : 'main'];
  if (t.kind === 'shield') return ['off'];
  if (t.kind === 'armour') return DOUBLE_SLOTS[t.slot] || [t.slot];
  return [];
}

// Carried slots an item takes. Firearms take more; shot and powder take
// 1 slot per 10 shots; bags take none (they add room instead).
function carrySlots(t, count = 1) {
  if (t.kind === 'bag') return 0;
  if (t.kind === 'ammo') return Math.max(1, Math.ceil(count / SHOTS_PER_SLOT));
  if (t.kind === 'weapon' && WEAPON_TYPES[t.weapon].slots) return WEAPON_TYPES[t.weapon].slots;
  return t.slots || 1;
}

// One item as the game sees it. Most items are just their template; a
// dropped mastercrafted item carries its own quality ("q") and bonus
// ("b"), is worth twice its good version (Claude's addition, approved),
// and is named for its bonus: "a fine mail shirt of Strength".
function itemView(t, item) {
  if (!t || !item || !(item.q || item.b)) return t;
  const bonus = item.b || t.bonus || {};
  const stats = Object.keys(bonus);
  const { STAT_NAMES } = require('./ancestries');
  return {
    ...t,
    quality: item.q || t.quality,
    bonus,
    value: item.q === 'mastercrafted' && t.quality !== 'mastercrafted' ? t.value * 2 : t.value,
    name: stats.length === 1 ? `${t.name} of ${STAT_NAMES[stats[0]]}` : t.name,
  };
}

// Finding an item by what the player typed ("sword", "dwarf-made sword",
// "ring of strength"): every word must be one of its keywords, or a word
// of its name; failing that, the start of one. Exact matches win.
// get(x) gives the item as the game sees it (or null).
function findBest(list, get, text) {
  const SKIP = ['a', 'an', 'the', 'of', 'pair'];
  const all = String(text || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  // Little words are ignored ("ring of strength" = "ring strength"),
  // unless that's all there is.
  const words = all.filter((w) => !SKIP.includes(w)).length ? all.filter((w) => !SKIP.includes(w)) : all;
  if (!words.length) return null;
  const terms = (t) => [...t.keywords, ...t.name.toLowerCase().split(/[\s,]+/).filter((w) => !SKIP.includes(w))];
  const exact = (t) => words.every((w) => terms(t).includes(w));
  const prefix = (t) => words.every((w) => terms(t).some((k) => k.startsWith(w)));
  for (const test of [exact, prefix]) {
    const hit = list.find((x) => { const t = get(x); return t && test(t); });
    if (hit) return hit;
  }
  return null;
}

// A weapon's damage after item level and quality.
function weaponStats(t) {
  const base = WEAPON_TYPES[t.weapon];
  // Item level scaling uses the shared rule (+1 low, +2 high per 5 levels).
  const lv = R.spellAtLevel(base.min, base.max, t.level || 1);
  const q = QUALITY_BONUS[t.quality || 'good'];
  return {
    ...base, type: t.weapon, min: Math.max(1, lv.min + q), max: Math.max(1, lv.max + q),
    effect: t.effect || null, itemLevel: t.level || 1,
  };
}

const armourValue = (t) => Math.max(0, (t.armour || 0) + (t.armour ? QUALITY_BONUS[t.quality || 'good'] : 0));

const qualityWord = (q) => (q && q !== 'good' ? q : '');

module.exports = {
  LIGHTS, TORCH_SECONDS, WEIGHTS, CLASS_WEIGHT, JEWELLERY_SLOTS, mayWearWeight, itemView, findBest,
  KINDS, QUALITIES, QUALITY_BONUS, ELEMENTS, EFFECT_MIN_LEVEL, BONUS_QUALITIES, EFFECT_QUALITIES, EFFECT_TEXT, ARMOUR_SLOTS, ALL_SLOTS, SLOT_NAMES, WEAPON_TYPES, SHIELDS,
  CARRY_BASE, MAX_BAGS, SHOTS_PER_SLOT,
  formatMoney, shortMoney, parseMoney, slotsFor, carrySlots, weaponStats, armourValue, qualityWord,
};
