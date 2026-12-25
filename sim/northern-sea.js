// The northern sea, levels 40 to 50 (design/archive/northern-sea-draft.md):
// measures its monsters, bands, named ones, the group fight and the level
// 45 skills before anything is built.
// Usage: node sim/northern-sea.js [part ...] [fightsPerLine]
//   parts: pace lone bands tough named group skills (all if none given);
//   variants, compare, classes, gear and quests run only when named
//
// The test characters are the game's classes as built (sim/built.js) with
// the approved growth past 40: weapon skill +1 every 3 levels, and stats
// raised to 25 and then into others. Gear is the tuning assumption, taken
// on to tiers 45 and 50. "On sight" starts close with no Blessing up;
// "waits" starts far with buffs up, as in sim/beast-wastes.js.
//
// Groups are modelled simply: the monster fights one player at a time (as
// in the game), while the others do their average damage each round; a
// priest mends the one being hit when they drop below 60%. If that player
// falls, it turns on the next with the wounds it has.
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const ARGS = process.argv.slice(2);
const N = Number(ARGS.find((a) => /^\d+$/.test(a)) || 600);
const PARTS = ARGS.filter((a) => !/^\d+$/.test(a));
const on = (p) => !PARTS.length || PARTS.includes(p);
const { BUILDS, SHORT, SIGHT, WAITS, NEW, player, monster, options, one, line, group, PAIRS, THREES, nextSeed } = require('./past-40')(N, 45500);

if (on('pace')) {
  console.log('Pace and money (even fights, waits):');
  for (const L of [40, 42, 45, 48, 50]) {
    const rs = BUILDS.map((b) => one(b, L, [monster(L)], WAITS));
    const secs = rs.reduce((a, r) => a + r.secs, 0) / rs.length;
    console.log(`level ${L}: ${secs.toFixed(0)} s a kill, ${((3600 / secs) * 2 * L).toFixed(0)} bits an hour, ${((3600 / secs) * 10 * L).toFixed(0)} xp an hour`);
  }
}
if (on('lone')) {
  console.log('\nLone ordinary monsters at your level:');
  for (const L of [41, 43, 45, 47, 49, 50]) { line(`level ${L}, waits`, L, [monster(L)], WAITS); line(`level ${L}, on sight`, L, [monster(L)], SIGHT); }
}
if (on('bands')) {
  console.log('\nBands, on sight (room level; members below it):');
  for (const L of [43, 46, 49]) {
    for (const d of [5, 6, 7]) line(`room ${L}: a pair, ${d} below`, L, [monster(L - d), monster(L - d)], SIGHT);
    for (const d of [10, 11, 12]) line(`room ${L}: three, ${d} below`, L, [1, 2, 3].map(() => monster(L - d)), SIGHT);
  }
}
if (on('tough')) {
  console.log('\nTough ones, waits:');
  for (const [L, ds] of [[44, [4, 5, 6, 7]], [48, [4, 5, 6, 7]]]) for (const d of ds) line(`tough ${L - d} at ${L}`, L, [monster(L - d, 'tough')], WAITS);
}
if (on('named')) {
  console.log('\nNamed, alone, waits, at level 50:');
  for (const m of [46, 47, 48, 49]) line(`named ${m}`, 50, [monster(m, 'named')], WAITS);
}
if (on('skills')) {
  console.log('\nLevel 45 skills: win % without / with, even and +3, waits (45 and 50):');
  for (const b of ['scout', 'mage', 'priest:ilomadar', 'priest:praxas']) {
    console.log(SHORT(b).padEnd(14) + [45, 50].map((L) => [0, 3].map((d) => [false, true].map((k) => one(b, L, [monster(L + d)], WAITS, k).win.toFixed(0)).join('/')).join('  ')).join('   |   '));
  }
  console.log('rogue, from hiding in melee: ' + [45, 50].map((L) => [0, 3].map((d) => [false, true].map((k) => one('rogue', L, [monster(L + d)], { precast: true, startDist: 0 }, k, true).win.toFixed(0)).join('/')).join('  ')).join('   |   '));
}

