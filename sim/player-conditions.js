// The player side of poison, slow, haste and holds (draft,
// design/archive/player-conditions-draft.md; the user's "Yes, draft it", 29
// November 2026). Measurements only; no game numbers change.
//
// 1. Use Poison (rogues and scouts): a poisoned weapon.
// 2. Slow (mages): cast once on the target.
// 3. Hold (priests, maybe holy warriors): cast when the target reaches melee.
// 4. Haste (mages, late): two turns a round for 3 rounds.
//
// Usage: node sim/player-conditions.js [fightsPerLine]
// SIM-ONLY assumptions (Claude's): full skill lists plus the new skill,
// one monster at your level (ordinary, and tough: double Hits, +25%
// damage), you attack, no buffs first. "save" is the monster's chance to
// shrug the effect off.
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const N = Number(process.argv[2] || 1000);
const f0 = (x) => `${x.toFixed(0)}%`;
const LEVELS = [15, 25, 35];
const KINDS = ['ordinary', 'tough'];
const venomRoll = (level) => ({ min: 1, max: 2 + Math.floor(level / 10) }); // as burning

function win(entry, level, kind, opts, seed) {
  const [cls, god] = entry.split(':');
  const weapon = god && god !== 'praxas' ? 'mace' : undefined;
  const player = R.makePlayer(cls, level, { weapon });
  const rng = makeRng(seed);
  let won = 0;
  for (let i = 0; i < N; i++) {
    const r = fight(player, [R.monsterAtLevel(level, kind)], rng, { precast: false, startDist: 2, god, ...opts });
    if (r.won) won++;
  }
  return (100 * won) / N;
}

// A table: one row per class line and option; columns per level and kind.
function table(title, classes, options) {
  console.log(`\n${title}, ${N} fights per cell, you at the monster's level.`);
  const head = LEVELS.flatMap((l) => KINDS.map((k) => `${l} ${k === 'ordinary' ? 'ord' : 'tough'}`));
  console.log(`  ${'class / option'.padEnd(52)}${head.map((h) => h.padStart(10)).join('')}`);
  classes.forEach((c, ci) => {
    console.log(`  ${c}`);
    for (const [label, make] of options) {
      const cells = [];
      LEVELS.forEach((level, li) => KINDS.forEach((kind, ki) => {
        cells.push(f0(win(c, level, kind, make(level), 31000 + ci * 100 + li * 10 + ki)).padStart(10));
      }));
      console.log(`    ${label.padEnd(50)}${cells.join('')}`);
    }
  });
}

// ---------- 1. Use Poison ----------
const venom = (chance, rounds, save) => (level) => ({ pPoison: { kind: 'venom', chance, rounds, save, ...venomRoll(level) } });
table('1. Use Poison: a poisoned weapon (venom 1 to 2 + level/10 a round, like burning; numbing -20% to hit you)', ['rogue', 'scout'], [
  ['none (today)', () => ({})],
  ['venom: 25% of hits, 3 rounds, save 25%', venom(25, 3, 25)],
  ['venom: 50% of hits, 5 rounds, save 25%', venom(50, 5, 25)],
  ['venom: every hit, 5 rounds, save 25%', venom(100, 5, 25)],
  ['numbing: 25% of hits, 3 rounds, save 25%', () => ({ pPoison: { kind: 'numbing', chance: 25, rounds: 3, toHit: 20, save: 25 } })],
  ['numbing: every hit, 3 rounds, save 25%', () => ({ pPoison: { kind: 'numbing', chance: 100, rounds: 3, toHit: 20, save: 25 } })],
]);

// ---------- 2. Slow ----------
table('2. Slow (mages): cast once on the target, 5 Power, takes the turn; slowed, it acts every other round', ['mage'], [
  ['none (today)', () => ({})],
  ['3 rounds, save 25%', () => ({ pSlow: { rounds: 3, cost: 5, save: 25 } })],
  ['5 rounds, save 25%', () => ({ pSlow: { rounds: 5, cost: 5, save: 25 } })],
  ['5 rounds, save 50%', () => ({ pSlow: { rounds: 5, cost: 5, save: 50 } })],
  ['8 rounds, save 25%', () => ({ pSlow: { rounds: 8, cost: 5, save: 25 } })],
  ['the whole fight, save 25%', () => ({ pSlow: { rounds: 999, cost: 5, save: 25 } })],
  ['3 Power, 10 rounds, save 25%', () => ({ pSlow: { rounds: 10, cost: 3, save: 25 } })],
  ['3 Power, the whole fight, save 25%', () => ({ pSlow: { rounds: 999, cost: 3, save: 25 } })],
]);

// ---------- 3. Hold ----------
const PRIESTS = ['priest:ilomadar', 'priest:krakatal', 'priest:praxas', 'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const hold = (rounds, tries, save) => () => ({ pHold: { rounds, cost: 5, save, tries, hw: true } });
table('3. Hold (priests and holy warriors): cast when the target reaches melee, 5 Power, takes the turn; held, it does nothing', PRIESTS, [
  ['none (today)', () => ({})],
  ['2 rounds, 1 try a fight, save 25%', hold(2, 1, 25)],
  ['2 rounds, 2 tries a fight, save 25%', hold(2, 2, 25)],
  ['3 rounds, 2 tries a fight, save 25%', hold(3, 2, 25)],
  ['2 rounds, 2 tries a fight, save 50%', hold(2, 2, 50)],
  ['3 rounds, 1 try a fight, save 25%', hold(3, 1, 25)],
  ['4 rounds, 1 try a fight, save 25%', hold(4, 1, 25)],
  ['3 Power, 4 rounds, 1 try a fight, save 25%', () => ({ pHold: { rounds: 4, cost: 3, save: 25, tries: 1, hw: true } })],
]);

// ---------- 4. Haste ----------
table('4. Haste (mages): two turns a round for the first 3 rounds (as if cast just before)', ['mage', 'warrior', 'rogue'], [
  ['none (today)', () => ({})],
  ['3 rounds', () => ({ haste: 3 })],
]);
