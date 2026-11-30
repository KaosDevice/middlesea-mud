// What holds priests and holy warriors back on even fights? (combat draft
// section 26, 30 November 2026.) Read-only measuring tool: it changes no
// game numbers. The base is the working one from section 25: the tuned
// test character with the Dex gear cap (gear adds at most +2 Dexterity).
//
// Part 1, where the turns go (even fights, won and lost): share of turns
// on each action, rounds, % Hits lost (wins), damage a round by weapon and
// by spell, Power left at the end, and the no-dice hit chances both ways.
// A warrior is shown alongside for comparison.
//
// Part 2, one lift at a time (win % even / yellow / red):
//   cap          the base (Dex gear cap +2)
//   no cap       today's tuning (gear Dex uncapped), for reference
//   free Bless   Blessing doesn't use the round
//   Mend at 1/3  Mend only below a third of Hits (more turns hitting)
//   Power x1.5   half as much Power again
//   armour 4+L   the warriors' armour curve (priests only)
//   +2 damage    +2 on every weapon blow
//   Smite at 15  priests get Smite from level 15 instead of 25
//   Smite x1.5   Smite does half as much damage again (priests only)
// Part 3, the test priest's tactics only (no rule change): how much
// Power it keeps back before it Smites (4 as built; "never" = no Smite).
// Each cell: win % even/yellow/red, then even fights' rounds and Power-dry %.
// Part 4, Smite made worth casting (rule trials): Power cost 6 (as built)
// or 4, damage x1 / x1.25 / x1.5, each with 4 or 13 Power kept back.
// Parts 5 and 6 (section 28): the play base (never Smite) plus lifts,
// then flat Hits and Smite trials; part 7 the package from level 5;
// part 8 the package trimmed early.
// Part 9 (section 29): holy warriors blessing before the fight, then
// lifts on top; part 10 that package trimmed early.
// Usage: node sim/priest-whatif.js [fightsPerLine] [seed] [--part=1..10] [--gap=N]
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const PART = (process.argv.find((a) => a.startsWith('--part=')) || '').slice(7);
const LEVELS = [15, 25, 35, 40];
const DEXGEAR = 2;
// --gap=N: the level-gap rule (N% a level a monster is above you), as in
// sim/gear-classes.js. 0 unless given (section 26 ran without it); the
// working base the user picked on 30 November 2026 is --gap=3.
const GAP = Number((process.argv.find((x) => x.startsWith('--gap=')) || '--gap=0').slice(6));

