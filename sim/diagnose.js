// Breaks down what a class does in even fights, and tries "what if"
// versions of it, to find out why it is slow or weak.
// Usage: node sim/diagnose.js [class] [compareClass]
const R = require('./rules');
const { makeRng, fight } = require('./fight');

const CLS = process.argv[2] || 'priest';
const OTHER = process.argv[3] || 'warrior';
const N = 2000;
const LEVELS = [5, 10, 20, 40];

function run(label, cls, L, tweak) {
  const player = R.makePlayer(cls, L);
  if (tweak) tweak(player, L);
  const rng = makeRng(777 + L);
  const t = { wins: 0, rounds: 0, swings: 0, hits: 0, dealt: 0, taken: 0, healed: 0, actions: {} };
  for (let i = 0; i < N; i++) {
    const r = fight(player, [R.monsterAtLevel(L)], rng, { precast: true });
    if (r.won) t.wins++;
    t.rounds += r.rounds;
    for (const k of ['swings', 'hits', 'dealt', 'taken', 'healed']) t[k] += r.diag[k];
    for (const [k, v] of Object.entries(r.diag.actions)) t.actions[k] = (t.actions[k] || 0) + v;
  }
  const m = R.monsterAtLevel(L);
  const acts = Object.entries(t.actions)
    .map(([k, v]) => `${k} ${Math.round((v / t.rounds) * 100)}%`).join(', ');
  console.log(
    `${label.padEnd(26)} L${String(L).padEnd(3)} win ${String(Math.round((t.wins / N) * 100)).padStart(3)}%` +
    `  rounds ${(t.rounds / N).toFixed(1).padStart(5)}` +
    `  hit ${String(Math.round((t.hits / t.swings) * 100)).padStart(3)}%` +
    `  dmg/hit ${(t.dealt / t.hits).toFixed(1).padStart(5)}` +
    `  dealt/rd ${(t.dealt / t.rounds).toFixed(1).padStart(5)}` +
    `  taken/rd ${(t.taken / t.rounds).toFixed(1).padStart(5)}` +
    `  healed ${(t.healed / N).toFixed(0).padStart(3)}` +
    `  (monster ${m.hits} Hits)`,
  );
  console.log(`${''.padEnd(31)}rounds spent: ${acts}`);
}

console.log(`Even fights, ${N} each, Mage Armour cast before the fight.\n`);
console.log('Stats at each level:');
for (const L of LEVELS) {
  for (const c of [CLS, OTHER]) {
    const p = R.makePlayer(c, L);
    console.log(`  ${c.padEnd(8)} L${String(L).padEnd(3)} Str ${p.s.str} Dex ${p.s.dex} Hea ${p.s.hea} Spi ${p.s.spi}` +
      `  Attack ${p.attack} Defence ${p.defence}  Hits ${p.maxHits}  ${p.weapon.name} ${p.weapon.min}-${p.weapon.max}` +
      `  armour -${p.armourRed}  vs monster Attack ${R.monsterAtLevel(L).attack} Defence ${R.monsterAtLevel(L).defence}`);
  }
}
console.log('');

const VARIANTS = [
  [`${CLS} as is`, null],
  [`${OTHER} as is`, 'other'],
  [`${CLS} with ${OTHER}'s Dex`, (p, L) => { const o = R.makePlayer(OTHER, L); p.attack += o.s.dex - p.s.dex; p.defence += o.s.dex - p.s.dex; p.s.dex = o.s.dex; }],
  [`${CLS} with ${OTHER}'s Str`, (p, L) => { p.s.str = R.makePlayer(OTHER, L).s.str; }],
  [`${CLS} with ${OTHER}'s armour`, (p, L) => { p.armourRed = R.makePlayer(OTHER, L).armourRed; }],
  [`${CLS} with ${OTHER}'s shield`, (p, L) => { p.defence += 2; }],
  [`${CLS} with all of those`, (p, L) => {
    const o = R.makePlayer(OTHER, L);
    p.attack += o.s.dex - p.s.dex; p.defence += o.s.dex - p.s.dex + 2;
    p.s.dex = o.s.dex; p.s.str = o.s.str; p.armourRed = o.armourRed;
  }],
];

for (const L of LEVELS) {
  for (const [label, tweak] of VARIANTS) {
    if (tweak === 'other') run(label, OTHER, L, null);
    else run(label, CLS, L, tweak);
  }
  console.log('');
}
