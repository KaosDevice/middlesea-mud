// Behind the Last Door, levels 90 to 100 (design/archive/last-door-draft.md): measures
// its monsters, bands, named ones, the two group fights, the gear and the level
// 95 skills before anything is built.
// Usage: node sim/last-door.js [part ...] [fightsPerLine]
//   parts: pace lone bands tough named skills variants gear boss final quests
// The test characters and the group model are in sim/past-40.js.
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const ARGS = process.argv.slice(2);
const N = Number(ARGS.find((a) => /^\d+$/.test(a)) || 600);
const PARTS = ARGS.filter((a) => !/^\d+$/.test(a));
const on = (p) => PARTS.includes(p);
const { BUILDS, SHORT, SIGHT, WAITS, NEW95, player, monster, options, one, group, PAIRS, THREES, nextSeed } = require('./past-40')(N, 100900);
const all = (label, L, foes, how) => {
  const ws = BUILDS.map((b) => one(b, L, foes, how).win);
  console.log(label.padEnd(30) + (ws.reduce((a, x) => a + x, 0) / ws.length).toFixed(0).padStart(4) + '%  ' + ws.map((w) => w.toFixed(0).padStart(4)).join(''));
};
const head = () => console.log(' '.repeat(30) + ' avg  ' + BUILDS.map((b) => SHORT(b).replace(/(.).*:(..).*/, '$1:$2').slice(0, 4).padStart(4)).join(''));
const times = (n, f) => Array.from({ length: n }, f);

