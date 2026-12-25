// Patrols on the Fallen Coast cliff top (draft, 3 December 2026; design/archive/cliff-patrols-draft.md). Read-only. Usage: node sim/cliff-patrols.js [fightsPerCell] [seed]
//
// Setup as in sim/scaled-ones.js (base gear via builtPlayer / builtOpts from
// sim/built.js). Both patrols attack on sight, so fights use the ON_SIGHT start
// the same way sim/beast-wastes.js does: { precast: false, startDist: 1 }
// (monsters start at close range, buffs NOT cast first; a mage is taken to have
// Mage Armour up, tune.armourUp). Every monster in a group attacks at once.
// 'tough' is a real kind in R.monsterAtLevel (double Hits, x1.25 damage).
const R = require('./rules');
const { builtPlayer, builtOpts } = require('./built');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 1000);
const SEED = Number(args[1] || 12345);

const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const LEVELS = [10, 12, 14, 16, 18];
const short = (c) => c.replace('holy warrior', 'hw').replace('priest', 'pr').replace(':ilomadar', ':ilo').replace(':krakatal', ':kra').replace(':praxas', ':pra');
const ON_SIGHT = { precast: false, startDist: 1 };

// [label, group size, monster level, kind]
const CONFIGS = [
  ['A three scouts at 14', 3, 14, 'ordinary'],
  ['B three scouts at 12', 3, 12, 'ordinary'],
  ['C three scouts at 10', 3, 10, 'ordinary'],
  ['D three scouts at 8', 3, 8, 'ordinary'],
  ['E sea roc, tough 17', 1, 17, 'tough'],
  ['F one ordinary at 14', 1, 14, 'ordinary'],
  ['G sea roc, tough 14', 1, 14, 'tough'],
  ['H sea roc, tough 15', 1, 15, 'tough'],
  ['I sea roc, tough 16', 1, 16, 'tough'],
];

console.log(`Cliff patrols (draft): ${N} fights per cell, seed ${SEED}. Start: on sight (precast false, startDist 1). Cell: win% (Hits lost% when winning).\n`);
const summary = [];
CONFIGS.forEach(([label, count, mL, kind], ki) => {
  console.log(`${label} (x${count})`);
  console.log(`${'class'.padEnd(10)}${LEVELS.map((L) => `L${L}`.padStart(12)).join('')}`);
  const wins = LEVELS.map(() => []);
  CLASSES.forEach((entry, ci) => {
    const [cls, god] = entry.split(':');
    const weapon = god && god !== 'praxas' ? 'mace' : undefined;
    const cells = [];
    LEVELS.forEach((L, li) => {
      const p = builtPlayer(cls, L, { weapon });
      const rng = makeRng(SEED + 1000 * ci + 100 * ki + L);
      const o = builtOpts(cls, L, mL - L, { ...ON_SIGHT, god, tune: { armourUp: true } });
      let w = 0, lost = 0;
      for (let i = 0; i < N; i++) {
        const ms = Array.from({ length: count }, () => R.monsterAtLevel(mL, kind));
        const r = fight(p, ms, rng, o);
        if (r.won) { w++; lost += r.lostPct; }
      }
      wins[li].push({ pct: (100 * w) / N, entry });
      cells.push(`${Math.round((100 * w) / N)} (${w ? Math.round(lost / w) : '-'})`.padStart(12));
    });
    console.log(`${short(entry).padEnd(10)}${cells.join('')}`);
  });
  console.log('');
  summary.push([label, wins]);
});

console.log('Summary: lowest-highest (median) win% across the 10 classes');
console.log(`${'row'.padEnd(24)}${LEVELS.map((L) => `L${L}`.padStart(16)).join('')}`);
for (const [label, wins] of summary) {
  const cells = wins.map((col) => {
    const v = col.map((x) => x.pct).sort((a, b) => a - b);
    const med = (v[4] + v[5]) / 2;
    return `${Math.round(v[0])}-${Math.round(v[9])} (${Math.round(med)})`.padStart(16);
  });
  console.log(`${label.padEnd(24)}${cells.join('')}`);
}
console.log('\nWeakest / strongest class per cell:');
for (const [label, wins] of summary) {
  console.log(label + ': ' + wins.map((col, li) => {
    const s = [...col].sort((a, b) => a.pct - b.pct);
    return `L${LEVELS[li]} ${short(s[0].entry)} ${Math.round(s[0].pct)} / ${short(s[9].entry)} ${Math.round(s[9].pct)}`;
  }).join('; '));
}
