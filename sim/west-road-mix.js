// The western road "mix" idea (user, 27 Nov 2026: "maybe a mix? chance of
// aggro single, waiting multiples, one aggro one wait multiples?"; picked
// "Measure, equal odds"). Measures, for each western-road monster, the
// three set-ups a room could roll each time it fills again. No game
// numbers change; this only measures.
// Usage: node sim/west-road-mix.js [fightsPerLine]
//
// How each set-up is modelled (SIM-ONLY assumptions by Claude):
//   ambush: a monster that attacks on sight starts at close range, and
//     you haven't cast your buffs (Mage Armour, Blessing) first.
//   waiting: you choose when to start, so buffs are up and it starts at
//     a distance.
//   In the game a waiting monster doesn't join its partner's fight (there
//   is no "assist"), so a pair is two fights, one after the other.
//   "No rest" = the second fight starts with the Hits, Stamina and Power
//   the first left you (the worst case); "rest" = you recover first.
//   Every class uses its full skill list.
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const N = Number(process.argv[2] || 1000);
const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const short = (c) => c.replace('holy warrior', 'hw').replace('priest', 'pr').replace(':ilomadar', ':ilo').replace(':krakatal', ':kra').replace(':praxas', ':pra');

// [monster, its level, player level]: the levels half-b.js used.
const LINES = [
  ['frost burrower', 5, 6],
  ['grey wolf', 6, 7],
  ['tundra bandit', 7, 7],
  ['tundra spider', 8, 8],
];
const AMBUSH = process.env.WARN ? { precast: false } : { precast: false, startDist: 1 };
const WAIT = { precast: true };

// One set-up: returns true if you come out of every fight alive.
function setup(kind, player, mL, rng, god) {
  const m = () => [R.monsterAtLevel(mL, 'ordinary')];
  const go = (p, how) => fight(p, m(), rng, { ...how, god });
  if (kind === 'single') return go(player, AMBUSH).won;
  const firstHow = kind === 'mixed' ? AMBUSH : WAIT;
  const a = go(player, firstHow);
  if (!a.won) return false;
  const tired = { ...player, ...a.end };
  return go(rest ? player : tired, WAIT).won;
}
let rest = false;

let seed = 27000;
console.log(`Western road mix: ${N} tries per class and set-up, full skill lists.`);
console.log('Each cell: % of tries you come out of the whole room alive.\n');
console.log(`${'set-up'.padEnd(34)}${'all'.padStart(6)}  ${CLASSES.map((c) => short(c).padStart(8)).join('')}`);
for (const [name, mL, pL] of LINES) {
  console.log(`\n${name} (level ${mL}), you at level ${pL}:`);
  const rows = [
    ['1 attacks on sight', 'single', false],
    ['waiting pair, rest between', 'pair', true],
    ['waiting pair, no rest', 'pair', false],
    ['1 attacks + 1 waits, rest', 'mixed', true],
    ['1 attacks + 1 waits, no rest', 'mixed', false],
  ];
  const byRow = {};
  for (const [label, kind, r] of rows) {
    rest = r;
    const cells = [];
    let all = 0;
    for (const entry of CLASSES) {
      const [cls, god] = entry.split(':');
      const weapon = god && god !== 'praxas' ? 'mace' : undefined;
      const player = R.makePlayer(cls, pL, { weapon });
      const rng = makeRng(seed++);
      let ok = 0;
      for (let i = 0; i < N; i++) if (setup(kind, player, mL, rng, god)) ok++;
      const pct = (100 * ok) / N;
      all += pct;
      cells.push(pct);
    }
    byRow[label] = { all: all / CLASSES.length, cells };
    console.log(`  ${label.padEnd(32)}${(all / CLASSES.length).toFixed(0).padStart(5)}%  ${cells.map((c) => c.toFixed(0).padStart(7) + '%').join('')}`);
  }
  // Equal odds of the three set-ups (no rest between fights: worst case).
  const eq = (byRow['1 attacks on sight'].all + byRow['waiting pair, no rest'].all + byRow['1 attacks + 1 waits, no rest'].all) / 3;
  console.log(`  ${'equal odds, no rest (average)'.padEnd(32)}${eq.toFixed(0).padStart(5)}%`);
}
console.log('\nToday (for comparison): every room is a waiting pair.');
