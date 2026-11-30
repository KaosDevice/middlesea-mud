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
// Usage: node sim/priest-whatif.js [fightsPerLine] [seed] [--part=1|2|3|4]
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const PART = (process.argv.find((a) => a.startsWith('--part=')) || '').slice(7);
const LEVELS = [15, 25, 35, 40];
const DEXGEAR = 2;

const CLASSES = ['priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];

function player(cls, god, L, extra = {}, cap = true) {
  const weapon = god && god !== 'praxas' ? 'mace' : undefined;
  const p = R.makePlayer(cls, L, { weapon, ...extra });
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
        const r = fight(p, [R.monsterAtLevel(L)], rng, { precast: true, god });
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
            if (fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, god, tune }).won) w++;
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
            const r = fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, god, tune: { smiteReserve: reserve } });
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
            const r = fight(p, [R.monsterAtLevel(L + diff)], rng, { precast: true, god, tune });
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
