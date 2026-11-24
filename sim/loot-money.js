// Estimates coins earned per hour from kills, using the draft coin rule
// (server/combat-rules.js, coinsFor) and the simulated time per kill.
// Usage: node sim/loot-money.js
//
// Assumes every kill is an even, ordinary monster that carries coins.
// Animals carry none, and selling loot adds a little, so real takings
// depend on what you hunt. No quests, inns, travel or deaths.
const { perKill } = require('./pace');
const R = require('../server/combat-rules');
const I = require('../server/items');

// Average of the coin roll: level to 3 x level, so 2 x level.
const avgCoins = (L) => R.coinsFor(L, 'ordinary', (lo, hi) => (lo + hi) / 2);

const PRICES = [
  ['a short sword', I.parseMoney('8 moons')],
  ['a mail shirt', I.parseMoney('2 towers')],
  ['10 shots', 10 * I.parseMoney('5 bits')],
  ['an arquebus', I.parseMoney('8 towers')],
];

const fmt = (h) => (h < 1 ? `${Math.round(h * 60)} min` : `${h.toFixed(1)} h`);
console.log('level  coins/kill  kills/hour  coins/hour                     ' + PRICES.map(([n]) => n.padEnd(14)).join(''));
for (const L of [1, 3, 5, 10, 15, 20, 30, 40]) {
  const kph = 3600 / perKill[L];
  const cph = avgCoins(L) * kph;
  const buys = PRICES.map(([, p]) => fmt(p / cph).padEnd(14)).join('');
  console.log(`${String(L).padStart(5)}  ${String(avgCoins(L)).padStart(10)}  ${kph.toFixed(1).padStart(10)}  ${I.formatMoney(Math.round(cph)).padEnd(29)}  ${buys}`);
}