const CLASSES = ['priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];

function player(cls, god, L, extra = {}, cap = true) {
  const weapon = god && god !== 'praxas' ? 'mace' : undefined;
  const { hitsFlat = null, ...rest } = extra;
  const p = R.makePlayer(cls, L, { weapon, ...rest });
  if (hitsFlat) { p.maxHits += hitsFlat(L); p.hits = p.maxHits; }
  if (cap && R.CLASSES[cls].grow.includes('dex')) {
    // Same as sim/gear-classes.js --dexgear=2.
    const g = Math.max(0, Math.floor((L - 5) / 5)) * (L >= 10 ? 1 : 0);
    const cut = Math.max(0, g - DEXGEAR);
    p.s = { ...p.s, dex: p.s.dex - cut };
    p.attack -= cut;
    p.defence -= cut;
  }
  return p;
}

let seed = SEED;
const short = (e) => e.replace('holy warrior', 'hw').replace(':ilomadar', ' Ilo').replace(':krakatal', ' Kra').replace(':praxas', ' Pra');

if (!PART || PART === '1') {
  console.log(`Part 1, where the turns go: even fights, ${N} per line, seed ${SEED}, Dex gear cap +2, buffs cast first.`);
  console.log('turns: share of your turns on each action. dmg/rd: weapon+spell damage a round. hit: you->it / it->you (no dice).\n');
  for (const entry of [...CLASSES, 'warrior']) {
    const [cls, god] = entry.split(':');
    for (const L of LEVELS) {
      const p = player(cls, god, L);
      const m0 = R.monsterAtLevel(L);
      const rng = makeRng(seed++);
      const acts = {};
      let turns = 0, wins = 0, rounds = 0, lost = 0, wDmg = 0, sDmg = 0, pLeft = 0, dry = 0;
      for (let i = 0; i < N; i++) {
        const r = fight(p, [R.monsterAtLevel(L)], rng, { precast: true, gap: GAP, god });
        for (const [k, v] of Object.entries(r.acts)) { acts[k] = (acts[k] || 0) + v; turns += v; }
        rounds += r.rounds;
        wDmg += r.dealt.weapon; sDmg += r.dealt.spell;
        if (r.powerLeft !== null) { pLeft += r.powerLeft; if (r.powerLeft < 4 / p.maxPower) dry++; }
        if (r.won) { wins++; lost += r.lostPct; }
      }
      const share = Object.entries(acts).sort((a, b) => b[1] - a[1])
        .map(([k, v]) => `${k} ${Math.round((100 * v) / turns)}`).join(', ');
      const hitYou = R.hitChance(p.attack, m0.defence, 0);
      const hitIt = R.hitChance(m0.attack, p.defence, 0);
      console.log(`${short(entry).padEnd(11)} L${L}: win ${Math.round((100 * wins) / N)}%, `
        + `${(rounds / N).toFixed(1)} rds, lost ${wins ? Math.round(lost / wins) : 0}%, `
        + `dmg/rd ${(wDmg / rounds).toFixed(1)}+${(sDmg / rounds).toFixed(1)} (monster Hits ${m0.hits}), `
        + `hit ${hitYou}/${hitIt}, armour cuts ${p.armourRed}, `
        + (p.maxPower ? `Power left ${Math.round((100 * pLeft) / N)}% (dry ${Math.round((100 * dry) / N)}%), ` : '')
        + `turns: ${share}`);
    }
    console.log('');
  }
}

if (!PART || PART === '2') {
  const isPriest = (cls) => cls === 'priest';
  const VARIANTS = [
    ['cap', {}, {}],
    ['no cap', {}, {}, null, false],
    ['free Bless', {}, { blessFree: true }],
    ['Mend at 1/3', {}, { mendAt: 1 / 3 }],
    ['Power x1.5', {}, { holyPowerMult: 1.5 }],
    ['armour 4+L', { armour: (L) => 4 + L }, {}, isPriest],
    ['+2 damage', {}, { holyDmg: 2 }],
    ['Smite at 15', {}, { smiteFrom: 15 }, isPriest],
    ['Smite x1.5', {}, { smiteMult: 1.5 }, isPriest],
  ];
  console.log(`Part 2, one lift at a time: ${N} fights per cell, seed ${SEED}, Dex gear cap +2 unless "no cap".`);
  console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20).\n');
  console.log(`${'class'.padEnd(12)}${'variant'.padEnd(13)}${LEVELS.map((L) => `L${L}`.padEnd(12)).join('')}`);
  for (const entry of CLASSES) {
    const [cls, god] = entry.split(':');
    for (const [name, popts, tune, only, cap] of VARIANTS) {
      if (only && !only(cls)) continue;
      const cells = [];
      for (const L of LEVELS) {
        const extra = {};
        if (popts.armour) extra.armour = popts.armour(L);
        const p = player(cls, god, L, extra, cap !== false);
        const wins = [];
        for (const diff of [0, 3, 5]) {
          // The same dice for every variant of a class, level and monster.
          const rng = makeRng(SEED + 1000 * CLASSES.indexOf(entry) + 10 * L + diff);
          let w = 0;
          for (let i = 0; i < N; i++) {
            if (fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, gap: GAP, god, tune }).won) w++;
          }
          wins.push(Math.round((100 * w) / N));
        }
        cells.push(wins.join('/'));
      }
      console.log(`${short(entry).padEnd(12)}${name.padEnd(13)}${cells.map((c) => c.padEnd(12)).join('')}`);
    }
    console.log('');
  }
}

