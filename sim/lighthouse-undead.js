// The lighthouse, adventure 3: the undead (draft, 4 December 2026;
// design/archive/lighthouse-undead-draft.md). Measures it before anything is built.
// Read-only; changes no game numbers.
// Usage: node sim/lighthouse-undead.js [fightsPerCell] [seed] [--holy=N] [--every=N]
//
// As sim/lighthouse.js --v4 (builtPlayer / builtOpts from sim/built.js,
// precast on; named = x3 Hits, x1.5 damage from the server's monsterStats),
// with the user's picks for the undead:
// - no venom: rogues' Use Poison doesn't work on the undead (builtOpts
//   gives rogues venom from 15; it is taken away here);
// - Hold doesn't work (the simulator never casts Hold unless asked);
// - holy hurts more: --holy=N multiplies priests' and holy warriors' Smite
//   and Kindle damage (1 = as built; weapon blows don't count);
// - the keeper's wail: every --every rounds (3 unless given) a Will roll,
//   or you cower and lose that turn (sim/fight-skills.js opts.fear).
//   The wail doesn't use the keeper's attack.
// Tables:
//   1. A floor: 2 ordinary undead (each 16-18), back to back, no rest.
//   2. The keeper alone (named 16 and 17, wailing), fresh player; and
//      named 17 without the wail, to show what the wail costs.
//   3. The cellar: a drowned crewman (16), then the captain (named 16)
//      alone, no rest between, no slow.
//   4. The whole tower: floor, floor, keeper 17, cellar; rest to full
//      between rooms (Hits 1 per 8 s, Stamina and Power 1 per 4 s); the
//      claim lasts 30 minutes.
const R = require('./rules');
const CR = require('../server/combat-rules');
const { builtPlayer, builtOpts } = require('./built');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const flag = (name, dflt) => { const a = process.argv.find((x) => x.startsWith(`--${name}=`)); return a ? Number(a.split('=')[1]) : dflt; };
const N = Number(args[0] || 1000);
const SEED = Number(args[1] || 12345);
const HOLYM = flag('holy', 1);
const EVERY = flag('every', 3);
const KEEPER_TOWER = flag('keeper', 17);

const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const LEVELS = [16, 18, 20, 22, 25];
const ROUND_S = 6, HITS_EVERY = 8, POOL_EVERY = 4;

const short = (c) => c.replace('holy warrior', 'hw').replace('priest', 'pr').replace(':ilomadar', ':ilo').replace(':krakatal', ':kra').replace(':praxas', ':pra');
const mon = (level, kind) => (kind === 'named' ? CR.monsterStats(level, 'named') : R.monsterAtLevel(level, kind));
const setup = (entry, L) => {
  const [cls, god] = entry.split(':');
  const weapon = god && god !== 'praxas' ? 'mace' : undefined;
  return { cls, god, base: builtPlayer(cls, L, { weapon }) };
};
// The game's options for this class against a monster, as undead: no venom, holy x HOLYM.
const opts = (cls, god, L, mL, extra = {}) => {
  const o = { ...builtOpts(cls, L, mL - L, { precast: true, god }), holy: HOLYM, ...extra };
  delete o.pPoison;
  return o;
};
const FEAR = { every: EVERY };
const carry = (base, end) => ({ ...base, hits: Math.max(1, end.hits), stam: end.stam, power: end.power });
const restSecs = (base, end) => Math.max(
  (base.maxHits - Math.max(0, end.hits)) * HITS_EVERY,
  ((base.maxStam || 0) - end.stam) * POOL_EVERY,
  ((base.maxPower || 0) - end.power) * POOL_EVERY);

function floor2(base, cls, god, L, rng) {
  let p = base, rounds = 0, end = null;
  for (let k = 0; k < 2; k++) {
    const lv = rng.range(16, 18);
    const r = fight(p, [mon(lv, 'ordinary')], rng, opts(cls, god, L, lv));
    rounds += r.rounds;
    if (!r.won) return { ok: false, rounds, end: r.end };
    end = r.end; p = carry(base, end);
  }
  return { ok: true, rounds, end };
}
function keeper(base, cls, god, L, kL, rng, wail = true) {
  const r = fight(base, [mon(kL, 'named')], rng, opts(cls, god, L, kL, wail ? { fear: FEAR } : {}));
  return { ok: r.won, rounds: r.rounds, end: r.end, lostPct: r.lostPct, cowered: r.cowered };
}
function cellar(base, cls, god, L, rng) {
  const g = fight(base, [mon(16, 'ordinary')], rng, opts(cls, god, L, 16));
  if (!g.won) return { ok: false, rounds: g.rounds, end: g.end };
  const c = fight(carry(base, g.end), [mon(16, 'named')], rng, opts(cls, god, L, 16));
  return { ok: c.won, rounds: g.rounds + c.rounds, end: c.end };
}

