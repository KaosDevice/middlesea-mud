// Gear step (draft): measures weapon effects before anything is built.
// Usage: node sim/effects.js [fightsPerLine]
//
// For every class build (full skill lists, buffs cast first) at levels 15,
// 25 and 35, in even fights and hard (yellow, +3 levels) fights, compares:
//   good    a good-quality weapon of your level (what the tuning assumes)
//   rare    a rare weapon (+2 to both damage ends), no effect
//   fire / frost / lightning   a rare weapon with that effect
//   fire, weak foe / fire, resisting foe
// Draft effect numbers: extra element damage 1 to (2 + item level / 10)
// per hit, ignoring armour (doubled against a weak foe, none against a
// resisting one); a special on 10% of hits (fire burns 3 rounds, frost
// chills -20% to hit you for 3 rounds, lightning stuns: the foe loses its
// next attack).
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const N = Number(process.argv[2] || 1000);
const CHANCE = 10;
const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const effect = (el, L, vs = null) => ({ el, min: 1, max: 2 + Math.floor(L / 10), chance: CHANCE, vs });
const VARIANTS = [
  ['good', () => null, 0],
  ['rare', () => null, 2],
  ['rare + fire', (L) => effect('fire', L), 2],
  ['rare + frost', (L) => effect('frost', L), 2],
  ['rare + lightning', (L) => effect('lightning', L), 2],
  ['rare + fire, weak foe', (L) => effect('fire', L, 'weak'), 2],
  ['rare + fire, resisting foe', (L) => effect('fire', L, 'resist'), 2],
];
const MATCHUPS = [['even', 0], ['hard (+3)', 3]];

let seed = 9100;
console.log(`Weapon effects (draft): ${N} fights per class and line; full skill lists; buffs cast first.`);
console.log('Average over the 10 class builds; then the lowest build. win% / rounds / Hits lost%.\n');
for (const L of [15, 25, 35]) {
  for (const [mName, diff] of MATCHUPS) {
    console.log(`== level ${L}, ${mName} fight ==`);
    for (const [vName, eff, qual] of VARIANTS) {
      let wSum = 0, rSum = 0, lSum = 0, specials = 0, fights = 0;
      let low = { win: 101, who: '' };
      for (const entry of CLASSES) {
        const [cls, god] = entry.split(':');
        const weapon = god && god !== 'praxas' ? 'mace' : undefined;
        const player = R.makePlayer(cls, L, { weapon });
        player.weapon = { ...player.weapon, min: player.weapon.min + qual, max: player.weapon.max + qual };
        const rng = makeRng(seed++);
        let wins = 0, rounds = 0, lost = 0;
        for (let i = 0; i < N; i++) {
          const r = fight(player, [R.monsterAtLevel(L + diff)], rng, { precast: true, god, effect: eff(L) });
          specials += r.specials; fights++;
          if (r.won) { wins++; rounds += r.rounds; lost += r.lostPct; }
        }
        const win = (100 * wins) / N;
        wSum += win; rSum += wins ? rounds / wins : 0; lSum += wins ? lost / wins : 0;
        if (win < low.win) low = { win, who: entry };
      }
      const n = CLASSES.length;
      console.log(`  ${vName.padEnd(28)} ${(wSum / n).toFixed(0).padStart(4)}% / ${(rSum / n).toFixed(1).padStart(4)} / ${(lSum / n).toFixed(0).padStart(3)}%   lowest: ${low.who} ${low.win.toFixed(0)}%${eff(L) ? `   specials per fight: ${(specials / fights).toFixed(2)}` : ''}`);
    }
    console.log('');
  }
}
