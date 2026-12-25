// Every class on the base with its approved fix, side by side (the user's
// pick "Check all, then build", 30 November 2026). Read-only measuring
// tool: it changes no game numbers.
//
// The base: the tuned test character, gear adding at most +2 Dexterity
// (the Dex gear cap) and monsters above you 3% harder a level (the level
// gap). Fights as in every balance run: buffs cast first, starting far.
// For each class two rows: "base" (the class as built, on the base) and
// "fixed" (its approved draft on top). Warriors and scouts have no fix.
//   rogue         design/archive/rogue-hits-draft.md: extra Hits = level to 15,
//                 then 15 - 3/4 x (level - 15), none from 35; played with
//                 venom from 15 and never Evading.
//   priest        design/archive/priest-fix-draft.md: +8 Hits growing in (8 x
//                 level / 15, at most 8), +2 weapon damage; never Smites.
//   holy warrior  design/archive/holy-warrior-fix-draft.md: +6 Hits growing in
//                 (6 x level / 15, at most 6), +1 weapon damage below 15
//                 and +2 from 15; Blessing cast before the fight from 35.
//   mage          design/archive/mage-balance-draft.md: spell dice growing every
//                 level, spell damage x1.1 (not x1.25), never Blinks.
// Usage: node sim/all-classes.js [fightsPerCell] [seed]
const R = require('./rules');
const { builtPlayer, builtOpts } = require('./built');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const LEVELS = [5, 10, 15, 20, 25, 30, 35, 40];
const DEXGEAR = 2;
const GAP = 3;
const DIFFS = [0, 3, 5];

// "base": the Dex cap and the gap only (the class as it was). "fixed": the
// game as built (sim/built.js), which is the approved fix on the same base.
function basePlayer(cls, L, extra = {}) {
  const p = R.makePlayer(cls, L, extra);
  if (R.CLASSES[cls].grow.includes('dex')) {
    const g = Math.max(0, Math.floor((L - 5) / 5)) * (L >= 10 ? 1 : 0);
    const cut = Math.max(0, g - DEXGEAR);
    p.s = { ...p.s, dex: p.s.dex - cut };
    p.attack -= cut;
    p.defence -= cut;
  }
  return p;
}

// [label, class, god, built?]
const ROWS = [['warrior', 'warrior', null, false], ['scout', 'scout', null, false]];
for (const cls of ['rogue', 'mage']) ROWS.push([`${cls} base`, cls, null, false], [`${cls} fixed`, cls, null, true]);
for (const cls of ['priest', 'holy warrior']) {
  for (const god of ['ilomadar', 'krakatal', 'praxas']) {
    const short = `${cls === 'priest' ? 'priest' : 'hw'} ${god.slice(0, 3)}`;
    ROWS.push([`${short} base`, cls, god, false], [`${short} fixed`, cls, god, true]);
  }
}

console.log(`Every class on the base (Dex gear cap +2, gap ${GAP}%), with and without its approved fix: ${N} fights per cell, seed ${SEED}.`);
console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20). Buffs cast first, starting far.\n');
console.log(`${'row'.padEnd(18)}${LEVELS.map((L) => `L${L}`.padEnd(11)).join('')}`);
ROWS.forEach(([label, cls, god, built], idx) => {
  const classIdx = Math.floor(idx / 2); // base and fixed rows share dice
  const weapon = god && god !== 'praxas' ? 'mace' : undefined;
  const cells = LEVELS.map((L) => {
    const p = built ? builtPlayer(cls, L, { weapon }) : basePlayer(cls, L, { weapon });
    return DIFFS.map((diff) => {
      const rng = makeRng(SEED + 1000 * classIdx + 10 * L + diff);
      const o = built ? builtOpts(cls, L, diff, { precast: true, god }) : { precast: true, gap: GAP, god };
      let w = 0;
      for (let i = 0; i < N; i++) if (fight(p, [R.monsterAtLevel(L + diff)], rng, o).won) w++;
      return Math.round((100 * w) / N);
    }).join('/');
  });
  console.log(`${label.padEnd(18)}${cells.map((c) => c.padEnd(11)).join('')}`);
});
