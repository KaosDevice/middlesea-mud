// Step 9, the old mines (draft): measures the monsters, darkness, the
// named war-leader and the quest rewards before anything is built. Every
// monster uses the existing level-and-kind rules.
// Usage: node sim/old-mines.js [fightsPerLine]
//
// Gear: "tuned" is what the tuning assumes; "geared" is all 9 bonus slots
// mastercrafted (sim/gear.js). "dark" is fighting without a light (-20%
// to hit, the user's pick).
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');
const { perKill } = require('./pace');

const N = Number(process.argv[2] || 600);
const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const BONUS = (T) => (T >= 35 ? 3 : T >= 20 ? 2 : T >= 10 ? 1 : 0);
const GEAR = {
  tuned: () => () => ({}),
  geared: (L) => (cls) => { const T = Math.floor(L / 5) * 5; return { weaponLevel: T, armour: R.CLASSES[cls].armour(T) + 5, gearStats: Math.floor((9 * BONUS(T)) / 3) }; },
};
function monster(level, kind = 'ordinary') {
  if (kind !== 'named') return R.monsterAtLevel(level, kind);
  const m = R.monsterAtLevel(level, 'ordinary');
  const hits = m.hits * 3;
  return { ...m, kind, hits, maxHits: hits, min: Math.floor(m.min * 1.5), max: Math.floor(m.max * 1.5) };
}
// [label, player level, monster level, kind, gear, dark]
const LINES = [
  ['giant tunnel rat (15) at 15', 15, 15, 'ordinary', 'tuned', false],
  ['giant tunnel rat (15) at 15, in the dark', 15, 15, 'ordinary', 'tuned', true],
  ['rock grub (16) at 16', 16, 16, 'ordinary', 'tuned', false],
  ['cave crawler (17) at 17', 17, 17, 'ordinary', 'tuned', false],
  ['gallery stalker (18) at 18, hunts', 18, 18, 'ordinary', 'tuned', false],
  ['gallery stalker (18) at 18, in the dark', 18, 18, 'ordinary', 'tuned', true],
  ['fungus shambler (20) at 20', 20, 20, 'ordinary', 'tuned', false],
  ['blind eel (21) at 21', 21, 21, 'ordinary', 'tuned', false],
  ['deep crawler (22) at 22, hunts', 22, 22, 'ordinary', 'tuned', false],
  ['beastman scout (23) at 23, hunts', 23, 23, 'ordinary', 'tuned', false],
  ['beastman raider (24) at 24, hunts', 24, 24, 'ordinary', 'tuned', false],
  ['beastman raider (24) at 24, in the dark', 24, 24, 'ordinary', 'tuned', true],
  ['beastman brute, tough (21) at 24', 24, 21, 'tough', 'tuned', false],
  ['beastman brute, tough (20) at 24', 24, 20, 'tough', 'tuned', false],
  ['war-leader, named (24) at 25, geared', 25, 24, 'named', 'geared', false],
  ['war-leader, named (22) at 25, geared', 25, 22, 'named', 'geared', false],
  ['war-leader, named (21) at 25, geared', 25, 21, 'named', 'geared', false],
  ['war-leader, named (21) at 25, tuned', 25, 21, 'named', 'tuned', false],
];

let seed = 25100;
console.log(`Old mines (draft): ${N} fights per class and line; full skill lists; buffs cast first.`);
console.log('Average win % over the 10 builds (lowest build), average rounds, Hits lost % in wins.\n');
for (const [label, pL, mL, kind, gear, dark] of LINES) {
  let tw = 0, tr = 0, tl = 0;
  let low = { win: 101, who: '' };
  for (const entry of CLASSES) {
    const [cls, god] = entry.split(':');
    const weapon = god && god !== 'praxas' ? 'mace' : undefined;
    const player = R.makePlayer(cls, pL, { weapon, ...GEAR[gear](pL)(cls) });
    const rng = makeRng(seed++);
    let w = 0, r = 0, l = 0;
    for (let i = 0; i < N; i++) {
      const res = fight(player, [monster(mL, kind)], rng, { precast: true, god, dark });
      if (res.won) { w++; r += res.rounds; l += res.lostPct; }
    }
    const win = (100 * w) / N;
    tw += win; tr += w ? r / w : 0; tl += w ? l / w : 0;
    if (win < low.win) low = { win, who: entry };
  }
  const n = CLASSES.length;
  console.log(`${label.padEnd(44)} ${(tw / n).toFixed(0).padStart(4)}% (${low.who.replace('holy warrior', 'hw')} ${low.win.toFixed(0)})  ${(tr / n).toFixed(1)} rounds  ${(tl / n).toFixed(0)}% lost`);
}

// ---------- Rewards ----------
const COLOUR = (pL, mL) => { const d = mL - pL; return d <= -5 ? 0.05 : d <= -3 ? 0.5 : d <= 2 ? 1 : d <= 4 ? 1.3 : 1.6; };
const killXp = (pL, mL, kind = 'ordinary') => Math.round(10 * mL * (kind === 'tough' ? 2 : kind === 'named' ? 5 : 1) * COLOUR(pL, mL));
const killCoins = (mL, animal) => (animal ? 0 : 2 * mL);
const WALK = 30;
// Draft rewards: dailies about hunting's rate plus coins; stories about
// 30% of a level, coins and a rare item. The adit is 2 rooms from West
// Square; Bogdan and the engineer both stand at the adit.
const QUESTS = [
  // Second draft: the dailies lowered (first draft 600 and 900 xp, 200 and
  // 300 bits, came to 149% and 182% of hunting: the adit is close).
  { name: 'Daily (Bogdan): Clear the Warrens (4 giant tunnel rats)', L: 16, kills: [[15, 4, true]], rooms: 10, xp: 200, coins: 150 },
  { name: 'Daily (engineer): Old Charges (bring 3 old charges)', L: 19, kills: [[18, 2, true]], rooms: 18, xp: 350, coins: 150 },
  { name: 'Story (engineer): The Drowned Gallery', L: 20, kills: [[21, 1, true]], rooms: 18, xp: 2700, coins: 900, item: 'rare gloves (+3 Dexterity)' },
  { name: 'Story (Bogdan): The Noises Below', L: 24, kills: [[23, 1, false], [21, 1, false, 'named']], rooms: 26, xp: 3800, coins: 1200, item: 'a rare ring (+3 Strength)' },
];
console.log('\nRewards (draft). Hunting = even kills back to back at that level (sim/pace.js).');
for (const q of QUESTS) {
  let secs = q.rooms * WALK;
  let xpK = 0, coinK = 0, n = 0;
  for (const [mL, count, animal, kind] of q.kills) {
    secs += count * perKill[mL] * (kind === 'named' ? 3 : 1);
    xpK += count * killXp(q.L, mL, kind);
    coinK += count * killCoins(mL, animal) * (kind === 'named' ? 5 : 1);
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
