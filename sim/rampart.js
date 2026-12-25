// The Giant's Rampart, levels 70 to 80 (design/archive/rampart-draft.md): measures
// its monsters, bands, named ones, the group fight, the gear and the level
// 75 skills before anything is built.
// Usage: node sim/rampart.js [part ...] [fightsPerLine]
//   parts: pace lone bands tough named skills variants gear boss final quests
// The test characters and the group model are in sim/past-40.js.
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const ARGS = process.argv.slice(2);
const N = Number(ARGS.find((a) => /^\d+$/.test(a)) || 600);
const PARTS = ARGS.filter((a) => !/^\d+$/.test(a));
const on = (p) => PARTS.includes(p);
const { BUILDS, SHORT, SIGHT, WAITS, NEW75, player, monster, options, one, group, PAIRS, THREES, nextSeed } = require('./past-40')(N, 80800);
const all = (label, L, foes, how) => {
  const ws = BUILDS.map((b) => one(b, L, foes, how).win);
  console.log(label.padEnd(30) + (ws.reduce((a, x) => a + x, 0) / ws.length).toFixed(0).padStart(4) + '%  ' + ws.map((w) => w.toFixed(0).padStart(4)).join(''));
};
const head = () => console.log(' '.repeat(30) + ' avg  ' + BUILDS.map((b) => SHORT(b).replace(/(.).*:(..).*/, '$1:$2').slice(0, 4).padStart(4)).join(''));
const times = (n, f) => Array.from({ length: n }, f);

