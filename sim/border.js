// The Empire's border, levels 80 to 90 (design/archive/border-draft.md): measures
// its monsters, bands, named ones, the two group fights, the gear and the level
// 85 skills before anything is built.
// Usage: node sim/border.js [part ...] [fightsPerLine]
//   parts: pace lone bands tough named skills variants gear boss final quests
// The test characters and the group model are in sim/past-40.js.
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const ARGS = process.argv.slice(2);
const N = Number(ARGS.find((a) => /^\d+$/.test(a)) || 600);
const PARTS = ARGS.filter((a) => !/^\d+$/.test(a));
const on = (p) => PARTS.includes(p);
const { BUILDS, SHORT, SIGHT, WAITS, NEW85, player, monster, options, one, group, PAIRS, THREES, nextSeed } = require('./past-40')(N, 90900);
const all = (label, L, foes, how) => {
  const ws = BUILDS.map((b) => one(b, L, foes, how).win);
  console.log(label.padEnd(30) + (ws.reduce((a, x) => a + x, 0) / ws.length).toFixed(0).padStart(4) + '%  ' + ws.map((w) => w.toFixed(0).padStart(4)).join(''));
};
const head = () => console.log(' '.repeat(30) + ' avg  ' + BUILDS.map((b) => SHORT(b).replace(/(.).*:(..).*/, '$1:$2').slice(0, 4).padStart(4)).join(''));
const times = (n, f) => Array.from({ length: n }, f);

