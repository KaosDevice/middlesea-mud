// Seeded random numbers, shared by the game and the simulator, so a fight
// can be replayed exactly in tests.
// Seeded random numbers (mulberry32), so every run repeats exactly.
function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    pct: (chance) => Math.floor(next() * 100) + 1 <= chance,
    range: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
  };
}

// Dice that never come up: tests that script the fight's dice get no
// critical misses or misfires unless they ask for them.
const NEVER = { pct: () => false, range: (lo) => lo };

// Dice that always come up: the same tests sneak, pray and read their way
// through quests without a failure unless they ask for one.
const ALWAYS = { pct: () => true, range: (lo) => lo };

module.exports = { makeRng, NEVER, ALWAYS };
