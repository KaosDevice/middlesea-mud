// The lighthouse, piece 1 (draft, 4 December 2026; design/archive/lighthouse-draft.md): measures it before anything is built. Read-only; changes no game numbers. Usage: node sim/lighthouse.js [fightsPerCell] [seed]
//
// Classes and setup as in sim/scaled-ones.js (builtPlayer / builtOpts from
// sim/built.js, precast on). Named monsters are built with the server's own
// monsterStats (R.monsterAtLevel ignores kind 'named'): x3 Hits, x1.5 damage.
// The ritualist's slow is the game's: SLOW from server/combat-rules.js (10% of
// landed blows, 5 rounds, no to-hit minus).
//   1. A floor: 3 ordinary monsters (each 18-20 at random), back to back, no rest.
//   2. The expedition leader alone (named, 18/19/20), fresh player.
//   3. The cellar: ritualist (named, 18/19/20, slow) + guard (ordinary 19) at once.
//   4. Time to clear: floor, floor, leader 20, cellar (ritualist 20); rest to
//      full between rooms at the game's out-of-combat rate (server/game.js:94:
//      Hits 1 per 8 s, Stamina and Power 1 per 4 s; same at every level).
const R = require('./rules');
const CR = require('../server/combat-rules');
const { builtPlayer, builtOpts } = require('./built');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 1000);
const SEED = Number(args[1] || 12345);

const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const LEVELS = [16, 18, 20, 22, 25];
const SLOW = { ...CR.SLOW, toHit: 0 };
const ROUND_S = 6, HITS_EVERY = 8, POOL_EVERY = 4, LIMIT_MIN = 15;

const short = (c) => c.replace('holy warrior', 'hw').replace('priest', 'pr').replace(':ilomadar', ':ilo').replace(':krakatal', ':kra').replace(':praxas', ':pra');
const mon = (level, kind) => (kind === 'named' ? CR.monsterStats(level, 'named') : R.monsterAtLevel(level, kind));
const setup = (entry, L) => {
  const [cls, god] = entry.split(':');
  const weapon = god && god !== 'praxas' ? 'mace' : undefined;
  return { cls, god, base: builtPlayer(cls, L, { weapon }) };
};
const carry = (base, end) => ({ ...base, hits: Math.max(1, end.hits), stam: end.stam, power: end.power });
// Seconds to rest to full: all three pools refill at once, so the slowest one rules.
const restSecs = (base, end) => Math.max(
  (base.maxHits - Math.max(0, end.hits)) * HITS_EVERY,
  ((base.maxStam || 0) - end.stam) * POOL_EVERY,
  ((base.maxPower || 0) - end.power) * POOL_EVERY);
const restHitsOnly = (base, end) => (base.maxHits - Math.max(0, end.hits)) * HITS_EVERY;

// A floor from a carried player; returns { ok, rounds, end }.
function floor(base, o, rng, start) {
  let p = start, rounds = 0, end = null;
  for (let k = 0; k < 3; k++) {
    const lv = rng.range(18, 20);
    const r = fight(p, [mon(lv, 'ordinary')], rng, o(lv));
    rounds += r.rounds;
    if (!r.won) return { ok: false, rounds, end: r.end };
    end = r.end;
    p = carry(base, end);
  }
  return { ok: true, rounds, end };
}

const table = (title, cellFn, headLevels = LEVELS) => {
  console.log(title);
  console.log(`${'class'.padEnd(10)}${headLevels.map((L) => `L${L}`.padStart(12)).join('')}`);
  CLASSES.forEach((entry, ci) => {
    console.log(`${short(entry).padEnd(10)}${headLevels.map((L) => cellFn(entry, ci, L).padStart(12)).join('')}`);
  });
  console.log('');
};
const wl = (w, lost) => `${Math.round((100 * w) / N)} (${w ? Math.round(lost / w) : '-'})`;