if (!PART || PART === '3') {
  const RESERVES = [['4 (as built)', 4], ['9', 9], ['13', 13], ['17', 17], ['25', 25], ['never', 9999]];
  console.log(`Part 3, Power kept back before Smiting (tactics only): ${N} fights per cell, seed ${SEED}, Dex gear cap +2.`);
  console.log('Each cell: win % even/yellow/red; then even fights: rounds, % ending with no Power.\n');
  console.log(`${'class'.padEnd(12)}${'reserve'.padEnd(14)}${LEVELS.map((L) => `L${L}`.padEnd(22)).join('')}`);
  for (const entry of CLASSES.filter((e) => e.startsWith('priest'))) {
    const [cls, god] = entry.split(':');
    for (const [name, reserve] of RESERVES) {
      const cells = [];
      for (const L of LEVELS) {
        const p = player(cls, god, L);
        const wins = [];
        let rounds = 0, dry = 0;
        for (const diff of [0, 3, 5]) {
          const rng = makeRng(SEED + 1000 * CLASSES.indexOf(entry) + 10 * L + diff);
          let w = 0;
          for (let i = 0; i < N; i++) {
            const r = fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, gap: GAP, god, tune: { smiteReserve: reserve } });
            if (r.won) w++;
            if (diff === 0) { rounds += r.rounds; if (r.powerLeft < 4 / p.maxPower) dry++; }
          }
          wins.push(Math.round((100 * w) / N));
        }
        cells.push(`${wins.join('/')} ${(rounds / N).toFixed(1)}r ${Math.round((100 * dry) / N)}%`);
      }
      console.log(`${short(entry).padEnd(12)}${name.padEnd(14)}${cells.map((c) => c.padEnd(22)).join('')}`);
    }
    console.log('');
  }
}

if (!PART || PART === '4') {
  const ROWS = [];
  for (const cost of [6, 4]) for (const mult of [1, 1.25, 1.5]) for (const reserve of [4, 13]) ROWS.push([`c${cost} x${mult} r${reserve}`, { smiteCost: cost, smiteMult: mult, smiteReserve: reserve }]);
  ROWS.push(['never Smite', { smiteReserve: 9999 }]);
  console.log(`Part 4, Smite cost / damage / Power kept back: ${N} fights per cell, seed ${SEED}, Dex gear cap +2.`);
  console.log('c = Power cost, x = damage multiplier, r = Power kept back. Each cell: win % even/yellow/red, even fights\' rounds.\n');
  console.log(`${'class'.padEnd(12)}${'Smite'.padEnd(16)}${LEVELS.map((L) => `L${L}`.padEnd(18)).join('')}`);
  for (const entry of CLASSES.filter((e) => e.startsWith('priest'))) {
    const [cls, god] = entry.split(':');
    for (const [name, tune] of ROWS) {
      const cells = [];
      for (const L of LEVELS.filter((x) => x >= 25)) {
        const p = player(cls, god, L);
        const wins = [];
        let rounds = 0;
        for (const diff of [0, 3, 5]) {
          const rng = makeRng(SEED + 1000 * CLASSES.indexOf(entry) + 10 * L + diff);
          let w = 0;
          for (let i = 0; i < N; i++) {
            const r = fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, gap: GAP, god, tune });
            if (r.won) w++;
            if (diff === 0) rounds += r.rounds;
          }
          wins.push(Math.round((100 * w) / N));
        }
        cells.push(`${wins.join('/')} ${(rounds / N).toFixed(1)}r`);
      }
      console.log(`${short(entry).padEnd(12)}${name.padEnd(16)}${'(no Smite)'.padEnd(18)}${cells.map((c) => c.padEnd(18)).join('')}`);
    }
    console.log('');
  }
}

