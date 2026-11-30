// What holds rogues back? (combat draft section 27, 30 November 2026.)
// Read-only measuring tool: it changes no game numbers. The base is the
// working one the user picked: the tuned test character with the Dex gear
// cap (gear adds at most +2 Dexterity) and the level-gap rule at 3% a level.
//
// Part 1, where the fights go (even and yellow): win %, rounds, % Hits
// lost (wins), damage a round by main hand / off hand / venom, the no-dice
// hit chances both ways, armour, and the share of turns on each action.
// A warrior and a scout are shown alongside.
// Part 2, what rogues already have but the balance runs leave out (the
// test rogue's play only, no rule change):
//   base         as in sim/gear-classes.js (no venom, never hidden)
//   venom        weapon coated before the fight, as built: 50% of landed
//                blows, 5 rounds of 1 to 2 + level/10, monster save 25% +5%
//                a level above you (R.monsterSave)
//   hidden       every fight opened from hiding (the monster walks into
//                you: +20% to hit, double damage on the first blow)
//   both         venom and hidden
// Part 3, the test rogue's tactics (no rule change), one at a time on the
// base: Dirty trick never / again whenever it runs out; Evade never / at
// half Hits / whenever it runs out; no Precise strike.
// Part 4, small rule lifts, one at a time on the base: Dirty trick 15%;
// Evade 15%; both 15%; neither takes your round (as first drafted, 10%);
// off hand adds the full Strength bonus; off hand -10% to hit (not -20%);
// dagger critical chance +10 (not +5); +1 Hit every 2 levels; the priests'
// armour curve (4 + 3/4 of the level).
// Each cell in parts 2-4: win % even/yellow/red (goals about 95 / about 65
// / under 20). Variants of a class, level and monster share the same dice.
// Part 5: the new play base (venom, no Evade) plus lifts; part 6:
// early-only lifts (Hits that don't grow with level); see below.
// Usage: node sim/rogue-whatif.js [fightsPerCell] [seed] [--part=1|2|3|4|5|6]
const R = require('./rules');
const CR = require('../server/combat-rules');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const PART = (process.argv.find((a) => a.startsWith('--part=')) || '').slice(7);
const LEVELS = [15, 25, 35, 40];
const DEXGEAR = 2;
const GAP = 3;
const DIFFS = [0, 3, 5];

function player(cls, L, extra = {}) {
  const { hitsPer2 = false, hitsEvery = 0, hitsFlat = null, armourCurve = false, ...opts } = extra;
  if (armourCurve) opts.armour = 4 + Math.floor((3 * L) / 4);
  const p = R.makePlayer(cls, L, opts);
  if (R.CLASSES[cls].grow.includes('dex')) {
    // Same as sim/gear-classes.js --dexgear=2.
    const g = Math.max(0, Math.floor((L - 5) / 5)) * (L >= 10 ? 1 : 0);
    const cut = Math.max(0, g - DEXGEAR);
    p.s = { ...p.s, dex: p.s.dex - cut };
    p.attack -= cut;
    p.defence -= cut;
  }
  if (hitsPer2) { p.maxHits += Math.floor(L / 2); p.hits = p.maxHits; }
  if (hitsEvery) { p.maxHits += Math.floor(L / hitsEvery); p.hits = p.maxHits; }
  if (hitsFlat) { p.maxHits += hitsFlat(L); p.hits = p.maxHits; }
  return p;
}

// The as-built venom against a monster `diff` levels above you.
const venom = (L, diff) => ({
  kind: 'venom', chance: CR.PLAYER_VENOM.chance, rounds: CR.PLAYER_VENOM.rounds,
  save: CR.monsterSave(L + diff, L), min: 1, max: 2 + Math.floor(L / 10),
});

// One cell: win % against even / yellow / red. `v` = { p: player extras,
// tune, venom, hidden }.
function cell(L, v, classIdx = 0) {
  const p = player('rogue', L, { ...(v.p || {}), hidden: !!v.hidden });
  return DIFFS.map((diff) => {
    const rng = makeRng(SEED + 1000 * classIdx + 10 * L + diff);
    let w = 0;
    for (let i = 0; i < N; i++) {
      const o = { precast: true, gap: GAP, tune: v.tune };
      if (v.venom) o.pPoison = venom(L, diff);
      if (v.hidden) o.startDist = 0;
      if (fight(p, [R.monsterAtLevel(L + diff)], rng, o).won) w++;
    }
    return Math.round((100 * w) / N);
  }).join('/');
}

function table(title, rows) {
  console.log(title);
  console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20).\n');
  console.log(`${'variant'.padEnd(22)}${LEVELS.map((L) => `L${L}`.padEnd(13)).join('')}`);
  for (const [name, v] of rows) {
    console.log(`${name.padEnd(22)}${LEVELS.map((L) => cell(L, v).padEnd(13)).join('')}`);
  }
  console.log('');
}