// ---------- Groups (the model is in sim/past-40.js) ----------
if (on('group')) {
  console.log('\nThe group fight, all level 50 (avg, lowest team; players fallen a fight):');
  for (const [lv, h, d] of [[50, 3, 1.5], [50, 5, 1.5], [50, 6, 1.5], [50, 5, 2], [50, 6, 2], [50, 7, 2], [52, 6, 1.5]]) {
    const boss = monster(lv, 'named', h, d);
    const alone = BUILDS.map((b) => one(b, 50, [boss], WAITS).win);
    const out = [PAIRS, THREES].map((set) => {
      const rs = set.map((t) => ({ t, ...group(t, 50, boss) }));
      const low = rs.reduce((a, r) => (r.win < a.win ? r : a));
      return `${(rs.reduce((a, r) => a + r.win, 0) / rs.length).toFixed(0)}% (${low.t.map(SHORT).join('+')} ${low.win.toFixed(0)}; ${(rs.reduce((a, r) => a + r.fallen, 0) / rs.length).toFixed(1)} fall)`;
    });
    console.log(`level ${lv}, Hits x${h} (${boss.hits}), blows x${d} (${boss.min}-${boss.max}): alone ${(alone.reduce((a, x) => a + x, 0) / 10).toFixed(0)}% (best ${Math.max(...alone).toFixed(0)})  two ${out[0]}  three ${out[1]}`);
  }
}

