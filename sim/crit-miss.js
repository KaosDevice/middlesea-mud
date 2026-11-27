// Critical misses, spell misfires and monster critical hits, simulator only
// (the user, 27 November 2026: "a crit miss should cause a missed next turn
// and a very small chance for a dropped weapon or a spell misfire ...
// monsters should get crit hit/miss with weapon drops/spell misfires/or
// slight self injury"). Picks so far: 5% of misses; misfire only, no lost
// turn; a dropped weapon costs a turn to pick up (1 in 10 critical
// misses); monster critical hits 3%, 1.5x. Nothing in the game changes.
// The same dice for every line. Usage: node sim/crit-miss.js [fights] [seed]
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2);
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const LEVELS = [5, 15, 25, 40];
const VS = [['even', 0], ['yellow', 3], ['red', 5]];

const YOURS = { critMiss: true, misfirePct: 2 };
const THEIRS = { monsterCritPct: 3, monsterCritMiss: true };
const VARIANTS = [
  ['as now', {}],
  ['your critical misses only', { critMiss: true }],
  ['+ spell misfires (2% of casts)', YOURS],
  ['+ monster critical hits (3%)', { ...YOURS, monsterCritPct: 3 }],
  ['all, monsters hurt themselves', { ...YOURS, ...THEIRS, monsterFumble: 'injure' }],
  ['all, monsters drop weapons', { ...YOURS, ...THEIRS, monsterFumble: 'drop' }],
];
const CLASSES = [['warrior'], ['holy warrior', 'praxas'], ['priest', 'ilomadar'], ['scout'], ['rogue'], ['mage']];

console.log(`Critical misses, simulator only: ${N} fights per number, seed ${SEED}.`);
console.log('Win % against even / yellow (+3) / red (+5) monsters; tuning goals about 95 / about 65 / under 20.\n');
for (const [cls, god] of CLASSES) {
  console.log(`== ${cls}${god ? ` (${god})` : ''} ==`);
  console.log(`  ${''.padEnd(34)} ${LEVELS.map((L) => `L${L}`.padEnd(13)).join(' ')}`);
  for (const [label, tune] of VARIANTS) {
    let seed = SEED;
    const cells = LEVELS.map((L) => {
      const player = R.makePlayer(cls, L, {});
      return VS.map(([, diff]) => {
        const rng = makeRng(seed++);
        let won = 0;
        for (let i = 0; i < N; i++) if (fight(player, [R.monsterAtLevel(L + diff)], rng, { precast: true, god, tune }).won) won++;
        return Math.round((won / N) * 100);
      }).join('/').padEnd(13);
    });
    console.log(`  ${label.padEnd(34)} ${cells.join(' ')}`);
  }
  console.log('');
}
