// Why do warriors and scouts pull ahead late on? (combat draft section
// 25, 30 November 2026.) A read-only breakdown, no dice: for each class's
// tuned test character against a red monster (5 levels up), the expected
// numbers behind a fight - hit chances both ways, damage per landed blow
// after armour, damage per round both ways, and how many rounds each side
// needs to finish the other ("race"). Weapon classes only use their main
// attack here (warrior Heavy blow, scout Aimed shot taken as +0, rogue two
// daggers); spells and gifts are left out, so mages and priests show only
// their weapon line and are marked "spells not counted".
// Usage: node sim/class-growth.js [diff]   (diff: monster levels above you, default 5)
const R = require('./rules');

const DIFF = Number(process.argv[2] || 5);
const LEVELS = [15, 25, 35, 40];
const CLASSES = ['warrior', 'scout', 'rogue', 'holy warrior', 'priest', 'mage'];

const avg = (min, max) => (min + max) / 2;
// Expected damage from a min-max roll after armour, floor 1 per hit.
function afterArmour(min, max, add, mult, armour) {
  let sum = 0;
  for (let d = min; d <= max; d++) sum += Math.max(1, Math.floor((d + add) * mult) - armour);
  return sum / (max - min + 1);
}

function row(cls, L) {
  const p = R.makePlayer(cls, L, { weapon: cls === 'priest' ? 'mace' : undefined });
  const m = R.monsterAtLevel(L + DIFF);
  const w = p.weapon;
  const statAdd = w.firearm ? 0 : w.dexBonus ? R.statBonus(p.s.dex) : R.statBonus(p.s.str);
  const heavy = cls === 'warrior' || cls === 'holy warrior';
  const mod = heavy ? -10 : 0;
  const mult = heavy ? 1.5 : 1;
  const hit = R.hitChance(p.attack, m.defence, mod) / 100;
  const crit = R.critChance(p.s.dex, cls === 'rogue' ? (w.crit || 0) : 0) / 100;
  const perHit = afterArmour(w.min, w.max, statAdd + p.skillDmg, mult, m.armourRed) * (1 + 0.5 * crit);
  let dealt = hit * perHit;
  if (p.offhand) {
    const oh = R.hitChance(p.attack, m.defence, -20) / 100;
    const oPer = afterArmour(p.offhand.min, p.offhand.max, Math.floor(R.statBonus(p.s.str) / 2) + p.skillDmg, 1, m.armourRed)
      * (1 + 0.5 * R.critChance(p.s.dex, 5) / 100);
    dealt += oh * oPer;
  }
  const got = R.hitChance(m.attack, p.defence) / 100;
  const takenPer = afterArmour(m.min, m.max, 0, 1, p.armourRed);
  const taken = got * takenPer;
  return {
    cls, L,
    edgeA: p.attack - m.defence, edgeD: p.defence - m.attack,
    hit: Math.round(hit * 100), got: Math.round(got * 100),
    perHit: perHit.toFixed(1), dealt: dealt.toFixed(1),
    taken: taken.toFixed(1), armour: p.armourRed, mArmour: m.armourRed,
    hp: p.maxHits, mHp: m.hits,
    killIn: (m.hits / dealt).toFixed(1), dieIn: (p.maxHits / taken).toFixed(1),
    race: ((p.maxHits / taken) / (m.hits / dealt)).toFixed(2),
  };
}

console.log(`Expected numbers, tuned test character vs a monster ${DIFF} levels up (no dice).`);
console.log('edge = your Attack - its Defence / your Defence - its Attack; hit/got = % you hit / it hits you;');
console.log('per hit = your damage per landed blow after armour (crits included); dealt/taken = per round;');
console.log('kill in / die in = rounds each side needs; race = die in / kill in (above 1 = you are ahead).\n');
const H = ['class', 'L', 'edge', 'hit', 'got', 'per hit', 'dealt', 'taken', 'armr', 'Hits', 'mHits', 'kill in', 'die in', 'race'];
console.log(H.map((h, i) => (i === 0 ? h.padEnd(13) : h.padStart(8))).join(''));
for (const cls of CLASSES) {
  for (const L of LEVELS) {
    const r = row(cls, L);
    const cells = [r.cls === 'priest' || r.cls === 'mage' ? `${r.cls}*` : r.cls, r.L, `${r.edgeA}/${r.edgeD}`, r.hit, r.got, r.perHit,
      r.dealt, r.taken, r.armour, r.hp, r.mHp, r.killIn, r.dieIn, r.race];
    console.log(cells.map((c, i) => (i === 0 ? String(c).padEnd(13) : String(c).padStart(8))).join(''));
  }
}
console.log('\n* spells not counted: weapon line only.');