// ---------- What-ifs (only when named) ----------
if (PARTS.includes('variants')) {
  console.log('\nVariants: win % even/+3 at 45 | 50, then a pair 6 below on sight at 46 | 49:');
  const V = { scout: [['none', {}], ['pin, no limit', { pin: true }], ['pin twice a fight', { pin: true, pinMax: 2 }], ['pin once a fight', { pin: true, pinMax: 1 }]],
    mage: [0, 5, 8, 10, 15].map((x) => [`focus ${x}%`, { x }]) };
  for (const b of ['scout', 'mage']) for (const [name, v] of V[b]) {
    NEW[b] = b === 'mage' ? (t) => ({ spellMult: t.spellMult * (1 + v.x / 100) }) : () => v;
    const cell = (L, foes, how) => one(b, L, foes, how).win.toFixed(0);
    console.log(`${b} ${name}`.padEnd(26) + [45, 50].map((L) => [0, 3].map((d) => cell(L, [monster(L + d)], WAITS)).join('/')).join(' | ') + '     ' + [46, 49].map((L) => cell(L, [monster(L - 6), monster(L - 6)], SIGHT)).join(' | '));
  }
}
if (PARTS.includes('compare')) {
  console.log('\nThe beast wastes with the same tool, every build (' + BUILDS.map(SHORT).join(', ') + '):');
  const all = (label, L, foes, how) => console.log(label.padEnd(36) + BUILDS.map((b) => one(b, L, foes, how).win.toFixed(0).padStart(4)).join(''));
  all('room 38, pair 6 below', 38, [monster(32), monster(32)], SIGHT);
  all('room 39, three 10 below', 39, [1, 2, 3].map(() => monster(29)), SIGHT);
  all('tough 29 at 34', 34, [monster(29, 'tough')], WAITS);
  all('Ghorrak, named 38 at 40', 40, [monster(38, 'named')], WAITS);
  console.log('The northern sea:');
  for (const L of [43, 46, 49]) { all(`room ${L}, pair 7 below`, L, [monster(L - 7), monster(L - 7)], SIGHT); all(`room ${L}, three 11 below`, L, [1, 2, 3].map(() => monster(L - 11)), SIGHT); }
  all('tough 39 at 44', 44, [monster(39, 'tough')], WAITS);
  all('tough 43 at 48', 48, [monster(43, 'tough')], WAITS);
  for (const m of [45, 46, 47]) all(`named ${m} at 50`, 50, [monster(m, 'named')], WAITS);
  for (const m of [41, 42]) all(`named ${m} at 45`, 45, [monster(m, 'named')], WAITS);
  for (const t of [...PAIRS, ...THREES]) console.log('  boss 50, x6, x1.5: ' + t.map(SHORT).join(' + ').padEnd(34) + group(t, 50, monster(50, 'named', 6, 1.5)).win.toFixed(0));
}
if (PARTS.includes('classes')) {
  console.log('\nEvery build, waits, even/+3/+5, without -> with its level 45 skill:');
  for (const b of BUILDS) {
    const c = (L, k) => [0, 3, 5].map((d) => one(b, L, [monster(L + d)], WAITS, k).win.toFixed(0)).join('/');
    console.log(SHORT(b).padEnd(14) + [45, 50].map((L) => c(L, false) + (NEW[b.split(':')[0]] ? ' -> ' + c(L, true) : '')).join('   |   '));
  }
}
if (PARTS.includes('gear')) {
  console.log('\nGear at 45 and 50, even / +3, average of the builds (lowest):');
  for (const [name, per, n, extra] of [['tuning assumes', 0, 0, 0], ['shop only', 0, 0, 0], ['6 mastercrafted at +3', 3, 6, 3], ['6 mastercrafted at +4', 4, 6, 3], ['9 mastercrafted at +4', 4, 9, 5]]) {
    console.log(name.padEnd(24) + [45, 50].map((L) => [0, 3].map((d) => {
      const ws = BUILDS.map((b) => {
        const cls = b.split(':')[0];
        const g = name === 'tuning assumes' ? undefined : { weaponLevel: L, armour: R.CLASSES[cls].armour(L) + extra, gearStats: Math.floor((n * per) / 3) };
        const p = player(b, L, g), rng = makeRng(nextSeed()), o = options(b, L, d, WAITS);
        let w = 0;
        for (let i = 0; i < N; i++) if (fight(p, [monster(L + d)], rng, o).won) w++;
        return (100 * w) / N;
      });
      return `${(ws.reduce((a, x) => a + x, 0) / ws.length).toFixed(0)} (${Math.min(...ws).toFixed(0)})`;
    }).join(' / ')).join('   |   '));
  }
}
const WALK = 30;
const QUESTS = [
  { name: 'Daily: Break the Raid', L: 43, kills: [[43]], rooms: 4, xp: 1850, coins: 30 },
  { name: 'Daily: The Overseers', L: 47, kills: [[47]], rooms: 2, xp: 2000, coins: 15 },
  { name: 'Story: The Taken', L: 46, kills: [[43], [47]], rooms: 16, xp: 11700, coins: 2100 },
  { name: 'Story: The Singing', L: 49, kills: [[47], [49], [45, true]], rooms: 20, xp: 12500, coins: 2300 },
];
if (PARTS.includes('quests')) {
  // A band takes about as long, and pays the same, as one monster of the
  // room's level (as in sim/beast-wastes.js). 30 seconds a room walked.
  const pace = {};
  const secsAt = (L) => (pace[L] = pace[L] || BUILDS.map((b) => one(b, L, [monster(L)], WAITS).secs).reduce((a, x) => a + x, 0) / BUILDS.length);
  console.log('\nQuests: minutes, then pay per hour against hunting (experience, coins):');
  for (const q of QUESTS) {
    let secs = q.rooms * WALK, xp = q.xp, coin = q.coins;
    for (const [lv, named] of q.kills) { secs += secsAt(lv) * (named ? 3 : 1); xp += 10 * lv * (named ? 5 : 1) * (named ? 0 : 1); coin += 2 * lv * (named ? 5 : 1); }
    const s0 = secsAt(q.L), h = secs / 3600;
    console.log(`${q.name} (${q.L}): ${(secs / 60).toFixed(0)} min; ${q.xp} xp (${((100 * q.xp) / (850 * q.L)).toFixed(0)}% of a level), ${q.coins} bits; ${((100 * xp) / h / ((3600 / s0) * 10 * q.L)).toFixed(0)}%, ${((100 * coin) / h / ((3600 / s0) * 2 * q.L)).toFixed(0)}%`);
  }
}
