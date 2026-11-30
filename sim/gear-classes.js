// Balancing restarted (30 November 2026, combat draft section 24): every
// class against green / even / yellow / red monsters, in three kinds of
// gear, side by side, so the user can see how much of the high-level gap
// comes from the tuning's assumed gear bonuses.
//   tuned       what the tuning assumes (+1 main stats and Health per 5
//               levels from 10): the same character as sim/run.js
//   shop+half   the tier's shop gear plus bonus jewellery worth half the
//               assumption (+1 main stats and Health per 10 levels)
//   6 master    six mastercrafted pieces (the approved bonus per tier:
//               +1 at 10-15, +2 at 20-30, +3 at 35-40), as in sim/gear.js
// Usage: node sim/gear-classes.js [fightsPerLine] [seed] [--gap=N] [--dexcap=T] [--mgrow=X] [--dexgear=N] [--wtrim] [--only=variant]
//   --gap=N   the draft level-gap rule: N% per level a monster is above you
//   --only=   run one gear kind: tuned, shop+half or "6 master"
// Read-only measuring tool: it changes no game numbers.
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const LEVELS = [15, 25, 35, 40];
const GAP = Number((process.argv.find((a) => a.startsWith('--gap=')) || '--gap=0').slice(6));
// --dexcap=T (draft trial, combat draft section 25): Dexterity above T
// adds only half a point to Attack and Defence. Off unless given.
const DEXCAP = Number((process.argv.find((a) => a.startsWith('--dexcap=')) || '--dexcap=0').slice(9));
// --mgrow=X (draft trial, combat draft section 25): from level 20,
// monsters' Attack and Defence grow X a level instead of 1. Off unless given.
const MGROW = Number((process.argv.find((a) => a.startsWith('--mgrow=')) || '--mgrow=1').slice(8));
function monster(level) {
  const m = R.monsterAtLevel(level);
  const extra = Math.round((MGROW - 1) * Math.max(0, level - 20));
  m.attack += extra;
  m.defence += extra;
  return m;
}
// --dexgear=N (draft trial, combat draft section 25): gear adds at most
// +N Dexterity (other stats keep their gear bonus). Off unless given.
const DEXGEAR = (process.argv.find((a) => a.startsWith('--dexgear=')) || '').slice(10);
// --wtrim (draft trial): warriors' armour 4 + 3/4 of the level and Heavy
// blow +35% (the trims in sim/trim-ws.js). Off unless given.
const WTRIM = process.argv.includes('--wtrim');
const ONLY = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
const CLASSES = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const MATCHUPS = [['green', -3], ['even', 0], ['yellow', 3], ['red', 5]];

const BONUS = (T) => (T >= 35 ? 3 : T >= 20 ? 2 : T >= 10 ? 1 : 0);
const VARIANTS = [
  ['tuned', () => ({})],
  ['shop+half', (cls, L) => ({ weaponLevel: L, armour: R.CLASSES[cls].armour(L), gearStats: Math.floor(L / 10) })],
  ['6 master', (cls, L) => ({ weaponLevel: L, armour: R.CLASSES[cls].armour(L) + 3, gearStats: Math.floor((6 * BONUS(L)) / 3) })],
];

console.log(`Gear by class: ${N} fights per line, seed ${SEED}, buffs cast first, full skill lists${GAP ? `, level gap ${GAP}% a level` : ''}${DEXCAP ? `, Dex above ${DEXCAP} counts half` : ''}${MGROW !== 1 ? `, monsters grow ${MGROW} a level from 20` : ''}${DEXGEAR !== '' ? `, gear Dex at most +${DEXGEAR}` : ''}${WTRIM ? ', warrior trims' : ''}.`);
console.log('Each cell: win % green/even/yellow/red (goals almost always / about 95 / about 65 / under 20).');
console.log('Then even fights: % Hits lost / rounds (goals 30-50 / 5-8).\n');

let seed = SEED;
for (const [vName, opts] of VARIANTS) {
  if (ONLY && ONLY !== vName) continue;
  console.log(`== ${vName} ==`);
  const rows = [];
  for (const entry of CLASSES) {
    const [cls, god] = entry.split(':');
    const weapon = god && god !== 'praxas' ? 'mace' : undefined;
    const cells = [];
    const evens = [];
    for (const L of LEVELS) {
      const o = { weapon, ...opts(cls, L) };
      if (WTRIM && cls === 'warrior') o.armour = 4 + Math.floor((3 * L) / 4);
      const player = R.makePlayer(cls, L, o);
      if (DEXGEAR !== '' && R.CLASSES[cls].grow.includes('dex')) {
        // The gear bonus makePlayer gave every growth stat (same sum as rules.js).
        const g = o.gearStats ?? Math.max(0, Math.floor((L - 5) / 5)) * (L >= 10 ? 1 : 0);
        const cut = Math.max(0, g - Number(DEXGEAR));
        player.s = { ...player.s, dex: player.s.dex - cut };
        player.attack -= cut;
        player.defence -= cut;
      }
      if (DEXCAP) {
        // Draft trial: each Dex point above DEXCAP adds only half a point.
        const cut = Math.ceil(Math.max(0, player.s.dex - DEXCAP) / 2);
        player.attack -= cut;
        player.defence -= cut;
      }
      const wins = [];
      for (const [mName, diff] of MATCHUPS) {
        const rng = makeRng(seed++);
        let w = 0, rounds = 0, lost = 0;
        for (let i = 0; i < N; i++) {
          const r = fight(player, [monster(L + diff)], rng, { precast: true, god, gap: GAP, tune: WTRIM && cls === 'warrior' ? { heavyMult: 1.35 } : undefined });
          if (r.won) { w++; rounds += r.rounds; lost += r.lostPct; }
        }
        wins.push(Math.round((100 * w) / N));
        if (mName === 'even') evens.push(`${w ? Math.round(lost / w) : 0}/${w ? (rounds / w).toFixed(1) : 0}`);
      }
      cells.push(wins.join('/'));
    }
    rows.push([entry.replace('holy warrior', 'hw'), cells, evens]);
  }
  console.log(`${'class'.padEnd(14)}${LEVELS.map((L) => `L${L}`.padEnd(16)).join('')}`);
  for (const [n, cells] of rows) console.log(`${n.padEnd(14)}${cells.map((c) => c.padEnd(16)).join('')}`);
  console.log('even fights, % Hits lost / rounds:');
  for (const [n, , evens] of rows) console.log(`${n.padEnd(14)}${evens.map((c) => c.padEnd(16)).join('')}`);
  console.log('');
}
