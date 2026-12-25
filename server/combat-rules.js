// Combat formulas shared by the game and the simulator, so the numbers
// tuned in sim/ are exactly the numbers played. From
// design/combat-numbers-draft.md (approved and tuned with the user).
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

// Critical misses and misfires (approved 27 November 2026,
// design/archive/critical-misses-draft.md): 5% of misses are critical misses
// (you, or the monster, lose the next turn); 1 in 10 of those knock a
// weapon loose, or a tooth-and-claw monster hurts itself for 1-3; 2% of
// spells misfire; 3% of monster hits are critical (1.5x damage).
const CRIT_MISS_PCT = 5;
const FUMBLE_PCT = 10;
const MISFIRE_PCT = 2;
const MONSTER_CRIT_PCT = 3;
const SELF_INJURY = [1, 3];

// Poison, half A (design/archive/poison-draft.md; the user's pick "Mild", 29
// November 2026, measured with sim/poison.js): a venomous monster's blow
// that lands poisons you 10% of the time; venom takes 1 Hit a round for
// 5 rounds. A new dose restarts the 5 rounds (no stacking). The same for
// every venomous monster ("Same rules for all").
const VENOM = { chance: 10, perRound: 1, rounds: 5 };
// Poison, half B (the user's pick "Like chill", measured with
// sim/poison-numbing.js): numbing poison, on 10% of landed bites, makes
// your weapon blows 20% less likely to hit for 3 rounds (frost's chill
// does the same to monsters). Spells don't roll to hit, so it doesn't
// touch them.
const NUMBING = { chance: 10, toHit: 20, rounds: 3 };
// Burning (design/archive/burning-draft.md, half B; the user's picks, 29 November
// 2026, measured with sim/burning.js): a flame-attacking monster's blow
// that lands sets you alight 10% of the time; you burn 1 to (2 + its
// level / 10) Hits a round for 3 rounds, the same roll fire weapons burn
// monsters with. It can kill.
const BURNING = { chance: 10, rounds: 3 };
const burnMax = (level) => 2 + Math.floor((level || 1) / 10);
// Paralysis and slow (design/archive/conditions-draft.md, half A; the user's
// picks, 29 November 2026, measured with sim/conditions.js). Paralysis:
// 10% of a paralysing monster's landed blows freeze you for 2 rounds
// (no attacks, spells, potions, moving or fleeing) unless a Will roll
// resists it; no new freeze while frozen, and 3 safe rounds after one
// ends. Slow: 10% of a slowing monster's landed blows slow you for 5
// rounds: you act only every other round (the first one lost), no minus.
const PARALYSIS = { chance: 10, rounds: 2, safe: 3 };
const SLOW = { chance: 10, rounds: 5 };
// Players' venom (design/archive/player-conditions-draft.md, the first piece; the
// user's picks, 29 November 2026, measured with sim/player-conditions.js):
// with a coated weapon, each landed blow has a 50% chance to poison the
// target, unless it saves; venom takes 1 to (2 + your level / 10) Hits a
// round for 5 rounds (burnMax).
const PLAYER_VENOM = { chance: 50, rounds: 5 };
// Haste (the second piece; the user's picks): two turns a round for 3
// rounds, from the mages' spell (level 30, 8 Power) or a swiftness
// draught. Haste and slow cancel each other out.
const HASTE = { rounds: 3 };
// The holds (the third piece; the user's picks): a held monster can't
// move or attack for 4 rounds, unless it saves (monsterSave). 3 Power,
// once a fight, on a monster next to you.
const HOLD = { rounds: 4 };
// The undead (the lighthouse, adventure 3; design/archive/lighthouse-undead-draft.md):
// priests' and holy warriors' Smite and Kindle do this much more to them
// (the user's pick after measuring, "x1.5, as picked").
const UNDEAD_HOLY = 1.5;
// A monster's chance to shrug off your venom (and, later, Slow and the
// holds): 25% at your level, 5% more per level above you and 5% less per
// level below, 5% to 95%; named monsters 25% more.
function monsterSave(monsterLevel, yourLevel, named = false) {
  return clamp(25 + 5 * ((monsterLevel || 1) - (yourLevel || 1)) + (named ? 25 : 0), 5, 95);
}
// The temple's fee for curing poison, on top of its Hits (1 silver moon).
const CURE_FEE_BITS = 10;

