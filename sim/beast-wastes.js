// Step 9, the beast wastes (draft): measures the region's monsters, the
// war bands (two or three beastmen fighting you together), the named
// war-chief and the quest rewards before anything is built. Every monster
// uses the existing level-and-kind rules.
// Usage: node sim/beast-wastes.js [fightsPerLine] [--before-mage-fix]
//
// How fights are modelled (SIM-ONLY assumptions by Claude, as in
// sim/west-road-mix.js):
//   on sight: the monsters start at close range and you haven't cast
//     your buffs (Blessing) first. Since the mage fix (28 November 2026)
//     Mage Armour lasts 5 minutes, so a mage is taken to keep it up and
//     has it when ambushed; --before-mage-fix measures the old mage
//     (no Mage Armour when ambushed, the old numbers).
//   waits: you choose when to start, buffs up, starting at a distance.
//   A war band is one fight against all its members at once (the game
//   already lets up to three monsters attack you together).
// Gear: "tuned" is what the tuning assumes; "geared" is all 9 bonus slots
// mastercrafted (sim/gear.js), as in sim/old-mines.js.
const R = require('./rules');
const { makeRng, fight, BEFORE_MAGE_FIX } = require('./fight-skills');
const { perKill } = require('./pace');

const ARGS = process.argv.slice(2);
const N = Number(ARGS.find((a) => /^\d+$/.test(a)) || 600);
// These switches only affect mages.
const TUNE = ARGS.includes('--before-mage-fix') ? BEFORE_MAGE_FIX : { armourUp: true };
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
const ON_SIGHT = { precast: false, startDist: 1 };
const WAITS = { precast: true };

// One line: you at pL against `count` monsters of level mL at once.
// Returns the average win %, the lowest build, and seconds per fight won
// (rounds x 6 + healing the Hits lost at 1 per 8 seconds + 30 to find it).
let seed = 30400;
function measure(pL, mL, count, kind, how, gear) {
  let tw = 0, secs = 0;
  let low = { win: 101, who: '' };
  let lowNoMage = { win: 101, who: '' };
  for (const entry of CLASSES) {
    const [cls, god] = entry.split(':');
    const weapon = god && god !== 'praxas' ? 'mace' : undefined;
    const player = R.makePlayer(cls, pL, { weapon, ...GEAR[gear](pL)(cls) });
    const rng = makeRng(seed++);
    let w = 0, r = 0, l = 0;
    for (let i = 0; i < N; i++) {
      const ms = Array.from({ length: count }, () => monster(mL, kind));
      const res = fight(player, ms, rng, { ...how, god, tune: TUNE });
      if (res.won) { w++; r += res.rounds; l += (res.lostPct / 100) * player.maxHits; }
    }
    const win = (100 * w) / N;
    tw += win;
    if (w) secs += (r / w) * 6 + (l / w) * 8 + 30;
    if (win < low.win) low = { win, who: entry };
    if (cls !== 'mage' && win < lowNoMage.win) lowNoMage = { win, who: entry };
  }
  const n = CLASSES.length;
  return { win: tw / n, low, lowNoMage, secs: secs / n };
}
const who = (x) => `${x.who.replace('holy warrior', 'hw').replace('priest', 'pr')} ${x.win.toFixed(0)}`;
const line = (label, r) => console.log(`${label.padEnd(46)} ${r.win.toFixed(0).padStart(4)}%  lowest ${who(r.low).padEnd(16)} without mages ${who(r.lowNoMage)}`);

console.log(`Beast wastes (draft): ${N} fights per class and line; full skill lists.`);
console.log('Average win % over the 10 builds, the lowest build, and the lowest that isn\'t a mage.\n');

