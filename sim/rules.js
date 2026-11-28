// Combat numbers from design/combat-numbers-draft.md (Claude's draft).
// Anything marked SIM-ONLY is an assumption made just for testing.

// The shared formulas now live in server/combat-rules.js.
const {
  clamp, statBonus, hitChance, critChance, willChance, spoilChance,
  WEAPONS, weaponAtLevel, spellAtLevel, monsterAtLevel,
} = require('../server/combat-rules');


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
  // SIM-ONLY (step 7, part 2): a holy warrior test build. Full Stamina plus
  // a small Power pool: half of (Spirit + level). Not used by the main run.
  'holy warrior': { stats: { str: 12, dex: 10, hea: 12, int: 5, spi: 12, wil: 9 }, grow: ['str', 'spi', 'hea'],
             weapon: 'sword', shield: 5, armour: (L) => 4 + L, holy: true },
};

function makePlayer(cls, level, opts = {}) {
  let c = CLASSES[cls];
  const s = { ...(opts.stats || c.stats) };
  // opts.grow: which stats the test character raises (sim/mage-fixes.js); off by default.
  const grow = opts.grow || c.grow;
  // User's rule: every 5 levels, raise two stats by 1 each.
  for (let i = 0; i < Math.floor(level / 5); i++) {
    s[grow[(2 * i) % grow.length]]++;
    s[grow[(2 * i + 1) % grow.length]]++;
  }
  // Gear step (draft) options, all off by default so the approved runs are
  // unchanged: opts.gearStats (the stat bonus from gear, instead of the
  // assumption), opts.armour (an armour total), opts.weaponLevel (the
  // weapon's item level, instead of your level).
  const gear = opts.gearStats ?? Math.max(0, Math.floor((level - 5) / 5)) * (level >= 10 ? 1 : 0);
  for (const k of new Set([...grow, 'hea'])) s[k] += gear;
  const skill = Math.min(20, Math.floor(level / 2));
  const half = Math.floor(level / 2);
  const maxHits = s.str + s.hea + level;
  // opts.shield: a shield's Defence instead of the class's usual one (0 = none).
  // Off by default, so the approved runs are unchanged.
  c = opts.shield === undefined ? c : { ...c, shield: opts.shield };
  const p = {
    cls, level, s, maxHits, hits: maxHits,
    maxStam: c.power ? 0 : s.str + s.hea + level,
    maxPower: c.power ? s[c.power] + level : c.holy ? (opts.holyFullPower ? s.spi + level : Math.floor((s.spi + level) / 2)) : 0,
    attack: s.dex + skill + half,
    // Priests and holy warriors add their Spirit bonus (never negative) to
    // Defence (holy warriors from 25 November 2026, the user's choice).
    defence: s.dex + skill + half + c.shield + ((cls === 'priest' || (c.holy && opts.holySpiritDefence !== false)) ? Math.max(0, statBonus(s.spi)) : 0),
    skillDmg: Math.floor(skill / 5),
    shield: c.shield > 0,
    armourRed: Math.floor((opts.armour ?? c.armour(level)) / 4),
    weapon: weaponAtLevel(opts.weapon || c.weapon, opts.weaponLevel ?? level),
    offhand: c.offhand ? weaponAtLevel(c.offhand, opts.weaponLevel ?? level) : null,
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
