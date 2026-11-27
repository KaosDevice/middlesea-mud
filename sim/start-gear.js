// How new characters fare on the western road (levels 5-10) in the gear
// they actually have, simulator only (the user, 27 November 2026: "if we
// keep early skills and spells the same we need to look at gearing options
// for starting characters or it will be a blood bath"). Nothing in the game
// changes. Usage: node sim/start-gear.js [fightsPerNumber] [seed]
//
// Gear (SIM-ONLY assumptions, from the item files):
//   leaving the zone - a plain (item level 1) weapon, armour 2 (leather cap
//                      and boots over worn clothes), no shield
//   cheap shop kit   - plain weapon, armour 4 (leather jerkin, cap, boots;
//                      about 7 moons), a buckler (Defence 3) for shield users
//   tuned gear       - what the approved tuning assumes: a weapon of your
//                      level, the class's armour total, the class's shield
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2);
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);

const CLASSES = [
  ['warrior'], ['holy warrior', 'praxas'], ['priest', 'ilomadar'], ['scout'], ['rogue'], ['mage'],
];
const USES_SHIELD = { warrior: true, 'holy warrior': true, priest: true };
const GEAR = [
  ['leaving the zone', (cls) => ({ weaponLevel: 1, armour: 2, shield: 0 })],
  ['cheap shop kit', (cls) => ({ weaponLevel: 1, armour: 4, shield: USES_SHIELD[cls] ? 3 : 0 })],
  ['tuned gear', () => ({})],
  // The trainer's class kit (draft): level-5 "sturdy" weapon and a full
  // level-5 set of the class's armour weight, kept until the character
  // buys better; the class's usual shield. Armour totals from areas/gear.txt.
  ['class kit (draft)', (cls) => ({ weaponLevel: 5, armour: KIT_ARMOUR[cls] })],
];
const KIT_ARMOUR = { warrior: 9, 'holy warrior': 9, priest: 7, scout: 6, rogue: 6, mage: 2 };
// [character level, monster level]: the western road's monsters are 4 to 9.
const FIGHTS = [[5, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9]];

console.log(`Starting gear on the western road, simulator only: ${N} fights per number, seed ${SEED}.`);
console.log('Win % against one monster, by character level vs monster level. Goal for even fights: about 95.\n');
console.log(`  ${'class'.padEnd(24)} ${'gear'.padEnd(18)} ${FIGHTS.map(([L, M]) => `L${L} v ${M}`.padEnd(9)).join(' ')}`);
for (const [cls, god] of CLASSES) {
  for (const [label, make] of GEAR) {
    let seed = SEED;
    const cells = FIGHTS.map(([L, M]) => {
      const player = R.makePlayer(cls, L, make(cls));
      const rng = makeRng(seed++);
      let won = 0;
      for (let i = 0; i < N; i++) if (fight(player, [R.monsterAtLevel(M)], rng, { precast: true, god }).won) won++;
      return `${Math.round((won / N) * 100)}%`.padEnd(9);
    });
    console.log(`  ${(cls + (god ? ` (${god})` : '')).padEnd(24)} ${label.padEnd(18)} ${cells.join(' ')}`);
  }
}
