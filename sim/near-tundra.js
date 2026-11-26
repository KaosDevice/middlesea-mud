// Step 9, the near tundra (draft): measures its monsters and quest
// rewards before anything is built. Every monster uses the existing
// level-and-kind rules. Usage: node sim/near-tundra.js [fightsPerLine]
//
// Fights: every class build (full skill lists, buffs cast first). "Tuned"
// is the gear the tuning assumes; "shop" is shop gear only (no bonuses);
// "geared" is all 9 bonus slots in mastercrafted gear (sim/gear.js).
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');
const { perKill } = require('./pace');

const N = Number(process.argv[2] || 800);
const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const BONUS = (T) => (T >= 35 ? 3 : T >= 20 ? 2 : T >= 10 ? 1 : 0);
const GEAR = {
  tuned: () => () => ({}),
  shop: (L) => (cls) => { const T = Math.floor(L / 5) * 5; return { weaponLevel: T, armour: R.CLASSES[cls].armour(T), gearStats: 0 }; },
  geared: (L) => (cls) => { const T = Math.floor(L / 5) * 5; return { weaponLevel: T, armour: R.CLASSES[cls].armour(T) + 5, gearStats: Math.floor((9 * BONUS(T)) / 3) }; },
};
function monster(level, kind = 'ordinary') {
  if (kind !== 'named') return R.monsterAtLevel(level, kind);
  const m = R.monsterAtLevel(level, 'ordinary');
  const hits = m.hits * 3;
  return { ...m, kind, hits, maxHits: hits, min: Math.floor(m.min * 1.5), max: Math.floor(m.max * 1.5) };
}
// [label, player level, monster level, kind, count, gear]
const LINES = [
  ['white wolf (10), hunts on sight', 11, 10, 'ordinary', 1, 'tuned'],
  ['great burrower (11)', 11, 11, 'ordinary', 1, 'tuned'],
  ['musk ox (12)', 12, 12, 'ordinary', 1, 'tuned'],
  ['cultist scout (12), hunts on sight', 12, 12, 'ordinary', 1, 'tuned'],
  ['blood-cultist (13)', 13, 13, 'ordinary', 1, 'tuned'],
  ['frost-web spider (14)', 14, 14, 'ordinary', 1, 'tuned'],
  ['cult priest (13), Kesh\'s story', 13, 13, 'ordinary', 1, 'tuned'],
  ['tundra bear, tough (11) at 13', 13, 11, 'tough', 1, 'tuned'],
  ['tundra bear, tough (11) at 15', 15, 11, 'tough', 1, 'tuned'],
  ['tundra bear, tough (10) at 13', 13, 10, 'tough', 1, 'tuned'],
  ['tundra bear, tough (10) at 15', 15, 10, 'tough', 1, 'tuned'],
  ['white wolf (10) at 11, shop gear', 11, 10, 'ordinary', 1, 'shop'],
  ['blood-cultist (13) at 13, shop gear', 13, 13, 'ordinary', 1, 'shop'],
  ['mastodon, named (15) at 15, tuned', 15, 15, 'named', 1, 'tuned'],
  ['mastodon, named (15) at 15, geared', 15, 15, 'named', 1, 'geared'],
  ['mastodon, named (13) at 15, tuned', 15, 13, 'named', 1, 'tuned'],
  ['mastodon, named (13) at 15, geared', 15, 13, 'named', 1, 'geared'],
  ['mastodon, named (12) at 15, geared', 15, 12, 'named', 1, 'geared'],
];

