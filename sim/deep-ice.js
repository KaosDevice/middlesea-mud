// The deep ice, levels 50 to 60 (design/archive/deep-ice-draft.md): measures its
// monsters, bands, named ones, the group fight, the gear and the level 55
// skills before anything is built.
// Usage: node sim/deep-ice.js [part ...] [fightsPerLine]
//   parts: pace lone bands tough named skills group (all if none given);
//   variants, gear, final (the fights as drafted) and quests run only when named
// The test characters and the group model are in sim/past-40.js.
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const ARGS = process.argv.slice(2);
const N = Number(ARGS.find((a) => /^\d+$/.test(a)) || 600);
const PARTS = ARGS.filter((a) => !/^\d+$/.test(a));
const on = (p) => !PARTS.length || PARTS.includes(p);
const { BUILDS, SHORT, SIGHT, WAITS, NEW55, player, monster, options, one, group, PAIRS, THREES, nextSeed } = require('./past-40')(N, 60600);
const all = (label, L, foes, how) => {
  const ws = BUILDS.map((b) => one(b, L, foes, how).win);
  console.log(label.padEnd(30) + (ws.reduce((a, x) => a + x, 0) / ws.length).toFixed(0).padStart(4) + '%  ' + ws.map((w) => w.toFixed(0).padStart(4)).join(''));
};
const head = () => console.log(' '.repeat(30) + ' avg  ' + BUILDS.map((b) => SHORT(b).replace(/(.).*:(..).*/, '$1:$2').slice(0, 4).padStart(4)).join(''));

