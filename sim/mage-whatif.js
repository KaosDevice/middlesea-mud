// Mages on the base (combat draft section 30, the user's pick "mages
// next", 30 November 2026). Read-only measuring tool: it changes no game
// numbers. The base is the working one the user picked: the tuned test
// character with the Dex gear cap (gear adds at most +2 Dexterity; mages
// don't raise Dexterity, so it doesn't touch them) and the level-gap rule
// at 3% a level.
//
// Part 1, where the fights go:
//   a) win % even / yellow / red at levels 15-40, including the level
//      before each 5-level step (19, 24, ...), where mages are weakest;
//      "waits" = buffs cast first, starting far (as in every balance run);
//      "on sight" = the monster jumps you: starting close, no buffs.
//   b) even fights ("waits") in detail: rounds, % Hits lost (wins),
//      damage a round (weapon + spell), no-dice hit chances both ways,
//      Hits, Power left and dry %, and the share of turns on each action.
//      A warrior is shown alongside.
// Part 2: the Blink habit, then spell dice smoothed and the +25% trimmed.
// Part 3: the package (smoothed, x1.1, no Blink) from level 5, waits and on sight.
// Usage: node sim/mage-whatif.js [fightsPerCell] [seed] [--part=1|2|3]
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const PART = (process.argv.find((a) => a.startsWith('--part=')) || '').slice(7);
const DEXGEAR = 2;
const GAP = 3;
const DIFFS = [0, 3, 5];
const WAITS = { precast: true };
const ON_SIGHT = { precast: false, startDist: 1 };

function player(cls, L, extra = {}) {
  const p = R.makePlayer(cls, L, extra);
  if (R.CLASSES[cls].grow.includes('dex')) {
    // Same as sim/gear-classes.js --dexgear=2.
    const g = Math.max(0, Math.floor((L - 5) / 5)) * (L >= 10 ? 1 : 0);
    const cut = Math.max(0, g - DEXGEAR);
    p.s = { ...p.s, dex: p.s.dex - cut };
    p.attack -= cut;
    p.defence -= cut;
  }
  return p;
}

// One cell: win % against even / yellow / red, the same dice for every
// variant of a level and monster.
function cell(cls, L, situation, tune) {
  const p = player(cls, L);
  return DIFFS.map((diff) => {
    const rng = makeRng(SEED + 10 * L + diff);
    let w = 0;
    for (let i = 0; i < N; i++) if (fight(p, [R.monsterAtLevel(L + diff)], rng, { ...situation, gap: GAP, tune }).won) w++;
    return Math.round((100 * w) / N);
  }).join('/');
}

if (!PART || PART === '1') {
  const LA = [15, 19, 20, 24, 25, 29, 30, 34, 35, 39, 40];
  console.log(`Part 1a, mages on the base: ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%.`);
  console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20).\n');
  console.log(`${'situation'.padEnd(10)}${LA.map((L) => `L${L}`.padEnd(10)).join('')}`);
  for (const [name, sit] of [['waits', WAITS], ['on sight', ON_SIGHT]]) {
    console.log(`${name.padEnd(10)}${LA.map((L) => cell('mage', L, sit).padEnd(10)).join('')}`);
  }
  console.log(`${'warrior'.padEnd(10)}${LA.map((L) => cell('warrior', L, WAITS).padEnd(10)).join('')}`);

  console.log(`\nPart 1b, even fights in detail ("waits"): ${N} per line.`);
  console.log('dmg/rd: weapon+spell damage a round. hit: you->it / it->you (no dice; Mage Armour takes 10 off it->you while up).\n');
  for (const cls of ['mage', 'warrior']) {
    for (const L of [15, 20, 25, 30, 34, 35, 39, 40]) {
      const p = player(cls, L);
      const m0 = R.monsterAtLevel(L);
      const rng = makeRng(SEED + 7 + 10 * L);
      const acts = {};
      let turns = 0, wins = 0, rounds = 0, lost = 0, wDmg = 0, sDmg = 0, pLeft = 0, dry = 0;
      for (let i = 0; i < N; i++) {
        const r = fight(p, [R.monsterAtLevel(L)], rng, { ...WAITS, gap: GAP });
        for (const [k, v] of Object.entries(r.acts)) { acts[k] = (acts[k] || 0) + v; turns += v; }
        rounds += r.rounds;
        wDmg += r.dealt.weapon; sDmg += r.dealt.spell;
        if (r.powerLeft !== null) { pLeft += r.powerLeft; if (r.powerLeft < 4 / p.maxPower) dry++; }
        if (r.won) { wins++; lost += r.lostPct; }
      }
      const share = Object.entries(acts).sort((a, b) => b[1] - a[1])
        .map(([k, v]) => `${k} ${Math.round((100 * v) / turns)}`).join(', ');
      console.log(`${cls.padEnd(8)} L${L}: win ${Math.round((100 * wins) / N)}%, `
        + `${(rounds / N).toFixed(1)} rds, lost ${wins ? Math.round(lost / wins) : 0}%, `
        + `dmg/rd ${(wDmg / rounds).toFixed(1)}+${(sDmg / rounds).toFixed(1)} (monster Hits ${m0.hits}), `
        + `hit ${R.hitChance(p.attack, m0.defence, 0)}/${R.hitChance(m0.attack, p.defence, 0)}, Hits ${p.maxHits}, `
        + (p.maxPower ? `Power ${p.maxPower}, left ${Math.round((100 * pLeft) / N)}% (dry ${Math.round((100 * dry) / N)}%), ` : '')
        + `turns: ${share}`);
    }
    console.log('');
  }
}

