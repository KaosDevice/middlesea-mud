// Ice crabs under the docks (draft, 30 November 2026): measures the draft ice crabs and the big hungry ice crab before anything is built. Read-only; changes no game numbers. Usage: node sim/ice-crabs.js [fightsPerCell] [seed]
//
// Classes, the level gap and class fixes are set up as in sim/all-classes.js
// (builtPlayer / builtOpts from sim/built.js). The crabs resist frost in the
// draft, but the simulator has no resist-frost option (only fire), so that
// is left out here: mages' Frost grip is not weakened in these numbers.
const R = require('./rules');
const { builtPlayer, builtOpts } = require('./built');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 1000);
const SEED = Number(args[1] || 12345);

const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];

// [label, monster level, kind, count, player levels]
const LINES = [
  ['crab x1 (7)', 7, 'ordinary', 1, [5, 6, 7, 8, 10]],
  ['2 crabs (7)', 7, 'ordinary', 2, [7, 8, 10]],
  ['big crab tough (9)', 9, 'tough', 1, [7, 8, 9, 10]],
  ['big crab ord (9)', 9, 'ordinary', 1, [7, 8, 9, 10]],
  ['big crab ord (10)', 10, 'ordinary', 1, [7, 8, 9, 10]],
  ['big crab tough (7)', 7, 'tough', 1, [7, 8, 9, 10]],
  ['big crab tough (8)', 8, 'tough', 1, [7, 8, 9, 10]],
];

const short = (c) => c.replace('holy warrior', 'hw').replace('priest', 'pr').replace(':ilomadar', ':ilo').replace(':krakatal', ':kra').replace(':praxas', ':pra');
const cols = [];
LINES.forEach(([label, , , , levels]) => levels.forEach((L) => cols.push([label, L])));

console.log(`Ice crabs (draft): ${N} fights per cell, seed ${SEED}. Cell: win% (Hits lost% when winning). Frost resistance not modelled.\n`);
console.log(`${'class'.padEnd(10)}${cols.map(([l, L]) => `${l.split(' ').slice(0, 2).join(' ')}@${L}`.padStart(15)).join('')}`);
CLASSES.forEach((entry, ci) => {
  const [cls, god] = entry.split(':');
  const weapon = god && god !== 'praxas' ? 'mace' : undefined;
  const cells = [];
  LINES.forEach(([, mL, kind, count, levels], li) => {
    for (const L of levels) {
      const p = builtPlayer(cls, L, { weapon });
      const rng = makeRng(SEED + 1000 * ci + 100 * li + L);
      const o = builtOpts(cls, L, mL - L, { precast: true, god });
      let w = 0, lost = 0;
      for (let i = 0; i < N; i++) {
        const ms = Array.from({ length: count }, () => R.monsterAtLevel(mL, kind));
        const r = fight(p, ms, rng, o);
        if (r.won) { w++; lost += r.lostPct; }
      }
      cells.push(`${Math.round((100 * w) / N)} (${w ? Math.round(lost / w) : '-'})`.padStart(15));
    }
  });
  console.log(`${short(entry).padEnd(10)}${cells.join('')}`);
});