const table = (title, cellFn) => {
  console.log(title);
  console.log(`${'class'.padEnd(10)}${LEVELS.map((L) => `L${L}`.padStart(15)).join('')}`);
  CLASSES.forEach((entry, ci) => console.log(`${short(entry).padEnd(10)}${LEVELS.map((L) => cellFn(entry, ci, L).padStart(15)).join('')}`));
  console.log('');
};
const pctLeft = (w, left) => `${Math.round((100 * w) / N)} (${w ? Math.round(left / w) : '-'})`;

console.log(`The lighthouse, adventure 3 (the undead): ${N} fights per cell, seed ${SEED}. Holy x${HOLYM}; wail every ${EVERY} rounds; no venom; no Hold.\n`);

table('1. Floor: 2 ordinary undead (each 16-18), back to back. Cell: survived-both % (Hits left %)', (entry, ci, L) => {
  const { cls, god, base } = setup(entry, L);
  const rng = makeRng(SEED + 1000 * ci + 500 + L);
  let w = 0, left = 0;
  for (let i = 0; i < N; i++) { const r = floor2(base, cls, god, L, rng); if (r.ok) { w++; left += (100 * Math.max(1, r.end.hits)) / base.maxHits; } }
  return pctLeft(w, left);
});

[[16, true], [17, true], [17, false]].forEach(([kL, wail], ki) => table(
  `2. The keeper (named ${kL}) alone, ${wail ? `wailing every ${EVERY} rounds` : 'no wail (for comparison)'}. Cell: win% (Hits lost% when winning)${wail ? ' [turns lost to the wail, average]' : ''}`,
  (entry, ci, L) => {
    const { cls, god, base } = setup(entry, L);
    const rng = makeRng(SEED + 1000 * ci + 600 + 10 * ki + L);
    let w = 0, lost = 0, cow = 0;
    for (let i = 0; i < N; i++) { const r = keeper(base, cls, god, L, kL, rng, wail); cow += r.cowered || 0; if (r.ok) { w++; lost += r.lostPct; } }
    return `${Math.round((100 * w) / N)} (${w ? Math.round(lost / w) : '-'})${wail ? ` [${(cow / N).toFixed(1)}]` : ''}`;
  }));

table('3. Cellar: a drowned crewman (16), then the captain (named 16) alone, no rest. Cell: survived-both % (Hits left %)', (entry, ci, L) => {
  const { cls, god, base } = setup(entry, L);
  const rng = makeRng(SEED + 1000 * ci + 700 + L);
  let w = 0, left = 0;
  for (let i = 0; i < N; i++) { const r = cellar(base, cls, god, L, rng); if (r.ok) { w++; left += (100 * Math.max(1, r.end.hits)) / base.maxHits; } }
  return pctLeft(w, left);
});

table(`4. Whole tower (floor, floor, keeper ${KEEPER_TOWER} wailing, cellar). Cell: cleared-all % (median minutes) [% of all runs cleared within 30 min]`, (entry, ci, L) => {
  const { cls, god, base } = setup(entry, L);
  const rng = makeRng(SEED + 1000 * ci + 800 + L);
  const ok = [];
  for (let i = 0; i < N; i++) {
    const rooms = [() => floor2(base, cls, god, L, rng), () => floor2(base, cls, god, L, rng),
      () => keeper(base, cls, god, L, KEEPER_TOWER, rng), () => cellar(base, cls, god, L, rng)];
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
  const med = ok.length ? ok[Math.floor(ok.length / 2)].toFixed(1) : '-';
  return `${Math.round((100 * ok.length) / N)} (${med}) [${Math.round((100 * ok.filter((m) => m <= 30).length) / N)}]`;
});
