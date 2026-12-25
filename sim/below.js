// Below the engine, levels 60 to 70 (design/archive/below-draft.md): measures its
// monsters, bands, named ones, the group fight, the gear and the level 65
// skills before anything is built.
// Usage: node sim/below.js [part ...] [fightsPerLine]
//   parts: pace lone bands tough named skills variants gear boss final quests
// The test characters and the group model are in sim/past-40.js.
const R = require('./rules');
const CR = require('../server/combat-rules');
const { makeRng, fight } = require('./fight-skills');

const ARGS = process.argv.slice(2);
const N = Number(ARGS.find((a) => /^\d+$/.test(a)) || 600);
const PARTS = ARGS.filter((a) => !/^\d+$/.test(a));
const on = (p) => PARTS.includes(p);
const { BUILDS, SHORT, SIGHT, WAITS, NEW65, player, monster, options, one, group, PAIRS, THREES, nextSeed } = require('./past-40')(N, 70700);
const all = (label, L, foes, how) => {
  const ws = BUILDS.map((b) => one(b, L, foes, how).win);
  console.log(label.padEnd(30) + (ws.reduce((a, x) => a + x, 0) / ws.length).toFixed(0).padStart(4) + '%  ' + ws.map((w) => w.toFixed(0).padStart(4)).join(''));
};
const head = () => console.log(' '.repeat(30) + ' avg  ' + BUILDS.map((b) => SHORT(b).replace(/(.).*:(..).*/, '$1:$2').slice(0, 4).padStart(4)).join(''));