let seed = 13100;
console.log(`Near tundra (draft): ${N} fights per class and line; full skill lists; buffs cast first.`);
console.log('Average win % over the 10 builds (lowest build), average rounds, Hits lost % in wins.\n');
for (const [label, pL, mL, kind, count, gear] of LINES) {
  let tw = 0, tr = 0, tl = 0;
  let low = { win: 101, who: '' };
  for (const entry of CLASSES) {
    const [cls, god] = entry.split(':');
    const weapon = god && god !== 'praxas' ? 'mace' : undefined;
    const player = R.makePlayer(cls, pL, { weapon, ...GEAR[gear](pL)(cls) });
    const rng = makeRng(seed++);
    let w = 0, r = 0, l = 0;
    for (let i = 0; i < N; i++) {
      const res = fight(player, Array.from({ length: count }, () => monster(mL, kind)), rng, { precast: true, god });
      if (res.won) { w++; r += res.rounds; l += res.lostPct; }
    }
    const win = (100 * w) / N;
    tw += win; tr += w ? r / w : 0; tl += w ? l / w : 0;
    if (win < low.win) low = { win, who: entry };
  }
  const n = CLASSES.length;
  console.log(`${label.padEnd(40)} ${(tw / n).toFixed(0).padStart(4)}% (${low.who.replace('holy warrior', 'hw')} ${low.win.toFixed(0)})  ${(tr / n).toFixed(1)} rounds  ${(tl / n).toFixed(0)}% lost`);
}

// ---------- Rewards ----------
const COLOUR = (pL, mL) => { const d = mL - pL; return d <= -5 ? 0.05 : d <= -3 ? 0.5 : d <= 2 ? 1 : d <= 4 ? 1.3 : 1.6; };
const killXp = (pL, mL, kind = 'ordinary') => Math.round(10 * mL * (kind === 'tough' ? 2 : kind === 'named' ? 5 : 1) * COLOUR(pL, mL));
const killCoins = (mL, animal) => (animal ? 0 : 2 * mL);
const WALK = 30;
// Draft rewards. Hunts: about hunting's rate plus coins (as the western
// road's patrols). The story: about 30% of a level, coins and a rare item.
// Second draft: hunts raised from 250 and 300 xp (110 and 120 bits) after
// the first run gave 76% and 89% of hunting; the cult priest is level 13
// (at 14 it was 74%).
const QUESTS = [
  // Urza's hunts start and end at the Butts Yard in the city: 8 rooms and
  // the journey each way (counted as 20 rooms of walking).
  { name: 'Hunt 1: Wolves on the Ridge (2 white wolves)', L: 11, kills: [[10, 2, true]], rooms: 24, xp: 400, coins: 120 },
  { name: 'Hunt 2: Hides for the Winter (3 musk ox hides, about 5 oxen)', L: 12, kills: [[12, 5, true]], rooms: 24, xp: 450, coins: 200 },
  // Kesh's story: from the winter camp and back; the two tasks counted as
  // fought (a blood-cultist and the cult priest).
  { name: 'Story: The Stolen Post', L: 13, kills: [[13, 1, false], [13, 1, false]], rooms: 14, xp: 1200, coins: 600, item: 'a rare charm (+2 Health)' },
];
console.log('\nRewards (draft). Hunting = even kills back to back at that level (sim/pace.js).');
for (const q of QUESTS) {
  let secs = q.rooms * WALK;
  let xpK = 0, coinK = 0, n = 0;
  for (const [mL, count, animal, kind] of q.kills) {
    secs += count * perKill[mL];
    xpK += count * killXp(q.L, mL, kind);
    coinK += count * killCoins(mL, animal);
    n += count;
  }
  const hours = secs / 3600;
  const huntXp = (3600 / perKill[q.L]) * killXp(q.L, q.L);
  const huntCoin = (3600 / perKill[q.L]) * killCoins(q.L, false);
  const toNext = 10 * q.L * (5 + 2 * q.L);
  console.log(`\n${q.name} (level ${q.L}): ${n} kills, about ${Math.round(secs / 60)} minutes.`);
  console.log(`  Kills: ${xpK} xp, ${coinK} bits. Reward: ${q.xp} xp (${Math.round((100 * q.xp) / toNext)}% of a level), ${q.coins} bits${q.item ? `, ${q.item}` : ''}.`);
  console.log(`  Per hour: ${Math.round((xpK + q.xp) / hours)} xp, ${Math.round((coinK + q.coins) / hours)} bits; hunting ${Math.round(huntXp)} xp, ${Math.round(huntCoin)} bits (${Math.round((100 * (xpK + q.xp) / hours) / huntXp)}% and ${Math.round((100 * (coinK + q.coins) / hours) / huntCoin)}%).`);
}
