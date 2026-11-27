// Tries stronger versions of Heavy blow in the simulator only (the user,
// 27 November 2026: "heavy blow isn't great", then "Too weak for the
// cost"). Nothing in the game changes. Each line changes Heavy blow only;
// the test warrior and holy warrior use it on every attack they can pay
// for, as in fight-skills.js. The same dice for every line, so they compare
// fairly. Usage: node sim/tune-heavy.js [fightsPerNumber] [seed]
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2);
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const LEVELS = [5, 10, 15, 25, 40];
const VS = [['even', 0], ['yellow', 3], ['red', 5]];

const VARIANTS = [
  { label: 'no Heavy blow (for comparison)', tune: { heavyCost: 999 } },
  { label: 'as approved: +50%, -10% to hit, 4 Stamina', tune: {} },
  { label: '+50%, no to-hit penalty, 4 Stamina', tune: { heavyMod: 0 } },
  { label: '+50%, -10% to hit, 2 Stamina', tune: { heavyCost: 2 } },
  { label: '+75%, -10% to hit, 4 Stamina', tune: { heavyMult: 1.75 } },
  { label: '+75%, no to-hit penalty, 4 Stamina', tune: { heavyMult: 1.75, heavyMod: 0 } },
  { label: '+100%, -10% to hit, 4 Stamina', tune: { heavyMult: 2 } },
];

function run(cls, god) {
  console.log(`== ${cls}${god ? ` (${god})` : ''} ==`);
  console.log(`  ${''.padEnd(44)} ${LEVELS.map((L) => `L${L} even/yel/red`.padEnd(16)).join(' ')}  Hits lost, even fights won`);
  for (const v of VARIANTS) {
    let seed = SEED;
    const cells = [];
    const lost = [];
    for (const L of LEVELS) {
      const player = R.makePlayer(cls, L, {});
      const row = VS.map(([, diff]) => {
        const rng = makeRng(seed++);
        let won = 0, lostSum = 0;
        for (let i = 0; i < N; i++) {
          const r = fight(player, [R.monsterAtLevel(L + diff)], rng, { precast: true, god, tune: v.tune });
          if (r.won) { won++; if (diff === 0) lostSum += r.lostPct; }
        }
        if (diff === 0) lost.push(won ? Math.round(lostSum / won) : '-');
        return Math.round((won / N) * 100);
      });
      cells.push(row.join('/').padEnd(16));
    }
    console.log(`  ${v.label.padEnd(44)} ${cells.join(' ')}  ${lost.map((x) => `${x}%`).join(' ')}`);
  }
  console.log('');
}

console.log(`Heavy blow, simulator only: ${N} fights per number, seed ${SEED}.`);
console.log('Win % against even / yellow (+3) / red (+5) monsters; tuning goals about 95 / about 65 / under 20.');
console.log('Last column: average share of Hits lost in even fights that were won, per level.\n');
run('warrior');
run('holy warrior', 'praxas');