// ---------- Lone monsters ----------
console.log('Lone monsters (tuned gear):');
// [label, player level, monster level, kind, how]
const SINGLES = [
  ['goat-headed stalker (30) at 30, waits', 30, 30, 'ordinary', WAITS],
  ['thorn-backed boar (31) at 31, waits', 31, 31, 'ordinary', WAITS],
  ['great shore crab (33) at 33, waits', 33, 33, 'ordinary', WAITS],
  ['vulture-headed lookout (34) at 34, on sight', 34, 34, 'ordinary', ON_SIGHT],
  ['hill bear (35) at 35, on sight', 35, 35, 'ordinary', ON_SIGHT],
  ['bull-headed reaver (36) at 36, on sight', 36, 36, 'ordinary', ON_SIGHT],
  ['enraged mastodon (37) at 37, waits', 37, 37, 'ordinary', WAITS],
  ['beastman shaman (38) at 38, on sight', 38, 38, 'ordinary', ON_SIGHT],
  ['hound of the Hunger (39) at 39, on sight', 39, 39, 'ordinary', ON_SIGHT],
  ['ram-headed brute, tough (30) at 34, waits', 34, 30, 'tough', WAITS],
  ['ram-headed brute, tough (29) at 34, waits', 34, 29, 'tough', WAITS],
  ['ram-headed brute, tough (28) at 34, waits', 34, 28, 'tough', WAITS],
];
for (const [label, pL, mL, kind, how] of SINGLES) line(label, measure(pL, mL, 1, kind, how, 'tuned'));

// ---------- War bands ----------
// Each band is built for a room level (the level of a lone monster there).
// Its members are lower, so the whole band is about as risky as that lone
// monster. Tried: members 4, 6, 8 and 10 below the room level.
console.log('\nWar bands, on sight (members N levels below the room\'s level):');
const BAND_ROOMS = [32, 36, 40];
const bands = {};
for (const gear of ['tuned', 'geared']) {
  console.log(`  ${gear} gear:`);
  for (const L of BAND_ROOMS) {
    const single = measure(L, L, 1, 'ordinary', ON_SIGHT, gear);
    line(`    room ${L}: one at ${L} (for comparison)`, single);
    for (const count of [2, 3]) {
      for (const d of [4, 6, 8, 10]) {
        const r = measure(L, L - d, count, 'ordinary', ON_SIGHT, gear);
        bands[`${gear}:${L}:${count}:${d}`] = { ...r, single };
        line(`    room ${L}: ${count} at ${L - d}`, r);
      }
    }
  }
}

// ---------- Experience from bands ----------
// Today a monster's danger colour and experience come from its own level,
// so a band member 6 or more levels below you shows grey and gives a
// twentieth of the experience. Tried instead: "as the room" (each member
// shows and pays as a monster of the room's level) and "one between
// them" (drafted: each member shows the room's danger colour, and the
// band together pays what one monster of the room's level would, shared
// out between its members). Measured against hunting lone monsters of
// the room's level.
const COLOUR = (pL, mL) => { const d = mL - pL; return d <= -5 ? 0.05 : d <= -3 ? 0.5 : d <= 2 ? 1 : d <= 4 ? 1.3 : 1.6; };
const killXp = (pL, mL, kind = 'ordinary') => Math.round(10 * mL * (kind === 'tough' ? 2 : kind === 'named' ? 5 : 1) * COLOUR(pL, mL));
console.log('\nExperience per hour from war bands (tuned gear, on sight), against lone monsters of the room level:');
console.log('  "today" = each member pays by its own level; "as the room" = each member pays as a monster of the room\'s level;');
console.log('  "one between them" (drafted) = the band together pays one monster of the room\'s level.');
for (const L of BAND_ROOMS) {
  const single = bands[`tuned:${L}:2:6`].single;
  const soloHour = (3600 / single.secs) * killXp(L, L);
  for (const [count, d] of [[2, 6], [3, 8], [3, 10]]) {
    const b = bands[`tuned:${L}:${count}:${d}`];
    const fightsHour = 3600 / b.secs;
    const today = fightsHour * count * killXp(L, L - d);
    const asRoom = fightsHour * count * killXp(L, L);
    const shared = fightsHour * killXp(L, L);
    console.log(`  room ${L}, ${count} at ${L - d}: today ${Math.round((100 * today) / soloHour)}%, as the room ${Math.round((100 * asRoom) / soloHour)}%, one between them ${Math.round((100 * shared) / soloHour)}% of lone hunting`);
  }
}