// Part 5 (combat draft section 28, the user's pick "priests", 30 November
// 2026): run with --gap=3 for the working base. The play base is the
// test priest never casting Smite (the best play found in part 3); then
// one lift at a time on top. Rule lifts unless marked "play".
if (PART === '5') {
  const NEVER = { smiteReserve: 9999 };
  const fade = (n) => (L) => Math.max(0, Math.floor((n * (35 - L)) / 20));
  const ROWS = [
    ['as built', {}, {}],
    ['play base', {}, NEVER],
    ['Mend at 1/3 (play)', {}, { ...NEVER, mendAt: 1 / 3 }],
    ['Smite x1.5, keep 13', {}, { smiteMult: 1.5, smiteReserve: 13 }],
    ['free Blessing', {}, { ...NEVER, blessFree: true }],
    ['Power x1.5', {}, { ...NEVER, holyPowerMult: 1.5 }],
    ['+2 damage', {}, { ...NEVER, holyDmg: 2 }],
    ['armour 4+L', { armour: (L) => 4 + L }, NEVER],
    ['flat +8 Hits', { hitsFlat: () => 8 }, NEVER],
    ['+16 Hits fading', { hitsFlat: fade(16) }, NEVER],
  ];
  console.log(`Part 5, priests' play base (never Smite) plus lifts: ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%.`);
  console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20). "+16 fading" = 16 at 15, 8 at 25, none from 35.\n');
  console.log(`${'priest'.padEnd(12)}${'variant'.padEnd(22)}${LEVELS.map((L) => `L${L}`.padEnd(12)).join('')}`);
  for (const entry of CLASSES.filter((e) => e.startsWith('priest'))) {
    const [cls, god] = entry.split(':');
    for (const [name, popts, tune] of ROWS) {
      const cells = LEVELS.map((L) => {
        const extra = {};
        if (popts.armour) extra.armour = popts.armour(L);
        if (popts.hitsFlat) extra.hitsFlat = popts.hitsFlat;
        const p = player(cls, god, L, extra);
        return [0, 3, 5].map((diff) => {
          const rng = makeRng(SEED + 1000 * CLASSES.indexOf(entry) + 10 * L + diff);
          let w = 0;
          for (let i = 0; i < N; i++) if (fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, gap: GAP, god, tune }).won) w++;
          return Math.round((100 * w) / N);
        }).join('/');
      });
      console.log(`${short(entry).padEnd(12)}${name.padEnd(22)}${cells.map((c) => c.padEnd(12)).join('')}`);
    }
    console.log('');
  }
}

// Part 6 (section 28, the user's pick "Hits + Smite fix trials"): run
// with --gap=3. Flat extra Hits on the play base (never Smite), then a
// priest that does cast Smite (13 Power kept back) with +8 Hits, Smite as
// built or stronger/cheaper: is casting it then as good as not?
if (PART === '6') {
  const NEVER = { smiteReserve: 9999 };
  const H = (n) => ({ hitsFlat: () => n });
  const ROWS = [
    ['play base', {}, NEVER],
    ['+6 Hits', H(6), NEVER],
    ['+8 Hits', H(8), NEVER],
    ['+10 Hits', H(10), NEVER],
    ['+8 Hits, +2 damage', H(8), { ...NEVER, holyDmg: 2 }],
    ['+8, Smite as built', H(8), { smiteReserve: 13 }],
    ['+8, Smite x1.25', H(8), { smiteReserve: 13, smiteMult: 1.25 }],
    ['+8, Smite x1.5', H(8), { smiteReserve: 13, smiteMult: 1.5 }],
    ['+8, Smite x1.25 cost 4', H(8), { smiteReserve: 13, smiteMult: 1.25, smiteCost: 4 }],
  ];
  console.log(`Part 6, flat Hits and Smite trials: ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%.`);
  console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20). Smite rows cast it with 13 Power kept back.\n');
  console.log(`${'priest'.padEnd(12)}${'variant'.padEnd(24)}${LEVELS.map((L) => `L${L}`.padEnd(12)).join('')}`);
  for (const entry of CLASSES.filter((e) => e.startsWith('priest'))) {
    const [cls, god] = entry.split(':');
    for (const [name, extra, tune] of ROWS) {
      const cells = LEVELS.map((L) => {
        const p = player(cls, god, L, { ...extra });
        return [0, 3, 5].map((diff) => {
          const rng = makeRng(SEED + 1000 * CLASSES.indexOf(entry) + 10 * L + diff);
          let w = 0;
          for (let i = 0; i < N; i++) if (fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, gap: GAP, god, tune }).won) w++;
          return Math.round((100 * w) / N);
        }).join('/');
      });
      console.log(`${short(entry).padEnd(12)}${name.padEnd(24)}${cells.map((c) => c.padEnd(12)).join('')}`);
    }
    console.log('');
  }
}