if (on('pace')) {
  console.log('Pace and money (even fights, waits):');
  for (const L of [50, 52, 55, 58, 60]) {
    const rs = BUILDS.map((b) => one(b, L, [monster(L)], WAITS));
    const secs = rs.reduce((a, r) => a + r.secs, 0) / rs.length;
    const rounds = rs.reduce((a, r) => a + r.rounds, 0) / rs.length;
    console.log(`level ${L}: ${rounds.toFixed(0)} rounds, ${secs.toFixed(0)} s a kill, ${((3600 / secs) * 2 * L).toFixed(0)} bits an hour, ${((3600 / secs) * 10 * L).toFixed(0)} xp an hour`);
  }
}
if (on('lone')) {
  console.log('\nLone ordinary monsters at your level:'); head();
  for (const L of [51, 53, 55, 57, 59, 60]) { all(`level ${L}, waits`, L, [monster(L)], WAITS); all(`level ${L}, on sight`, L, [monster(L)], SIGHT); }
}
if (on('bands')) {
  console.log('\nBands, on sight (room level; members below it):'); head();
  for (const L of [53, 56, 59]) {
    for (const d of [7, 8]) all(`room ${L}: a pair, ${d} below`, L, [monster(L - d), monster(L - d)], SIGHT);
    for (const d of [12, 13, 14]) all(`room ${L}: three, ${d} below`, L, [1, 2, 3].map(() => monster(L - d)), SIGHT);
  }
}
if (on('tough')) {
  console.log('\nTough ones, waits:'); head();
  for (const [L, ds] of [[54, [5, 6, 7]], [58, [5, 6, 7]]]) for (const d of ds) all(`tough ${L - d} at ${L}`, L, [monster(L - d, 'tough')], WAITS);
}
if (on('named')) {
  console.log('\nNamed, alone, waits, at level 60:'); head();
  for (const m of [52, 53, 54, 55, 56]) all(`named ${m} at 60`, 60, [monster(m, 'named')], WAITS);
}
if (on('skills')) {
  console.log('\nEvery build, waits, even/+3/+5, without -> with its level 55 skill:');
  for (const b of BUILDS) {
    const c = (L, k) => [0, 3, 5].map((d) => one(b, L, [monster(L + d)], WAITS, k).win.toFixed(0)).join('/');
    const has = NEW55[b] || NEW55[b.split(':')[0]];
    console.log(SHORT(b).padEnd(14) + [55, 60].map((L) => c(L, 45) + (has ? ' -> ' + c(L, true) : '')).join('   |   '));
  }
}
if (on('group')) {
  console.log('\nThe group fight, all level 60 (avg, lowest team; players fallen a fight):');
  for (const [lv, h, d] of [[60, 5, 1.5], [60, 6, 1.5], [60, 7, 1.5]]) {
    const boss = monster(lv, 'named', h, d);
    const alone = BUILDS.map((b) => one(b, 60, [boss], WAITS).win);
    const out = [PAIRS, THREES].map((set) => {
      const rs = set.map((t) => ({ t, ...group(t, 60, boss) }));
      return `${(rs.reduce((a, r) => a + r.win, 0) / rs.length).toFixed(0)}% [${rs.map((r) => r.win.toFixed(0)).join(' ')}] ${(rs.reduce((a, r) => a + r.fallen, 0) / rs.length).toFixed(1)} fall`;
    });
    console.log(`level ${lv}, Hits x${h} (${boss.hits}), blows (${boss.min}-${boss.max}): alone ${(alone.reduce((a, x) => a + x, 0) / 10).toFixed(0)}% (best ${Math.max(...alone).toFixed(0)})  two ${out[0]}  three ${out[1]}`);
  }
}
if (PARTS.includes('variants')) {
  console.log('\nVariants: even/+3/+5 at 55 | 60, then a pair 7 below, three 12 below, on sight at 56 | 59:');
  const V = {
    warrior: [['none', {}], ['second wind 25%', { secondWind: 0.25 }], ['33%', { secondWind: 0.33 }]],
    rogue: [['none', {}], ['vanish, takes the round', { vanish: true }], ['vanish, free', { vanish: true, vanishFree: true }]],
    scout: [['none', {}], ['steady +3', { steady: 3 }], ['steady +2', { steady: 2 }], ['steady +4', { steady: 4 }]],
    mage: [['none', {}], ['chain at one foe only', { chain: true }], ['chain at several too', { chain: true, chainMany: true }], ['same, others take all', { chain: true, chainMany: true, chainShare: 1 }], ['same, others x1.5', { chain: true, chainMany: true, chainShare: 1.5 }]],
    'priest:krakatal': [['none', {}], ['forgefire, the round', { forgefire: true }], ['forgefire, free', { forgefire: true, giftFree: true }]],
    'priest:praxas': [['none', {}], ['verdict 25%, the round', { verdict: 0.25 }], ['verdict 25%, free', { verdict: 0.25, giftFree: true }], ['verdict 50%, free', { verdict: 0.5, giftFree: true }]],
    'priest:ilomadar': [['none', {}], ['bear alone: 15 back, free', { bear: 15, giftFree: true }], ['bear alone: 30 back, free', { bear: 30, giftFree: true }]],
    'holy warrior:praxas': [['none', {}], ['oath x2, keep 4 Power', { oath: 2 }], ['oath x2, keep 0', { oath: 2, oathKeep: 0 }], ['oath x3', { oath: 3 }]],
    'holy warrior:krakatal': [['none', {}], ['oath x2, keep 4 Power', { oath: 2 }]],
  };
  for (const [b, vs] of Object.entries(V)) for (const [name, v] of vs) {
    const keep = NEW55[b]; NEW55[b] = () => v;
    const c = (L, foes, how) => one(b, L, foes, how).win.toFixed(0);
    console.log(`${SHORT(b)} ${name}`.padEnd(40) + [55, 60].map((L) => [0, 3, 5].map((d) => c(L, [monster(L + d)], WAITS)).join('/')).join(' | ') + '    '
      + [56, 59].map((L) => [c(L, [monster(L - 7), monster(L - 7)], SIGHT), c(L, [1, 2, 3].map(() => monster(L - 12)), SIGHT)].join(', ')).join(' | '));
    if (keep) NEW55[b] = keep; else delete NEW55[b];
  }
}
if (PARTS.includes('gear')) {
  console.log('\nGear at 55 and 60, even / +3, average of the builds (lowest):');
  for (const [name, per, n, extra] of [['tuning assumes', 0, 0, 0], ['shop only', 0, 0, 0], ['6 mastercrafted at +4', 4, 6, 3], ['6 mastercrafted at +5', 5, 6, 3], ['9 mastercrafted at +4', 4, 9, 5], ['9 mastercrafted at +5', 5, 9, 5]]) {
    console.log(name.padEnd(24) + [55, 60].map((L) => [0, 3].map((d) => {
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
if (PARTS.includes('final')) { // the fights as drafted
  console.log('\nAs drafted:'); head();
  for (const [L, d] of [[53, 8], [56, 8], [59, 8]]) all(`room ${L}: a pair, ${d} below`, L, [monster(L - d), monster(L - d)], SIGHT);
  for (const [L, d] of [[55, 13], [58, 13]]) all(`room ${L}: three, ${d} below`, L, [1, 2, 3].map(() => monster(L - d)), SIGHT);
  all('tough 48 at 54', 54, [monster(48, 'tough')], WAITS);
  all('tough 52 at 57', 57, [monster(52, 'tough')], WAITS);
  all('named 54 at 60', 60, [monster(54, 'named')], WAITS);
  for (const L of [54, 58, 59]) console.log(`mage, level ${L}, a foe weak to lightning: ${one('mage', L, [monster(L)], { ...WAITS, shock: 2 }).win.toFixed(0)}% (+3: ${one('mage', L, [monster(L + 3)], { ...WAITS, shock: 2 }).win.toFixed(0)}%, +5: ${one('mage', L, [monster(L + 5)], { ...WAITS, shock: 2 }).win.toFixed(0)}%)`);
  const boss = monster(60, 'named', 6, 1.5);
  for (const t of [...PAIRS, ...THREES]) { const g = group(t, 60, boss); console.log('  boss: ' + t.map(SHORT).join(' + ').padEnd(36) + g.win.toFixed(0) + '%, ' + g.fallen.toFixed(1) + ' fall'); }
}
const WALK = 30;
const QUESTS = [
  { name: 'Daily: Cut the Traces', L: 53, kills: [[53]], rooms: 6, xp: 2250, coins: 40 },
  { name: 'Daily: The Choir', L: 57, kills: [[57]], rooms: 2, xp: 2400, coins: 20 },
  { name: 'Story: The Walkers', L: 56, kills: [[56]], rooms: 18, xp: 14300, coins: 2400 },
  { name: 'Story: The Long Song', L: 59, kills: [[57], [54, true], [59]], rooms: 18, xp: 15000, coins: 2600 },
];
if (PARTS.includes('quests')) { // reckoned as in sim/northern-sea.js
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
