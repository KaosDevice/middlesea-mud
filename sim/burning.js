// Burning (draft, design/archive/burning-draft.md; the user's "draft it please",
// 29 November 2026). Two measurements; no game numbers change.
//
// 1. Kindle and Firebolt counting fire weakness (double) and, as a
//    variant, fire resistance (none), against the weak-to-fire monsters'
//    levels. Only mages (Firebolt) and Krakatal's priests and holy
//    warriors (Kindle) are touched.
// 2. Burning attacks from monsters (none exist yet: "ready to go"): a
//    flame-attacking monster at levels 10, 20 and 30, you at its level.
//
// Usage: node sim/burning.js [fightsPerClass]
// SIM-ONLY assumptions (Claude's): full skill lists, you attack, no buffs
// first; nobody puts the fire out (worst case); "dies after" counts Hits
// coming back at the game's rate (1 every 8 seconds) while it burns.
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const N = Number(process.argv[2] || 1000);
const f1 = (x) => `${x.toFixed(1)}%`;

function winRate(entry, level, monsters, opts, seed) {
  const [cls, god] = entry.split(':');
  const weapon = god && god !== 'praxas' ? 'mace' : undefined;
  const player = R.makePlayer(cls, level, { weapon });
  const rng = makeRng(seed);
  let won = 0;
  const results = [];
  for (let i = 0; i < N; i++) {
    const r = fight(player, monsters(), rng, { precast: false, startDist: 2, god, ...opts });
    if (r.won) won++;
    results.push(r);
  }
  return { pct: (100 * won) / N, results };
}

// ---------- 1. Weakness ----------
const FIRE_USERS = ['mage', 'priest:krakatal', 'holy warrior:krakatal'];
// [label, monster level, kind]: levels of today's weak-to-fire monsters.
const WEAK = [
  ['white wolf (10)', 10, 'ordinary'],
  ['frost-web spider (14)', 14, 'ordinary'],
  ['beastman brute (20, tough)', 20, 'tough'],
  ['frost spider (23)', 23, 'ordinary'],
  ['tundra troll (30)', 30, 'ordinary'],
  ['beastman shaman (38)', 38, 'ordinary'],
];
console.log(`1. Kindle and Firebolt against weak-to-fire monsters, ${N} fights per line, you at the monster's level.`);
console.log(`  ${'monster'.padEnd(28)}${FIRE_USERS.map((c) => `${c}: today / x1.5 / x2`.padStart(40)).join('')}`);
let seed = 29300;
for (const [label, level, kind] of WEAK) {
  const cells = FIRE_USERS.map((c) => {
    const s = seed++;
    const today = winRate(c, level, () => [R.monsterAtLevel(level, kind)], {}, s).pct;
    const half = winRate(c, level, () => [R.monsterAtLevel(level, kind)], { fire: 1.5 }, s).pct;
    const weak = winRate(c, level, () => [R.monsterAtLevel(level, kind)], { fire: 'weak' }, s).pct;
    return `${f1(today)} / ${f1(half)} / ${f1(weak)}`.padStart(40);
  });
  console.log(`  ${label.padEnd(28)}${cells.join('')}`);
}
{
  const cells = FIRE_USERS.map((c) => {
    const s = seed++;
    const today = winRate(c, 39, () => [R.monsterAtLevel(39, 'ordinary')], {}, s).pct;
    const resist = winRate(c, 39, () => [R.monsterAtLevel(39, 'ordinary')], { fire: 'resist' }, s).pct;
    return `${f1(today)} / ${f1(resist)}`.padStart(34);
  });
  console.log(`  ${'hound of the Hunger (39),'.padEnd(28)}${cells.join('')}`);
  console.log('    (the hound line: today / if resistance counted too, so Firebolt and Kindle do nothing)');
}

// ---------- 2. Burning attacks ----------
const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const burnRoll = (level) => ({ min: 1, max: 2 + Math.floor(level / 10) }); // as fire weapons: 1 to 2 + level/10
const OPTIONS = [
  ['no burning', null],
  ['10% of hits, 3 rounds', { chance: 10, rounds: 3 }],
  ['20% of hits, 3 rounds', { chance: 20, rounds: 3 }],
  ['10% of hits, 5 rounds', { chance: 10, rounds: 5 }],
  ['25% of hits, 2 rounds', { chance: 25, rounds: 2 }],
];
function diesAfter(end, left, roll) {
  let hits = end.hits; let regen = 0;
  const avg = (roll.min + roll.max) / 2;
  for (let r = 0; r < left; r++) {
    regen += 6 / 8;
    while (regen >= 1) { regen -= 1; hits += 1; }
    hits -= avg;
    if (hits <= 0) return true;
  }
  return false;
}
console.log(`\n2. A flame-attacking monster (burn roll 1 to 2 + level/10 a round), you at its level, ${N} fights per class (${CLASSES.length} class lines).`);
for (const level of [10, 20, 30]) {
  const roll = burnRoll(level);
  console.log(`\n  level ${level} (burns ${roll.min}-${roll.max} a round):`);
  console.log(`    ${'option'.padEnd(26)}${'win'.padStart(7)}${'dies after'.padStart(12)}   worst class`);
  for (const [label, o] of OPTIONS) {
    const burn = o ? { ...o, ...roll } : null;
    let won = 0; let after = 0; let total = 0; let worst = null;
    for (const c of CLASSES) {
      const { pct, results } = winRate(c, level, () => [R.monsterAtLevel(level, 'ordinary')], { burn }, seed++);
      for (const r of results) {
        total++;
        if (!r.won) continue;
        won++;
        if (burn && r.burningLeft > 0 && diesAfter(r.end, r.burningLeft, roll)) after++;
      }
      if (!worst || pct < worst.pct) worst = { c, pct };
    }
    console.log(`    ${label.padEnd(26)}${f1((100 * won) / total).padStart(7)}${f1((100 * after) / Math.max(1, won)).padStart(12)}   ${worst.c} ${worst.pct.toFixed(0)}%`);
  }
}
