// Gear step, half B (draft): prints the gear list's tables (armour by
// tier and weight, weapon damage and prices) as Markdown for
// design/gear-draft.md. The same formulas will build the item file.
// Usage: node sim/gear-tables.js
const R = require('./rules');
const { perKill } = require('./pace');
const { formatMoney } = require('../server/items');

const TIERS = [5, 10, 15, 20, 25, 30, 35, 40];
const NAMES = { 5: 'sturdy', 10: 'fine', 15: 'dwarf-made', 20: 'guild-marked', 25: 'Hammerfall', 30: 'deep-forged', 35: 'star-touched', 40: 'Heart-forged' };
// Armour totals the tuning assumes, by weight (sim/rules.js).
const TOTAL = {
  heavy: (T) => 4 + T, medium: (T) => 4 + Math.floor((3 * T) / 4), light: (T) => 4 + Math.floor(T / 2), cloth: (T) => 1 + Math.floor(T / 4),
};
const PIECES = [['chest', 0.4], ['legs', 0.25], ['head', 0.15], ['hands', 0.1], ['feet', 0.1]];
// Split a total over the five pieces (largest remainders get the spare points).
function split(total) {
  const raw = PIECES.map(([p, s]) => [p, total * s]);
  const out = Object.fromEntries(raw.map(([p, v]) => [p, Math.floor(v)]));
  let left = total - Object.values(out).reduce((a, b) => a + b, 0);
  for (const [p] of [...raw].sort((a, b) => (b[1] % 1) - (a[1] % 1))) { if (left <= 0) break; out[p]++; left--; }
  return out;
}
// Coins an hour of hunting at a level (sim/pace.js; 2 x level bits a kill).
const hour = (T) => (3600 / perKill[T]) * 2 * T;
// Round a price: to the moon below a tower, to 5 moons above.
const nice = (bits) => (bits < 100 ? Math.max(10, Math.round(bits / 10) * 10) : Math.round(bits / 50) * 50);
// Prices: a sword and a heavy chest piece each about an hour (the user's
// pick); other weapons in the proportions of today's level 1 prices.
const WEAPON_SHARE = { dagger: 0.375, sword: 1, axe: 0.75, mace: 0.875, spear: 0.75, greataxe: 2.5, maul: 2.25, staff: 0.125, bow: 1.25, pistol: 6.25, arquebus: 10, blunderbuss: 8.75 };
const WEIGHT_SHARE = { heavy: 1, medium: 0.7, light: 0.5, cloth: 0.35 };
const PIECE_SHARE = { chest: 1, legs: 0.5, head: 0.25, hands: 0.25, feet: 0.25 };

console.log('### Armour by tier (armour value of each piece: chest / legs / head / hands / feet = set total)\n');
console.log('| Tier | Name | Heavy | Medium | Light | Cloth |');
console.log('| --- | --- | --- | --- | --- | --- |');
for (const T of TIERS) {
  const cells = ['heavy', 'medium', 'light', 'cloth'].map((w) => {
    const s = split(TOTAL[w](T));
    return `${s.chest} / ${s.legs} / ${s.head} / ${s.hands} / ${s.feet} = ${TOTAL[w](T)}`;
  });
  console.log(`| ${T} | ${NAMES[T]} | ${cells.join(' | ')} |`);
}

console.log('\n### Weapon damage by tier (good quality; +1 each end mastercrafted)\n');
const W = ['dagger', 'sword', 'greataxe', 'staff', 'bow', 'pistol', 'arquebus'];
console.log(`| Tier | ${W.join(' | ')} |`);
console.log(`| --- | ${W.map(() => '---').join(' | ')} |`);
const BASE = { dagger: [1, 4], sword: [2, 6], greataxe: [3, 10], staff: [1, 5], bow: [2, 6], pistol: [4, 10], arquebus: [6, 16] };
for (const T of TIERS) {
  const st = Math.floor(T / 5);
  console.log(`| ${T} | ${W.map((w) => `${BASE[w][0] + st}-${BASE[w][1] + 2 * st}`).join(' | ')} |`);
}

console.log('\n### Prices by tier\n');
console.log('| Tier | An hour of hunting | Sword | Greataxe | Dagger | Staff | Bow | Arquebus | Heavy chest | Medium chest | Light chest | Cloth chest | Heavy set + sword | Light set + bow |');
console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const T of TIERS) {
  const h = hour(T);
  const wp = (w) => nice(h * WEAPON_SHARE[w]);
  const ap = (w, p) => nice(h * WEIGHT_SHARE[w] * PIECE_SHARE[p]);
  const set = (w) => PIECES.reduce((sum, [p]) => sum + ap(w, p), 0);
  const m = (b) => formatMoney(b).replace(/ gold towers?/, 't').replace(/ silver moons?/, 'm').replace(/ copper bits?/, 'b').replace(/, /g, ' ');
  console.log(`| ${T} | ${m(nice(h))} | ${m(wp('sword'))} | ${m(wp('greataxe'))} | ${m(wp('dagger'))} | ${m(wp('staff'))} | ${m(wp('bow'))} | ${m(wp('arquebus'))} | ${m(ap('heavy', 'chest'))} | ${m(ap('medium', 'chest'))} | ${m(ap('light', 'chest'))} | ${m(ap('cloth', 'chest'))} | ${m(set('heavy') + wp('sword'))} (${(( set('heavy') + wp('sword')) / h).toFixed(1)} h) | ${m(set('light') + wp('bow'))} (${((set('light') + wp('bow')) / h).toFixed(1)} h) |`);
}
