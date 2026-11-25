// Tries fixes for the class skills in the simulator only (build step 7,
// part 2): each experiment changes one thing and is run against even,
// yellow and red monsters. The defaults in fight-skills.js are the game as
// built (the approved draft plus the four fixes the user chose on 25
// November 2026); "before" lines spell out the old values. Nothing in the
// game changes. Usage: node sim/tune-skills.js [fightsPerLine] [seed]
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(args[0] || 2000);
const SEED = Number(args[1] || 12345);
const LEVELS = [15, 25, 40];
const VS = [['even', 0], ['yellow', 3], ['red', 5]];

// A warrior-like holy warrior build (Spirit only 10): a player's choice of
// stats, not a rule.
const HOLY_STRONG = { str: 13, dex: 11, hea: 12, int: 5, spi: 10, wil: 9 };
const ROGUE_BEFORE = { evadeAction: false, trickAction: false, evadePct: 20, trickPct: 15 };

const EXPERIMENTS = [
  { group: 'Rogue', label: 'before (Evade 20%, Dirty trick 15%, free)', cls: 'rogue', tune: ROGUE_BEFORE },
  { group: 'Rogue', label: 'Evade and Dirty trick take your round', cls: 'rogue', tune: { evadePct: 20, trickPct: 15 } },
  { group: 'Rogue', label: 'free, but halved (Evade 10%, trick 10%)', cls: 'rogue', tune: { evadeAction: false, trickAction: false } },
  { group: 'Rogue', label: 'take your round and halved (CHOSEN)', cls: 'rogue' },

  { group: 'Scout', label: 'before (Quick shot every round, 5 Stamina)', cls: 'scout', tune: { quickOnce: false } },
  { group: 'Scout', label: 'Quick shot costs 8 Stamina', cls: 'scout', tune: { quickOnce: false, quickCost: 8 } },
  { group: 'Scout', label: 'Quick shot second arrow -20% to hit', cls: 'scout', tune: { quickOnce: false, quickMod: -20 } },
  { group: 'Scout', label: 'both: 8 Stamina and -20%', cls: 'scout', tune: { quickOnce: false, quickCost: 8, quickMod: -20 } },
  { group: 'Scout', label: 'Quick shot costs 12 Stamina', cls: 'scout', tune: { quickOnce: false, quickCost: 12 } },
  { group: 'Scout', label: 'Quick shot once per fight (CHOSEN)', cls: 'scout' },
  { group: 'Scout', label: 'Quick shot replaces Aimed shot, both -20%', cls: 'scout', tune: { quickOnce: false, quickNoAim: true, quickMod: -20 } },
  { group: 'Scout', label: 'no Quick shot at all (for comparison)', cls: 'scout', tune: { quickCost: 999 } },

  { group: 'Holy warrior (Praxas)', label: 'before (no Spirit bonus to Defence)', cls: 'holy warrior', god: 'praxas', make: { holySpiritDefence: false } },
  { group: 'Holy warrior (Praxas)', label: 'stronger test build, no Spirit to Defence', cls: 'holy warrior', god: 'praxas', make: { stats: HOLY_STRONG, holySpiritDefence: false } },
  { group: 'Holy warrior (Praxas)', label: 'Spirit bonus to Defence (CHOSEN)', cls: 'holy warrior', god: 'praxas' },
  { group: 'Holy warrior (Praxas)', label: 'full Power, no Spirit to Defence', cls: 'holy warrior', god: 'praxas', make: { holyFullPower: true, holySpiritDefence: false } },
  { group: 'Holy warrior (Praxas)', label: 'stronger build + Spirit to Defence', cls: 'holy warrior', god: 'praxas', make: { stats: HOLY_STRONG } },

  { group: 'Holy warrior (Krakatal)', label: 'before (Kindle takes your round; no Spirit Def)', cls: 'holy warrior', god: 'krakatal', weapon: 'mace', tune: { kindleFree: false }, make: { holySpiritDefence: false } },
  { group: 'Holy warrior (Krakatal)', label: 'free Kindle, no Spirit to Defence', cls: 'holy warrior', god: 'krakatal', weapon: 'mace', make: { holySpiritDefence: false } },
  { group: 'Holy warrior (Krakatal)', label: 'both fixes (CHOSEN)', cls: 'holy warrior', god: 'krakatal', weapon: 'mace' },
  { group: 'Priest (Krakatal)', label: 'before (Kindle takes your round)', cls: 'priest', god: 'krakatal', weapon: 'mace', tune: { kindleFree: false } },
  { group: 'Priest (Krakatal)', label: 'Kindle doesn\'t use your round (CHOSEN)', cls: 'priest', god: 'krakatal', weapon: 'mace' },
];

console.log(`Skill fixes, simulator only: ${N} fights per number, seed ${SEED}.`);
console.log('Win % against even / yellow / red monsters (goals about 95 / about 65 / under 20).\n');
let group = null;
for (const ex of EXPERIMENTS) {
  if (ex.group !== group) { group = ex.group; console.log(`== ${group} ==`); }
  const cells = [];
  let seed = SEED; // the same dice for every experiment, so they compare fairly
  for (const L of LEVELS) {
    const player = R.makePlayer(ex.cls, L, { weapon: ex.weapon, ...(ex.make || {}) });
    const wins = VS.map(([, diff]) => {
      const rng = makeRng(seed++);
      let won = 0;
      for (let i = 0; i < N; i++) if (fight(player, [R.monsterAtLevel(L + diff)], rng, { precast: true, god: ex.god, tune: ex.tune }).won) won++;
      return Math.round((won / N) * 100);
    });
    cells.push(`L${L} ${wins.join(' / ')}`);
  }
  console.log(`  ${ex.label.padEnd(50)} ${cells.join('   ')}`);
}