const V4 = process.argv.includes('--v4'); // v4: as v3 but ritualist named 16
const V3 = process.argv.includes('--v3') || V4; // v3: as v2 but guard 16; only tables 3 (ritualist 17) and 4
const GL = V3 ? 16 : 18;
const RL = V4 ? 16 : 17; // ritualist level in v3/v4
if (process.argv.includes('--v2') || V3) {
  // v2 (the user's new picks): floors of 2 at 16-18; leader named 16/17/18;
  // cellar guard-first (guard 18 alone, then ritualist named 16/17/18 alone,
  // slow, no rest between); tower = 2 floors, leader 17, cellar (guard 18 then
  // ritualist 17), rest to full between rooms only, 30-minute limit.
  const floor2 = (base, o, rng) => {
    let p = base, rounds = 0, end = null;
    for (let k = 0; k < 2; k++) {
      const lv = rng.range(16, 18);
      const r = fight(p, [mon(lv, 'ordinary')], rng, o(lv));
      rounds += r.rounds;
      if (!r.won) return { ok: false, rounds, end: r.end };
      end = r.end; p = carry(base, end);
    }
    return { ok: true, rounds, end };
  };
  const cellar2 = (base, cls, god, L, rLv, rng) => {
    const g = fight(base, [mon(GL, 'ordinary')], rng, builtOpts(cls, L, GL - L, { precast: true, god }));
    if (!g.won) return { ok: false, rounds: g.rounds, end: g.end };
    const r = fight(carry(base, g.end), [mon(rLv, 'named')], rng, { ...builtOpts(cls, L, rLv - L, { precast: true, god }), slow: SLOW });
    return { ok: r.won, rounds: g.rounds + r.rounds, end: r.end };
  };
  console.log(`The lighthouse v2: ${N} fights per cell, seed ${SEED}. Slow: ${JSON.stringify(SLOW)}.\n`);
  if (!V3) table('1. Floor: 2 ordinary (each 16-18 random), back to back. Cell: survived-all % (Hits left %)', (entry, ci, L) => {
    const { cls, god, base } = setup(entry, L);
    const rng = makeRng(SEED + 1000 * ci + 500 + L);
    const o = (lv) => builtOpts(cls, L, lv - L, { precast: true, god });
    let w = 0, left = 0;
    for (let i = 0; i < N; i++) { const r = floor2(base, o, rng); if (r.ok) { w++; left += (100 * Math.max(1, r.end.hits)) / base.maxHits; } }
    return `${Math.round((100 * w) / N)} (${w ? Math.round(left / w) : '-'})`;
  });
  (V3 ? [] : [16, 17, 18]).forEach((mL, mi) => table(`2. Leader (named ${mL}) alone. Cell: win% (Hits lost% when winning)`, (entry, ci, L) => {
    const { cls, god, base } = setup(entry, L);
    const rng = makeRng(SEED + 1000 * ci + 600 + 10 * mi + L);
    const o = builtOpts(cls, L, mL - L, { precast: true, god });
    let w = 0, lost = 0;
    for (let i = 0; i < N; i++) { const r = fight(base, [mon(mL, 'named')], rng, o); if (r.won) { w++; lost += r.lostPct; } }
    return wl(w, lost);
  }));
  (V3 ? [RL] : [16, 17, 18]).forEach((mL, mi) => table(`3. Cellar: guard ${GL} alone, then ritualist (named ${mL}, slow) alone, no rest. Cell: survived-both % (Hits left %)`, (entry, ci, L) => {
    const { cls, god, base } = setup(entry, L);
    const rng = makeRng(SEED + 1000 * ci + 700 + 10 * mi + L);
    let w = 0, left = 0;
    for (let i = 0; i < N; i++) { const r = cellar2(base, cls, god, L, mL, rng); if (r.ok) { w++; left += (100 * Math.max(1, r.end.hits)) / base.maxHits; } }
    return `${Math.round((100 * w) / N)} (${w ? Math.round(left / w) : '-'})`;
  }));
  const res = {};
  CLASSES.forEach((entry, ci) => LEVELS.forEach((L) => {
    const { cls, god, base } = setup(entry, L);
    const rng = makeRng(SEED + 1000 * ci + 800 + L);
    const oF = (lv) => builtOpts(cls, L, lv - L, { precast: true, god });
    const oL = builtOpts(cls, L, 17 - L, { precast: true, god });
    const ok = [];
    for (let i = 0; i < N; i++) {
      const rooms = [() => floor2(base, oF, rng), () => floor2(base, oF, rng),
        () => { const r = fight(base, [mon(17, 'named')], rng, oL); return { ok: r.won, rounds: r.rounds, end: r.end }; },
        () => cellar2(base, cls, god, L, RL, rng)];
      let rounds = 0, rest = 0, alive = true;
      for (let k = 0; k < rooms.length; k++) {
        const r = rooms[k]();
        rounds += r.rounds;
        if (!r.ok) { alive = false; break; }
        if (k < rooms.length - 1) rest += restSecs(base, r.end);
      }
      if (alive) ok.push((rounds * ROUND_S + rest) / 60);
    }
    ok.sort((a, b) => a - b);
    res[`${entry}|${L}`] = { pct: Math.round((100 * ok.length) / N), med: ok.length ? ok[Math.floor(ok.length / 2)] : null, in30: Math.round((100 * ok.filter((m) => m <= 30).length) / N) };
  }));
  table(`4. Whole tower (floor, floor, leader 17, cellar guard ${GL} then ritualist ${RL}). Cell: cleared-all % (median minutes) [% of all runs cleared within 30 min]`, (entry, ci, L) => {
    const t = res[`${entry}|${L}`];
    return `${t.pct} (${t.med === null ? '-' : t.med.toFixed(1)}) [${t.in30}]`;
  });
  process.exit(0);
}