if (!PART || PART === '1') {
  console.log(`Part 1, where the fights go: ${N} fights per line, seed ${SEED}, Dex gear cap +2, gap ${GAP}%, buffs cast first.`);
  console.log('dmg/rd: main + off hand + venom damage a round. hit: you->it / it->you (no dice, gap included). lost: % Hits lost in wins.\n');
  let seed = SEED;
  for (const [label, diff] of [['even', 0], ['yellow', 3]]) {
    console.log(`== ${label} ==`);
    for (const cls of ['rogue', 'warrior', 'scout']) {
      for (const L of LEVELS) {
        const p = player(cls, L);
        const m0 = R.monsterAtLevel(L + diff);
        const rng = makeRng(seed++);
        const acts = {};
        let turns = 0, wins = 0, rounds = 0, lost = 0, main = 0, off = 0, ven = 0;
        for (let i = 0; i < N; i++) {
          const r = fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, gap: GAP });
          for (const [k, n] of Object.entries(r.acts)) { acts[k] = (acts[k] || 0) + n; turns += n; }
          rounds += r.rounds;
          main += r.dealt.weapon; off += r.dealt.off || 0; ven += r.dealt.venom || 0;
          if (r.won) { wins++; lost += r.lostPct; }
        }
        const share = Object.entries(acts).sort((a, b) => b[1] - a[1])
          .map(([k, n]) => `${k} ${Math.round((100 * n) / turns)}`).join(', ');
        const g = GAP * diff;
        const hitYou = R.hitChance(p.attack, m0.defence, -g);
        const hitIt = R.hitChance(m0.attack, p.defence, g);
        console.log(`${cls.padEnd(8)} L${L}: win ${Math.round((100 * wins) / N)}%, `
          + `${(rounds / N).toFixed(1)} rds, lost ${wins ? Math.round(lost / wins) : 0}%, `
          + `dmg/rd ${(main / rounds).toFixed(1)}+${(off / rounds).toFixed(1)}+${(ven / rounds).toFixed(1)} (monster Hits ${m0.hits}, dmg ${m0.min}-${m0.max}), `
          + `hit ${hitYou}/${hitIt}, Hits ${p.maxHits}, armour ${p.armourRed}, Dex ${p.s.dex}, turns: ${share}`);
      }
    }
    console.log('');
  }
}

if (!PART || PART === '2') {
  table(`Part 2, what rogues already have (play only): ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%.`, [
    ['base', {}],
    ['venom', { venom: true }],
    ['hidden', { hidden: true }],
    ['venom + hidden', { venom: true, hidden: true }],
  ]);
}

if (!PART || PART === '3') {
  table(`Part 3, the test rogue's tactics (no rule change): ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%.`, [
    ['as built', {}],
    ['trick never', { tune: { trickUse: 'never' } }],
    ['trick renewed', { tune: { trickUse: 'renew' } }],
    ['Evade never', { tune: { evadeAt: 0 } }],
    ['Evade at half Hits', { tune: { evadeAt: 0.5 } }],
    ['Evade always', { tune: { evadeAt: 1 } }],
    ['no Precise strike', { tune: { precise: false } }],
  ]);
}

if (!PART || PART === '4') {
  table(`Part 4, small rule lifts one at a time: ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%.`, [
    ['as built', {}],
    ['trick 15%', { tune: { trickPct: 15 } }],
    ['Evade 15%', { tune: { evadePct: 15 } }],
    ['both 15%', { tune: { trickPct: 15, evadePct: 15 } }],
    ['neither takes round', { tune: { trickAction: false, evadeAction: false } }],
    ['off hand full Str', { tune: { offStr: 1 } }],
    ['off hand -10%', { tune: { offMod: -10 } }],
    ['dagger crit +10', { tune: { rogueCrit: 10 } }],
    ['+1 Hit per 2 levels', { p: { hitsPer2: true } }],
    ['priest armour', { p: { armourCurve: true } }],
  ]);
}