if (on('pace')) {
  console.log('Pace and money (even fights, waits):');
  for (const L of [70, 72, 75, 78, 80]) {
    const rs = BUILDS.map((b) => one(b, L, [monster(L)], WAITS));
    const secs = rs.reduce((a, r) => a + r.secs, 0) / rs.length;
    console.log(`level ${L}: ${(rs.reduce((a, r) => a + r.rounds, 0) / rs.length).toFixed(0)} rounds, ${secs.toFixed(0)} s a kill, ${((3600 / secs) * 2 * L).toFixed(0)} bits an hour, ${((3600 / secs) * 10 * L).toFixed(0)} xp an hour`);
  }
}
if (on('lone')) {
  console.log('\nLone ordinary monsters at your level:'); head();
  for (const L of [71, 73, 75, 77, 79, 80]) { all(`level ${L}, waits`, L, [monster(L)], WAITS); all(`level ${L}, on sight`, L, [monster(L)], SIGHT); }
}
if (on('bands')) {
  console.log('\nBands, on sight (room level; members below it):'); head();
  for (const L of [73, 76, 79]) {
    for (const d of [9, 10, 11]) all(`room ${L}: a pair, ${d} below`, L, times(2, () => monster(L - d)), SIGHT);
    for (const d of [14, 15, 16]) all(`room ${L}: three, ${d} below`, L, times(3, () => monster(L - d)), SIGHT);
  }
}
if (on('tough')) {
  console.log('\nTough ones, waits:'); head();
  for (const L of [74, 77]) for (const d of [5, 6, 7, 8]) all(`tough ${L - d} at ${L}`, L, [monster(L - d, 'tough')], WAITS);
}
if (on('named')) {
  console.log('\nNamed, alone, waits, at level 80:'); head();
  for (const m of [70, 71, 72, 73]) all(`named ${m} at 80`, 80, [monster(m, 'named')], WAITS);
}
const row = (b, L, k) => [0, 3, 5].map((d) => one(b, L, [monster(L + d)], WAITS, k).win.toFixed(0)).join('/');
if (on('skills')) {
  console.log('\nEvery build, waits, even/+3/+5, without -> with its level 75 skill, at 75 | 80:');
  for (const b of BUILDS) console.log(SHORT(b).padEnd(14) + [75, 80].map((L) => row(b, L, 65) + ' -> ' + row(b, L, true)).join('   |   '));
}
if (on('variants')) {
  console.log('\nVariants: even/+3/+5 at 75 | 80, then a pair 9 below, three 14 below, on sight at 76 | 79:');
  const none = ['none', {}];
  const V = {
    warrior: [none, ['sunder half, 5 rounds', { sunder: 0.5 }], ['sunder all, 5 rounds', { sunder: 1 }]],
    rogue: [none, ['riposte 20', { riposte: 20 }], ['riposte 30', { riposte: 30 }], ['riposte 40', { riposte: 40 }]],
    scout: [none, ['rapid 20', { rapid: 20 }], ['rapid 25', { rapid: 25 }], ['rapid 35', { rapid: 35 }], ['rapid 35, half damage', { rapid: 35, rapidMult: 0.5 }], ['rapid 35, another foe', { rapid: 35, rapidOther: true }], ['rapid 50, another foe', { rapid: 50, rapidOther: true }], ['rapid 100, another foe', { rapid: 100, rapidOther: true }]],
    mage: [none, ['deep frost, to open', { deep: true }], ['deep frost, always', { deep: true, deepNear: true }], ['x2, to open', { deep: true, deepMult: 2 }], ['x2, always', { deep: true, deepNear: true, deepMult: 2 }]],
    'priest:krakatal': [none, ['banish, to open', { banish: 1, banishOpen: true }], ['banish, keep 8', { banish: 1 }], ['banish, keep 40', { banish: 1, banishKeep: 40 }], ['x1.5 (undead), keep 40', { banish: 1.5, banishKeep: 40 }]],
    'holy warrior:ilomadar': [none, ['inspiration', { hwInspire: true }]],
    'holy warrior:krakatal': [none, ['inspiration', { hwInspire: true }]],
    'holy warrior:praxas': [none, ['inspiration', { hwInspire: true }]],
  };
  const only = ARGS.find((a) => a.startsWith('--class='));
  for (const [b, vs] of Object.entries(V).filter(([b]) => !only || b.startsWith(only.slice(8)))) for (const [name, v] of vs) {
    const keep = NEW75[b]; NEW75[b] = () => v;
    const c = (L, foes) => one(b, L, foes, SIGHT).win.toFixed(0);
    console.log(`${SHORT(b)} ${name}`.padEnd(36) + [75, 80].map((L) => row(b, L, true)).join(' | ') + '    '
      + [76, 79].map((L) => [c(L, times(2, () => monster(L - 9))), c(L, times(3, () => monster(L - 14)))].join(', ')).join(' | '));
    if (keep) NEW75[b] = keep; else delete NEW75[b];
  }
}
if (on('gear')) {
  console.log('\nGear at 75 and 80, even / +3, average of the builds (lowest):');
  for (const [name, per, n, extra] of [['tuning assumes', 0, 0, 0], ['shop only', 0, 0, 0], ['6 mastercrafted at +6', 6, 6, 3], ['6 mastercrafted at +7', 7, 6, 3], ['9 mastercrafted at +6', 6, 9, 5], ['9 mastercrafted at +7', 7, 9, 5]]) {
    console.log(name.padEnd(24) + [75, 80].map((L) => [0, 3].map((d) => {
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
  console.log('\nThe group fight, all level 80:');
  for (const h of [6, 7]) {
    const boss = monster(80, 'named', h, 1.5);
    console.log(`Hits ${boss.hits}, blows ${boss.min}-${boss.max}: alone ${BUILDS.map((b) => one(b, 80, [boss], WAITS).win.toFixed(0)).join(' ')}`);
    for (const t of [...PAIRS, ...THREES]) { const g = group(t, 80, boss); console.log('  ' + t.map(SHORT).join(' + ').padEnd(40) + g.win.toFixed(0) + '%, ' + g.fallen.toFixed(1) + ' fall'); }
  }
}
if (on('final')) { // the fights as drafted
  console.log('\nAs drafted:'); head();
  for (const L of [74, 77, 79]) all(`room ${L}: a pair, 9 below`, L, times(2, () => monster(L - 9)), SIGHT);
  for (const L of [76, 78]) all(`room ${L}: three, 14 below`, L, times(3, () => monster(L - 14)), SIGHT);
  all('tough 68 at 74', 74, [monster(68, 'tough')], WAITS);
  all('tough 72 at 78', 78, [monster(72, 'tough')], WAITS);
  all('named 73 at 80', 80, [monster(73, 'named')], WAITS);
}
const WALK = 30;
const QUESTS = [
  { name: 'Daily: Fewer Backs', L: 74, kills: [[74]], rooms: 10, xp: 3150, coins: 90 },
  { name: 'Daily: The Brass Voice', L: 76, kills: [[76]], rooms: 6, xp: 3250, coins: 50 },
  { name: 'Story: The Shepherd\'s Count', L: 76, kills: [[75], [76]], rooms: 16, xp: 19400, coins: 3400 },
  { name: 'Story: Small Collars', L: 79, kills: [[76], [78], [73, true]], rooms: 14, xp: 20100, coins: 3600 },
];
if (on('quests')) { // reckoned as in sim/northern-sea.js
  const pace = {};
  const secsAt = (L) => (pace[L] = pace[L] || BUILDS.map((b) => one(b, L, [monster(L)], WAITS).secs).reduce((a, x) => a + x, 0) / BUILDS.length);
  console.log('\nQuests: minutes, then pay per hour against hunting (experience, coins):');
  for (const q of QUESTS) {
    let secs = q.rooms * WALK, xp = q.xp, coin = q.coins;
    for (const [lv, named] of q.kills) { secs += secsAt(lv) * (named ? 3 : 1); xp += 10 * lv * (named ? 5 : 1); coin += 2 * lv * (named ? 5 : 1); }
    const s0 = secsAt(q.L), h = secs / 3600;
    console.log(`${q.name} (${q.L}): ${(secs / 60).toFixed(0)} min; ${q.xp} xp (${((100 * q.xp) / (850 * q.L)).toFixed(0)}% of a level), ${q.coins} bits; ${((100 * xp) / h / ((3600 / s0) * 10 * q.L)).toFixed(0)}%, ${((100 * coin) / h / ((3600 / s0) * 2 * q.L)).toFixed(0)}%`);
  }
}
