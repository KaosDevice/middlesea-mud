// Fleeing, measured with the game's own combat code (the user, 29 November
// 2026: "fleeing needs to be a little easier"; picked "A: base 60%"). A
// level-7 dwarf warrior built like the user's Burt (his stats, sword, heavy
// armour and shield) in three fights, trying to flee. Each line swaps in a
// flee rule for the run only; nothing in the game changes.
// Usage: node sim/flee.js [fightsPerLine] [seed]   (600 took about 8 minutes)
const fs = require('fs');
const os = require('os');
const path = require('path');
const root = path.join(__dirname, '..');
const N = Number(process.argv[2] || 600);
const SEED = Number(process.argv[3] || 777);
const { createServer } = require(path.join(root, 'server/index'));
const { makeRng } = require(path.join(root, 'server/rng'));
const R = require(path.join(root, 'server/combat-rules'));
const ORIGINAL = R.fleeChance; // the game's rule: base 60% since 29 November 2026
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const rule = (base, perFoe) => (dex, m) => clamp(base + 3 * (dex - 10) - perFoe * m + (m === 0 ? 20 : 0), 5, 95);
// Burt as he was on 29 November 2026.
const burt = {
  ancestry: 'dwarf', level: 7, className: 'warrior', god: null, skills: ['heavy-blow', 'shield-bash'],
  stats: { str: 13, dex: 12, hea: 12, int: 8, spi: 7, wil: 10 }, raises: [['dex', 'hea']], languages: ['common', 'dwarvish'],
  zone: { started: true, done: true }, kitGiven: true, classKit: true,
  equipment: {
    main: { t: 'gear/t5-sword', kit: true }, chest: { t: 'gear/t5-heavy-chest', kit: true }, legs: { t: 'gear/t5-heavy-legs', kit: true },
    head: { t: 'gear/t5-heavy-head', kit: true }, hands: { t: 'gear/t5-medium-hands', q: 'mastercrafted' }, feet: { t: 'gear/t5-heavy-feet', kit: true },
    off: { t: 'common/kite-shield', kit: true },
  },
};
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'flee-sim-'));

const VARIANTS = [
  { label: 'before: 50% +3/Dex over 10, -15 per foe', chance: rule(50, 15) },
  { label: 'A (picked; the game now): base 60%', chance: ORIGINAL },
  { label: 'B: 50%, -10 per foe instead of -15', chance: rule(50, 10) },
  { label: 'C: 50%, a failed try keeps your attack', chance: rule(50, 15), keepRound: true },
  { label: 'A+B: base 60%, -10 per foe', chance: rule(60, 10) },
];
const SCENARIOS = [
  { label: 'the enraged mastodon charges; flee at once', room: 'near-tundra/old-battlefield', spawn: [], fleeAt: 1.0 },
  { label: 'the web-mother; fight, flee below half Hits', room: 'west-road/serpent-stones', spawn: [], fleeAt: 0.5 },
  { label: 'two tundra bandits in melee; flee below half Hits', room: 'west-road/waystation', spawn: ['west-road/tundra-bandit', 'west-road/tundra-bandit'], fleeAt: 0.5 },
];

let n = 0;
function one(seed, sc, v) {
  R.fleeChance = v.chance;
  const made = createServer({ dataDir: path.join(tmp, String(n++)), log: () => {}, rng: makeRng(seed), fumbles: makeRng(seed + 7777) });
  const acc = made.accounts.register('Simbo', 'simsecret1');
  made.accounts.createCharacter(acc, 'Burt');
  made.accounts.finishCharacter(acc, 'Burt', { ancestry: 'dwarf', spend: { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 } });
  acc.gm = true;
  const ch = acc.characters[0];
  for (const k of ['ancestry', 'stats', 'level', 'className', 'skills', 'equipment', 'raises', 'zone', 'god', 'languages', 'kitGiven', 'classKit']) ch[k] = JSON.parse(JSON.stringify(burt[k]));
  ch.room = sc.room; ch.corpses = []; ch.inventory = [];
  made.accounts.save(acc);
  const g = made.game;
  const c = g.combat;
  let died = false;
  g.death.dies = (p) => { died = true; c.disengage(p); };
  if (v.keepRound) {
    const flee = c.flee.bind(c);
    c.flee = (p) => { const r = flee(p); if (p.fight) p.fight.skipNext = false; return r; };
  }
  for (const m of c.monstersIn(sc.room).filter(() => sc.spawn.length)) c.monsters.delete(m);
  const player = g.enter(acc, 'Burt', () => {}, () => {});
  g.command(player, 'prompt off');
  g.command(player, 'gm set hits 999');
  g.command(player, 'gm set stamina 999');
  const max = ch.hits;
  for (const t of sc.spawn) c.engage(player, c.spawn(t, sc.room), 0);
  if (!c.inFight(player)) {
    const target = c.monstersIn(sc.room)[0];
    g.command(player, `kill ${target.keywords[0]}`);
  }
  let tries = 0, secs = 0, wonFight = false;
  while (!died && c.inFight(player) && secs < 900) {
    const f = player.fight;
    if (ch.hits <= max * sc.fleeAt && f.fleeTriedRound !== f.rounds) { tries++; g.command(player, 'flee'); }
    g.tick(1); secs++;
  }
  if (!died && !c.inFight(player) && ch.room === sc.room) wonFight = true;
  return { died, escaped: !died && !wonFight && ch.room !== sc.room, wonFight, tries, hitsLeft: Math.round((ch.hits / max) * 100) };
}

console.log(`Fleeing, game combat code, Burt (level 7 warrior, Dex ${burt.stats.dex}), ${N} fights per line, seed ${SEED}.`);
for (const sc of SCENARIOS) {
  console.log(`\n== ${sc.label} ==`);
  for (const v of VARIANTS) {
    let esc = 0, dead = 0, won = 0, tries = 0, left = 0;
    for (let i = 0; i < N; i++) {
      const r = one(SEED + i, sc, v);
      if (r.escaped) { esc++; left += r.hitsLeft; } else if (r.died) dead++; else if (r.wonFight) won++;
      tries += r.tries;
    }
    console.log(`  ${v.label.padEnd(52)} got away ${String(Math.round(esc / N * 100)).padStart(3)}%  died ${String(Math.round(dead / N * 100)).padStart(3)}%  won first ${String(Math.round(won / N * 100)).padStart(3)}%  tries ${(tries / N).toFixed(1)}  Hits left on escape ${esc ? Math.round(left / esc) : '-'}%`);
  }
}
R.fleeChance = ORIGINAL;
fs.rmSync(tmp, { recursive: true, force: true });
