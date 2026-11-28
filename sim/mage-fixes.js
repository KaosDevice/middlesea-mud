// The weak mage (user, 27-28 Nov 2026: "Build mix, look at mages next",
// then "Fix mages first" for the beast wastes). Measures ways to fix the
// mage, one at a time and in a few combinations, before anything changes
// in the game. No game numbers change; this only measures.
// Usage: node sim/mage-fixes.js [fightsPerLine]
//
// Why mages lose (measured, even fights, tuned gear): at level 40 a mage
// has 67 Hits and is hit 66% of the time (a warrior: 90 Hits, hit 30%),
// because a mage's Defence comes only from skill and a Dexterity of 10
// that never rises. Mage Armour is what keeps them alive, and an ambush
// (an "on sight" monster) catches them without it. Power is not the
// problem (about 18 left at the end of a level-35 fight). Mages also get
// better in a step every 5 levels (spells and gear) and then fall behind
// at each level in between, so levels 34 and 39 are their worst; those
// are measured here, not 35 and 40.
//
// Fights: "waits" starts far, buffs cast first; "on sight" starts close
// with no buffs (as in sim/west-road-mix.js); a war band is one fight
// against all its members (sim/beast-wastes.js): a pair 6 levels below
// you, three 10 below.
const R = require('./rules');
const { makeRng, fight, BEFORE_MAGE_FIX: B } = require('./fight-skills');

const N = Number(process.argv[2] || 800);
const LEVELS = [5, 10, 20, 30, 34, 39];
const ON_SIGHT = { precast: false, startDist: 1 };
const WAITS = { precast: true };
const SITUATIONS = [
  ['even, waits', 0, 1, WAITS],
  ['even, on sight', 0, 1, ON_SIGHT],
  ['pair, on sight', 6, 2, ON_SIGHT],
  ['three, on sight', 10, 3, ON_SIGHT],
];
// Every row starts from the numbers before the fix (B), so each one shows
// that change alone. The user picked A+B+F+I (28 November 2026); it is
// now the game, so the row 'A+B+F+I' is the mage as built today.
const LONG = { armourUp: true, armourRounds: 50 };
// [label, tune options, player options]
const FIXES = [
  ['Before the fix', {}, {}],
  ['No Blink (test tactic only)', { blink: false }, {}],
  ['A. Mage Armour lasts 5 minutes', LONG, {}],
  ['B. Mage Armour also -10% to be hit', { armourDef: 10 }, {}],
  ['C. Mage Armour also -20% to be hit', { armourDef: 20 }, {}],
  ['D. Mage Armour +3 reduction', { armourExtra: 3 }, {}],
  ['E. Spells can\'t be spoiled', { boltSafe: true }, {}],
  ['F. Spells +25% damage', { spellMult: 1.25 }, {}],
  ['G. Power +1 per level', { powerPerLevel: 1 }, {}],
  ['H. Firebolt costs 3', { boltCost: 3 }, {}],
  ['I. Thunderclap double damage', { clapMult: 2 }, {}],
  ['Test mage raises Dexterity (no rule)', {}, { grow: ['int', 'dex', 'hea'] }],
  ['A+B', { ...LONG, armourDef: 10 }, {}],
  ['A+C', { ...LONG, armourDef: 20 }, {}],
  ['A+B+F', { ...LONG, armourDef: 10, spellMult: 1.25 }, {}],
  ['A+C+F', { ...LONG, armourDef: 20, spellMult: 1.25 }, {}],
  ['A+B+F+I', { ...LONG, armourDef: 10, spellMult: 1.25, clapMult: 2 }, {}],
  ['A+C+F+I', { ...LONG, armourDef: 20, spellMult: 1.25, clapMult: 2 }, {}],
];

let seed = 41000;
function win(cls, L, sit, tune, popts, god) {
  const [, below, count, how] = sit;
  const weapon = god && god !== 'praxas' ? 'mace' : undefined;
  const player = R.makePlayer(cls, L, { weapon, ...popts });
  const mL = Math.max(1, L - below);
  const rng = makeRng(seed++);
  let w = 0;
  for (let i = 0; i < N; i++) {
    const ms = Array.from({ length: count }, () => R.monsterAtLevel(mL, 'ordinary'));
    if (fight(player, ms, rng, { ...how, god, tune: { ...B, ...tune } }).won) w++;
  }
  return (100 * w) / N;
}

console.log(`Mage fixes: ${N} fights per line; full skill lists; tuned gear. Win %, levels ${LEVELS.join(', ')}.\n`);
// The other nine builds, for comparison (as built).
// (These switches only change mages, so the other builds are the same either way.)
const OTHERS = ['warrior', 'rogue', 'scout', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const head = `${''.padEnd(40)}${LEVELS.map((L) => `L${L}`.padStart(6)).join('')}`;
for (const sit of SITUATIONS) {
  console.log(`${sit[0]}:`);
  console.log(head);
  const each = LEVELS.map((L) => OTHERS.map((e) => { const [c, g] = e.split(':'); return win(c, L, sit, {}, {}, g); }));
  console.log(`${'  the other 9 builds, average'.padEnd(40)}${each.map((xs) => (xs.reduce((a, x) => a + x, 0) / xs.length).toFixed(0).padStart(6)).join('')}`);
  console.log(`${'  the other 9 builds, lowest'.padEnd(40)}${each.map((xs) => Math.min(...xs).toFixed(0).padStart(6)).join('')}`);
  for (const [label, tune, popts] of FIXES) {
    const row = LEVELS.map((L) => win('mage', L, sit, tune, popts));
    console.log(`${('  mage: ' + label).padEnd(40)}${row.map((x) => x.toFixed(0).padStart(6)).join('')}`);
  }
  console.log('');
}