// ---------- The named war-chief ----------
console.log('\nThe named war-chief, waits (a level-40 player):');
for (const mL of [34, 35, 36, 37, 38]) {
  for (const gear of ['geared', 'tuned']) line(`  war-chief, named (${mL}) at 40, ${gear}`, measure(40, mL, 1, 'named', WAITS, gear));
}
line('  war-chief (36) with 2 guards (32), geared', (() => {
  // The chief with his guards beside him, all at once (if the band rule
  // applies to the chief too).
  let tw = 0; const low = { win: 101, who: '' }; const lowNoMage = { win: 101, who: '' };
  for (const entry of CLASSES) {
    const [cls, god] = entry.split(':');
    const weapon = god && god !== 'praxas' ? 'mace' : undefined;
    const player = R.makePlayer(cls, 40, { weapon, ...GEAR.geared(40)(cls) });
    const rng = makeRng(seed++);
    let w = 0;
    for (let i = 0; i < N; i++) if (fight(player, [monster(36, 'named'), monster(32), monster(32)], rng, { ...WAITS, god, tune: TUNE }).won) w++;
    const win = (100 * w) / N; tw += win;
    if (win < low.win) Object.assign(low, { win, who: entry });
    if (cls !== 'mage' && win < lowNoMage.win) Object.assign(lowNoMage, { win, who: entry });
  }
  return { win: tw / CLASSES.length, low, lowNoMage };
})());

// ---------- Rewards ----------
const killCoins = (mL, animal) => (animal ? 0 : 2 * mL);
const WALK = 30;
// Draft rewards: dailies about hunting's rate plus coins; stories about
// 30% of a level, coins and a rare item. Sergeant Dorn stands on the east
// wall (one room from the arrival), Mate Rusk in the wreck of the Gull's
// Promise. Rooms walked there and back from the giver.
// kills: [member level, how many, animal, room level (for a band: the
// band pays one room-level monster between them), kind]. Second draft:
// the first draft's dailies (300 xp and 150 bits each) came to 108% and
// 125% of hunting; lowered.
const QUESTS = [
  { name: 'Daily (Dorn): Clear the Wall Foot (the hyena pair at the Hanging Trees)', L: 32, kills: [[26, 2, false, 32]], rooms: 8, xp: 220, coins: 50 },
  { name: 'Daily (Rusk): Wreckers (the jackal pair at the Broken Keel)', L: 33, kills: [[27, 2, false, 33]], rooms: 4, xp: 100, coins: 25 },
  { name: 'Story (Rusk): The Captain\'s Chest', L: 34, kills: [[24, 3, false, 34]], rooms: 8, xp: 7450, coins: 1700, item: 'a rare ring' },
  { name: 'Story (Dorn): The Red Jaw', L: 39, kills: [[29, 3, false, 39], [38, 1, false, 0, 'named']], rooms: 30, xp: 9700, coins: 1900, item: 'a rare cloak' },
];
console.log('\nRewards (draft). Hunting = even kills back to back at that level (sim/pace.js). A band pays one monster of the room\'s level between them.');
for (const q of QUESTS) {
  let secs = q.rooms * WALK;
  let xpK = 0, coinK = 0, n = 0;
  for (const [mL, count, animal, payL, kind] of q.kills) {
    // A band takes about as long as one lone monster of the room's level.
    secs += payL ? perKill[payL] : count * perKill[mL] * (kind === 'named' ? 3 : 1);
    xpK += payL ? killXp(q.L, payL) : count * killXp(q.L, mL, kind);
    // Coins too: a band drops one room-level monster's coins between them.
    coinK += payL ? killCoins(payL, animal) : count * killCoins(mL, animal) * (kind === 'named' ? 5 : 1);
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