// Part 7 (section 28, the user's pick "+8 Hits, +2 dmg, Smite help"): the
// package (+8 Hits, +2 weapon damage, Smite unchanged) from level 5, run
// with --gap=3, played three ways: never casting Smite, casting it with
// 13 Power kept back, and casting it as the test priest does (4 kept back).
if (PART === '7') {
  const L7 = [5, 10, 15, 20, 25, 30, 35, 40];
  const PKG = { hitsFlat: () => 8 };
  const ROWS = [
    ['as built', {}, {}],
    ['package, never Smite', PKG, { smiteReserve: 9999, holyDmg: 2 }],
    ['package, Smite keep 13', PKG, { smiteReserve: 13, holyDmg: 2 }],
    ['package, Smite keep 4', PKG, { holyDmg: 2 }],
  ];
  console.log(`Part 7, the priest package from level 5: ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%.`);
  console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20).\n');
  console.log(`${'priest'.padEnd(12)}${'variant'.padEnd(24)}${L7.map((L) => `L${L}`.padEnd(11)).join('')}`);
  for (const entry of CLASSES.filter((e) => e.startsWith('priest'))) {
    const [cls, god] = entry.split(':');
    for (const [name, extra, tune] of ROWS) {
      const cells = L7.map((L) => {
        const p = player(cls, god, L, { ...extra });
        return [0, 3, 5].map((diff) => {
          const rng = makeRng(SEED + 1000 * CLASSES.indexOf(entry) + 10 * L + diff);
          let w = 0;
          for (let i = 0; i < N; i++) if (fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, gap: GAP, god, tune }).won) w++;
          return Math.round((100 * w) / N);
        }).join('/');
      });
      console.log(`${short(entry).padEnd(12)}${name.padEnd(24)}${cells.map((c) => c.padEnd(11)).join('')}`);
    }
    console.log(`${''.padEnd(12)}${'Hits as built'.padEnd(24)}${L7.map((L) => String(player(cls, god, L).maxHits).padEnd(11)).join('')}\n`);
  }
}

// Part 8 (section 28, the user's pick "Trim early, then approve"): the
// package with the extra Hits growing in (8 x level / 15, at most 8: +2
// at 5, +5 at 10, +8 from 15), and the same with +1 damage (not +2) below
// level 15. Never casting Smite; run with --gap=3.
if (PART === '8') {
  const L8 = [5, 10, 15, 20, 25];
  const grow = (L) => Math.min(8, Math.floor((8 * L) / 15));
  const ROWS = [
    ['package (flat +8)', () => 8, () => 2],
    ['Hits grow in', grow, () => 2],
    ['Hits grow in, +1 dmg <15', grow, (L) => (L < 15 ? 1 : 2)],
  ];
  console.log(`Part 8, the priest package trimmed early: ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%, never Smite.`);
  console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20).\n');
  console.log(`${'priest'.padEnd(12)}${'variant'.padEnd(26)}${L8.map((L) => `L${L}`.padEnd(11)).join('')}`);
  for (const entry of CLASSES.filter((e) => e.startsWith('priest'))) {
    const [cls, god] = entry.split(':');
    for (const [name, hits, dmg] of ROWS) {
      const cells = L8.map((L) => {
        const p = player(cls, god, L, { hitsFlat: hits });
        const tune = { smiteReserve: 9999, holyDmg: dmg(L) };
        return [0, 3, 5].map((diff) => {
          const rng = makeRng(SEED + 1000 * CLASSES.indexOf(entry) + 10 * L + diff);
          let w = 0;
          for (let i = 0; i < N; i++) if (fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, gap: GAP, god, tune }).won) w++;
          return Math.round((100 * w) / N);
        }).join('/');
      });
      console.log(`${short(entry).padEnd(12)}${name.padEnd(26)}${cells.map((c) => c.padEnd(11)).join('')}`);
    }
    console.log('');
  }
}

