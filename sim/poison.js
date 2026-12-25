// Poison, half A (draft, design/archive/poison-draft.md; the user's "Yes, measure
// it", 29 November 2026): venom on the tundra spider and the web-mother
// (both level 8). Measures how much tougher venom makes them, and how often
// venom left over after a fight you won would kill you if you carried no
// antidote. No game numbers change; this only measures.
// Usage: node sim/poison.js [fightsPerClass]
//
// SIM-ONLY assumptions (Claude's): you're level 8, as the approved
// western-road plan expects for these spiders; full skill lists; no buffs
// cast first. The simulated fighters never drink potions or cast Cleanse
// (worst case). After a fight, Hits come back at the game's rate (1 every
// 8 seconds, REGEN.hitsEvery) while the venom runs at one tick every 6
// seconds; nobody rests or goes to the temple.
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const N = Number(process.argv[2] || 1000);
const LEVEL = 8;
const HITS_EVERY = 8; // REGEN.hitsEvery in server/game.js
const ROUND = 6; // seconds per round out of a fight
const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];

// [label, poison or null]
const OPTIONS = [
  ['no poison (as today)', null],
  ['draft: 20%, 2 a round, 5 rounds', { chance: 20, perRound: 2, rounds: 5 }],
  ['lighter: 20%, 1 a round, 5 rounds', { chance: 20, perRound: 1, rounds: 5 }],
  ['rarer: 10%, 2 a round, 5 rounds', { chance: 10, perRound: 2, rounds: 5 }],
  ['mild: 10%, 1 a round, 5 rounds', { chance: 10, perRound: 1, rounds: 5 }],
  ['short: 10%, 2 a round, 3 rounds', { chance: 10, perRound: 2, rounds: 3 }],
  ['faint: 5%, 2 a round, 5 rounds', { chance: 5, perRound: 2, rounds: 5 }],
  ['longer: 20%, 2 a round, 8 rounds', { chance: 20, perRound: 2, rounds: 8 }],
  ['heavier: 20%, 3 a round, 5 rounds', { chance: 20, perRound: 3, rounds: 5 }],
];
// [label, how many spiders, starting range (2 you attack, 1 it attacks on sight)]
const FIGHTS = [
  ['one tundra spider / the web-mother, you attack', 1, 2],
  ['one tundra spider, it attacks on sight', 1, 1],
  ['two tundra spiders, you attack', 2, 2],
];

// Would venom left after a won fight kill you? Venom ticks every round
// (6 s); Hits regenerate 1 per 8 s meanwhile.
function diesAfter(end, left, perRound) {
  let hits = end.hits;
  let regen = 0;
  for (let r = 0; r < left; r++) {
    regen += ROUND / HITS_EVERY;
    while (regen >= 1) { regen -= 1; hits += 1; }
    hits -= perRound;
    if (hits <= 0) return true;
  }
  return false;
}

let seed = 29100;
console.log(`Poison, half A: venom on level-8 spiders, you at level ${LEVEL}, ${N} fights per class (${CLASSES.length} class lines).`);
console.log('win: fights won (all classes). lost Hits: average share of your Hits gone after a win.');
console.log('dies after: of the wins, how many the leftover venom then kills (no antidote, no temple).');
console.log('poison kills: of all fights, how many venom finishes during the fight.\n');
for (const [fname, count, startDist] of FIGHTS) {
  console.log(`${fname}:`);
  console.log(`  ${'option'.padEnd(38)}${'win'.padStart(6)}${'lost Hits'.padStart(11)}${'dies after'.padStart(12)}${'poison kills'.padStart(14)}   worst class (win)`);
  for (const [label, poison] of OPTIONS) {
    let won = 0; let lost = 0; let after = 0; let pk = 0; let total = 0;
    let worst = null;
    for (const entry of CLASSES) {
      const [cls, god] = entry.split(':');
      const weapon = god && god !== 'praxas' ? 'mace' : undefined;
      const player = R.makePlayer(cls, LEVEL, { weapon });
      const rng = makeRng(seed++);
      let cw = 0;
      for (let i = 0; i < N; i++) {
        const monsters = Array.from({ length: count }, () => R.monsterAtLevel(8, 'ordinary'));
        const r = fight(player, monsters, rng, { precast: false, startDist, god, poison });
        total++;
        if (r.poisonDeath) pk++;
        if (!r.won) continue;
        won++; cw++;
        lost += r.lostPct;
        if (poison && r.venomLeft > 0 && diesAfter(r.end, r.venomLeft, poison.perRound)) after++;
      }
      const pct = (100 * cw) / N;
      if (!worst || pct < worst.pct) worst = { name: entry, pct };
    }
    const f = (x) => `${x.toFixed(1)}%`;
    console.log(`  ${label.padEnd(38)}${f((100 * won) / total).padStart(6)}${f(lost / Math.max(1, won)).padStart(11)}${f((100 * after) / Math.max(1, won)).padStart(12)}${f((100 * pk) / total).padStart(14)}   ${worst.name} ${worst.pct.toFixed(0)}%`);
  }
  console.log('');
}