if (on('pace')) {
  console.log('Pace and money (even fights, waits):');
  for (const L of [80, 82, 85, 88, 90]) {
    const rs = BUILDS.map((b) => one(b, L, [monster(L)], WAITS));
    const secs = rs.reduce((a, r) => a + r.secs, 0) / rs.length;
    console.log(`level ${L}: ${(rs.reduce((a, r) => a + r.rounds, 0) / rs.length).toFixed(0)} rounds, ${secs.toFixed(0)} s a kill, ${((3600 / secs) * 2 * L).toFixed(0)} bits an hour, ${((3600 / secs) * 10 * L).toFixed(0)} xp an hour`);
  }
}
if (on('lone')) {
  console.log('\nLone ordinary monsters at your level:'); head();
  for (const L of [81, 83, 85, 87, 89, 90]) { all(`level ${L}, waits`, L, [monster(L)], WAITS); all(`level ${L}, on sight`, L, [monster(L)], SIGHT); }
}
if (on('bands')) {
  console.log('\nBands, on sight (room level; members below it):'); head();
  for (const L of [83, 86, 89]) {
    for (const d of [9, 10, 11]) all(`room ${L}: a pair, ${d} below`, L, times(2, () => monster(L - d)), SIGHT);
    for (const d of [14, 15, 16]) all(`room ${L}: three, ${d} below`, L, times(3, () => monster(L - d)), SIGHT);
  }
}
if (on('tough')) {
  console.log('\nTough ones, waits:'); head();
  for (const L of [84, 87]) for (const d of [5, 6, 7, 8]) all(`tough ${L - d} at ${L}`, L, [monster(L - d, 'tough')], WAITS);
}
if (on('named')) {
  console.log('\nNamed, alone, waits, at level 90:'); head();
  for (const m of [80, 81, 82, 83]) all(`named ${m} at 90`, 90, [monster(m, 'named')], WAITS);
}
const row = (b, L, k) => [0, 3, 5].map((d) => one(b, L, [monster(L + d)], WAITS, k).win.toFixed(0)).join('/');
if (on('skills')) {
  console.log('\nEvery build, waits, even/+3/+5, without -> with its level 85 skill, at 85 | 90:');
  for (const b of BUILDS) console.log(SHORT(b).padEnd(14) + [85, 90].map((L) => row(b, L, 75) + ' -> ' + row(b, L, true)).join('   |   '));
}
if (on('variants')) {
  console.log('\nVariants: even/+3/+5 at 85 | 90, then a pair 9 below, three 14 below, on sight at 86 | 89:');
  const none = ['none', {}];
  const V = {
    warrior: [none, ['rhythm 20', { rhythm: 20 }], ['rhythm 30', { rhythm: 30 }], ['rhythm 40', { rhythm: 40 }]],
    rogue: [none, ['venom 8 rounds', { blackVenom: { rounds: 8, save: 0 } }], ['8 rounds, save -10', { blackVenom: { rounds: 8, save: 10 } }], ['8 rounds, save -20', { blackVenom: { rounds: 8, save: 20 } }],
      ['as approved, spreads', { blackVenom: { rounds: 8, save: 10, spread: true } }], ['as approved, x1.5 damage', { blackVenom: { rounds: 8, save: 10, mult: 1.5 } }], ['as approved, x2 damage', { blackVenom: { rounds: 8, save: 10, mult: 2 } }],
      ['spreads, x1.5 damage', { blackVenom: { rounds: 8, save: 10, mult: 1.5, spread: true } }]],
    scout: [none, ['volley at 2+', { volley: true }], ['volley at 3 only', { volley: true, volleyMin: 3 }], ['volley +15 to hit, at 2+', { volley: true, volleyMod: 15 }], ['volley +15, at 3 only', { volley: true, volleyMod: 15, volleyMin: 3 }], ['volley x1.5, at 2+', { volley: true, volleyMult: 1.5 }], ['volley x1.5, at 3 only', { volley: true, volleyMult: 1.5, volleyMin: 3 }]],
    mage: [none, ['quicken, instant', { quicken: 'instant' }], ['quicken, and no round', { quicken: 'free' }]],
    'priest:ilomadar': [none, ['sanctuary at 50%', { sanct: 2 }], ['sanctuary at 35%', { sanct: 2, sanctAt: 0.35 }], ['3 rounds at 50%', { sanct: 3 }]],
    'priest:praxas': [none, ['sanctuary at 50%', { sanct: 2 }]],
    'holy warrior:ilomadar': [none, ['unshaken 15', { unshaken: 15 }], ['unshaken 25', { unshaken: 25 }]],
    'holy warrior:praxas': [none, ['unshaken 15', { unshaken: 15 }]],
  };
  const only = ARGS.find((a) => a.startsWith('--class='));
  for (const [b, vs] of Object.entries(V).filter(([b]) => !only || b.startsWith(only.slice(8)))) for (const [name, v] of vs) {
    const keep = NEW85[b]; NEW85[b] = () => v;
    const c = (L, foes) => one(b, L, foes, SIGHT).win.toFixed(0);
    console.log(`${SHORT(b)} ${name}`.padEnd(36) + [85, 90].map((L) => row(b, L, true)).join(' | ') + '    '
      + [86, 89].map((L) => [c(L, times(2, () => monster(L - 9))), c(L, times(3, () => monster(L - 14)))].join(', ')).join(' | '));
    if (keep) NEW85[b] = keep; else delete NEW85[b];
  }
}
if (on('gear')) {
  console.log('\nGear at 85 and 90, even / +3, average of the builds (lowest):');
  for (const [name, per, n, extra] of [['tuning assumes', 0, 0, 0], ['shop only', 0, 0, 0], ['6 mastercrafted at +7', 7, 6, 3], ['6 mastercrafted at +8', 8, 6, 3], ['9 mastercrafted at +8', 8, 9, 5]]) {
    console.log(name.padEnd(24) + [85, 90].map((L) => [0, 3].map((d) => {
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
  // Each warlord fresh, and with a quarter or a third of its Hits gone
  // (decision 1: the other warlord's death weakens it). Both are drafted at 90.
  console.log('\nThe two group fights, all level 90 (Hits fresh, a quarter less, a third less):');
  for (const lv of [88, 90]) {
    const boss = monster(lv, 'named', 6, 1.5);
    const cut = [1, 3 / 4, 2 / 3].map((x) => ({ ...boss, hits: Math.floor(boss.hits * x), maxHits: Math.floor(boss.hits * x) }));
    console.log(`level ${lv}: Hits ${cut.map((m) => m.hits).join(', ')}, blows ${boss.min}-${boss.max}: alone ${cut.map((m) => BUILDS.map((b) => one(b, 90, [m], WAITS).win.toFixed(0)).join(' ')).join(' | ')}`);
    for (const t of [...PAIRS, ...THREES]) console.log('  ' + t.map(SHORT).join(' + ').padEnd(40) + cut.map((m) => group(t, 90, m).win.toFixed(0).padStart(4) + '%').join(''));
  }
}
if (on('final')) { // the fights as drafted
  console.log('\nAs drafted:'); head();
  for (const L of [84, 87, 89]) all(`room ${L}: a pair, 9 below`, L, times(2, () => monster(L - 9)), SIGHT);
  for (const L of [86, 88]) all(`room ${L}: three, 14 below`, L, times(3, () => monster(L - 14)), SIGHT);
  all('tough 78 at 84', 84, [monster(78, 'tough')], WAITS);
  all('tough 82 at 88', 88, [monster(82, 'tough')], WAITS);
  all('named 83 at 87', 87, [monster(83, 'named')], WAITS);
  all('named 83 at 90', 90, [monster(83, 'named')], WAITS);
}
const WALK = 30;
const QUESTS = [
  { name: 'Daily: Off My Rice', L: 82, kills: [[82]], rooms: 6, xp: 3500, coins: 50 },
  { name: 'Daily: The Night Round', L: 86, kills: [[86]], rooms: 6, xp: 3650, coins: 50 },
  { name: 'Story: Nobody Rode Out', L: 85, kills: [[84], [85], [86]], rooms: 14, xp: 21700, coins: 3800 },
  { name: 'Story: Two Tents', L: 88, kills: [[87], [82], [83, true]], rooms: 14, xp: 22400, coins: 3900 },
  { name: 'Story: All Is Well', L: 89, kills: [[85], [86], [88]], rooms: 16, xp: 22700, coins: 4000 },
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
