// Estimates playing time per level for experience curves, from simulated
// even fights. Usage: node sim/xp-curve.js
//
// Time per kill = fight rounds x 6 seconds (solo)
//               + time to heal the Hits lost (1 Hit every 8 seconds)
//               + 30 seconds to find the next monster.
// Experience per kill = 10 x level (an even, ordinary monster).
// These are rough: no quests, no inns, no travel, no deaths.
const R = require('./rules');
const { makeRng, fight } = require('./fight');

const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest'];
const N = 400;
const OVERHEAD = 30;

// Seconds per kill at each level, averaged over the test classes.
const perKill = {};
let seed = 2026;
for (let L = 1; L <= 40; L++) {
  let total = 0;
  for (const cls of CLASSES) {
    const p = R.makePlayer(cls, L);
    const rng = makeRng(seed++);
    let rounds = 0, lost = 0, wins = 0;
    for (let i = 0; i < N; i++) {
      const r = fight(p, [R.monsterAtLevel(L)], rng, { precast: true });
      if (r.won) { wins++; rounds += r.rounds; lost += (r.lostPct / 100) * p.maxHits; }
    }
    total += (rounds / wins) * 6 + (lost / wins) * 8 + OVERHEAD;
  }
  perKill[L] = total / CLASSES.length;
}

const CURVES = {
  'now: 100 x level squared': (L) => 100 * L * L,
  // First draft: kills per level 4, 6, 8, 10 for levels 1-4 (the newbie
  // zone), then 5 + 2 x level kills from level 5 on. Reached level 5 in
  // about an hour, against a 30-minute target.
  'first draft: 4/6/8/10 kills to 5, then 5 + 2 x level': (L) => 10 * L * (L <= 4 ? [0, 4, 6, 8, 10][L] : 5 + 2 * L),
  // Second draft: 2, 3, 4, 5 kills for levels 1-4, the same after.
  'second draft: 2/3/4/5 kills to 5, then 5 + 2 x level': (L) => 10 * L * (L <= 4 ? [0, 2, 3, 4, 5][L] : 5 + 2 * L),
};

const fmt = (sec) => (sec < 3600 ? `${Math.round(sec / 60)} min` : `${(sec / 3600).toFixed(1)} h`);
for (const [name, need] of Object.entries(CURVES)) {
  console.log(`\n${name}`);
  console.log('level  xp needed  kills  per kill  this level  total so far');
  let sum = 0;
  for (let L = 1; L < 40; L++) {
    const kills = need(L) / (10 * L);
    const t = kills * perKill[L];
    sum += t;
    if ([1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 35, 39].includes(L)) {
      console.log(`${String(L).padStart(5)}  ${String(need(L)).padStart(9)}  ${String(Math.round(kills)).padStart(5)}  ${String(Math.round(perKill[L])).padStart(6)} s  ${fmt(t).padStart(10)}  ${fmt(sum).padStart(12)}`);
    }
  }
}
