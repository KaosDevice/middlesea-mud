// Why do warriors and scouts pull ahead late on? (combat draft section
// 25, 30 November 2026.) Takes one source of growth away at a time and
// re-measures win % against yellow and red monsters, to see which one
// carries the late-game lead. Read-only: changes no game numbers.
//   as is        the tuned test character (same as sim/run.js)
//   no Dex grow  Dex stays at its starting value (no level raises, no gear
//                bonus to Dex): Attack, Defence and crits lose that growth
//   half armour  armour total 4 + level/2 (the scouts' and rogues' curve)
//                instead of 4 + level (warriors and holy warriors only)
//   no Heavy     Heavy blow off (warriors and holy warriors only)
//   wpn at 15    the weapon stays at item level 15 (no weapon growth after)
// Usage: node sim/growth-whatif.js [fightsPerLine] [seed] [--class=warrior]
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const ONE = (process.argv.find((a) => a.startsWith('--class=')) || '').slice(8);
const LEVELS = [15, 25, 35, 40];
const CLASSES = ONE ? [ONE] : ['warrior', 'scout', 'rogue', 'holy warrior'];

function noDexGrow(p, cls) {
  const lost = p.s.dex - R.CLASSES[cls].stats.dex;
  p.s = { ...p.s, dex: p.s.dex - lost };
  p.attack -= lost;
  p.defence -= lost;
}

const VARIANTS = [
  ['as is', () => ({}), null, null],
  ['no Dex grow', () => ({}), noDexGrow, null],
  ['half armour', (cls, L) => ({ armour: 4 + Math.floor(L / 2) }), null, null, ['warrior', 'holy warrior']],
  ['no Heavy', () => ({}), null, { heavyMult: 1, heavyMod: 0, heavyCost: 999 }, ['warrior', 'holy warrior']],
  ['wpn at 15', () => ({ weaponLevel: 15 }), null, null],
];

console.log(`What carries the late lead: ${N} fights per cell, seed ${SEED}, buffs cast first, full skill lists.`);
console.log('Each cell: win % yellow/red (goals about 65 / under 20).\n');
console.log(`${'class'.padEnd(14)}${'variant'.padEnd(14)}${LEVELS.map((L) => `L${L}`.padEnd(10)).join('')}`);
let seed = SEED;
for (const cls of CLASSES) {
  for (const [name, opts, tweak, tune, only] of VARIANTS) {
    if (only && !only.includes(cls)) continue;
    const cells = [];
    for (const L of LEVELS) {
      const p = R.makePlayer(cls, L, opts(cls, L));
      if (tweak) tweak(p, cls);
      const wins = [];
      for (const diff of [3, 5]) {
        const rng = makeRng(seed++);
        let w = 0;
        for (let i = 0; i < N; i++) {
          if (fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, tune: tune || undefined }).won) w++;
        }
        wins.push(Math.round((100 * w) / N));
      }
      cells.push(wins.join('/'));
    }
    console.log(`${cls.replace('holy warrior', 'hw').padEnd(14)}${name.padEnd(14)}${cells.map((c) => c.padEnd(10)).join('')}`);
  }
}
