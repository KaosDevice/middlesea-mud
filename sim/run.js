// Runs seeded fights for each test class, level and matchup, and compares
// them with the goals in section 1 of design/combat-numbers-draft.md.
// Usage: node sim/run.js [fightsPerMatchup] [seed] [--precast] [--skills] [--before]
const crypto = require('crypto');
const R = require('./rules');

// Option: --precast (buffs cast before the fight starts)
const PRECAST = process.argv.includes('--precast');
// Option: --skills (step 7, part 2): the full class skill lists, the gods'
// gifts and holy warriors, from fight-skills.js. Without it, the run is
// exactly the tuned one, and its fingerprint must not change.
const SKILLS = process.argv.includes('--skills');
const { makeRng, fight } = require(SKILLS ? './fight-skills' : './fight');
// With --skills, the game as built since the class balance (30 November
// 2026, sim/built.js): the Dex gear cap, the 3% level gap and each class's
// fix. --before: the skills run as it was until then.
const BEFORE = process.argv.includes('--before');
const BUILT = SKILLS && !BEFORE;
const { builtPlayer, builtOpts } = require('./built');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const LEVELS = SKILLS ? [5, 15, 25, 35, 40] : [1, 5, 10, 20, 40];
// The tuned run: the six-class list from the notes, minus holy warrior,
// plus 'warrior-arquebus': a warrior test build carrying a firearm, not a
// class. The skills run: every class, priests and holy warriors once per
// god (Praxas allows swords; the others use a mace).
const CLASSES = SKILLS
  ? ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
    'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas']
  : ['warrior', 'warrior-arquebus', 'rogue', 'scout', 'mage', 'priest'];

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
console.log(`Iron Torvah combat sim: ${N} fights per line, seed ${SEED}${PRECAST ? ', buffs cast before the fight' : ''}${SKILLS ? ', full skill lists' : ''}`);
console.log('Marks: ok = inside goal, lo = below, HI = above.\n');

for (const entry of CLASSES) {
  const [cls, god] = entry.split(':');
  console.log(`== ${entry} ==`);
  console.log(`${pad('lvl', 4)}${pad('vs', 10)}${padL('win%', 7)}    ${padL('rounds', 7)}    ${padL('lost%', 6)}    ${padL('stun%', 6)}`);
  for (const L of LEVELS) {
    const weapon = god && god !== 'praxas' ? 'mace' : undefined;
    const player = BUILT ? builtPlayer(cls, L, { weapon }) : R.makePlayer(cls, L, { weapon });
    for (const mu of MATCHUPS) {
      const mL = L + mu.diff;
      if (mL < 1) continue;
      const rng = makeRng(seed++);
      let wins = 0, rounds = 0, lost = 0, stunFights = 0, timeouts = 0;
      for (let i = 0; i < N; i++) {
        const mons = Array.from({ length: mu.count }, () => R.monsterAtLevel(mL));
        const base = { precast: PRECAST, god };
        const r = fight(player, mons, rng, BUILT ? builtOpts(cls, L, mu.diff, base) : base);
        if (r.timedOut) timeouts++;
        if (r.stuns) stunFights++;
        if (r.won) { wins++; rounds += r.rounds; lost += r.lostPct; }
      }
      const win = Math.round((wins / N) * 1000) / 10;
      const avgR = wins ? Math.round((rounds / wins) * 10) / 10 : 0;
      const avgL = wins ? Math.round(lost / wins) : 0;
      const stun = Math.round((stunFights / N) * 100);
      results.push({ cls: entry, L, vs: mu.name, win, avgR, avgL, stun, timeouts });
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