// The mage fix (approved 28 November 2026, design/archive/mage-fix-draft.md):
// while Mage Armour is up, monsters are 10% less likely to hit you; mage
// spells do 25% more damage, and Thunderclap twice that again.
const MAGE_ARMOUR_DODGE = 10;
// Mage spell damage +10% (was +25%): design/archive/mage-balance-draft.md,
// approved 30 November 2026, built with the class balance base.
const MAGE_SPELL_MULT = 1.1;
const THUNDERCLAP_MULT = 2;

// The class balance (combat draft sections 24-31; the user: "Yes, build it
// all", 30 November 2026). The base:
// - gear adds at most +2 Dexterity, however much it carries;
// - a monster above you is 3% likelier to hit you and 3% harder to hit for
//   each level it is above you.
const GEAR_DEX_CAP = 2;
const LEVEL_GAP_PCT = 3;
// Past level 50 each of those levels counts for more, 0.12% more with every
// level of yours: 4.2% at 60, 9% at 100 (the user's pick, 23 December 2026,
// design/archive/high-level-draft.md). Monsters at your level or below don't change.
const LEVEL_GAP_GROWS = { from: 50, by: 0.12 };
const levelGapPct = (yourLevel) => LEVEL_GAP_PCT + LEVEL_GAP_GROWS.by * Math.max(0, (yourLevel || 1) - LEVEL_GAP_GROWS.from);
function levelGap(monsterLevel, yourLevel) {
  return Math.round(levelGapPct(yourLevel) * Math.max(0, (monsterLevel || 1) - (yourLevel || 1)));
}
// Spells never miss, so a mage's do less to a monster above you instead: 0.35 of
// what the gap has grown by past 50, which is 2.1% a level at 100 (the user's
// pick, 24 December 2026, design/archive/top-balance-draft.md). Returns what's left, 0 to 1.
const SPELL_GAP_SHARE = 0.35;
function spellGapLeft(monsterLevel, yourLevel) {
  const above = Math.max(0, (monsterLevel || 1) - (yourLevel || 1));
  return Math.max(0, 1 - (SPELL_GAP_SHARE * (levelGapPct(yourLevel) - LEVEL_GAP_PCT) * above) / 100);
}
// How far a change that grows in between two levels has come, in whole points.
const growsIn = (level, from, to, most) => Math.round(most * Math.min(1, Math.max(0, ((level || 1) - from) / (to - from))));
// Holy warriors missed the most: +6 Attack, growing in from 80 to 90 (the
// user's pick, 24 December 2026, design/archive/top-balance-draft.md).
const classAttack = (className, level) => (className === 'holy warrior' ? growsIn(level, 80, 90, 6) : 0);
// What Spirit adds to Defence. Priests: only half the Spirit from gear counts
// here, rounded down, or bosses hardly ever hit them late on (the user's picks,
// "Half" and "At every level", 24 December 2026, design/archive/priest-defence-draft.md).
// Holy warriors: all of it. own: without gear; geared: with it.
const PRIEST_GEAR_SPIRIT = 0.5;
function spiritDefence(className, own, geared) {
  if (className !== 'priest' && className !== 'holy warrior') return 0;
  const gear = geared - own;
  const spi = className === 'priest' && gear > 0 ? own + Math.floor(gear * PRIEST_GEAR_SPIRIT) : geared;
  return Math.max(0, statBonus(spi));
}
// Extra Hits by class (design/archive/rogue-hits-draft.md, priest-fix-draft.md,
// holy-warrior-fix-draft.md): rogues get your level up to 15, then 3/4 less
// a level, none from 35; priests +8 and holy warriors +6, growing in by 15.
// Holy warriors also get +1 a level from 40 to 80, and +1 weapon damage every
// 5 levels (the user's pick, 23 December 2026, design/archive/high-level-draft.md).
const holyGrowth = (level) => Math.min(40, Math.max(0, (level || 1) - 40));
function classExtraHits(className, level) {
  const L = level || 1;
  if (className === 'rogue') return L <= 15 ? L : Math.max(0, Math.floor(15 - (3 * (L - 15)) / 4));
  if (className === 'priest') return Math.min(8, Math.floor((8 * L) / 15));
  if (className === 'holy warrior') return Math.min(6, Math.floor((6 * L) / 15)) + holyGrowth(L);
  return 0;
}
// Extra damage on every weapon blow: priests +2; holy warriors +1 below
// level 15, +2 from 15, and up to +8 more by 80. Added before Heavy blow multiplies the damage.
function holyWeaponDamage(className, level) {
  if (className === 'priest') return 2;
  if (className === 'holy warrior') return ((level || 1) < 15 ? 1 : 2) + Math.floor(holyGrowth(level) / 5);
  return 0;
}
// Mage spell dice grow a little every level: 0.3 extra on average for each
// level past the last 5-level step (whole points, plus a chance of one more).
function mageSpellSmooth(level) {
  const extra = 0.3 * ((level || 1) % 5);
  return { whole: Math.floor(extra), chance: Math.round(100 * (extra % 1)) };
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

// ---------- Game-only rules (not used by the simulator) ----------

// Rounds: 6 seconds when fighting alone, 4 in a group.
const ROUND_SOLO = 6;
const ROUND_GROUP = 4;
const MAX_ATTACKERS = 3; // at most three monsters attack you at once
const STAMINA_EVERY_ROUNDS = 2; // only Stamina comes back mid-fight

// Build step 4 stand-in until items exist (step 5): everyone fights with a
// plain club and wears no armour.
const STAND_IN_WEAPON = { name: 'club', min: 2, max: 6, hands: 1 };
// Fighting with nothing in your hands (combat draft, section 4).
const UNARMED = { type: 'fists', min: 1, max: 2, place: 'main' };

// Section 9: fleeing.
function fleeChance(dex, inMelee) {
  // The base was 50%; 60% since 29 November 2026 (the user: "fleeing needs
  // to be a little easier"; picked "A: base 60%", measured with sim/flee.js).
  return clamp(60 + 3 * (dex - 10) - 15 * inMelee + (inMelee === 0 ? 20 : 0), 5, 95);
}

// Sneaking, praying, reading or talking past a quest's foe (design/
// quest-risk-draft.md, the user's picks, 24 December 2026). stat: your own,
// without gear, or everyone's would reach 95% late on.
function questWayChance(stat, yourLevel, foeLevel, foeKind, bonus = 0) {
  const kind = foeKind === 'named' ? 20 : foeKind === 'tough' ? 10 : 0;
  return clamp(50 + 3 * (stat - 10) - 5 * Math.max(0, foeLevel - yourLevel) - kind + bonus, 5, 95);
}

// Section 11: named and tough monsters.
function monsterStats(level, kind, huge = false) {
  if (huge) {
    const m = monsterStats(level, kind);
    return { ...m, hits: m.hits * HUGE, maxHits: m.hits * HUGE };
  }
  if (kind === 'named') {
    const m = monsterAtLevel(level, 'ordinary');
    const hits = m.hits * 3;
    return { ...m, kind, hits, maxHits: hits, min: Math.floor(m.min * 1.5), max: Math.floor(m.max * 1.5) };
  }
  return monsterAtLevel(level, kind);
}

// Section 12: name colour by level difference, and what "consider" says.
function colourFor(playerLevel, monsterLevel) {
  const d = monsterLevel - playerLevel;
  if (d <= -5) return 'grey';
  if (d <= -3) return 'green';
  if (d <= 2) return 'white';
  if (d <= 4) return 'yellow';
  return 'red';
}
const XP_MULTIPLIER = { grey: 0.05, green: 0.5, white: 1, yellow: 1.3, red: 1.6 };
const CONSIDER = {
  grey: 'is not worth your time',
  green: 'would be an easy kill',
  white: 'would be a fair fight',
  yellow: 'would be a hard fight',
  red: 'would be madness to fight',
};
// A "huge" monster: most classes can't beat one alone until they are more
// than 12 levels above it (sim/past-40.js).
// A boss outside the dungeons that fits the fight (combat.js).
const CONSIDER_FITS = 'would be a hard fight alone, and gets stronger with everyone who joins in';
const CONSIDER_HUGE = { words: 'would be a fight for a whole party', within: 12 };

function experienceFor(playerLevel, monster) {
  const base = 10 * monster.level * (monster.kind === 'tough' ? 2 : monster.kind === 'named' ? 5 : 1);
  return Math.round(base * XP_MULTIPLIER[colourFor(playerLevel, monster.level)]);
}

// Experience needed to go from a level to the next. Approved by the user
// on 24 November 2026 (sim/xp-curve.js, second draft): 2, 3, 4 and 5 even
// kills for levels 1-4 (about 30 minutes to level 5), then 5 + 2 x level
// even kills per level.
// Past 40 it stays at level 40's 85 kills a level (the user's pick, 15
// December 2026, design/archive/classes-to-100-draft.md).
function experienceToNext(level) {
  const kills = level <= 4 ? [0, 2, 3, 4, 5][level] : Math.min(85, 5 + 2 * level);
  return 10 * level * kills;
}
// Out of a fight, Hits, Stamina and Power come back this many times as fast as
// at level 40 and below: x2 at 60, x3 at 80, x4 at 100 (approved 23 December
// 2026, design/archive/leveling-draft.md). Your Hits grow with every level, so waiting
// had become most of the time a level took (sim/leveling.js).
function restSpeed(level) {
  return 1 + Math.max(0, (level || 1) - 40) / 20;
}
// 100 since the Last Door (design/archive/last-door-draft.md, half A). It's the last.
const LEVEL_CAP = 100;

// Weapon skill grows by itself: half your level, up to 20 at level 40; past
// that +1 every 3 levels (the user's pick, 15 December 2026).
function weaponSkill(level) {
  const L = level || 1;
  return Math.min(20, Math.floor(L / 2)) + Math.max(0, Math.floor((L - 40) / 3));
}

// The level 45 skills (design/archive/northern-sea-draft.md, section 8).
// Challenge: foes turn on you for this many rounds, unless they save.
const CHALLENGE = { rounds: 2 };
// Guard: you take half of every blow aimed at one friend.
const GUARD = { rounds: 5 };
// Pinning shot (once a fight): the target can't move closer.
const PINNED = { rounds: 2 };
// Renewal: 4 + half the caster's Spirit bonus, a round.
const RENEWAL = { rounds: 5 };
const renewalHeals = (spi) => 4 + Math.floor(statBonus(spi) / 2);
// Deep cut: a strike from hiding does three times the damage, not double.
const OPENING_MULT = 2;
const DEEP_CUT_MULT = 3;
// Arcane focus: spells do 15% more. (It grew by 5% every 10 levels until 23
// December 2026, design/archive/high-level-draft.md.)
const ARCANE_FOCUS = 1.15;
// The level 55 skills (design/archive/deep-ice-draft.md, section 8).
// Second wind: once a fight, this share of your Hits back.
const SECOND_WIND = 0.25;
// Steady hand: ranged attacks do 3 more, 1 more every 10 levels after 55, and up
// to 8 more again from 70 to 100 (the user's pick, 24 December 2026,
// design/archive/top-balance-draft.md).
const steadyHand = (level) => 3 + Math.max(0, Math.floor(((level || 1) - 55) / 10)) + growsIn(level, 70, 100, 8);
// Chain lightning: the share of its damage that reaches up to two others.
const CHAIN = { share: 0.5, others: 2 };
// The gods' second gifts. Bear the wound: the most it takes off a friend
// (you lose half). Forgefire: what strikes you burns. Verdict: the share of
// its blows that comes back on the target.
const BEAR = { most: 30 };
const FORGEFIRE = { rounds: 5, burns: 3 };
const VERDICT = { rounds: 5, share: 0.25 };
// Oath strike: your Spirit bonus twice over, half as much again to the undead.
const oathStrike = (spi, undead) => Math.floor(2 * Math.max(0, statBonus(spi)) * (undead ? 1.5 : 1));
// The level 65 skills (design/archive/below-draft.md, section 8).
// Shield wall: this much less from every blow, for you and each friend.
const SHIELD_WALL = { less: 3, rounds: 4 };
// A boss shakes off a mage's Slow after this many rounds with two or more people
// fighting it, and it won't take again that fight (the user's pick, 24 December 2026,
// design/archive/boss-slow-draft.md). One on one it lasts the fight.
const BOSS_SLOW = { rounds: 6 };
// Hamstring: the target acts every other round, one try on each foe.
const HAMSTRING = { rounds: 4 };
// Snare: each foe that reaches you is held this long, once.
const SNARE = { rounds: 3 };
// Ward: the damage it soaks.
const wardSoaks = (level) => Math.floor((level || 1) / 2);
// The level 75 skills (design/archive/rampart-draft.md, section 8).
// Sunder: the share of the target's armor that's gone, for everyone.
const SUNDER = { share: 0.5, rounds: 5 };
// Riposte: the chance to strike back when a blow in melee misses you.
const RIPOSTE_PCT = 20;
// Rapid fire: the chance of a second arrow, at another foe.
const RAPID_FIRE_PCT = 50;
// Deep frost: its dice are doubled, as Thunderclap's are, and nothing it
// touches can move closer for this many rounds.
const DEEP_FROST = { mult: 2, rounds: 2 };
// Banish: double against the undead (the user: "Yes, both changes", 15
// December 2026), and a hit can't spoil it (skills.js).
const BANISH_UNDEAD = 2;
// Skyfall: half as much again, before the target's armor (the user: "make
// skyfall stronger", 15 December 2026, which doubled it; then "let's go 1.5",
// 23 December 2026, design/archive/high-level-draft.md).
const SKYFALL_MULT = 1.5;
// The level 85 skills (design/archive/border-draft.md, section 8).
// Battle rhythm: the chance, once a round, of one more main-hand blow.
const RHYTHM_PCT = 20;
// Black venom: how long your venom lasts, how much less often monsters save
// against it, and its damage (the user's yes to double, 15 December 2026).
const BLACK_VENOM = { rounds: 8, save: 10, mult: 2 };
const blackVenomSave = (save) => Math.max(5, save - BLACK_VENOM.save);
// Sanctuary (once a fight): nothing attacks the one under it for this many
// rounds, the one it's cast in included, or until they attack.
const SANCTUARY = { rounds: 2 };
// Unshaken: better Will rolls for a holy warrior and friends in the fight.
const UNSHAKEN = 15;
// Rivals (a monster's "rival:"): while one is dead, the other has this
// share of its Hits fewer (design/archive/border-draft.md, section 5).
const RIVAL = { fewer: 0.25 };
// The level 95 skills (design/archive/last-door-draft.md, section 8).
// Last stand (once a fight): for this many rounds nothing takes you below 1 Hit.
const LAST_STAND = { rounds: 3 };
// Finishing blow: this many times the damage to a foe under this share of its Hits.
const FINISHING = { mult: 2, under: 0.25 };
// Judgment (once a fight): the next blow can't miss, does this many times its
// damage and costs the foe its next attack. It did double until 24 December
// 2026, when holy warriors got more Attack (design/archive/top-balance-draft.md).
const JUDGMENT = { mult: 1.5 };
// A "huge" monster (the group fights): twice the Hits, and twice the pay.
const HUGE = 2;

// Coins a monster carries, in copper bits. Approved by the user on
// 24 November 2026 (sim/loot-money.js): level to 3 x level bits, x0.5
// weak, x2 tough, x5 named. Animals carry none.
function coinsFor(level, kind, roll) {
  const base = roll(level, 3 * level);
  const mult = { weak: 0.5, ordinary: 1, tough: 2, named: 5 }[kind] || 1;
  return Math.floor(base * mult);
}

module.exports = {
  clamp, statBonus, hitChance, critChance, willChance, spoilChance,
  CRIT_MISS_PCT, FUMBLE_PCT, MISFIRE_PCT, MONSTER_CRIT_PCT, SELF_INJURY, VENOM, NUMBING, CURE_FEE_BITS, BURNING, burnMax, PARALYSIS, SLOW, PLAYER_VENOM, monsterSave, HASTE, HOLD,
  MAGE_ARMOUR_DODGE, MAGE_SPELL_MULT, THUNDERCLAP_MULT,
  UNDEAD_HOLY, GEAR_DEX_CAP, LEVEL_GAP_PCT, levelGapPct, levelGap, spellGapLeft, classAttack, spiritDefence, classExtraHits, holyWeaponDamage, mageSpellSmooth,
  WEAPONS, weaponAtLevel, spellAtLevel, monsterAtLevel,
  ROUND_SOLO, ROUND_GROUP, MAX_ATTACKERS, STAMINA_EVERY_ROUNDS, STAND_IN_WEAPON, UNARMED,
  fleeChance, questWayChance, monsterStats, colourFor, CONSIDER, CONSIDER_HUGE, CONSIDER_FITS, experienceFor, experienceToNext, restSpeed, LEVEL_CAP, coinsFor,
  weaponSkill, CHALLENGE, GUARD, PINNED, RENEWAL, renewalHeals, OPENING_MULT, DEEP_CUT_MULT, ARCANE_FOCUS, HUGE,
  SECOND_WIND, steadyHand, CHAIN, BEAR, FORGEFIRE, VERDICT, oathStrike,
  SHIELD_WALL, HAMSTRING, BOSS_SLOW, SNARE, wardSoaks,
  SUNDER, RIPOSTE_PCT, RAPID_FIRE_PCT, DEEP_FROST, BANISH_UNDEAD, SKYFALL_MULT,
  RHYTHM_PCT, BLACK_VENOM, blackVenomSave, SANCTUARY, UNSHAKEN, RIVAL,
  LAST_STAND, FINISHING, JUDGMENT,
};
