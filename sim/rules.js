// Combat numbers from design/combat-numbers-draft.md (Claude's draft).
// Anything marked SIM-ONLY is an assumption made just for testing.

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const statBonus = (s) => Math.floor((s - 10) / 2);

// Section 3: hit chance.
function hitChance(attack, defence, mod = 0) {
  return clamp(70 + 2 * (attack - defence) + mod, 5, 95);
}

// Section 4: critical chance.
function critChance(dex, extra = 0) {
  return 5 + Math.max(0, Math.floor((dex - 10) / 2)) + extra;
}

// Section 7: Will roll chance.
function willChance(will, mod = 0) {
  return clamp(50 + 3 * (will - 10) + mod, 5, 95);
}

// Section 6: spoiled spell chance.
function spoilChance(will, shield) {
  return Math.max(10, 50 - 3 * (will - 10)) + (shield ? 10 : 0);
}

// Section 4: weapons at item level 1, good quality.
// SIM-ONLY: staff (mages need something to hold).
const WEAPONS = {
  dagger:      { min: 1, max: 4,  hands: 1, crit: 5 },
  sword:       { min: 2, max: 6,  hands: 1 },
  mace:        { min: 2, max: 6,  hands: 1 },
  greataxe:    { min: 3, max: 10, hands: 2 },
  bow:         { min: 2, max: 6,  hands: 2, ranged: true, dexBonus: true },
  arquebus:    { min: 6, max: 16, hands: 2, ranged: true, firearm: true },
  staff:       { min: 1, max: 5,  hands: 2 },
};

// +1 low, +2 high per 5 item levels.
function weaponAtLevel(name, itemLevel) {
  const w = WEAPONS[name];
  const steps = Math.floor(itemLevel / 5);
  return { ...w, name, min: w.min + steps, max: w.max + 2 * steps };
}

// Spells grow with the caster's level, like weapons with item level.
function spellAtLevel(min, max, casterLevel) {
  const steps = Math.floor(casterLevel / 5);
  return { min: min + steps, max: max + 2 * steps };
}

// Section 11: an ordinary monster of a given level.
function monsterAtLevel(level, kind = 'ordinary') {
  let hits = 16 + 4 * level;
  let min = Math.floor(level / 2 + 1);
  let max = Math.floor((level * 3) / 4 + 4);
  if (kind === 'weak') hits = Math.floor(hits / 2);
  if (kind === 'tough') { hits *= 2; min = Math.floor(min * 1.25); max = Math.floor(max * 1.25); }
  return {
    level, kind, hits, maxHits: hits, min, max,
    attack: 8 + level, defence: 7 + level,
    armourRed: Math.floor(level / 5),
    speed: 1, gunShy: false,
  };
}

// SIM-ONLY: test characters. Every attribute starts at 5, 30 points spread
// (sum 60), then two +1 raises every 5 levels (the user's rule), round-robin
// over the class's growth stats. Gear adds +1 to growth stats and Health per 5 levels
// from level 10.
const CLASSES = {
  warrior: { stats: { str: 13, dex: 11, hea: 12, int: 5, spi: 5, wil: 14 }, grow: ['str', 'hea', 'dex'],
             weapon: 'sword', shield: 5, armour: (L) => 4 + L },
  // Not a class: a warrior test build carrying an arquebus, to test firearms.
  'warrior-arquebus': { stats: { str: 13, dex: 11, hea: 12, int: 5, spi: 5, wil: 14 }, grow: ['str', 'hea', 'dex'],
             weapon: 'arquebus', shield: 0, armour: (L) => 4 + L },
  rogue:   { stats: { str: 9, dex: 15, hea: 11, int: 6, spi: 5, wil: 14 }, grow: ['dex', 'str', 'hea'],
             weapon: 'dagger', offhand: 'dagger', shield: 0, armour: (L) => 4 + Math.floor(L / 2) },
  scout:   { stats: { str: 8, dex: 15, hea: 11, int: 6, spi: 5, wil: 15 }, grow: ['dex', 'hea', 'str'],
             weapon: 'bow', shield: 0, armour: (L) => 4 + Math.floor(L / 2) },
  mage:    { stats: { str: 5, dex: 10, hea: 10, int: 15, spi: 5, wil: 15 }, grow: ['int', 'hea', 'wil'],
             weapon: 'staff', shield: 0, armour: (L) => 1 + Math.floor(L / 4), power: 'int' },
  priest:  { stats: { str: 10, dex: 9, hea: 11, int: 5, spi: 14, wil: 11 }, grow: ['spi', 'dex', 'hea'],
             weapon: 'mace', shield: 3, armour: (L) => 4 + Math.floor((3 * L) / 4), power: 'spi' },
};

function makePlayer(cls, level, opts = {}) {
  const c = CLASSES[cls];
  const s = { ...c.stats };
  // User's rule: every 5 levels, raise two stats by 1 each.
  for (let i = 0; i < Math.floor(level / 5); i++) {
    s[c.grow[(2 * i) % c.grow.length]]++;
    s[c.grow[(2 * i + 1) % c.grow.length]]++;
  }
  const gear = Math.max(0, Math.floor((level - 5) / 5)) * (level >= 10 ? 1 : 0);
  for (const k of new Set([...c.grow, 'hea'])) s[k] += gear;
  const skill = Math.min(20, Math.floor(level / 2));
  const half = Math.floor(level / 2);
  const maxHits = s.str + s.hea + level;
  const p = {
    cls, level, s, maxHits, hits: maxHits,
    maxStam: c.power ? 0 : s.str + s.hea + level,
    maxPower: c.power ? s[c.power] + level : 0,
    attack: s.dex + skill + half,
    // Priests add their Spirit bonus (never negative) to Defence.
    defence: s.dex + skill + half + c.shield + (cls === 'priest' ? Math.max(0, statBonus(s.spi)) : 0),
    skillDmg: Math.floor(skill / 5),
    shield: c.shield > 0,
    armourRed: Math.floor(c.armour(level) / 4),
    weapon: weaponAtLevel(c.weapon, level),
    offhand: c.offhand ? weaponAtLevel(c.offhand, level) : null,
    hidden: !!opts.hidden,
  };
  p.stam = p.maxStam;
  p.power = p.maxPower;
  return p;
}

module.exports = {
  clamp, statBonus, hitChance, critChance, willChance, spoilChance,
  WEAPONS, weaponAtLevel, spellAtLevel, monsterAtLevel, CLASSES, makePlayer,
};