if (on('pace')) {
  console.log('Pace and money (even fights, waits):');
  for (const L of [90, 92, 95, 98, 100]) {
    const rs = BUILDS.map((b) => one(b, L, [monster(L)], WAITS));
    const secs = rs.reduce((a, r) => a + r.secs, 0) / rs.length;
    console.log(`level ${L}: ${(rs.reduce((a, r) => a + r.rounds, 0) / rs.length).toFixed(0)} rounds, ${secs.toFixed(0)} s a kill, ${((3600 / secs) * 2 * L).toFixed(0)} bits an hour, ${((3600 / secs) * 10 * L).toFixed(0)} xp an hour`);
  }
}
if (on('lone')) {
  console.log('\nLone ordinary monsters at your level:'); head();
  for (const L of [91, 93, 95, 97, 99, 100]) { all(`level ${L}, waits`, L, [monster(L)], WAITS); all(`level ${L}, on sight`, L, [monster(L)], SIGHT); }
}
if (on('bands')) {
  console.log('\nBands, on sight (room level; members below it):'); head();
  for (const L of [93, 96, 99]) {
    for (const d of [9, 10, 11]) all(`room ${L}: a pair, ${d} below`, L, times(2, () => monster(L - d)), SIGHT);
    for (const d of [14, 15, 16]) all(`room ${L}: three, ${d} below`, L, times(3, () => monster(L - d)), SIGHT);
  }
}
if (on('tough')) {
  console.log('\nTough ones, waits:'); head();
  for (const L of [94, 98]) for (const d of [5, 6, 7, 8]) all(`tough ${L - d} at ${L}`, L, [monster(L - d, 'tough')], WAITS);
}
if (on('named')) {
  console.log('\nNamed, alone, waits, at level 100:'); head();
  for (const m of [89, 90, 91, 92, 93]) all(`named ${m} at 100`, 100, [monster(m, 'named')], WAITS);
}
const row = (b, L, k) => [0, 3, 5].map((d) => one(b, L, [monster(L + d)], WAITS, k).win.toFixed(0)).join('/');
if (on('skills')) {
  console.log('\nEvery build, waits, even/+3/+5, without -> with its level 95 skill, at 95 | 100:');
  for (const b of BUILDS) console.log(SHORT(b).padEnd(14) + [95, 100].map((L) => row(b, L, 85) + ' -> ' + row(b, L, true)).join('   |   '));
}
if (on('variants')) {
  console.log('\nVariants: even/+3/+5 at 95 | 100, then a pair 9 below, three 14 below, on sight at 96 | 99:');
  const none = ['none', {}];
  const V = {
    warrior: [none, ['last stand, under 30%', { last: 3 }], ['last stand, under 15%', { last: 3, lastAt: 0.15 }], ['5 rounds', { last: 5 }], ['3 rounds, then 25% back', { last: 3, lastHeal: 0.25 }], ['3 rounds, then 15% back', { last: 3, lastHeal: 0.15 }]],
    rogue: [none, ['finishing blow x2', { finish: 2 }], ['x2, once a foe', { finish: 2, finishOnce: true }], ['x3', { finish: 3 }], ['x3, once a foe', { finish: 3, finishOnce: true }], ['x2, under a third', { finish: 2, finishAt: 0.34 }]],
    scout: [none, ['heartseeker x1', { heart: 1 }], ['x2', { heart: 2 }], ['x3', { heart: 3 }]],
    mage: [none, ['skyfall x1', { sky: 1 }], ['x1, cast at any time', { sky: 1, skySafe: false }], ['x1, full to all', { sky: 1, skyShare: 1 }], ['x1, 3/4 to the rest', { sky: 1, skyShare: 0.75 }]],
    'holy warrior:ilomadar': [none, ['judgment x2', { judge: 2 }], ['judgment x3', { judge: 3 }]],
    'holy warrior:krakatal': [none, ['judgment x2', { judge: 2 }], ['judgment x3', { judge: 3 }]],
    'holy warrior:praxas': [none, ['judgment x2', { judge: 2 }], ['judgment x3', { judge: 3 }]],
  };
  const only = ARGS.find((a) => a.startsWith('--class='));
  for (const [b, vs] of Object.entries(V).filter(([b]) => !only || b.startsWith(only.slice(8)))) for (const [name, v] of vs) {
    const keep = NEW95[b]; NEW95[b] = () => v;
    const c = (L, foes) => one(b, L, foes, SIGHT).win.toFixed(0);
    console.log(`${SHORT(b)} ${name}`.padEnd(36) + [95, 100].map((L) => row(b, L, true)).join(' | ') + '    '
      + [96, 99].map((L) => [c(L, times(2, () => monster(L - 9))), c(L, times(3, () => monster(L - 14)))].join(', ')).join(' | '));
    if (keep) NEW95[b] = keep; else delete NEW95[b];
  }
}
if (on('gear')) {
  console.log('\nGear at 95 and 100, even / +3, average of the builds (lowest):');
  for (const [name, per, n, extra] of [['tuning assumes', 0, 0, 0], ['shop only', 0, 0, 0], ['6 mastercrafted at +8', 8, 6, 3], ['6 mastercrafted at +9', 9, 6, 3], ['6 mastercrafted at +10', 10, 6, 3], ['9 mastercrafted at +9', 9, 9, 5]]) {
    console.log(name.padEnd(24) + [95, 100].map((L) => [0, 3].map((d) => {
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
if (on('boss')) {
  console.log('\nThe two group fights, all players at 100 (Hits x6 is the usual huge):');
  for (const [lv, times] of [[100, 6], [100, 7], [100, 8], [102, 6]]) {
    const boss = monster(lv, 'named', times, 1.5);
    console.log(`level ${lv}: Hits ${boss.hits}, blows ${boss.min}-${boss.max}: alone ${BUILDS.map((b) => SHORT(b) + ' ' + one(b, 100, [boss], WAITS).win.toFixed(0)).join(', ')}`);
    for (const t of [...PAIRS, ...THREES]) console.log('  ' + t.map(SHORT).join(' + ').padEnd(40) + group(t, 100, boss).win.toFixed(0).padStart(4) + '%');
  }
}
if (on('final')) { // the fights as drafted
  console.log('\nAs drafted:'); head();
  for (const L of [94, 97, 99]) all(`room ${L}: a pair, 9 below`, L, times(2, () => monster(L - 9)), SIGHT);
  for (const L of [96, 98]) all(`room ${L}: three, 14 below`, L, times(3, () => monster(L - 14)), SIGHT);
  all('tough 88 at 94', 94, [monster(88, 'tough')], WAITS);
  all('tough 92 at 98', 98, [monster(92, 'tough')], WAITS);
  all('named 90 at 97', 97, [monster(90, 'named')], WAITS);
  all('tough 92 at 99', 99, [monster(92, 'tough')], WAITS);
  all('named 90 at 100', 100, [monster(90, 'named')], WAITS);
}
const WALK = 30;
const QUESTS = [
  { name: 'Daily: Wrong Wolves', L: 92, kills: [[92]], rooms: 6, xp: 3900, coins: 60 },
  { name: 'Daily: Closing Time', L: 96, kills: [[96]], rooms: 6, xp: 4100, coins: 60 },
  { name: 'Story: The Night Shift', L: 94, kills: [[93], [94], [95]], rooms: 14, xp: 24000, coins: 4200 },
  { name: 'Story: A Place at the Table', L: 97, kills: [[96], [98], [97]], rooms: 14, xp: 24700, coins: 4300 },
  { name: 'Story: Everybody Home', L: 99, kills: [[92, false, 2], [90], [90], [90, true]], rooms: 22, xp: 25200, coins: 4400 },
];
if (on('quests')) { // reckoned as in sim/northern-sea.js
  const pace = {};
  const secsAt = (L) => (pace[L] = pace[L] || BUILDS.map((b) => one(b, L, [monster(L)], WAITS).secs).reduce((a, x) => a + x, 0) / BUILDS.length);
  console.log('\nQuests: minutes, then pay per hour against hunting (experience, coins):');
  for (const q of QUESTS) {
    let secs = q.rooms * WALK, xp = q.xp, coin = q.coins;
    for (const [lv, named, tough = 1] of q.kills) { secs += secsAt(lv) * (named ? 3 : tough); xp += 10 * lv * (named ? 5 : tough); coin += 2 * lv * (named ? 5 : tough); }
    const s0 = secsAt(q.L), h = secs / 3600;
    console.log(`${q.name} (${q.L}): ${(secs / 60).toFixed(0)} min; ${q.xp} xp (${((100 * q.xp) / (850 * q.L)).toFixed(0)}% of a level), ${q.coins} bits; ${((100 * xp) / h / ((3600 / s0) * 10 * q.L)).toFixed(0)}%, ${((100 * coin) / h / ((3600 / s0) * 2 * q.L)).toFixed(0)}%`);
  }
}
