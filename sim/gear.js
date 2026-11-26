// Gear step, half B (draft): measures what the draft gear list gives a
// character, against what the approved combat tuning assumes, and works
// out prices. Usage: node sim/gear.js [fightsPerLine]
//
// Part 1, fights. Every class build (full skill lists, buffs cast first),
// in even fights and hard (+3 levels) fights:
//   tuned       what the tuning assumes: weapon of your level, armour by
//               level, +1 main stats and Health per 5 levels from 10
//   shop, none  the tier's shop gear (good quality: no stat bonuses)
//   shop, half  shop gear plus bonus jewellery worth half the assumption
//               (+1 main stats and Health per 10 levels)
// "On tier" is levels 15, 20 ... 40 with that tier's gear; "4 levels
// behind" is levels 19, 24 ... 39 still in the previous tier's gear (the
// user's "stuck with old gear now and then").
// Part 2, prices: a tier's weapon plus armour set at about an hour of
// hunting coins at that level (the user's pick).
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');
const { perKill } = require('./pace');
const { formatMoney } = require('../server/items');

const N = Number(process.argv[2] || 600);
const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const TIERS = [15, 20, 25, 30, 35, 40];

function run(L, mL, opts) {
  let wins = 0, total = 0;
  let low = { win: 101, who: '' };
  let seed = 7000 + L * 13 + mL;
  for (const entry of CLASSES) {
    const [cls, god] = entry.split(':');
    const weapon = god && god !== 'praxas' ? 'mace' : undefined;
    const o = opts(cls);
    const player = R.makePlayer(cls, L, { weapon, ...o });
    const rng = makeRng(seed++);
    let w = 0;
    for (let i = 0; i < N; i++) if (fight(player, [R.monsterAtLevel(mL)], rng, { precast: true, god }).won) w++;
    const pct = (100 * w) / N;
    total += pct; wins++;
    if (pct < low.win) low = { win: pct, who: entry };
  }
  return `${(total / wins).toFixed(0).padStart(3)}% (${low.who.replace('holy warrior', 'hw')} ${low.win.toFixed(0)})`;
}

// The user's pick (25 November 2026): mastercrafted armour and jewellery
// carry a stat bonus growing with tier: +1 at 10-15, +2 at 20-30, +3 at
// 35-40. Nine bonus slots (5 armour pieces, neck, two fingers, trinket);
// worn bonuses spread over the 3 stats each test build grows. Each
// mastercrafted armour piece also adds +1 armour (its quality).
const BONUS = (T) => (T >= 35 ? 3 : T >= 20 ? 2 : T >= 10 ? 1 : 0);
const mastercrafted = (count, armourPieces) => (T) => (cls) => ({
  weaponLevel: T, armour: R.CLASSES[cls].armour(T) + armourPieces, gearStats: Math.floor((count * BONUS(T)) / 3),
});
const VARIANTS = [
  ['tuned', () => () => ({})],
  ['shop, no bonuses', (T) => (cls) => ({ weaponLevel: T, armour: R.CLASSES[cls].armour(T), gearStats: 0 })],
  ['shop + half bonuses', (T) => (cls) => ({ weaponLevel: T, armour: R.CLASSES[cls].armour(T), gearStats: Math.floor(T / 10) })],
  ['3 mastercrafted', mastercrafted(3, 2)],
  ['6 mastercrafted', mastercrafted(6, 3)],
  ['all 9 mastercrafted', mastercrafted(9, 5)],
];

console.log(`Gear (draft): ${N} fights per class and line; full skill lists; buffs cast first.`);
console.log('Average win % over the 10 builds (lowest build in brackets).\n');
for (const [label, lag] of [['On tier', 0], ['4 levels behind (previous tier\'s gear)', 4]]) {
  console.log(`== ${label} ==`);
  console.log(`${'level'.padEnd(7)}${'gear'.padEnd(22)}${'even fight'.padEnd(26)}hard fight (+3)`);
  for (const T of TIERS) {
    const L = lag ? T + lag : T;
    const tier = lag ? T : T;
    for (const [vName, make] of VARIANTS) {
      if (vName === 'tuned' && lag) {
        // The tuning has no lag: it always assumes gear of your level.
      }
      const opts = make(tier);
      console.log(`${String(L).padEnd(7)}${vName.padEnd(22)}${run(L, L, opts).padEnd(26)}${run(L, L + 3, opts)}`);
    }
  }
  console.log('');
}

// ---------- Part 2: prices ----------
// Coins an hour at a level: even kills back to back (sim/pace.js), 2 x
// level copper bits a kill on average; "half animals" if half the kills
// carry nothing (animals carry no coins).
console.log('Prices: a tier\'s weapon plus 5 armour pieces at about one hour of hunting coins.');
console.log(`${'tier'.padEnd(6)}${'coins/hour'.padEnd(24)}${'half animals'.padEnd(24)}${'set price'.padEnd(26)}weapon / chest / legs / head, hands, feet`);
for (const T of [5, 10, 15, 20, 25, 30, 35, 40]) {
  const cph = (3600 / perKill[T]) * 2 * T;
  // Draft: price the set at the "half animals" hour, rounded to 5 moons.
  const set = Math.round((cph / 2) / 50) * 50;
  const share = { weapon: 0.3, chest: 0.25, legs: 0.18, head: 0.09, hands: 0.09, feet: 0.09 };
  const p = (k) => formatMoney(Math.round((set * share[k]) / 10) * 10);
  console.log(`${String(T).padEnd(6)}${formatMoney(Math.round(cph)).padEnd(24)}${formatMoney(Math.round(cph / 2)).padEnd(24)}${formatMoney(set).padEnd(26)}${p('weapon')} / ${p('chest')} / ${p('legs')} / ${p('head')}`);
}
