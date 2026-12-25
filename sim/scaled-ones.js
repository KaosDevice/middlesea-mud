// Wandering scaled ones on the Fallen Coast shore (draft, 3 December 2026; design/archive/scaled-ones-draft.md): measures them before anything is built. Read-only; changes no game numbers. Usage: node sim/scaled-ones.js [fightsPerCell] [seed] [--old]
//
// Classes and setup as in sim/ice-crabs.js (builtPlayer / builtOpts from
// sim/built.js, precast on). Monster level rule (the draft): base = player
// level minus (group size - 1); then a random -1/0/+1; then clamp to 10..18.
// Every monster in a group is at the same level, and all of them attack at
// once (fight() is given the whole array).
const R = require('./rules');
const { builtPlayer, builtOpts } = require('./built');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 1000);
const SEED = Number(args[1] || 12345);

const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];

const clamp = (n) => Math.max(10, Math.min(18, n));
// [label, group size, offset from base (-1, 0, +1)]
const CONFIGS = [
  ['A single base-1', 1, -1],
  ['B single base', 1, 0],
  ['C single base+1', 1, 1],
  ['D pair base', 2, 0],
  ['E pair base+1', 2, 1],
  ['F three base', 3, 0],
  ['G three base+1', 3, 1],
];
const LEVELS = [10, 12, 14, 16, 18];

const short = (c) => c.replace('holy warrior', 'hw').replace('priest', 'pr').replace(':ilomadar', ':ilo').replace(':krakatal', ':kra').replace(':praxas', ':pra');

if (process.argv.includes('--old')) console.log(`Scaled ones (draft): ${N} fights per cell, seed ${SEED}. Cell: win% (Hits lost% when winning). Monster level = clamp(L-(n-1)+offset, 10, 18).\n`);
if (process.argv.includes('--old')) CONFIGS.forEach(([label, count, off], ki) => {
  console.log(`${label} (x${count})`);
  console.log(`${'class'.padEnd(10)}${LEVELS.map((L) => `L${L} (m${clamp(L - (count - 1) + off)})`.padStart(14)).join('')}`);
  CLASSES.forEach((entry, ci) => {
    const [cls, god] = entry.split(':');
    const weapon = god && god !== 'praxas' ? 'mace' : undefined;
    const cells = [];
    for (const L of LEVELS) {
      const mL = clamp(L - (count - 1) + off);
      const p = builtPlayer(cls, L, { weapon });
      const rng = makeRng(SEED + 1000 * ci + 100 * ki + L);
      const o = builtOpts(cls, L, mL - L, { precast: true, god });
      let w = 0, lost = 0;
      for (let i = 0; i < N; i++) {
        const ms = Array.from({ length: count }, () => R.monsterAtLevel(mL, 'ordinary'));
        const r = fight(p, ms, rng, o);
        if (r.won) { w++; lost += r.lostPct; }
      }
      cells.push(`${Math.round((100 * w) / N)} (${w ? Math.round(lost / w) : '-'})`.padStart(14));
    }
    console.log(`${short(entry).padEnd(10)}${cells.join('')}`);
  });
  console.log('');
});

// Back to back (draft, user's choice): at most one monster of a group attacks
// on sight; the others wait and fight alone. So every fight is one-on-one, but
// the player takes a group's members one after another with no rest. Carried
// from fight to fight: Hits, Stamina and Power (from fight()'s result.end).
// Reset each fight: precast buffs (Bless, Mage Armour recast free, as in
// every precast run), once-a-fight abilities, stuns and other fight effects.
// A player who ends a won fight on 0 Hits starts the next on 1 Hit.
// [label, group size, offset from L]
const B2B = [
  ['P1 pair at L-1', 2, -1],
  ['P2 pair at L', 2, 0],
  ['T1 three at L-2', 3, -2],
  ['T2 three at L-1', 3, -1],
];
console.log(`Back to back (draft): ${N} runs per cell, seed ${SEED}. Cell: survived-all % (Hits left% at the end when winning). Monster level = clamp(L+offset, 10, 18).\n`);
B2B.forEach(([label, count, off], ki) => {
  console.log(`${label} (${count} fights)`);
  console.log(`${'class'.padEnd(10)}${LEVELS.map((L) => `L${L} (m${clamp(L + off)})`.padStart(14)).join('')}`);
  CLASSES.forEach((entry, ci) => {
    const [cls, god] = entry.split(':');
    const weapon = god && god !== 'praxas' ? 'mace' : undefined;
    const cells = [];
    for (const L of LEVELS) {
      const mL = clamp(L + off);
      const base = builtPlayer(cls, L, { weapon });
      const rng = makeRng(SEED + 1000 * ci + 100 * (ki + 10) + L);
      const o = builtOpts(cls, L, mL - L, { precast: true, god });
      let w = 0, left = 0;
      for (let i = 0; i < N; i++) {
        let p = base, ok = true, end = null;
        for (let k = 0; k < count; k++) {
          const r = fight(p, [R.monsterAtLevel(mL, 'ordinary')], rng, o);
          if (!r.won) { ok = false; break; }
          end = r.end;
          p = { ...base, hits: Math.max(1, end.hits), stam: end.stam, power: end.power };
        }
        if (ok) { w++; left += (100 * Math.max(1, end.hits)) / base.maxHits; }
      }
      cells.push(`${Math.round((100 * w) / N)} (${w ? Math.round(left / w) : '-'})`.padStart(14));
    }
    console.log(`${short(entry).padEnd(10)}${cells.join('')}`);
  });
  console.log('');
});
