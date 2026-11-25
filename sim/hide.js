// What hiding is worth (build step 7, part 3): rogues and scouts fighting
// with and without an opening strike from hiding, and how often Claude's
// draft hide chance would let them hide. Simulator only.
// Usage: node sim/hide.js [fightsPerNumber] [seed]
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const LEVELS = [5, 15, 25, 40];
const VS = [['even', 0], ['yellow', 3], ['red', 5]];

// Claude's draft: 40% + 3% per point of Dexterity over 10, + your level;
// 5% to 95%. Ancestry +15% where it applies.
const hideChance = (dex, level, bonus = 0) => R.clamp(40 + 3 * (dex - 10) + level + bonus, 5, 95);

console.log(`Hiding, simulator only: ${N} fights per number, seed ${SEED}.`);
console.log('Win % against even / yellow / red, with the full skill lists.\n');
for (const cls of ['rogue', 'scout']) {
  console.log(`== ${cls} ==`);
  for (const L of LEVELS) {
    let seed = SEED + L * 10;
    const open = R.makePlayer(cls, L);
    const row = (hidden, startDist) => VS.map(([, diff]) => {
      const rng = makeRng(seed++);
      const player = R.makePlayer(cls, L, { hidden });
      let won = 0;
      for (let i = 0; i < N; i++) {
        if (fight(player, [R.monsterAtLevel(L + diff)], rng, { precast: true, startDist }).won) won++;
      }
      return Math.round((won / N) * 100);
    });
    const plain = row(false, 2);
    seed = SEED + L * 10; // the same dice for the hidden runs
    const melee = row(true, 0);
    seed = SEED + L * 10;
    const close = row(true, 1);
    const p = hideChance(open.s.dex, L);
    const p15 = hideChance(open.s.dex, L, 15);
    console.log(`  L${String(L).padEnd(3)} seen ${plain.join(' / ').padEnd(14)} hidden, melee ${melee.join(' / ').padEnd(14)} hidden, close ${close.join(' / ').padEnd(14)} hide ${p}% (+ancestry ${p15}%), Dex ${open.s.dex}`);
  }
}
