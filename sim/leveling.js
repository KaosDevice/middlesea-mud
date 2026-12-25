// Where the time goes when leveling alone, and what different fixes would do
// (design/archive/leveling-draft.md). Usage: node sim/leveling.js [fights] [seed]
//
// A kill = fight rounds x 6 seconds + waiting for Hits and Power (or Stamina)
// to come back, whichever takes longer + 30 seconds to find the next monster.
// Every test character fights one ordinary monster of their own level; fights
// they lose aren't counted. "At camp" rests at the region's campsite, three
// times as fast, with 30 seconds more for the walk there and back, whenever
// that's quicker. Not counted: quests, draughts, Mend between fights, bosses,
// groups, deaths.
const [, , FIGHTS = '200', SEED = '1'] = process.argv;
const P = require('./past-40')(+FIGHTS, +SEED);
const { makeRng, fight } = require('./fight-skills');
const CR = require('../server/combat-rules');
const LEVELS = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];
const FIND = 30, WALK = 30, CAMP = 3;

let seed = +SEED;
const at = {};
for (const L of LEVELS) {
  at[L] = P.BUILDS.map((b) => {
    const p = P.player(b, L), o = P.options(b, L, 0, P.SIGHT), rng = makeRng(seed++);
    const f = { b, max: p.maxHits, won: 0, rounds: 0, waits: [], hits: 0, other: 0 };
    for (let i = 0; i < +FIGHTS; i++) {
      const r = fight(P.player(b, L), [P.monster(L)], rng, o);
      if (!r.won) continue;
      const hits = (p.maxHits - r.end.hits) * 8;
      const other = 4 * Math.max(0, p.maxPower ? p.maxPower - r.end.power : 0, p.maxStam ? p.maxStam - r.end.stam : 0);
      f.won++; f.rounds += r.rounds; f.waits.push(Math.max(hits, other)); f.hits += hits; f.other += other;
    }
    return f;
  });
}
const avg = (L, f) => at[L].reduce((a, r) => a + f(r), 0) / at[L].length;
// Seconds a kill takes, resting this many times as fast as now.
const secs = (f, faster, camp) => f.waits.reduce((a, w) => {
  const stay = w / faster;
  return a + (camp ? Math.min(stay, stay / CAMP + WALK) : stay);
}, 0) / f.won + (f.rounds * 6) / f.won + FIND;
const near = (L) => LEVELS.reduce((a, b) => (Math.abs(b - L) <= Math.abs(a - L) ? b : a));
// Hours from one level to another. kills(L), faster(L): the rule being tried.
function hours(from, to, kills, faster, camp, build) {
  let t = 0;
  for (let L = from; L < to; L++) {
    const f = at[near(L)].filter((r) => !build || r.b === build);
    t += kills(L) * (f.reduce((a, r) => a + secs(r, faster(L), camp), 0) / f.length);
  }
  return t / 3600;
}
const now = (L) => CR.experienceToNext(L) / (10 * L);
const past = (n) => (L) => (L < 40 ? now(L) : n);
const same = () => 1;
const quick = (per) => (L) => 1 + Math.max(0, L - 40) / per;
const RULES = [
  ['Before (the same rest at every level)', now, same],
  ['As built (restSpeed in combat-rules.js)', now, CR.restSpeed],
  ['50 kills a level', past(50), same],
  ['Rest speeds up: x2 at 80, x2.5 at 100', now, quick(40)],
  ['Both: 60 kills, x3 at 80, x4 at 100', past(60), quick(20)],
];
if (require.main === module) {
  console.log('With the same rest at every level, as it was before 23 December 2026:');
  console.log('level  won  max Hits  fight  wait: Hits  Power/Stamina  a kill, resting where you stand  at camp  waiting');
  for (const L of LEVELS) {
    const all = avg(L, (r) => secs(r, 1)), fightS = avg(L, (r) => (r.rounds * 6) / r.won);
    console.log(`${String(L).padStart(5)} ${avg(L, (r) => (100 * r.won) / +FIGHTS).toFixed(0).padStart(3)}% ${avg(L, (r) => r.max).toFixed(0).padStart(8)} ${fightS.toFixed(0).padStart(6)}s ${avg(L, (r) => r.hits / r.won).toFixed(0).padStart(9)}s ${avg(L, (r) => r.other / r.won).toFixed(0).padStart(13)}s ${(all / 60).toFixed(1).padStart(20)} min ${(avg(L, (r) => secs(r, 1, true)) / 60).toFixed(1).padStart(15)} min ${((100 * (all - fightS - FIND)) / all).toFixed(0).padStart(5)}%`);
  }
  for (const camp of [false, true]) {
    console.log(`\nHours alone, ${camp ? 'resting at camp' : 'resting where you stand'}`.padEnd(47), '1-40  40-50  50-60  60-70  70-80  80-90 90-100  40-100');
    for (const [name, k, f] of RULES) {
      const tens = [40, 50, 60, 70, 80, 90].map((L) => hours(L, L + 10, k, f, camp));
      console.log(name.padEnd(46), [hours(1, 40, k, f, camp), ...tens, tens.reduce((a, b) => a + b)].map((h) => h.toFixed(0).padStart(6)).join(' '));
    }
  }
  console.log('\nHours 40 to 100, resting at camp, by class: before, then as built');
  for (const b of P.BUILDS) console.log(`${b.padEnd(24)} ${hours(40, 100, now, same, true, b).toFixed(0).padStart(4)} ${hours(40, 100, now, CR.restSpeed, true, b).toFixed(0).padStart(4)}`);
}
module.exports = { at, secs, hours, now, past, quick };
