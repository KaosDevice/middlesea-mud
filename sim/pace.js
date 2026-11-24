// Seconds per kill at each level, averaged over the test classes, from
// simulated even fights: rounds x 6 seconds + healing the Hits lost
// (1 Hit every 8 seconds) + 30 seconds to find the next monster.
// Shared by sim/xp-curve.js and sim/loot-money.js.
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

module.exports = { perKill, OVERHEAD };