// Part 2 (section 30, the user's pick "Blink first, then smooth"): the test
// mage's Blink habit (tactics: as built at half Hits, at a quarter, never),
// then rule trials with each of the last two: spell dice growing every
// level ("smooth"), the mage fix's +25% spell damage trimmed to x1.1 or
// x1.0, and smooth with each trim. "Waits" fights only.
if (PART === '2') {
  const LA = [15, 19, 20, 24, 25, 29, 30, 34, 35, 39, 40];
  const rows = [['as built', {}], ['Blink at 1/4', { blinkAt: 0.25 }], ['never Blink', { blink: false }]];
  for (const [bn, b] of [['Blink 1/4', { blinkAt: 0.25 }], ['no Blink', { blink: false }]]) {
    rows.push([`${bn}, smooth`, { ...b, spellSmooth: true }]);
    rows.push([`${bn}, x1.1`, { ...b, spellMult: 1.1 }]);
    rows.push([`${bn}, x1.0`, { ...b, spellMult: 1 }]);
    rows.push([`${bn}, smooth x1.1`, { ...b, spellSmooth: true, spellMult: 1.1 }]);
    rows.push([`${bn}, smooth x1.0`, { ...b, spellSmooth: true, spellMult: 1 }]);
  }
  console.log(`Part 2, mages: Blink habit, then smoothing and trims: ${N} fights per cell, seed ${SEED}, gap ${GAP}%, buffs first.`);
  console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20).\n');
  console.log(`${'variant'.padEnd(22)}${LA.map((L) => `L${L}`.padEnd(10)).join('')}`);
  for (const [name, tune] of rows) {
    console.log(`${name.padEnd(22)}${LA.map((L) => cell('mage', L, WAITS, tune).padEnd(10)).join('')}`);
  }
}

// Part 3 (section 30, the user's pick "check it then draft"): the package
// (spell dice smoothed, spell damage x1.1 instead of x1.25, the test mage
// never Blinking) against as built, from level 5, in "waits" fights
// (buffs first) and "on sight" fights (jumped close, no buffs).
if (PART === '3') {
  const L3 = [5, 9, 10, 14, 15, 19, 20, 24, 25, 29, 30, 34, 35, 39, 40];
  const PKG = { blink: false, spellSmooth: true, spellMult: 1.1 };
  const rows = [
    ['as built, waits', WAITS, {}],
    ['package, waits', WAITS, PKG],
    ['as built, on sight', ON_SIGHT, {}],
    ['package, on sight', ON_SIGHT, PKG],
  ];
  console.log(`Part 3, the mage package from level 5: ${N} fights per cell, seed ${SEED}, gap ${GAP}%.`);
  console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20). Package = smoothed dice, x1.1, never Blink.\n');
  console.log(`${'variant'.padEnd(20)}${L3.map((L) => `L${L}`.padEnd(11)).join('')}`);
  for (const [name, sit, tune] of rows) {
    console.log(`${name.padEnd(20)}${L3.map((L) => cell('mage', L, sit, tune).padEnd(11)).join('')}`);
  }
}
