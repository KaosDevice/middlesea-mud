// Paralysis, slow and speed (draft, design/archive/conditions-draft.md; the
// user's "Yes, draft all three", 29 November 2026). Measurements only; no
// game numbers change.
//
// 1. Paralysis from a monster's blows: you lose your turns for a few
//    rounds (no attacks, spells or potions).
// 2. Slow from a monster's blows: you act every other round, maybe at a
//    minus to hit.
// 3. Speed for you: two turns a round for the fight's first few rounds.
//
// Usage: node sim/conditions.js [fightsPerClass]
// SIM-ONLY assumptions (Claude's): full skill lists, you attack, no buffs
// first, one monster at your level; nobody cures you (worst case); the
// test characters never run away, so "can't flee" doesn't show here.
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const N = Number(process.argv[2] || 1000);
const f1 = (x) => `${x.toFixed(1)}%`;
const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];

function run(entry, level, kind, opts, seed) {
  const [cls, god] = entry.split(':');
  const weapon = god && god !== 'praxas' ? 'mace' : undefined;
  const player = R.makePlayer(cls, level, { weapon });
  const rng = makeRng(seed);
  let won = 0; let lost = 0; let rounds = 0; let frozen = 0;
  for (let i = 0; i < N; i++) {
    const r = fight(player, [R.monsterAtLevel(level, kind)], rng, { precast: false, startDist: 2, god, ...opts });
    if (r.won) won++;
    lost += r.lostTurns; rounds += r.rounds; frozen += r.frozenTimes;
  }
  return { pct: (100 * won) / N, lost: lost / N, rounds: rounds / N, frozen: frozen / N };
}

// One option over every class line: overall win rate, worst class, turns lost.
function table(title, options) {
  console.log(`\n${title}, ${N} fights per class (${CLASSES.length} class lines), you at the monster's level.`);
  for (const level of [10, 20, 30]) {
    console.log(`\n  level ${level}:`);
    console.log(`    ${'option'.padEnd(44)}${'win'.padStart(7)}${'turns lost'.padStart(12)}   worst class`);
    const s0 = 29500 + level * 100; // the same dice for every option at this level
    for (const [label, opts] of options) {
      let sum = 0; let lost = 0; let worst = null;
      CLASSES.forEach((c, i) => {
        const r = run(c, level, 'ordinary', opts, s0 + i);
        sum += r.pct; lost += r.lost;
        if (!worst || r.pct < worst.pct) worst = { c, pct: r.pct };
      });
      console.log(`    ${label.padEnd(44)}${f1(sum / CLASSES.length).padStart(7)}${(lost / CLASSES.length).toFixed(2).padStart(12)}   ${worst.c} ${worst.pct.toFixed(0)}%`);
    }
  }
}

// ---------- 1. Paralysis ----------
table('1. Paralysis (a monster\'s landed blows; "Will" = a Will roll resists it; "safe 3" = 3 rounds after when it can\'t happen again)', [
  ['none', {}],
  ['5% of hits, 1 round, Will, safe 3', { paralyse: { chance: 5, rounds: 1, will: true, immune: 3 } }],
  ['10% of hits, 1 round, Will, safe 3', { paralyse: { chance: 10, rounds: 1, will: true, immune: 3 } }],
  ['10% of hits, 2 rounds, Will, safe 3', { paralyse: { chance: 10, rounds: 2, will: true, immune: 3 } }],
  ['10% of hits, 3 rounds, Will, safe 3', { paralyse: { chance: 10, rounds: 3, will: true, immune: 3 } }],
  ['10% of hits, 2 rounds, no Will, safe 3', { paralyse: { chance: 10, rounds: 2, will: false, immune: 3 } }],
  ['10% of hits, 2 rounds, Will, not safe', { paralyse: { chance: 10, rounds: 2, will: true, immune: 0 } }],
]);

// ---------- 2. Slow ----------
table('2. Slow (10% of a monster\'s landed blows; you act every other round)', [
  ['none', {}],
  ['3 rounds, no minus', { slow: { chance: 10, rounds: 3, toHit: 0 } }],
  ['5 rounds, no minus', { slow: { chance: 10, rounds: 5, toHit: 0 } }],
  ['5 rounds, -10 to hit', { slow: { chance: 10, rounds: 5, toHit: 10 } }],
  ['5 rounds, -20 to hit', { slow: { chance: 10, rounds: 5, toHit: 20 } }],
  ['(numbing poison today: 3 rounds, -20, no lost rounds)', { poison: { kind: 'numbing', chance: 10, rounds: 3, toHit: 20 } }],
]);

// ---------- 3. Speed ----------
console.log(`\n3. Speed for you: two turns a round for the fight's first N rounds, ${N} fights per class, level 20.`);
console.log('   Win % and average rounds per fight, against an ordinary monster and a tough one (double Hits, +25% damage).');
const SPEED = [['none', 0], ['3 rounds', 3], ['5 rounds', 5], ['10 rounds', 10], ['the whole fight', 999]];
console.log(`  ${'class'.padEnd(24)}${SPEED.map(([l]) => l.padStart(22)).join('')}`);
for (const kind of ['ordinary', 'tough']) {
  console.log(`  ${kind}:`);
  CLASSES.forEach((c, i) => {
    const cells = SPEED.map(([, n]) => {
      const r = run(c, 20, kind, { haste: n }, 29900 + i + (kind === 'tough' ? 50 : 0));
      return `${f1(r.pct)}, ${r.rounds.toFixed(1)} rds`.padStart(22);
    });
    console.log(`  ${c.padEnd(24)}${cells.join('')}`);
  });
}
