// Three new single monsters on the western road (the user's request, 29
// November 2026): a ravenous frost burrower south of the Cliff Path, the
// wolf mother north of Wolf Hollow, and a footpad ringleader north of the
// Wallside Shanties, each "slightly larger" (or "slightly tougher") than
// the monster it's based on, and each attacking on sight. Measures how
// strong "slightly" could be. No game numbers change; this only measures.
// Usage: node sim/west-road-bosses.js [fightsPerCell]
//
// SIM-ONLY assumptions (Claude's): an attacker on sight starts at close
// range and you haven't cast buffs first, as in sim/west-road-mix.js.
// Every class uses its full skill list. "you at level" is the level the
// approved western-road plan gives for the monster it's based on.
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const N = Number(process.argv[2] || 1000);
const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const short = (c) => c.replace('holy warrior', 'hw').replace('priest', 'pr').replace(':ilomadar', ':ilo').replace(':krakatal', ':kra').replace(':praxas', ':pra');

// [based on, its level, you at level]
const LINES = [
  ['frost burrower -> ravenous frost burrower', 5, 6],
  ['grey wolf -> the wolf mother', 6, 7],
  ['footpad -> footpad ringleader', 4, 5],
];
const OPTIONS = [
  ['the plain one (for comparison)', 0, 'ordinary'],
  ['1 level higher', 1, 'ordinary'],
  ['2 levels higher', 2, 'ordinary'],
  ['same level, "tough" (x2 Hits)', 0, 'tough'],
  ['1 level higher, "tough"', 1, 'tough'],
];

let seed = 29000;
console.log(`Western road single attackers: ${N} fights per class, full skill lists, it attacks on sight.`);
console.log('Each cell: % of fights you win.\n');
console.log(`${'option'.padEnd(36)}${'all'.padStart(6)}  ${CLASSES.map((c) => short(c).padStart(8)).join('')}`);
for (const [name, mL, pL] of LINES) {
  console.log(`\n${name} (level ${mL}), you at level ${pL}:`);
  for (const [label, plus, kind] of OPTIONS) {
    const cells = [];
    for (const entry of CLASSES) {
      const [cls, god] = entry.split(':');
      const weapon = god && god !== 'praxas' ? 'mace' : undefined;
      const player = R.makePlayer(cls, pL, { weapon });
      const rng = makeRng(seed++);
      let won = 0;
      for (let i = 0; i < N; i++) if (fight(player, [R.monsterAtLevel(mL + plus, kind)], rng, { precast: false, startDist: 1, god }).won) won++;
      cells.push((100 * won) / N);
    }
    const all = cells.reduce((a, b) => a + b, 0) / cells.length;
    console.log(`  ${label.padEnd(34)}${all.toFixed(0).padStart(5)}%  ${cells.map((c) => c.toFixed(0).padStart(7) + '%').join('')}`);
  }
}