if (on('pace')) {
  console.log('Pace and money (even fights, waits):');
  for (const L of [60, 62, 65, 68, 70]) {
    const rs = BUILDS.map((b) => one(b, L, [monster(L)], WAITS));
    const secs = rs.reduce((a, r) => a + r.secs, 0) / rs.length;
    console.log(`level ${L}: ${(rs.reduce((a, r) => a + r.rounds, 0) / rs.length).toFixed(0)} rounds, ${secs.toFixed(0)} s a kill, ${((3600 / secs) * 2 * L).toFixed(0)} bits an hour, ${((3600 / secs) * 10 * L).toFixed(0)} xp an hour`);
  }
}
if (on('lone')) {
  console.log('\nLone ordinary monsters at your level:'); head();
  for (const L of [61, 63, 65, 67, 69, 70]) { all(`level ${L}, waits`, L, [monster(L)], WAITS); all(`level ${L}, on sight`, L, [monster(L)], SIGHT); }
}
if (on('bands')) {
  console.log('\nBands, on sight (room level; members below it):'); head();
  for (const L of [63, 66, 69]) {
    for (const d of [8, 9, 10]) all(`room ${L}: a pair, ${d} below`, L, [monster(L - d), monster(L - d)], SIGHT);
    for (const d of [13, 14, 15]) all(`room ${L}: three, ${d} below`, L, [1, 2, 3].map(() => monster(L - d)), SIGHT);
  }
}
if (on('tough')) {
  console.log('\nTough ones, waits:'); head();
  for (const [L, ds] of [[64, [5, 6, 7]], [67, [5, 6, 7]]]) for (const d of ds) all(`tough ${L - d} at ${L}`, L, [monster(L - d, 'tough')], WAITS);
}
if (on('named')) {
  console.log('\nNamed, alone, waits, at level 70:'); head();
  for (const m of [61, 62, 63, 64]) all(`named ${m} at 70`, 70, [monster(m, 'named')], WAITS);
}
if (on('skills')) {
  console.log('\nEvery build, waits, even/+3/+5, without -> with its level 65 skill:');
  for (const b of BUILDS) {
    const c = (L, k) => [0, 3, 5].map((d) => one(b, L, [monster(L + d)], WAITS, k).win.toFixed(0)).join('/');
    const has = NEW65[b] || NEW65[b.split(':')[0]];
    console.log(SHORT(b).padEnd(14) + [65, 70].map((L) => c(L, 55) + (has ? ' -> ' + c(L, true) : '')).join('   |   '));
  }
}
if (on('variants')) {
  console.log('\nVariants: even/+3/+5 at 65 | 70, then a pair 8 below, three 13 below, on sight at 66 | 69:');
  const save = (L, d) => CR.monsterSave(L + d, L);
  const V = {
    warrior: [['none', () => ({})], ['wall 3, 4 rounds', () => ({ wall: 3 })], ['wall 5, 4 rounds', () => ({ wall: 5 })]],
    rogue: [['none', () => ({})], ['slow, rest of fight', (t, L, d) => ({ ham: 99, hamSave: save(L, d) })], ['slow, 1 try', (t, L, d) => ({ ham: 99, hamSave: save(L, d), hamTries: 1 })], ['slow 6 rounds, 1 try', (t, L, d) => ({ ham: 6, hamSave: save(L, d), hamTries: 1 })], ['slow 4 rounds, 1 try', (t, L, d) => ({ ham: 4, hamSave: save(L, d), hamTries: 1 })]],
    scout: [['none', () => ({})], ['snare 2', (t, L, d) => ({ snare: 2, snareSave: save(L, d) })], ['snare 3', (t, L, d) => ({ snare: 3, snareSave: save(L, d) })], ['snare 2, also on sight', (t, L, d) => ({ snare: 2, snareSave: save(L, d), snareAlways: true })]].concat([2, 3].map((n) => [`snare ${n}, on sight, every foe`, (t, L, d) => ({ snare: n, snareSave: save(L, d), snareAlways: true, snareAll: true })])),
    mage: [['none', () => ({})], ['ward L/2, takes the round', (t, L) => ({ ward: Math.floor(L / 2) })], ['ward L/2, free', (t, L) => ({ ward: Math.floor(L / 2), wardFree: true })], ['ward L/2, free, once', (t, L) => ({ ward: Math.floor(L / 2), wardFree: true, wardMax: 1 })], ['ward L/2, free, twice', (t, L) => ({ ward: Math.floor(L / 2), wardFree: true, wardMax: 2 })], ['ward L, takes the round', (t, L) => ({ ward: L })]],
    'holy warrior:krakatal': [['none', () => ({})], ['forgefire free', () => ({ forgefire: true, giftFree: true })]],
    'holy warrior:praxas': [['none', () => ({})], ['verdict free', () => ({ verdict: 0.25, giftFree: true })], ['verdict 50% free', () => ({ verdict: 0.5, giftFree: true })]],
  };
  for (const [b, vs] of Object.entries(V)) for (const [name, v] of vs) {
    const keep = NEW65[b]; NEW65[b] = v;
    const c = (L, foes, how) => one(b, L, foes, how).win.toFixed(0);
    console.log(`${SHORT(b)} ${name}`.padEnd(40) + [65, 70].map((L) => [0, 3, 5].map((d) => c(L, [monster(L + d)], WAITS)).join('/')).join(' | ') + '    '
      + [66, 69].map((L) => [c(L, [monster(L - 8), monster(L - 8)], SIGHT), c(L, [1, 2, 3].map(() => monster(L - 13)), SIGHT)].join(', ')).join(' | '));
    if (keep) NEW65[b] = keep; else delete NEW65[b];
  }
}
if (on('gear')) {
  console.log('\nGear at 65 and 70, even / +3, average of the builds (lowest):');
  for (const [name, per, n, extra] of [['tuning assumes', 0, 0, 0], ['shop only', 0, 0, 0], ['6 mastercrafted at +5', 5, 6, 3], ['6 mastercrafted at +6', 6, 6, 3], ['9 mastercrafted at +5', 5, 9, 5], ['9 mastercrafted at +6', 6, 9, 5]]) {
    console.log(name.padEnd(24) + [65, 70].map((L) => [0, 3].map((d) => {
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
  console.log('\nThe group fight, all level 70:');
  for (const h of [6, 7]) {
    const boss = monster(70, 'named', h, 1.5);
    console.log(`Hits ${boss.hits}, blows ${boss.min}-${boss.max}: alone ${BUILDS.map((b) => one(b, 70, [boss], WAITS).win.toFixed(0)).join(' ')}`);
    for (const t of [...PAIRS, ...THREES]) { const g = group(t, 70, boss); console.log('  ' + t.map(SHORT).join(' + ').padEnd(40) + g.win.toFixed(0) + '%, ' + g.fallen.toFixed(1) + ' fall'); }
  }
}
if (on('final')) { // the fights as drafted
  console.log('\nAs drafted:'); head();
  for (const L of [63, 66, 69]) all(`room ${L}: a pair, 9 below`, L, [monster(L - 9), monster(L - 9)], SIGHT);
  for (const L of [65, 68]) all(`room ${L}: three, 14 below`, L, [1, 2, 3].map(() => monster(L - 14)), SIGHT);
  all('tough 58 at 64', 64, [monster(58, 'tough')], WAITS);
  all('tough 61 at 67', 67, [monster(61, 'tough')], WAITS);
  all('named 63 at 70', 70, [monster(63, 'named')], WAITS);
  all('named 64 at 70', 70, [monster(64, 'named')], WAITS);
}
const WALK = 30;
const QUESTS = [
  { name: 'Daily: Back to Bed', L: 63, kills: [[63]], rooms: 8, xp: 2700, coins: 60 },
  { name: 'Daily: Rest, Bosun', L: 69, kills: [[69]], rooms: 16, xp: 2950, coins: 140 },
  { name: 'Story: The Shut Door', L: 66, kills: [[61], [66]], rooms: 14, xp: 16800, coins: 2900 },
  { name: 'Story: What They Dig', L: 69, kills: [[66], [63, true], [69]], rooms: 16, xp: 17600, coins: 3100 },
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