// Part 5 (the user's pick, 30 November 2026: "New play base, then lifts"):
// the test rogue coats its blade with venom and never Evades (play only),
// then rule lifts on top, alone and in pairs. Two tables: fights started
// seen, and every fight opened from hiding.
if (!PART || PART === '5') {
  const B = { venom: true, tune: { evadeAt: 0 } };
  const T = (more) => ({ ...B.tune, ...more });
  const ROWS = [
    ['as built', {}],
    ['new play base', B],
    ['+1 Hit / 2 levels', { ...B, p: { hitsEvery: 2 } }],
    ['+1 Hit / 3 levels', { ...B, p: { hitsEvery: 3 } }],
    ['+1 Hit / 4 levels', { ...B, p: { hitsEvery: 4 } }],
    ['priest armour', { ...B, p: { armourCurve: true } }],
    ['off hand full Str', { ...B, tune: T({ offStr: 1 }) }],
    ['off hand -10%', { ...B, tune: T({ offMod: -10 }) }],
    ['trick 15%', { ...B, tune: T({ trickPct: 15 }) }],
    ['Hit/3 + full Str', { ...B, p: { hitsEvery: 3 }, tune: T({ offStr: 1 }) }],
    ['Hit/3 + priest armour', { ...B, p: { hitsEvery: 3, armourCurve: true } }],
    ['Hit/4 + full Str', { ...B, p: { hitsEvery: 4 }, tune: T({ offStr: 1 }) }],
    ['armour + full Str', { ...B, p: { armourCurve: true }, tune: T({ offStr: 1 }) }],
  ];
  table(`Part 5a, new play base (venom, no Evade) plus lifts, fights started seen: ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%.`, ROWS);
  table(`Part 5b, the same, every fight opened from hiding: ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%.`,
    ROWS.map(([n, v]) => [n, { ...v, hidden: true }]));
}

// Part 6 (the user's pick, 30 November 2026: "Try early-only lifts"): on
// the new play base, extra Hits that don't grow with level: flat +4, +8,
// +12, and a bonus of +12 or +16 at level 15 fading to none by 35
// (N x (35 - level) / 20, rounded down; at 25 it is half).
if (!PART || PART === '6') {
  const B = { venom: true, tune: { evadeAt: 0 } };
  const fade = (n) => (L) => Math.max(0, Math.floor((n * (35 - L)) / 20));
  const ROWS = [
    ['new play base', B],
    ['flat +4 Hits', { ...B, p: { hitsFlat: () => 4 } }],
    ['flat +8 Hits', { ...B, p: { hitsFlat: () => 8 } }],
    ['flat +12 Hits', { ...B, p: { hitsFlat: () => 12 } }],
    ['+12 fading by 35', { ...B, p: { hitsFlat: fade(12) } }],
    ['+16 fading by 35', { ...B, p: { hitsFlat: fade(16) } }],
  ];
  table(`Part 6a, early-only lifts on the new play base, fights started seen: ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%.`, ROWS);
  table(`Part 6b, the same, every fight opened from hiding: ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%.`,
    ROWS.map(([n, v]) => [n, { ...v, hidden: true }]));
}

// Part 7 (drafting the user's pick, "Front-loaded Hits"): per-level rules
// for rogues' extra Hits, measured from level 5 (venom only from 15, when
// rogues learn Use Poison; Evade never, which only matters from 25).
//   A: 2 Hits a level to 15, a quarter a level from 16 to 35, then 1 (as
//      everyone): extra = level to 15, then 15 - 3/4 x (level - 15), none from 35.
//   B: 2 Hits a level to 15, a half a level from 16 to 35, then 1:
//      extra = level to 15, then 15 - (level - 15) / 2, 5 from 35.
if (PART === '7') {
  const L7 = [5, 10, 15, 20, 25, 30, 35, 40];
  const A = (L) => (L <= 15 ? L : Math.max(0, Math.floor(15 - (3 * (L - 15)) / 4)));
  const Bf = (L) => (L <= 15 ? L : Math.max(5, Math.floor(15 - (L - 15) / 2)));
  const ROWS = [
    ['as built', {}],
    ['new play base', { play: true }],
    ['A: 2 / 1/4 / 1', { play: true, p: { hitsFlat: A } }],
    ['B: 2 / 1/2 / 1', { play: true, p: { hitsFlat: Bf } }],
  ];
  for (const hidden of [false, true]) {
    console.log(`Part 7${hidden ? 'b' : 'a'}, front-loaded Hits, ${hidden ? 'every fight opened from hiding' : 'fights started seen'}: ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%.`);
    console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20).\n');
    console.log(`${'variant'.padEnd(18)}${L7.map((L) => `L${L}`.padEnd(11)).join('')}`);
    for (const [name, v] of ROWS) {
      const cells = L7.map((L) => cell(L, {
        p: v.p, hidden,
        venom: v.play && L >= 15,
        tune: v.play ? { evadeAt: 0 } : undefined,
      }));
      console.log(`${name.padEnd(18)}${cells.map((c) => c.padEnd(11)).join('')}`);
    }
    console.log(`${'extra Hits A / B'.padEnd(18)}${L7.map((L) => `${A(L)} / ${Bf(L)}`.padEnd(11)).join('')}`);
    console.log(`${'Hits as built'.padEnd(18)}${L7.map((L) => String(player('rogue', L).maxHits).padEnd(11)).join('')}\n`);
  }
}