console.log(`The lighthouse (draft): ${N} fights per cell, seed ${SEED}. Slow used: ${JSON.stringify(SLOW)}.\n`);

// 1. A floor.
table('1. A floor: 3 ordinary monsters (each 18-20 at random), back to back, no rest. Cell: survived-all % (Hits left % at end when winning)', (entry, ci, L) => {
  const { cls, god, base } = setup(entry, L);
  const rng = makeRng(SEED + 1000 * ci + 100 + L);
  const o = (lv) => builtOpts(cls, L, lv - L, { precast: true, god });
  let w = 0, left = 0;
  for (let i = 0; i < N; i++) {
    const r = floor(base, o, rng, base);
    if (r.ok) { w++; left += (100 * Math.max(1, r.end.hits)) / base.maxHits; }
  }
  return `${Math.round((100 * w) / N)} (${w ? Math.round(left / w) : '-'})`;
});

// 2. The expedition leader alone.
[18, 19, 20].forEach((mL, mi) => {
  table(`2. Expedition leader (named ${mL}) alone, fresh player. Cell: win% (Hits lost% when winning)`, (entry, ci, L) => {
    const { cls, god, base } = setup(entry, L);
    const rng = makeRng(SEED + 1000 * ci + 200 + 10 * mi + L);
    const o = builtOpts(cls, L, mL - L, { precast: true, god });
    let w = 0, lost = 0;
    for (let i = 0; i < N; i++) {
      const r = fight(base, [mon(mL, 'named')], rng, o);
      if (r.won) { w++; lost += r.lostPct; }
    }
    return wl(w, lost);
  });
});

// 3. The cellar.
[18, 19, 20].forEach((mL, mi) => {
  table(`3. Cellar: ritualist (named ${mL}, slows) + guard (19) at once, fresh player. Cell: win% (Hits lost% when winning)`, (entry, ci, L) => {
    const { cls, god, base } = setup(entry, L);
    const rng = makeRng(SEED + 1000 * ci + 300 + 10 * mi + L);
    const o = { ...builtOpts(cls, L, mL - L, { precast: true, god }), slow: SLOW };
    let w = 0, lost = 0;
    for (let i = 0; i < N; i++) {
      const r = fight(base, [mon(mL, 'named'), mon(19, 'ordinary')], rng, o);
      if (r.won) { w++; lost += r.lostPct; }
    }
    return wl(w, lost);
  });
});

// 4. Clear the whole tower.
const times = {};
CLASSES.forEach((entry, ci) => LEVELS.forEach((L) => {
  const { cls, god, base } = setup(entry, L);
  const rng = makeRng(SEED + 1000 * ci + 400 + L);
  const oF = (lv) => builtOpts(cls, L, lv - L, { precast: true, god });
  const oL = builtOpts(cls, L, 20 - L, { precast: true, god });
  const oC = { ...builtOpts(cls, L, 20 - L, { precast: true, god }), slow: SLOW };
  const ok = [], okHits = [];
  for (let i = 0; i < N; i++) {
    let rounds = 0, rest = 0, restH = 0, alive = true;
    const rooms = [
      () => floor(base, oF, rng, base),
      () => floor(base, oF, rng, base),
      () => { const r = fight(base, [mon(20, 'named')], rng, oL); return { ok: r.won, rounds: r.rounds, end: r.end }; },
      () => { const r = fight(base, [mon(20, 'named'), mon(19, 'ordinary')], rng, oC); return { ok: r.won, rounds: r.rounds, end: r.end }; },
    ];
    for (let k = 0; k < rooms.length && alive; k++) {
      const r = rooms[k]();
      rounds += r.rounds;
      if (!r.ok) { alive = false; break; }
      if (k < rooms.length - 1) { rest += restSecs(base, r.end); restH += restHitsOnly(base, r.end); }
    }
    if (alive) { ok.push(rounds * ROUND_S + rest); okHits.push(rounds * ROUND_S + restH); }
  }
  const med = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  times[`${entry}|${L}`] = { pct: Math.round((100 * ok.length) / N), med: med(ok), medH: med(okHits) };
}));
const fmt = (t, key) => (t[key] === null ? '-' : `${(t[key] / 60).toFixed(1)}`);
table('4. Whole tower (floor, floor, leader 20, cellar with ritualist 20; rest to full between rooms, no rest after the last). Cell: cleared-all % (median minutes, rest = slowest of Hits/Stamina/Power). 15 minutes is the limit.',
  (entry, ci, L) => { const t = times[`${entry}|${L}`]; return `${t.pct} (${fmt(t, 'med')})`; });
table('4b. Same, but resting counted on Hits only (1 per 8 s). Cell: median minutes',
  (entry, ci, L) => { const t = times[`${entry}|${L}`]; return fmt(t, 'medH'); });
