// Runs seeded fights for each test class, level and matchup, and compares
// them with the goals in section 1 of design/combat-numbers-draft.md.
// Usage: node sim/run.js [fightsPerMatchup] [seed]
const crypto = require('crypto');
const R = require('./rules');
const { makeRng, fight } = require('./fight');

// Option: --precast (buffs cast before the fight starts)
const PRECAST = process.argv.includes('--precast');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const LEVELS = [1, 5, 10, 20, 40];
// The six-class list from the notes, minus holy warrior (not built yet), plus
// 'warrior-arquebus': a warrior test build carrying a firearm, not a class.
const CLASSES = ['warrior', 'warrior-arquebus', 'rogue', 'scout', 'mage', 'priest'];

// Goals: [low, high] for rounds and Hits lost (wins only); win rate range.
const MATCHUPS = [
  { name: 'green',  diff: -3, count: 1, rounds: [3, 4],   lost: [10, 20], win: [98, 100] },
  { name: 'even',   diff: 0,  count: 1, rounds: [5, 8],   lost: [30, 50], win: [90, 99] },
  { name: 'yellow', diff: 3,  count: 1, rounds: [7, 10],  lost: [60, 80], win: [55, 75] },
  { name: 'red',    diff: 5,  count: 1, rounds: null,     lost: null,     win: [0, 20] },
  // Two at once is meant to be dangerous (the user's choice); no goal marks.
  { name: 'two even', diff: 0, count: 2, rounds: null, lost: null, win: null },
];

const mark = (v, range) => (!range ? '  ' : v < range[0] ? 'lo' : v > range[1] ? 'HI' : 'ok');
const pad = (s, n) => String(s).padEnd(n);
const padL = (s, n) => String(s).padStart(n);

const results = [];
let seed = SEED;
console.log(`Iron Torvah combat sim: ${N} fights per line, seed ${SEED}${PRECAST ? ', buffs cast before the fight' : ''}`);
console.log('Marks: ok = inside goal, lo = below, HI = above.\n');

for (const cls of CLASSES) {
  console.log(`== ${cls} ==`);
  console.log(`${pad('lvl', 4)}${pad('vs', 10)}${padL('win%', 7)}    ${padL('rounds', 7)}    ${padL('lost%', 6)}    ${padL('stun%', 6)}`);
  for (const L of LEVELS) {
    const player = R.makePlayer(cls, L);
    for (const mu of MATCHUPS) {
      const mL = L + mu.diff;
      if (mL < 1) continue;
      const rng = makeRng(seed++);
      let wins = 0, rounds = 0, lost = 0, stunFights = 0, timeouts = 0;
      for (let i = 0; i < N; i++) {
        const mons = Array.from({ length: mu.count }, () => R.monsterAtLevel(mL));
        const r = fight(player, mons, rng, { precast: PRECAST });
        if (r.timedOut) timeouts++;
        if (r.stuns) stunFights++;
        if (r.won) { wins++; rounds += r.rounds; lost += r.lostPct; }
      }
      const win = Math.round((wins / N) * 1000) / 10;
      const avgR = wins ? Math.round((rounds / wins) * 10) / 10 : 0;
      const avgL = wins ? Math.round(lost / wins) : 0;
      const stun = Math.round((stunFights / N) * 100);
      results.push({ cls, L, vs: mu.name, win, avgR, avgL, stun, timeouts });
      // Firearms are meant to be a trap (the user's decision): no goal marks.
      const g = cls === 'warrior-arquebus' ? {} : mu;
      console.log(
        `${pad(L, 4)}${pad(mu.name, 10)}${padL(win, 7)} ${mark(win, g.win)} ${padL(avgR, 7)} ${mark(avgR, g.rounds)} ` +
        `${padL(avgL, 6)} ${mark(avgL, g.lost)} ${padL(stun, 6)}${timeouts ? `  (${timeouts} timed out)` : ''}`,
      );
    }
  }
  console.log('');
}

const fingerprint = crypto.createHash('sha256').update(JSON.stringify(results)).digest('hex').slice(0, 12);
console.log(`Fingerprint: ${fingerprint}`);
