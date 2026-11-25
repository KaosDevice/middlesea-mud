// Build step 8, half B (draft): measures the patrol area's monsters and
// the quest rewards before anything is built. No game numbers change:
// every monster here uses the existing level-and-kind rules.
// Usage: node sim/half-b.js [fightsPerLine]
//
// Part 1: win rate, rounds and Hits lost for every class (full skill
// lists, buffs cast beforehand) against each draft monster at the level
// the area or quest suggests.
// Part 2: experience and coins per hour from each patrol and Harg's
// story, against plain hunting at the same level (sim/pace.js timing).
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');
const { perKill } = require('./pace');

const N = Number(process.argv[2] || 1000);
const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];

// A named monster, as server/combat-rules.js monsterStats builds it.
function monster(level, kind = 'ordinary') {
  if (kind !== 'named') return R.monsterAtLevel(level, kind);
  const m = R.monsterAtLevel(level, 'ordinary');
  const hits = m.hits * 3;
  return { ...m, kind, hits, maxHits: hits, min: Math.floor(m.min * 1.5), max: Math.floor(m.max * 1.5) };
}

// [label, player level, monster level, kind, how many at once]
const LINES = [
  ['footpad (4) at level 5', 5, 4, 'ordinary', 1],
  ['burrower (5) at level 6', 6, 5, 'ordinary', 1],
  ['grey wolf (6) at level 7', 7, 6, 'ordinary', 1],
  ['2 tundra bandits (7) at level 7', 7, 7, 'ordinary', 2],
  ['tundra bandit (7) at level 7', 7, 7, 'ordinary', 1],
  ['tundra spider (8) at level 8', 8, 8, 'ordinary', 1],
  ['2 tundra spiders (8) at level 8', 8, 8, 'ordinary', 2],
  ['web-mother, tough (8) at level 8', 8, 8, 'tough', 1],
  ['web-mother, tough (8) at level 9', 9, 8, 'tough', 1],
  ['cinder-wight, tough (9) at level 8', 8, 9, 'tough', 1],
  ['cinder-wight, ordinary (9) at level 8', 8, 9, 'ordinary', 1],
  ['cinder-wight, named (8) at level 8', 8, 8, 'named', 1],
];

let seed = 8000;
console.log(`Half B monsters: ${N} fights per class and line, full skill lists, buffs cast before the fight.\n`);
console.log('win% / rounds / Hits lost% (wins only), per class:');
const short = (c) => c.replace('holy warrior', 'hw').replace('priest', 'pr').replace(':ilomadar', ':ilo').replace(':krakatal', ':kra').replace(':praxas', ':pra');
console.log(`${'line'.padEnd(38)}${'all'.padStart(6)}  ${CLASSES.map((c) => short(c).padStart(8)).join('')}`);
for (const [label, pL, mL, kind, count] of LINES) {
  const cells = [];
  let all = 0;
  const detail = [];
  for (const entry of CLASSES) {
    const [cls, god] = entry.split(':');
    const weapon = god && god !== 'praxas' ? 'mace' : undefined;
    const player = R.makePlayer(cls, pL, { weapon });
    const rng = makeRng(seed++);
    let wins = 0, rounds = 0, lost = 0;
    for (let i = 0; i < N; i++) {
      const r = fight(player, Array.from({ length: count }, () => monster(mL, kind)), rng, { precast: true, god });
      if (r.won) { wins++; rounds += r.rounds; lost += r.lostPct; }
    }
    const win = Math.round((wins / N) * 100);
    all += win;
    cells.push(String(win).padStart(8));
    detail.push(`${short(entry)} ${win}%/${wins ? (rounds / wins).toFixed(1) : '-'}r/${wins ? Math.round(lost / wins) : '-'}%`);
  }
  console.log(`${label.padEnd(38)}${String(Math.round(all / CLASSES.length)).padStart(6)}  ${cells.join('')}`);
  console.log(`${''.padEnd(38)}  ${detail.join('  ')}`);
}

// ---------- Part 2: rewards ----------
// Experience a kill gives, as the game works it out.
const COLOUR = (pL, mL) => { const d = mL - pL; return d <= -5 ? 0.05 : d <= -3 ? 0.5 : d <= 2 ? 1 : d <= 4 ? 1.3 : 1.6; };
const killXp = (pL, mL, kind = 'ordinary') => Math.round(10 * mL * (kind === 'tough' ? 2 : kind === 'named' ? 5 : 1) * COLOUR(pL, mL));
// Coins carried (average of level to 3 x level), none for animals.
const killCoins = (mL, animal) => (animal ? 0 : 2 * mL);
const WALK = 30; // seconds per room walked on a quest, beyond the hunting estimate's 30 s per kill

// Draft rewards: patrols give half the experience of the kills they ask
// for (plus 25 per extra stop), and 10 copper bits x the suggested level.
const QUESTS = [
  // Second draft, after the first run: patrols 1 and 3 raised so a patrol
  // gives at least what hunting would (first draft: 60 and 85 xp).
  { name: 'Patrol 1: The Shanty Watch', L: 5, kills: [[4, 3, false]], rooms: 4, xp: 100, coins: 50 },
  { name: 'Patrol 2: Burrowers in the Frost Fields', L: 6, kills: [[5, 4, true]], rooms: 6, xp: 100, coins: 60 },
  { name: 'Patrol 3: The Western Round', L: 7, kills: [[6, 2, true]], rooms: 8, xp: 100, coins: 70 },
  // Harg's story: about 14 rooms of walking, the spiders on the way, and
  // the two tasks counted as fought (the slowest way): the web-mother an
  // ordinary level 8 spider, the cinder-wight an ordinary level 9 (tough
  // ones were far too hard in part 1).
  { name: "Harg's story: The Cold Altar", L: 8, kills: [[8, 2, true], [8, 1, true], [9, 1, false]], rooms: 14, xp: 500, coins: 300, item: 'a mail shirt (worth 2 gold towers)' },
];

console.log('\nRewards (draft). Hunting = even kills back to back at that level, from sim/pace.js.');
for (const q of QUESTS) {
  let secs = q.rooms * WALK;
  let xpKills = 0, coinKills = 0, n = 0;
  for (const [mL, count, animal, kind] of q.kills) {
    secs += count * perKill[mL] * (kind === 'tough' ? 2 : 1);
    xpKills += count * killXp(q.L, mL, kind);
    coinKills += count * killCoins(mL, animal) * (kind === 'tough' ? 2 : 1);
    n += count;
  }
  const hours = secs / 3600;
  const huntXpH = (3600 / perKill[q.L]) * killXp(q.L, q.L);
  const huntCoinH = (3600 / perKill[q.L]) * killCoins(q.L, false);
  const qXpH = (xpKills + q.xp) / hours;
  const qCoinH = (coinKills + q.coins) / hours;
  const toNext = 10 * q.L * (5 + 2 * q.L);
  console.log(`\n${q.name} (suggested level ${q.L}): ${n} kills, about ${Math.round(secs / 60)} minutes.`);
  console.log(`  From the kills: ${xpKills} xp, ${coinKills} bits. Reward: ${q.xp} xp (${Math.round((100 * q.xp) / toNext)}% of a level), ${q.coins} bits${q.item ? `, ${q.item}` : ''}.`);
  console.log(`  Per hour: ${Math.round(qXpH)} xp and ${Math.round(qCoinH)} bits, against hunting ${Math.round(huntXpH)} xp and ${Math.round(huntCoinH)} bits (${Math.round((100 * qXpH) / huntXpH)}% and ${Math.round((100 * qCoinH) / huntCoinH)}% of hunting).`);
}
