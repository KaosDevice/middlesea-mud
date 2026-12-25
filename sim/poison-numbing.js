// Poison, half B (draft, design/archive/poison-draft.md; the user's "let's do half
// B", 29 November 2026): numbing poison on the frost-web spider (level 14,
// Web Hollow x2) and the frost spider (level 23, the Whale Bones x2).
// While numbed, your blows are less likely to hit. Measures how much
// tougher it makes them. No game numbers change; this only measures.
// Usage: node sim/poison-numbing.js [fightsPerClass]
//
// SIM-ONLY assumptions (Claude's): you're the spider's level; full skill
// lists; no buffs cast first; nobody drinks an antidote or casts Cleanse
// (worst case). Spells that don't roll to hit aren't numbed.
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const N = Number(process.argv[2] || 1000);
const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];

const OPTIONS = [
  ['no poison (as today)', null],
  ['draft: 10%, -15% to hit, 5 rounds', { kind: 'numbing', chance: 10, toHit: 15, rounds: 5 }],
  ['softer: 10%, -10% to hit, 5 rounds', { kind: 'numbing', chance: 10, toHit: 10, rounds: 5 }],
  ['like chill: 10%, -20% to hit, 3 rounds', { kind: 'numbing', chance: 10, toHit: 20, rounds: 3 }],
  ['harder: 10%, -20% to hit, 5 rounds', { kind: 'numbing', chance: 10, toHit: 20, rounds: 5 }],
  ['often: 20%, -15% to hit, 5 rounds', { kind: 'numbing', chance: 20, toHit: 15, rounds: 5 }],
];
// [label, monster level, how many]
const FIGHTS = [
  ['one frost-web spider (14), you at 14', 14, 1],
  ['two frost-web spiders (14), you at 14', 14, 2],
  ['one frost spider (23), you at 23', 23, 1],
  ['two frost spiders (23), you at 23', 23, 2],
];

let seed = 29200;
console.log(`Poison, half B: numbing on the frost spiders, ${N} fights per class (${CLASSES.length} class lines), you attack.`);
console.log('win: fights won (all classes). lost Hits: average share of your Hits gone after a win.\n');
for (const [fname, level, count] of FIGHTS) {
  console.log(`${fname}:`);
  console.log(`  ${'option'.padEnd(40)}${'win'.padStart(6)}${'lost Hits'.padStart(11)}   worst class (win)`);
  for (const [label, poison] of OPTIONS) {
    let won = 0; let lost = 0; let total = 0;
    let worst = null;
    for (const entry of CLASSES) {
      const [cls, god] = entry.split(':');
      const weapon = god && god !== 'praxas' ? 'mace' : undefined;
      const player = R.makePlayer(cls, level, { weapon });
      const rng = makeRng(seed++);
      let cw = 0;
      for (let i = 0; i < N; i++) {
        const monsters = Array.from({ length: count }, () => R.monsterAtLevel(level, 'ordinary'));
        const r = fight(player, monsters, rng, { precast: false, startDist: 2, god, poison });
        total++;
        if (!r.won) continue;
        won++; cw++;
        lost += r.lostPct;
      }
      const pct = (100 * cw) / N;
      if (!worst || pct < worst.pct) worst = { name: entry, pct };
    }
    const f = (x) => `${x.toFixed(1)}%`;
    console.log(`  ${label.padEnd(40)}${f((100 * won) / total).padStart(6)}${f(lost / Math.max(1, won)).padStart(11)}   ${worst.name} ${worst.pct.toFixed(0)}%`);
  }
  console.log('');
}
