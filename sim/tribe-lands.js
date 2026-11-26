// Step 9, the tribe lands (draft): measures the monsters, the named
// blood-cult warlord, barter (trade goods per hour) and the quest rewards
// before anything is built. Every monster uses the existing
// level-and-kind rules.
// Usage: node sim/tribe-lands.js [fightsPerLine]
//
// Gear: "tuned" is what the tuning assumes; "geared" is all 9 bonus slots
// mastercrafted (sim/gear.js), as in sim/old-mines.js.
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
// [label, player level, monster level, kind, gear]
const LINES = [
  ['tusked walrus (20) at 20', 20, 20, 'ordinary', 'tuned'],
  ['great elk (21) at 21', 21, 21, 'ordinary', 'tuned'],
  ['frost wolf (22) at 22, on sight', 22, 22, 'ordinary', 'tuned'],
  ['frost spider (23) at 23', 23, 23, 'ordinary', 'tuned'],
  ['cave bear (24) at 24, on sight', 24, 24, 'ordinary', 'tuned'],
  ['woolly rhinoceros (25) at 25', 25, 25, 'ordinary', 'tuned'],
  ['old mammoth, tough (24) at 26', 26, 24, 'tough', 'tuned'],
  ['old mammoth, tough (23) at 26', 26, 23, 'tough', 'tuned'],
  ['old mammoth, tough (22) at 26', 26, 22, 'tough', 'tuned'],
  ['blood-cult raider (26) at 26', 26, 26, 'ordinary', 'tuned'],
  ['cult hunter (27) at 27, on sight', 27, 27, 'ordinary', 'tuned'],
  ['bonecaller (28) at 28, on sight', 28, 28, 'ordinary', 'tuned'],
  ['tundra troll (29) at 29', 29, 29, 'ordinary', 'tuned'],
  ['tundra troll (28) at 28', 28, 28, 'ordinary', 'tuned'],
  ['tundra troll (30) at 30', 30, 30, 'ordinary', 'tuned'],
  ['warlord, named (28) at 30, geared', 30, 28, 'named', 'geared'],
  ['warlord, named (27) at 30, geared', 30, 27, 'named', 'geared'],
  ['warlord, named (26) at 30, geared', 30, 26, 'named', 'geared'],
  ['warlord, named (25) at 30, geared', 30, 25, 'named', 'geared'],
  ['warlord, named (26) at 30, tuned', 30, 26, 'named', 'tuned'],
];

let seed = 30100;
console.log(`Tribe lands (draft): ${N} fights per class and line; full skill lists; buffs cast first.`);
console.log('Average win % over the 10 builds (lowest build), average rounds, Hits lost % in wins.\n');
for (const [label, pL, mL, kind, gear] of LINES) {
  let tw = 0, tr = 0, tl = 0;
  let low = { win: 101, who: '' };
  for (const entry of CLASSES) {
    const [cls, god] = entry.split(':');
    const weapon = god && god !== 'praxas' ? 'mace' : undefined;
    const player = R.makePlayer(cls, pL, { weapon, ...GEAR[gear](pL)(cls) });
    const rng = makeRng(seed++);
    let w = 0, r = 0, l = 0;
    for (let i = 0; i < N; i++) {
      const res = fight(player, [monster(mL, kind)], rng, { precast: true, god });
      if (res.won) { w++; r += res.rounds; l += res.lostPct; }
    }
    const win = (100 * w) / N;
    tw += win; tr += w ? r / w : 0; tl += w ? l / w : 0;
    if (win < low.win) low = { win, who: entry };
  }
  const n = CLASSES.length;
  console.log(`${label.padEnd(40)} ${(tw / n).toFixed(0).padStart(4)}% (${low.who.replace('holy warrior', 'hw')} ${low.win.toFixed(0)})  ${(tr / n).toFixed(1)} rounds  ${(tl / n).toFixed(0)}% lost`);
}

// ---------- Barter ----------
// Trade goods (hides, pelts, tusks) drop from the region's animals; the
// camp trader takes them instead of coins. Spiders drop nothing; the
// tough mammoth always drops a tusk. A main piece (weapon or chest) is
// priced at about an hour of hunting, as the city shops are.
console.log('\nBarter: trade goods per hour of hunting (even kills back to back, sim/pace.js).');
for (const chance of [0.4, 0.5, 0.6]) {
  const row = [];
  for (const L of [21, 23, 25]) {
    const kills = 3600 / perKill[L];
    // Hunting the region's animals at that level; about 1 kill in 6 is a
    // spider (no goods).
    row.push(`level ${L}: ${(kills * (5 / 6) * chance).toFixed(1)}`);
  }
  console.log(`  drop chance ${Math.round(chance * 100)}%:  ${row.join('   ')}`);
}

// ---------- Rewards ----------
const COLOUR = (pL, mL) => { const d = mL - pL; return d <= -5 ? 0.05 : d <= -3 ? 0.5 : d <= 2 ? 1 : d <= 4 ? 1.3 : 1.6; };
const killXp = (pL, mL, kind = 'ordinary') => Math.round(10 * mL * (kind === 'tough' ? 2 : kind === 'named' ? 5 : 1) * COLOUR(pL, mL));
const killCoins = (mL, animal) => (animal ? 0 : 2 * mL);
const WALK = 30;
// Draft rewards: dailies about hunting's rate plus coins; stories about
// 30% of a level, coins and a rare item. Mirka stands at the Fish-weir
// Camp (by the arrival), Toruk at the Antler Camp. Rooms walked there and
// back from the giver. Second draft: dailies lowered (first draft 250 and
// 450 xp, 150 and 200 bits, came to 123% and 119% of hunting).
const QUESTS = [
  { name: 'Daily (Mirka): Walrus on the Weir (2 tusked walrus)', L: 21, kills: [[20, 2, true]], rooms: 6, xp: 150, coins: 100 },
  { name: 'Daily (Toruk): The Hunters\' Trail (a frost wolf and the cave bear)', L: 24, kills: [[22, 1, true], [24, 1, true]], rooms: 14, xp: 300, coins: 150 },
  { name: 'Story (Mirka): The Silent Drum', L: 23, kills: [[23, 2, true]], rooms: 10, xp: 3500, coins: 1100, item: 'a rare amulet (+3 Will)' },
  { name: 'Story (Toruk): The Burnt Camp', L: 28, kills: [[26, 2, false], [26, 1, false, 'named']], rooms: 24, xp: 5100, coins: 1400, item: 'a rare cloak (+3 Health)' },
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
