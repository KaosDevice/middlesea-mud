// Trimming warriors and scouts (combat draft section 25, the user's pick,
// 30 November 2026). Class-side trials, other classes untouched:
//   warrior armour  armour total 4 + 3/4 of the level (built: 4 + level)
//   warrior heavy   Heavy blow +35% damage (built: +50%)
//   warrior both    both of those
//   scout bow half  a bow adds half its Dexterity bonus to damage (built: all)
// Each with monsters growing 1 a level (as built) and 1.2 a level from 20.
// Read-only measuring tool: changes no game numbers.
// Usage: node sim/trim-ws.js [fightsPerLine] [seed]
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const LEVELS = [15, 25, 35, 40];

function monster(level, grow) {
  const m = R.monsterAtLevel(level);
  const extra = Math.round((grow - 1) * Math.max(0, level - 20));
  m.attack += extra;
  m.defence += extra;
  return m;
}

const VARIANTS = [
  ['warrior', 'as is', () => ({}), {}],
  ['warrior', 'armour 3/4', (L) => ({ armour: 4 + Math.floor((3 * L) / 4) }), {}],
  ['warrior', 'heavy +35%', () => ({}), { heavyMult: 1.35 }],
  ['warrior', 'both', (L) => ({ armour: 4 + Math.floor((3 * L) / 4) }), { heavyMult: 1.35 }],
  ['scout', 'as is', () => ({}), {}],
  ['scout', 'bow half Dex', () => ({}), { bowDex: 0.5 }],
];

console.log(`Warrior and scout trims: ${N} fights per cell, seed ${SEED}, buffs cast first, full skill lists, tuned character.`);
console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20); then even fights % Hits lost / rounds.\n');
for (const grow of [1, 1.2]) {
  console.log(`== monsters grow ${grow} a level from 20 ==`);
  console.log(`${'class'.padEnd(9)}${'trim'.padEnd(14)}${LEVELS.map((L) => `L${L}`.padEnd(13)).join('')}| even: lost/rounds`);
  for (const [cls, name, opts, tune] of VARIANTS) {
    let seed = SEED; // same dice for every variant, so differences are the trim
    const cells = [];
    const evens = [];
    for (const L of LEVELS) {
      const p = R.makePlayer(cls, L, opts(L));
      const wins = [];
      for (const diff of [0, 3, 5]) {
        const rng = makeRng(seed++);
        let w = 0, lost = 0, rounds = 0;
        for (let i = 0; i < N; i++) {
          const r = fight(p, [monster(L + diff, grow)], rng, { precast: true, tune });
          if (r.won) { w++; lost += r.lostPct; rounds += r.rounds; }
        }
        wins.push(Math.round((100 * w) / N));
        if (diff === 0) evens.push(`${w ? Math.round(lost / w) : 0}/${w ? (rounds / w).toFixed(1) : 0}`);
      }
      cells.push(wins.join('/'));
    }
    console.log(`${cls.padEnd(9)}${name.padEnd(14)}${cells.map((c) => c.padEnd(13)).join('')}| ${evens.join('  ')}`);
  }
  console.log('');
}