// Part 9 (combat draft section 29, the user's pick "Bless first, then
// lifts", 30 November 2026): run with --gap=3. The play base is the test
// holy warrior casting Blessing before each fight from 35 (a tactic, not
// a rule); then lifts on top: +2 weapon damage, flat +6/+8 Hits, and the
// two together. From level 5, to see any early overshoot.
if (PART === '9') {
  const L9 = [5, 10, 15, 20, 25, 30, 35, 40];
  const BF = { hwBlessFirst: true };
  const H = (n) => ({ hitsFlat: () => n });
  const ROWS = [
    ['as built', {}, {}],
    ['bless first (play)', {}, BF],
    ['+2 damage', {}, { ...BF, holyDmg: 2 }],
    ['+6 Hits', H(6), BF],
    ['+8 Hits', H(8), BF],
    ['+6 Hits, +2 damage', H(6), { ...BF, holyDmg: 2 }],
    ['+8 Hits, +2 damage', H(8), { ...BF, holyDmg: 2 }],
  ];
  console.log(`Part 9, holy warriors blessing first, then lifts: ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%.`);
  console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20). Lifts are on top of blessing first.\n');
  console.log(`${'class'.padEnd(12)}${'variant'.padEnd(22)}${L9.map((L) => `L${L}`.padEnd(11)).join('')}`);
  for (const entry of CLASSES.filter((e) => e.startsWith('holy warrior'))) {
    const [cls, god] = entry.split(':');
    for (const [name, extra, tune] of ROWS) {
      const cells = L9.map((L) => {
        const p = player(cls, god, L, { ...extra });
        return [0, 3, 5].map((diff) => {
          const rng = makeRng(SEED + 1000 * CLASSES.indexOf(entry) + 10 * L + diff);
          let w = 0;
          for (let i = 0; i < N; i++) if (fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, gap: GAP, god, tune }).won) w++;
          return Math.round((100 * w) / N);
        }).join('/');
      });
      console.log(`${short(entry).padEnd(12)}${name.padEnd(22)}${cells.map((c) => c.padEnd(11)).join('')}`);
    }
    console.log('');
  }
}

// Part 10 (section 29, the user's pick "+6 Hits, +2 dmg, trim early"):
// holy warriors blessing first with +6 Hits and +2 weapon damage, the
// extra Hits growing in (6 x level / 15, at most 6: +2 at 5, +4 at 10, +6
// from 15), and the same with +1 damage (not +2) below 15. Run with --gap=3.
if (PART === '10') {
  const L10 = [5, 10, 15, 20, 25];
  const grow = (L) => Math.min(6, Math.floor((6 * L) / 15));
  const ROWS = [
    ['flat +6, +2 dmg', () => 6, () => 2],
    ['Hits grow in', grow, () => 2],
    ['Hits grow in, +1 dmg <15', grow, (L) => (L < 15 ? 1 : 2)],
  ];
  console.log(`Part 10, the holy warrior package trimmed early: ${N} fights per cell, seed ${SEED}, Dex gear cap +2, gap ${GAP}%, blessing first.`);
  console.log('Each cell: win % even/yellow/red (goals about 95 / about 65 / under 20).\n');
  console.log(`${'class'.padEnd(12)}${'variant'.padEnd(26)}${L10.map((L) => `L${L}`.padEnd(11)).join('')}`);
  for (const entry of CLASSES.filter((e) => e.startsWith('holy warrior'))) {
    const [cls, god] = entry.split(':');
    for (const [name, hits, dmg] of ROWS) {
      const cells = L10.map((L) => {
        const p = player(cls, god, L, { hitsFlat: hits });
        const tune = { hwBlessFirst: true, holyDmg: dmg(L) };
        return [0, 3, 5].map((diff) => {
          const rng = makeRng(SEED + 1000 * CLASSES.indexOf(entry) + 10 * L + diff);
          let w = 0;
          for (let i = 0; i < N; i++) if (fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, gap: GAP, god, tune }).won) w++;
          return Math.round((100 * w) / N);
        }).join('/');
      });
      console.log(`${short(entry).padEnd(12)}${name.padEnd(26)}${cells.map((c) => c.padEnd(11)).join('')}`);
    }
    console.log('');
  }
}
