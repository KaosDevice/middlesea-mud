// Challenge and Guard, measured on the real game code (design/
// northern-sea-draft.md, section 8): teams of two and three level 50
// characters against Grandmother Maw, a band, and a pair of ordinary
// monsters, with and without the skill. The other simulators can't move a
// monster between players, so this one plays the game itself.
// Usage: node sim/group-skills.js [fightsPerLine] [seed] [--check]
//   --check: each class alone, to compare with sim/northern-sea.js
//   --60: level 60 against the First Overseer (design/archive/deep-ice-draft.md),
//     with and without Bear the wound, Vanish and Chain lightning;
//   --70: level 70 against the Coiled Saint and against bands (design/
//     below-draft.md), with and without each level 65 skill
//     (--70 --play: Healing circle in bigger fights, and Verdict)
//   --80: level 80 against Ymra Never-Knelt and against bands (design/
//     rampart-draft.md), with and without each level 75 skill
//     (--80 --play: how often a priest casts Banish)
//   --90: level 90 against the two warlords (design/archive/border-draft.md: the
//     first with all its Hits, the second with a quarter fewer) and against
//     bands, with and without each level 85 skill
//     (--90 --play: how badly hurt a friend is before Sanctuary)
//   --100: level 100 against the King from the Songs or Sessarine (design/
//     last-door-draft.md: 2,912 Hits), alone, in pairs and threes, and against
//     bands, with and without each level 95 skill
//     (--100 <fights> <seed> sky --sky-mult=2: when the mage casts Skyfall,
//     with Skyfall at another strength; works with any --100 run)
//   --dungeon <fights> <seed> <level> <foes> [team size]: any fight for one to
//     four players, for the dungeons (design/archive/hill-fort-draft.md). Foes are
//     written n23 (named, level 23), o24 (ordinary), t22 (tough); x2 after it
//     doubles its Hits, d1.5 its damage: n23x2d1.5,o20
//   --visit <visits> <seed> <level> <way in> <room>,<room>,... [team size]: whole
//     visits to a dungeon, room by room, resting between fights (at the first campsite,
//     once the way to it is clear) until everyone
//     has 80% of their Hits and 60% of their Power (all of both before a boss). The dead walk back in and
//     carry on; a visit is given up after 3 deaths for each player:
//     --visit 40 1 25 hill-fort/fort-path the-gate,guardroom,lower-yard,...
//     --60 --play: different ways of playing Bear and Chain lightning
//   --boss <fights> <seed> <level> <way in> <room> <size>: one try at the boss in that
//     room of a dungeon, as built, for a team of 1 to 10 (design/archive/dragon-draft.md):
//     --boss 200 1 100 north-pass/saddle high-shelf 10
//     (any level: they wear the newest plain gear they can use)
//     --calf: with the Prefect's Park's pen opened first (design/archive/park-draft.md); --visit
//     opens it by itself if the calf's yard is one of the rooms
//   --named <fights> <seed> <level> <monster> [size]: one try at a boss outside the
//     dungeons, as built (design/archive/boss-odds-draft.md): --named 300 1 38 beast-wastes/ghorrak
//     ("<guard>,<boss>": the guard first, then the boss, with no rest between;
//     --hits=130 --damage=90: at other shares of its strength, for this size;
//     --aim=70: find the Hits that make it won 70% of the time on average, at
//     several damages, and how far apart the teams come out)
//     --prizes=hill-fort: they also wear every piece that dungeon's bosses have for
//     their class (design/archive/dungeon-loot-draft.md); works with --boss and --named
//     (--pieces=main: without their second bonuses; --pieces=mastercrafted: as many
//     mastercrafted ones instead)
//     --worn=12: dressed in what they'd have found by that level, at that many
//     mastercrafted drops in each tier (12 is what the game gives someone alone;
//     design/archive/boss-gear-draft.md); --by=130: bosses with 130% of their Hits;
//     --find=70: the share of their Hits at which teams win 70% on average
//     --story-gear: warriors and holy warriors wear Sumi's arm guard, scouts the
//     mare's bell (design/archive/side-stories-draft.md); works with any of them
//     --answers=50: how often they answer a boss's move (design/archive/boss-moves-draft.md)
//     (--back: the fallen walk back into the fight, while others keep it going)
//
// The test characters have the tuning's stats (sim/rules.js, with
// the growth past 40) and plain tier 50 gear. How they play is a SIM-ONLY
// choice: everyone attacks the same foe and uses their usual skills; a
// priest mends whoever is worst off under 60% Hits; a warrior challenges
// when a friend under 70% is being hit and the warrior is better off; a
// holy warrior guards the one being hit while above 40% Hits.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { pools } = require('../server/characters');
const { makeRng } = require('../server/rng');
const { CLASSES } = require('../server/class-data');
const { builtPlayer } = require('./built');

const ARGS = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Number(ARGS[0] || 300);
const SEED = Number(ARGS[1] || 4550);
const SIXTY = process.argv.includes('--60');
const SEVENTY = process.argv.includes('--70');
const EIGHTY = process.argv.includes('--80');
const NINETY = process.argv.includes('--90');
const HUNDRED = process.argv.includes('--100');
const VISIT = process.argv.includes('--visit');
const BOSS = process.argv.includes('--boss');
const BACK = process.argv.includes('--back');
const OLD_MAGE = process.argv.includes('--old-mage');
const NAMED = process.argv.includes('--named');
const PRIZES = (process.argv.find((a) => a.startsWith('--prizes=')) || '').slice(9);
const WORN = Number((process.argv.find((a) => a.startsWith('--worn=')) || '').slice(7));
const PIECES = (process.argv.find((a) => a.startsWith('--pieces=')) || '').slice(9);
const pct = (what) => Number((process.argv.find((a) => a.startsWith(`--${what}=`)) || '=100').split('=')[1]);
const STORY = process.argv.includes('--story-gear');
const BY = pct('by');
const FIND = process.argv.some((a) => a.startsWith('--find=')) ? pct('find') : 0;
const DUNGEON = VISIT || BOSS || NAMED || process.argv.includes('--dungeon');
const L = DUNGEON ? Number(ARGS[2] || 25) : HUNDRED ? 100 : NINETY ? 90 : EIGHTY ? 80 : SEVENTY ? 70 : SIXTY ? 60 : 50;
const SKY_MULT = process.argv.find((a) => a.startsWith('--sky-mult='));
if (SKY_MULT) require('../server/combat-rules').SKYFALL_MULT = Number(SKY_MULT.slice(11));
let HOLY_GOD = 'praxas';
const GT = Math.floor(L / 5) * 5; // the newest plain gear they can use
const simPlayer = (cls) => builtPlayer(cls, L); // (before the growth past 40)
let YARD = 'proving-ground/yard'; // where the fight is (moves with --visit)
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-sim-'));
const rng = makeRng(SEED);
const made = createServer({ dataDir, log: () => {}, rng });
const { game } = made;
const { combat } = game;
combat.fumbles = makeRng(SEED + 1);
game.save = () => {};
for (const m of combat.monstersIn(YARD)) combat.monsters.delete(m);
combat.slots = [];
for (const [id, t] of Object.entries({ maw: { level: L, kind: 'named', flags: ['huge'], ...(HUNDRED ? { hits: 2912 } : {}) }, second: { level: L, kind: 'named', flags: ['huge'] }, foe: { level: L, kind: 'ordinary', flags: [] }, duo: { level: L - 9, kind: 'ordinary', flags: [] }, trio: { level: L - 14, kind: 'ordinary', flags: [] }, hard: { level: L + 3, kind: 'ordinary', flags: [] }, harder: { level: L + 5, kind: 'ordinary', flags: [] }, dead: { level: L + 3, kind: 'ordinary', flags: ['undead'] } })) {
  combat.templates[`sim/${id}`] = { ...combat.templates['proving-ground/rat'], id: `sim/${id}`, name: `a ${id}`, keywords: [id], loot: [], weak: [], resists: [], ...t };
}

const WEIGHT = { warrior: 'heavy', 'holy warrior': 'heavy', priest: 'medium', rogue: 'light', scout: 'light', mage: 'cloth' };
const WEAPON = { warrior: ['sword'], 'holy warrior': ['sword'], priest: ['mace'], rogue: ['dagger', 'dagger'], scout: ['bow'], mage: ['staff'] };
// How the skills are played (trials, --60 --play): bear when the friend is
// under bearAt and the priest over bearMe, instead of a Mend that round if
// bearOnly; cast Chain lightning while Power is above chainKeep. sky: when
// Skyfall is cast (while frost holds the foe off, or with Quicken; casting it
// before the frost loses fights; first: with Quicken, as the fight starts, the
// only one that casts it much against bands). clap: Thunderclap instead of Chain lightning.
const PLAY = { bearAt: 0.6, bearMe: 0.5, bearOnly: false, chainKeep: 9, wardAt: 0.6, circleAt: 0.7, verdictKeep: 14, banishMost: 1, banishDead: 18, sanctAt: 0.5, sky: 'held', clap: false };
const spent = { rounds: 0, fights: 0, dry: 0, mageRounds: 0 };
const people = {};
// key: a class, or a second one of it ("mage2").
function person(key) {
  if (people[key]) return people[key];
  const cls = key.replace(/2$/, '');
  const name = cls.replace(/\W/g, '').replace(/^./, (c) => c.toUpperCase()).slice(0, 10) + (key === cls ? '' : 'b');
  const acc = made.accounts.register(`${name}login`, 'secret1');
  made.accounts.createCharacter(acc, name);
  made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 } });
  Object.assign(acc.characters[0], { room: YARD, level: L, zone: { started: true, done: true } });
  const player = game.enter(acc, name, () => {}, () => {});
  return (people[key] = { cls, name, player, ch: player.character });
}
// What someone of this class wears by level L: every tier's drops, from the
// game's own code, and the best for each place (SIM-ONLY: a point of the class's
// first stat counts 1, of its other main stats 0.6, of the rest 0.1, and 4 armor 1).
const MAIN = { warrior: ['str', 'hea', 'dex'], rogue: ['dex', 'str', 'hea'], scout: ['dex', 'hea', 'str'], mage: ['int', 'hea', 'wil'], priest: ['spi', 'dex', 'hea'], 'holy warrior': ['str', 'spi', 'hea'] };
const kits = {};
const { foundGear, statsAt } = require('../server/test-characters');
// In real gear (--worn, --worn=0 for plain shop gear, or --prizes), the stats are
// only what raises give. builtPlayer's also hold a guess at the bonuses from gear,
// so with real gear on top they'd count it twice (design/archive/boss-stats-draft.md).
const REAL = PRIZES || process.argv.some((a) => a.startsWith('--worn='));
// How often players answer a boss's move ("dodge", "brace"): --answers=50, or
// every time. Its own dice, so nothing else shifts.
const ANSWERS = pct('answers');
const answerDice = makeRng(SEED + 2);
function kit(p, plainGear) {
  const list = (kits[p.cls] = kits[p.cls] || []);
  if (list.length >= 60) return list[rng.range(0, 59)];
  const eq = foundGear(game, p.player, p.cls, L, plainGear, { drops: WORN, main: MAIN[p.cls] });
  list.push(eq);
  return eq;
}
function ready(p, without) {
  const c = CLASSES[p.cls];
  const god = c.god ? (L > 50 && p.cls === 'priest' ? 'ilomadar' : HOLY_GOD) : null;
  const eq = {};
  for (const s of ['chest', 'legs', 'head', 'hands', 'feet']) eq[s] = { t: `gear/t${GT}-${WEIGHT[p.cls]}-${s}` };
  const w = WEAPON[p.cls];
  eq[w[0] === 'bow' ? 'ranged' : 'main'] = { t: `gear/t${GT}-${w[0]}` };
  if (w[1]) eq.off = { t: `gear/t${GT}-${w[1]}` };
  if (WEIGHT[p.cls] === 'heavy') eq.off = { t: 'common/kite-shield' };
  if (p.cls === 'priest') eq.off = { t: 'common/buckler' };
  p.storyGear = null; // --story-gear: Sumi's arm guard and the mare's bell, on whoever they're for
  if (STORY && WEIGHT[p.cls] === 'heavy' && L >= 80) p.storyGear = ['wrists', { t: 'border/sumis-arm-guard' }];
  if (STORY && p.cls === 'scout' && L >= 90) p.storyGear = ['trinket1', { t: 'last-door/mares-bell' }];
  if (PRIZES) {
    const spare = []; // --pieces=mastercrafted: as many mastercrafted ones instead
    for (const [id, m] of Object.entries(combat.templates)) {
      if (!id.startsWith(`${PRIZES}/`) || !m.prizes) continue;
      for (const g of m.prizes.items) {
        if (g.classes && !g.classes.includes(p.cls)) continue;
        const t = game.inventory.templates[g.item];
        const slot = t.kind === 'weapon' ? 'main' : ['finger', 'trinket'].includes(t.slot) ? `${t.slot}1` : t.slot;
        if (PIECES === 'mastercrafted') spare.push(t.kind);
        else eq[slot] = { t: g.item, ...(PIECES === 'main' && t.kind !== 'weapon' ? { b: Object.fromEntries(Object.entries(t.bonus).slice(0, 1)) } : {}) };
      }
    }
    const main = { warrior: 'str', 'holy warrior': 'str', priest: 'spi', rogue: 'str', scout: 'hea', mage: 'int' }[p.cls];
    const bonus = GT >= 95 ? 9 : GT >= 85 ? 8 : GT >= 75 ? 7 : GT >= 50 ? 4 : 2;
    const places = [['neck', 'amulet'], ['finger1', 'ring'], ['trinket1', 'charm']];
    for (const kind of spare) {
      if (kind === 'weapon') eq.main = { ...eq.main, q: 'mastercrafted' };
      else { const [slot, id] = places.shift(); eq[slot] = { t: `gear/t${GT}-${id}`, q: 'mastercrafted', b: { [main]: bonus } }; }
    }
  }
  p.ch.className = p.cls;
  if (WORN) Object.assign(eq, kit(p, eq));
  if (p.storyGear) eq[p.storyGear[0]] = p.storyGear[1];
  Object.assign(p.ch, {
    room: YARD, level: L, className: p.cls, caster: c.caster, god, equipment: eq, inventory: [], stats: { ...(REAL ? statsAt(p.cls, L).stats : builtPlayer(p.cls, L).s) },
    skills: game.classes.skillsFor(p.cls, god).filter((s) => s.level <= L).map((s) => s.id).filter((id) => id !== without), poison: null, slow: null, paralysis: null,
  });
  const max = pools(p.ch);
  Object.assign(p.ch, max);
  p.player.effects = {};
  p.ch.snareSet = p.ch.skills.includes('snare');
  p.player.fight = null;
  if (p.cls === 'mage') p.player.effects.armour = 50;
  if (p.cls === 'priest') p.player.effects.bless = 6;
  if (p.cls === 'rogue') p.ch.weaponPoison = { kind: 'venom' };
}
const share = (p) => p.ch.hits / pools(p.ch).hits;
const need = (p) => p.ch.hits / game.skills.mostHits(p.player); // of what healing can reach (frostbite)
function play(p, team) {
  const f = p.player.fight;
  if (!f || p.ch.room !== YARD) return;
  const say = (cmd) => game.command(p.player, cmd);
  const boss = game.bossMoves.coming(p.player);
  if (boss && p.answeredTo !== boss.warned) { // once for each warning
    p.answeredTo = boss.warned;
    if (answerDice.pct(ANSWERS)) say(combat.templates[boss.template].move.answer);
  }
  const up = team.filter((o) => o.player.fight && o.ch.room === YARD);
  const hit = up.filter((o) => [...o.player.fight.foes.keys()].some((m) => m.target === o.player));
  const worst = [...up].sort((a, b) => share(a) - share(b))[0];
  const knows = (id) => p.ch.skills.includes(id);
  const e = p.player.effects || {};
  // Under a friend's Sanctuary: wait it out, unless nearly unhurt.
  if (f.sanct && p.cls !== 'priest' && share(p) < 0.9) { if (knows('second-wind') && !f.windUsed && share(p) < 0.5) say('wind'); return; }
  if (p.cls === 'warrior') {
    const hurt = hit.filter((o) => o !== p && share(o) < 0.7 && share(o) < share(p));
    if (knows('challenge') && hurt.length) say('challenge');
    if (knows('shield-wall') && !(e.wall > 0) && p.ch.stamina >= 8 && hit.some((o) => [...o.player.fight.foes.values()].includes(0))) say('wall');
    if (knows('sunder') && f.target && !(f.target.effects && f.target.effects.sunder > 0)) say('sunder');
    if (knows('last-stand') && !f.lastUsed && share(p) < 0.3 && p.ch.stamina >= 12) say('last');
    if (!(e.stance > 0) && hit.includes(p)) say('stance');
    if (knows('second-wind') && !f.windUsed && share(p) < 0.5) say('wind'); else say('heavy');
  } else if (p.cls === 'holy warrior') {
    const o = hit.find((x) => x !== p && !(x.player.effects && x.player.effects.guard));
    if (knows('bear-the-wound') && worst !== p && share(worst) < PLAY.bearAt && share(p) > PLAY.bearMe) say(`cast bear ${worst.name}`);
    if (knows('verdict') && f.target && f.target.target === p.player && !(f.target.effects && f.target.effects.verdict) && p.ch.power >= PLAY.verdictKeep) say('cast verdict');
    if (knows('divine-inspiration') && !(e.inspire > 0) && p.ch.power >= 5 && [...f.foes.values()].includes(0)) say('cast inspiration');
    if (knows('judgment') && !f.judgeUsed && p.ch.power >= 15) say('cast judgment');
    if (knows('guard') && o && share(p) > 0.4) say(`guard ${o.name}`);
    if (need(p) < 0.4 && p.ch.power >= 4) say('cast mend'); else { say('heavy'); if (knows('oath-strike')) say('cast oath'); }
  } else if (p.cls === 'priest') {
    if (knows('sanctuary') && !f.sanctUsed && p.ch.power >= 12 && share(worst) < PLAY.sanctAt && hit.includes(worst)) { say(worst === p ? 'cast sanctuary' : `cast sanctuary ${worst.name}`); return; }
    if (f.sanct && need(p) < 0.9) { say('cast mend'); return; }
    if (!(e.inspire > 0) && p.ch.power > 30) say('cast inspiration');
    if (knows('bear-the-wound') && worst !== p && share(worst) < PLAY.bearAt && share(p) > PLAY.bearMe) { say(`cast bear ${worst.name}`); if (PLAY.bearOnly) return; }
    if (knows('healing-circle') && p.ch.power >= 14 && up.filter((o) => need(o) < PLAY.circleAt).length >= 2) { say('cast circle'); return; }
    const reach = f.target ? f.foes.get(f.target) : 2;
    if (knows('banish') && share(worst) >= 0.6 && p.ch.power >= 18 && reach <= 1 && ((reach === 1 && (f.simBanish || 0) < PLAY.banishMost) || (f.target.flags.includes('undead') && p.ch.power >= PLAY.banishDead))) { f.simBanish = (f.simBanish || 0) + 1; say('cast banish'); return; }
    const sick = [...up].sort((a, b) => need(a) - need(b))[0];
    if (need(sick) < 0.6) say(sick === p ? 'cast mend' : `cast mend ${sick.name}`);
    else if (hit[0] && !(hit[0].player.effects || {}).renew && need(hit[0]) < 0.9) say(`cast renewal ${hit[0].name}`);
  } else if (p.cls === 'mage') {
    spent.mageRounds++; if (p.ch.power < 4) spent.dry++;
    // In the --dungeon, --visit, --boss and --named runs a mage uses what the foe is weak to,
    // and tries Slow on a lone foe up to three times (design/archive/boss-traits-draft.md, section 1;
    // --old-mage: as it played before, Chain lightning at everything).
    const say = (cmd) => {
      const m = f.target;
      if (DUNGEON && !OLD_MAGE && m) {
        if (/^cast (chain|firebolt|frost|ward)/.test(cmd) && f.foes.size === 1 && !(m.effects && (m.effects.slowed || m.effects.slowOver)) && (f.simSlow || 0) < 3 && p.ch.power >= 3 && knows('slow')) {
          f.simSlow = (f.simSlow || 0) + 1;
          return game.command(p.player, 'cast slow');
        }
        const { weak = [] } = combat.templates[m.template] || {};
        if (/^cast (chain|firebolt)/.test(cmd) && weak.includes('fire')) cmd = 'cast firebolt';
        else if (/^cast (chain|firebolt)/.test(cmd) && weak.includes('frost')) cmd = 'cast dart';
      }
      return game.command(p.player, cmd);
    };
    const pane = knows('ward') && p.ch.power >= 10 && hit.find((o) => share(o) < PLAY.wardAt && !o.player.fight.ward);
    if (pane) { say(pane === p ? 'cast ward' : `cast ward ${pane.name}`); return; }
    // Skyfall from far off, or made safe by Quicken (as sim/fight-skills.js).
    if (knows('skyfall') && !f.skyUsed && f.target && p.ch.power >= 20) {
      const at = f.foes.get(f.target);
      const held = f.target.effects && f.target.effects.frost > 0;
      if (PLAY.sky === 'held' ? at > 0 && held : at === 2 && PLAY.sky === 'far') { say('cast skyfall'); return; }
      if (PLAY.sky === 'first' && !f.quickenUsed && p.ch.power >= 28) { say('cast quicken'); say('cast skyfall'); return; }
      if (PLAY.sky === 'late' && f.target.hits < 60) { say('cast skyfall'); return; }
      if (at === 0 && PLAY.sky !== 'late' && !f.quickenUsed && p.ch.power >= 28) { say('cast quicken'); say('cast skyfall'); return; }
    }
    const bolt = f.foes.size > 1 && p.ch.power >= 16 ? 16 : 12;
    if (knows('quicken') && !f.quickenUsed && p.ch.power >= bolt && [...f.foes.values()].includes(0)) say('cast quicken');
    if (L >= 75 && f.foes.size > 1) { // (level 80 and up, and the level 75 dungeon; the other modes never used Thunderclap)
      const away = [...f.foes].some(([m, b]) => b > 0 && !(m.effects && m.effects.frost > 0));
      if (knows('deep-frost') && away && p.ch.power >= 12) { say('cast deep'); return; }
      if (p.ch.power >= 8) { say('cast thunderclap'); return; }
    }
    const lone = knows('chain-lightning') && f.foes.size === 1;
    const far = f.target && f.foes.get(f.target) > 0;
    if (PLAY.clap && !(far && !f.simFrost) && p.ch.power >= 8) { say('cast thunderclap'); return; }
    say(far && !(f.target.effects && f.target.effects.frost > 0) && !f.simFrost ? ((f.simFrost = true), 'cast frost') : lone && p.ch.power >= PLAY.chainKeep ? 'cast chain' : 'cast firebolt');
  }
  else if (p.cls === 'scout' && knows('volley') && f.foes.size > 1 && p.ch.stamina >= 10) say('volley');
  else if (p.cls === 'scout') { if (knows('heartseeker') && !f.heartUsed && p.ch.stamina >= 12) say('heartseeker'); if (!(f.target && f.target.effects && f.target.effects.mark)) say('mark'); say('aim'); if (!f.pinUsed) say('pin'); if (!f.quickUsed) say('quickshot'); } else { say('precise'); if (knows('finishing-blow') && f.target && f.target.hits < f.target.maxHits / 4 && p.ch.stamina >= 10) say('finish'); if (knows('hamstring') && f.target && !(f.hamTried && f.hamTried.has(f.target))) say('hamstring'); if (knows('vanish') && !f.vanishUsed && hit.includes(p) && f.foes.get(f.target) === 0) say('vanish'); }
}
function fightOnce(team, foes, without) {
  for (const m of combat.monstersIn(YARD)) combat.monsters.delete(m);
  combat.corpses.clear();
  for (const p of Object.values(people)) if (!team.includes(p)) { p.ch.room = 'proving-ground/rat-pit'; p.player.fight = null; }
  for (const p of team) ready(p, without);
  const ms = foes.map((id) => combat.spawn(NAMED ? id : `sim/${id}`, YARD));
  // An open-world boss may wait behind a guard ("<guard>,<boss>"): it joins once the guard is down.
  const next = NAMED && ms.length > 1 ? ms.splice(1) : [];
  for (const m of next) m.waitsFor = [ms[0]];
  if (foes[0] === 'second') ms[0].hits = ms[0].maxHits = Math.floor(ms[0].maxHits * 0.75); // its rival is dead
  // The foes start on different players where there's more than one.
  team.forEach((p, i) => { for (let k = 0; k < ms.length; k++) combat.engage(p.player, ms[(i + k) % ms.length], /duo|trio/.test(foes[0]) || (NAMED && ms[0].flags.includes('aggressive')) ? 1 : 2); });
  for (const p of team) p.player.fight.roundIn = 4;
  const standing = () => ms.some((m) => combat.monsters.has(m)) || combat.monstersIn(YARD).some((m) => (combat.templates[m.template] || {}).splits); // (any piece of a slime, or the whole of it again)
  let rounds = 0;
  while (rounds++ < 2000 && standing() && team.some((p) => p.player.fight)) {
    for (const p of team) play(p, team);
    combat.tick(4);
    if (NAMED && BACK) { // the fallen walk back in, three rounds later, as hurt as they woke
      for (const p of team) {
        if (p.player.fight || p.ch.room === YARD) { p.out = 0; continue; }
        if (!ms.some((m) => combat.monsters.has(m)) || !team.some((o) => o.player.fight) || (p.out = (p.out || 0) + 1) < 3) continue;
        p.out = 0; p.ch.room = YARD;
        for (const m of ms) if (combat.monsters.has(m)) combat.engage(p.player, m, 2);
        p.player.fight.roundIn = 4;
      }
    }
    if (next.length && !combat.monsters.has(ms[0])) {
      ms.push(...next.splice(0));
      for (const p of team) if (p.ch.room === YARD) { combat.engage(p.player, ms[1], 1); p.player.fight.roundIn = 4; }
    }
  }
  spent.rounds += rounds; spent.fights++;
  return { win: !standing(), fallen: team.filter((p) => p.ch.room !== YARD).length };
}
const line = (classes, foes, without) => {
  const team = classes.map(person);
  let w = 0, down = 0;
  for (let i = 0; i < N; i++) { const r = fightOnce(team, foes, without); if (r.win) w++; down += r.fallen; }
  return `${((100 * w) / N).toFixed(0).padStart(3)}% (${(down / N).toFixed(1)} fall)`;
};
// The share of its Hits at which it's won FIND% of the time.
function find(teams, strength) {
  let lo = 15, hi = 250;
  while (hi - lo > Math.max(1, lo * 0.03)) { const mid = Math.round((lo + hi) / 2); strength(mid); if (teams() > FIND) lo = mid; else hi = mid; }
  return `${Math.round((lo + hi) / 2)}% of its Hits`;
}
if (BOSS) {
  const [, , , wayIn, where, size] = ARGS;
  const lair = `${wayIn.split('/')[0]}/${where}`;
  const mix = ['warrior', 'holy warrior', 'rogue', 'scout', 'mage'];
  const TEAMS = { 1: Object.keys(WEAPON).map((c) => [c]), 2: [['warrior', 'priest'], ['rogue', 'priest'], ['warrior', 'mage'], ['scout', 'mage'], ['holy warrior', 'rogue']],
    3: [['warrior', 'mage', 'priest'], ['holy warrior', 'scout', 'rogue'], ['warrior', 'mage', 'scout']], 4: [['warrior', 'rogue', 'mage', 'priest'], ['holy warrior', 'rogue', 'scout', 'mage'], ['warrior', 'holy warrior', 'scout', 'rogue']],
    5: [['warrior', 'rogue', 'mage', 'priest', 'scout'], mix], 6: [[...mix, 'priest'], [...mix, 'mage2']], 7: [[...mix, 'priest', 'mage2'], [...mix, 'rogue2', 'mage2']],
    8: [[...mix, 'priest', 'mage2', 'rogue2'], [...mix, 'warrior2', 'mage2', 'rogue2']], 9: [[...mix, 'priest', 'mage2', 'rogue2', 'scout2'], [...mix, 'warrior2', 'mage2', 'rogue2', 'scout2']],
    10: [[...mix, 'priest', 'priest2', 'mage2', 'rogue2', 'scout2'], [...mix, 'warrior2', 'priest', 'mage2', 'rogue2', 'scout2'], [...mix, 'warrior2', 'holy warrior2', 'mage2', 'rogue2', 'scout2']] };
  const own = new Map(Object.values(combat.templates).filter((t) => t.lair === lair).map((t) => [t, t.fits]));
  const strength = (by) => { for (const [t, f] of own) t.fits = { ...f, hits: f.hits.map((h) => (h * by) / 100) }; };
  strength(BY);
  const tryTeam = (t, quiet) => {
    const team = t.map(person);
    let won = 0, down = 0, rounds = 0;
    for (let i = 0; i < N; i++) {
      combat.corpses.clear();
      if (game.dungeons.claims.size) game.dungeons.reset(wayIn);
      for (const p of Object.values(people)) { p.player.fight = null; p.ch.room = 'proving-ground/rat-pit'; }
      YARD = lair;
      for (const p of team) ready(p, null);
      game.dungeons.start(wayIn, team.map((p) => p.name));
      if (process.argv.includes('--calf')) for (const r of Object.values(game.rooms)) if (r.pen) for (const m of [...combat.monsters]) if (m.template === r.pen.mother) combat.monsters.delete(m);
      const foes = combat.monstersIn(lair).filter((m) => m.dungeon);
      const left = () => foes.some((m) => combat.monsters.has(m));
      for (const p of team) { p.player.lastCommand = Infinity; for (const m of foes) combat.engage(p.player, m, 2); }
      if (foes.length > 1) foes.forEach((m, k) => { m.target = team[k % team.length].player; }); // each after somebody else
      for (const p of team) p.player.fight.target = foes[0];
      for (const p of team) p.player.fight.roundIn = 4;
      let r = 0;
      while (r++ < 200 && left() && team.some((p) => p.player.fight)) {
        for (const p of team) play(p, team);
        combat.tick(4);
        if (!BACK || !left() || !team.some((p) => p.player.fight)) continue;
        for (const p of team) { // the fallen walk back in, three rounds later, as hurt as they woke
          if (p.player.fight) { p.out = 0; continue; }
          if ((p.out = (p.out || 0) + 1) < 3) continue;
          p.out = 0; p.ch.room = lair;
          for (const m of foes) if (combat.monsters.has(m)) combat.engage(p.player, m, 2);
          p.player.fight.roundIn = 4;
        }
      }
      rounds += r;
      if (!left()) won++;
      down += team.filter((p) => p.ch.room !== lair).length;
    }
    if (!quiet) console.log(`${size}: ${t.join(' + ').padEnd(104)} won ${((100 * won) / N).toFixed(0).padStart(3)}%, ${(down / N).toFixed(1)} down, ${(rounds / N).toFixed(0)} rounds`);
    return (100 * won) / N;
  };
  const teams = () => { const w = TEAMS[size].map((t) => tryTeam(t, FIND)); return w.reduce((a, b) => a + b) / w.length; };
  if (FIND) console.log(`${lair} ${size}: ${find(teams, strength)}`);
  else console.log(`${lair} ${size} average ${teams().toFixed(0)}%`);
  fs.rmSync(dataDir, { recursive: true, force: true });
  process.exit(0);
}
if (VISIT) {
  const wayIn = ARGS[3];
  const rooms = ARGS[4].split(',').map((r) => `${wayIn.split('/')[0]}/${r}`);
  const { dungeons } = game;
  // They rest at the dungeon's first campsite, once the way to it is open.
  const camp = [...dungeons.inside(wayIn)].find((id) => game.rooms[id].rest);
  const TEAMS = { 1: Object.keys(WEAPON).map((c) => [c]), 2: [['warrior', 'priest'], ['rogue', 'priest'], ['warrior', 'mage'], ['scout', 'mage']],
    3: [['warrior', 'mage', 'priest'], ['holy warrior', 'scout', 'rogue'], ['warrior', 'mage', 'scout']], 4: [['warrior', 'rogue', 'mage', 'priest'], ['holy warrior', 'rogue', 'scout', 'mage']] };
  // What the test characters keep up before each fight (as ready() does). They also pick up
  // a weapon a fumble cost them, and set a new snare (design/archive/keep-no-priest-draft.md).
  const refresh = (p) => { p.ch.equipment = { ...p.worn }; p.ch.snareSet = p.ch.skills.includes('snare'); if (p.cls === 'mage') p.player.effects.armour = 50; if (p.cls === 'priest') p.player.effects.bless = 6; if (p.cls === 'rogue') p.ch.weaponPoison = { kind: 'venom' }; };
  const rested = (p, boss) => { const max = pools(p.ch); return p.ch.hits >= (boss ? 0.98 : 0.8) * max.hits && (!max.power || p.ch.power >= (boss ? 0.98 : 0.6) * max.power) && !p.ch.poison; };
  let where = {}; // deaths by room
  // Can you walk from the way in to this room through rooms already cleared?
  const open = (to, cleared) => {
    const seen = new Set([rooms[0]]);
    if (!cleared.includes(rooms[0])) return false;
    for (const id of seen) {
      for (const next of Object.values(game.rooms[id].exits)) {
        if (next === to) return true;
        if (cleared.includes(next)) seen.add(next);
      }
    }
    return false;
  };
  const once = (team) => {
    combat.corpses.clear();
    if (dungeons.claims.size) dungeons.reset(wayIn);
    dungeons.visits.clear();
    for (const p of Object.values(people)) { p.player.fight = null; p.ch.room = 'proving-ground/rat-pit'; }
    YARD = wayIn;
    for (const p of team) { ready(p, null); p.worn = { ...p.ch.equipment }; p.player.lastCommand = Infinity; }
    let deaths = 0; let seconds = 0; let bosses = 0;
    const dies = game.death.dies.bind(game.death);
    game.death.dies = (...a) => { deaths += 1; const at = a[0].character.room.split('/')[1]; where[at] = (where[at] || 0) + 1; return dies(...a); };
    game.command(team[0].player, 'enter');
    try {
      for (const room of rooms) {
        const boss = Object.values(combat.templates).some((x) => x.lair === room);
        const restRoom = camp && open(camp, rooms.slice(0, rooms.indexOf(room))) ? camp : rooms[0];
        const foes = () => combat.monstersIn(room).filter((m) => m.dungeon);
        while (foes().length) {
          if (deaths >= 3 * team.length) return { done: false, deaths, seconds, bosses };
          let wait = 0;
          YARD = restRoom;
          for (const p of team) p.ch.room = restRoom;
          while (!team.every((p) => rested(p, boss)) && wait++ < 900) { game.tick(4); seconds += 4; }
          YARD = room;
          for (const p of team) refresh(p);
          for (const p of team) { p.ch.room = room; combat.onEnter(p.player); }
          let rounds = 0;
          while (rounds++ < 3000 && foes().length && team.some((p) => p.ch.room === room)) {
            for (const p of team) {
              if (p.ch.room !== room) continue;
              p.player.lastCommand = Infinity;
              if (!combat.inFight(p.player)) { const m = foes()[0]; if (m) { game.command(p.player, `${p.cls === 'mage' ? 'cast frost' : 'kill'} ${m.keywords[0]}`); if (p.cls === 'mage' && p.player.fight) p.player.fight.simFrost = true; continue; } } // (a mage opens with a spell, not by walking up)
              play(p, team);
            }
            game.tick(4); seconds += 4;
          }
        }
        if (boss) bosses += 1;
        if (game.rooms[room].pen) { team[0].ch.room = room; game.command(team[0].player, 'open pen'); }
      }
      return { done: true, deaths, seconds, bosses };
    } finally { game.death.dies = dies; }
  };
  for (const size of ARGS[5] ? [Number(ARGS[5])] : [1, 2, 3, 4]) {
    for (const t of TEAMS[size]) {
      const team = t.map(person);
      let done = 0, clean = 0, deaths = 0, seconds = 0;
      const n = Number(ARGS[0]);
      where = {};
      for (let i = 0; i < n; i++) { const r = once(team); if (r.done) { done++; seconds += r.seconds; if (!r.deaths) clean++; } deaths += r.deaths; }
      console.log(`${t.join(' + ').padEnd(40)} finished ${((100 * done) / n).toFixed(0).padStart(3)}%, without a death ${((100 * clean) / n).toFixed(0).padStart(3)}%, ${(deaths / n).toFixed(1)} deaths a visit, ${done ? (seconds / done / 60).toFixed(0) : '-'} minutes; deaths a visit: ${rooms.map((r) => r.split('/')[1]).filter((r) => where[r]).map((r) => `${r} ${(where[r] / n).toFixed(2)}`).join(', ')}`);
    }
  }
  fs.rmSync(dataDir, { recursive: true, force: true });
  process.exit(0);
}
if (DUNGEON) {
  const foes = String(ARGS[3]).split(',').map((spec) => {
    if (NAMED) return spec;
    const [, k, lv, x, d] = /^([not])(\d+)(?:x([\d.]+))?(?:d([\d.]+))?$/.exec(spec);
    const kind = { n: 'named', o: 'ordinary', t: 'tough' }[k];
    const base = require('../server/combat-rules').monsterStats(Number(lv), kind);
    combat.templates[`sim/${spec}`] = { ...combat.templates['sim/foe'], id: `sim/${spec}`, name: `a ${spec}`, keywords: [spec], level: Number(lv), kind, simDamage: Number(d || 1), ...(x ? { hits: Math.round(base.hits * Number(x)) } : {}) };
    return spec;
  });
  const spawn = combat.spawn.bind(combat);
  combat.spawn = (id, ...rest) => { const m = spawn(id, ...rest); const d = combat.templates[id].simDamage; if (d) { m.min = Math.floor(m.min * d); m.max = Math.floor(m.max * d); } return m; };
  const TEAMS = { 1: Object.keys(WEAPON).map((c) => [c]),
    2: [['warrior', 'priest'], ['rogue', 'priest'], ['warrior', 'mage'], ['holy warrior', 'rogue'], ['scout', 'mage'], ['warrior', 'scout']],
    3: [['warrior', 'mage', 'priest'], ['holy warrior', 'scout', 'rogue'], ['warrior', 'rogue', 'scout'], ['warrior', 'mage', 'scout']],
    4: [['warrior', 'rogue', 'mage', 'priest'], ['holy warrior', 'warrior', 'scout', 'rogue'], ['warrior', 'scout', 'mage', 'priest'], ['rogue', 'rogue', 'scout', 'mage'].filter((c, i, a) => a.indexOf(c) === i).concat('holy warrior')],
    5: [['warrior', 'rogue', 'mage', 'priest', 'scout'], ['warrior', 'holy warrior', 'rogue', 'scout', 'mage']], 6: [['warrior', 'holy warrior', 'rogue', 'scout', 'mage', 'priest'], ['warrior', 'holy warrior', 'rogue', 'scout', 'mage', 'mage2']] };
  for (const size of ARGS[4] ? [Number(ARGS[4])] : [1, 2, 3, 4]) {
    if (NAMED) {
      const t = combat.templates[foes[foes.length - 1]];
      const own = t.fits || { hits: [100, 100, 100, 100], damage: [100, 100, 100, 100] };
      const set = (h, d) => { t.fits = { hits: own.hits.map((x, i) => (i === Math.min(size, 4) - 1 && h ? h : x)), damage: (own.damage || [100, 100, 100, 100]).map((x, i) => (i === Math.min(size, 4) - 1 && d ? d : x)) }; };
      const given = (what) => (process.argv.some((a) => a.startsWith(`--${what}=`)) ? pct(what) : 0);
      if (process.argv.some((a) => a.startsWith('--aim='))) {
        const wins = () => TEAMS[size].map((c) => Number(line(c, foes, null).slice(0, 3)));
        const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
        for (const d of given('damage') ? [given('damage')] : size === 1 ? [70, 80, 90, 100] : [90, 100, 115, 130, 150]) {
          let lo = 10, hi = size === 1 ? 110 : 420;
          while (hi - lo > Math.max(1, lo * 0.02)) { const mid = Math.round((lo + hi) / 2); set(mid, d); if (mean(wins()) > pct('aim')) lo = mid; else hi = mid; if (hi - lo <= 1) break; }
          set(lo, d);
          Object.assign(spent, { rounds: 0, fights: 0 });
          const w = wins();
          console.log(`${foes[foes.length - 1]} ${size}: hits ${lo}% damage ${d}%: average ${mean(w).toFixed(0)}%, teams ${w.join('/')}, spread ${Math.sqrt(mean(w.map((x) => (x - mean(w)) ** 2))).toFixed(0)}, ${(spent.rounds / spent.fights).toFixed(0)} rounds`);
        }
        continue;
      }
      set(given('hits'), given('damage'));
      const strength = (by) => { t.fits = { ...own, hits: own.hits.map((h) => (h * by) / 100) }; };
      if (BY !== 100) strength(BY);
      const teams = () => { const w = TEAMS[size].map((c) => Number(line(c, foes, null).slice(0, 3))); return w.reduce((a, b) => a + b) / w.length; };
      if (FIND) { console.log(`${foes[foes.length - 1]} ${size}: ${find(teams, strength)}`); continue; }
      if (process.argv.includes('--brief')) { console.log(`${foes[foes.length - 1]} ${size} average ${teams().toFixed(0)}%`); continue; }
    }
    Object.assign(spent, { rounds: 0, fights: 0 });
    const got = TEAMS[size].map((t) => `${t.map((c) => c.split(' ').map((w) => w[0]).join('')).join('+')} ${line(t, foes, null).trim()}`);
    console.log(`level ${L}, ${size} v ${foes.join(',')}: ${got.join('; ')}; ${(spent.rounds / spent.fights).toFixed(0)} rounds`);
  }
  fs.rmSync(dataDir, { recursive: true, force: true });
  process.exit(0);
}
console.log(`Group fights on the game's own code: ${N} a line, seed ${SEED}. Win % without -> with the skill.`);
if (process.argv.includes('--check')) { // each class alone against one even foe, to compare with sim/northern-sea.js
  for (const cls of Object.keys(WEAPON)) {
    const p = person(cls);
    ready(p, null);
    const { attack, defence, maxHits, armourRed, weapon } = simPlayer(cls);
    console.log(cls.padEnd(14), line([cls], ['foe'], null), ' game: attack', combat.attackValue(p.ch), 'defence', combat.defenceValue(p.ch), 'Hits', pools(p.ch).hits, 'armor', Math.floor(game.inventory.armourTotal(p.ch) / 4), '| sim:', attack, defence, maxHits, armourRed, JSON.stringify(weapon && [weapon.min, weapon.max]));
  }
  process.exit(0);
}
if (SIXTY && process.argv.includes('--play')) {
  const tryOut = (t, skill, play) => {
    Object.assign(PLAY, { bearAt: 0.6, bearMe: 0.5, bearOnly: false, chainKeep: 9 }, play);
    Object.assign(spent, { rounds: 0, fights: 0, dry: 0, mageRounds: 0 });
    return `${line(t, ['maw'], skill)}, ${(spent.rounds / spent.fights).toFixed(0)} rounds${spent.mageRounds ? `, mage out of Power ${((100 * spent.dry) / spent.mageRounds).toFixed(0)}%` : ''}`;
  };
  for (const t of [['warrior', 'priest'], ['rogue', 'priest'], ['warrior', 'mage', 'priest'], ['holy warrior', 'mage', 'priest']]) {
    console.log(`\n${t.join(' + ')}`);
    for (const [n, sk, pl] of [['no Bear', 'bear-the-wound', {}], ['Bear and Mend', null, {}], ['Bear, me over 70%', null, { bearMe: 0.7 }], ['Bear under 35%', null, { bearAt: 0.35 }], ['Bear under 35%, me over 70%', null, { bearAt: 0.35, bearMe: 0.7 }], ['Bear, no Mend that round', null, { bearOnly: true }]]) console.log(`  ${n.padEnd(30)} ${tryOut(t, sk, { chainKeep: 999, ...pl })}`);
  }
  for (const t of [['warrior', 'mage', 'scout'], ['holy warrior', 'mage', 'priest'], ['warrior', 'mage', 'priest'], ['mage']]) {
    console.log(`\n${t.join(' + ')}`);
    for (const [n, k] of [['Firebolt only', 999], ['Chain always', 9], ['Chain above 30 Power', 30], ['Chain above 50 Power', 50]]) console.log(`  ${n.padEnd(30)} ${tryOut(t, null, { chainKeep: k })}`);
  }
  for (const p of ['priest', 'mage'].map(person)) { ready(p, null); console.log(p.cls, pools(p.ch)); }
  fs.rmSync(dataDir, { recursive: true, force: true });
  process.exit(0);
}
if (SIXTY) {
  const TEAMS = [['warrior', 'priest'], ['warrior', 'mage'], ['holy warrior', 'rogue'], ['scout', 'mage'], ['warrior', 'scout'], ['rogue', 'priest'],
    ['warrior', 'mage', 'priest'], ['holy warrior', 'scout', 'rogue'], ['warrior', 'rogue', 'scout'], ['warrior', 'mage', 'scout'], ['holy warrior', 'mage', 'priest']];
  for (const skill of ['bear-the-wound', 'vanish', 'chain-lightning']) {
    const who = { 'bear-the-wound': 'priest', vanish: 'rogue', 'chain-lightning': 'mage' }[skill];
    console.log(`\n${skill}, the First Overseer:`);
    for (const t of TEAMS) if (t.includes(who)) console.log(`  ${t.join(' + ').padEnd(34)} ${line(t, ['maw'], skill)} -> ${line(t, ['maw'], null)}`);
  }
  console.log('\nThe rest:');
  for (const t of [['warrior', 'scout'], ...Object.keys(WEAPON).map((c) => [c])]) console.log(`  ${t.join(' + ').padEnd(34)} ${line(t, ['maw'], null)}`);
  fs.rmSync(dataDir, { recursive: true, force: true });
  process.exit(0);
}
if (EIGHTY) {
  const boss = [['warrior', 'priest'], ['rogue', 'priest'], ['warrior', 'mage'], ['holy warrior', 'rogue'], ['scout', 'mage'], ['warrior', 'scout'], ['rogue', 'mage'],
    ['holy warrior', 'scout', 'rogue'], ['warrior', 'rogue', 'scout'], ['warrior', 'mage', 'scout'], ['warrior', 'mage', 'priest'], ['holy warrior', 'mage', 'priest']];
  const SKILL = { sunder: 'warrior', riposte: 'rogue', 'rapid-fire': 'scout', 'deep-frost': 'mage', banish: 'priest', 'divine-inspiration': 'holy warrior' };
  if (process.argv.includes('--play')) {
    for (const [t, foes] of [[['priest'], ['dead']], [['priest'], ['hard']], [['warrior', 'priest'], ['maw']], [['warrior', 'mage', 'priest'], ['maw']], [['warrior', 'priest'], ['foe', 'foe', 'foe']]]) {
      console.log(`\n${t.join(' + ')} against ${foes.join(', ')}:`);
      console.log(`  no Banish                           ${line(t, foes, 'banish')}`);
      for (const [n, pl] of [["once, before it's at hand", {}], ["any time it's at a distance", { banishMost: 99 }], ['and on undead above 60 Power', { banishDead: 60 }], ['and on undead above 40 Power', { banishDead: 40 }], ['and on undead always', { banishDead: 18 }]]) {
        Object.assign(PLAY, { banishMost: 1, banishDead: 999 }, pl);
        if (pl.banishDead && foes[0] !== 'dead') continue;
        console.log(`  ${n.padEnd(35)} ${line(t, foes, null)}`);
      }
    }
    for (const p of [person('priest')]) { ready(p, null); console.log(p.cls, pools(p.ch)); }
    fs.rmSync(dataDir, { recursive: true, force: true });
    process.exit(0);
  }
  for (const [skill, who] of Object.entries(SKILL)) {
    if (ARGS[2] && ARGS[2] !== skill) continue;
    for (const [what, foes] of [['Ymra Never-Knelt', ['maw']], ['three of your level', ['foe', 'foe', 'foe']], ['two, 9 below, on sight', ['duo', 'duo']], ['three, 14 below, on sight', ['trio', 'trio', 'trio']], ['one, 3 above', ['hard']], ...(skill === 'banish' ? [['one undead, 3 above', ['dead']]] : [])]) {
      console.log(`\n${skill}, ${what}:`);
      const teams = /below|above/.test(what) ? [[who]] : boss.filter((t) => t.includes(who));
      for (const t of teams) console.log(`  ${t.join(' + ').padEnd(34)} ${line(t, foes, skill)} -> ${line(t, foes, null)}`);
    }
  }
  console.log('\nAlone, Ymra Never-Knelt:');
  for (const c of Object.keys(WEAPON)) console.log(`  ${c.padEnd(34)} ${line([c], ['maw'], null)}`);
  fs.rmSync(dataDir, { recursive: true, force: true });
  process.exit(0);
}
if (NINETY || HUNDRED) {
  const TEAMS = [['warrior', 'priest'], ['rogue', 'priest'], ['warrior', 'mage'], ['holy warrior', 'rogue'], ['scout', 'mage'], ['warrior', 'scout'],
    ['holy warrior', 'scout', 'rogue'], ['warrior', 'rogue', 'scout'], ['warrior', 'mage', 'scout'], ['warrior', 'mage', 'priest'], ['holy warrior', 'mage', 'priest']];
  const SKILL = HUNDRED ? { 'last-stand': 'warrior', 'finishing-blow': 'rogue', heartseeker: 'scout', skyfall: 'mage', judgment: 'holy warrior' } : { 'battle-rhythm': 'warrior', 'black-venom': 'rogue', volley: 'scout', quicken: 'mage', sanctuary: 'priest', unshaken: 'holy warrior' };
  if (process.argv.includes('--play')) {
    for (const t of [['warrior', 'priest'], ['rogue', 'priest'], ['holy warrior', 'mage', 'priest']]) {
      console.log(`\n${t.join(' + ')}, the first warlord:\n  no Sanctuary    ${line(t, ['maw'], 'sanctuary')}`);
      for (const at of [0.5, 0.35, 0.25]) { PLAY.sanctAt = at; console.log(`  under ${100 * at}% Hits  ${line(t, ['maw'], null)}`); }
    }
    fs.rmSync(dataDir, { recursive: true, force: true });
    process.exit(0);
  }
  if (HUNDRED && ARGS[2] === 'sky') { // when the mage casts Skyfall (a tactic)
    for (const foes of [['harder'], ['hard'], ['foe'], ['duo', 'duo'], ['trio', 'trio', 'trio']]) {
      const tries = [['no Skyfall', 'skyfall', 'far']];
      for (const sky of ['far', 'held', 'quickened', 'late', 'first']) tries.push([sky, null, sky]);
      if (foes.length === 1) tries.push(['Thunderclap, no Skyfall', 'skyfall', 'held', true], ['Thunderclap and Skyfall', null, 'held', true]);
      console.log(`mage against ${foes.join(', ')}: ${tries.map(([n, skill, sky, clap = false]) => { PLAY.sky = sky; PLAY.clap = clap; Object.assign(spent, { rounds: 0, fights: 0, dry: 0, mageRounds: 0 }); const l = line(['mage'], foes, skill); return `${n} ${l.slice(0, 4)} (${(spent.rounds / spent.fights).toFixed(1)} rounds, dry ${((100 * spent.dry) / spent.mageRounds).toFixed(0)}%)`; }).join('; ')}`);
    }
    fs.rmSync(dataDir, { recursive: true, force: true });
    process.exit(0);
  }
  if (!ARGS[2] || ARGS[2] === 'warlords') {
    if (HUNDRED) console.log('\nThe King from the Songs, or Sessarine (2,912 Hits), all skills:');
    else console.log('\nThe warlords, all skills: the first / the second, a quarter weaker:');
    for (const t of [...Object.keys(WEAPON).map((c) => [c]), ...TEAMS]) console.log(`  ${t.join(' + ').padEnd(34)} ${line(t, ['maw'], null)}${HUNDRED ? '' : ` / ${line(t, ['second'], null)}`}`);
  }
  for (const [skill, who] of Object.entries(SKILL)) {
    if (ARGS[2] && ARGS[2] !== skill) continue;
    for (const [what, foes] of [[HUNDRED ? 'the King or Sessarine' : 'the first warlord', ['maw']], ['three of your level', ['foe', 'foe', 'foe']], ['two, 9 below, on sight', ['duo', 'duo']], ['three, 14 below, on sight', ['trio', 'trio', 'trio']], ['one, 3 above', ['hard']]]) {
      console.log(`\n${skill}, ${what}:`);
      const teams = /below|above/.test(what) ? [[who]] : TEAMS.filter((t) => t.includes(who));
      for (const t of teams) console.log(`  ${t.join(' + ').padEnd(34)} ${line(t, foes, skill)} -> ${line(t, foes, null)}`);
    }
  }
  fs.rmSync(dataDir, { recursive: true, force: true });
  process.exit(0);
}
if (SEVENTY) {
  const boss = [['warrior', 'priest'], ['warrior', 'mage'], ['holy warrior', 'rogue'], ['scout', 'mage'], ['warrior', 'scout'], ['rogue', 'priest'],
    ['warrior', 'mage', 'priest'], ['holy warrior', 'scout', 'rogue'], ['warrior', 'rogue', 'scout'], ['warrior', 'mage', 'scout'], ['holy warrior', 'mage', 'priest']];
  const SKILL = { 'shield-wall': 'warrior', hamstring: 'rogue', snare: 'scout', ward: 'mage', 'healing-circle': 'priest', verdict: 'holy warrior', 'bear-the-wound': 'holy warrior' };
  const only = ARGS[2];
  if (process.argv.includes('--play')) { // Healing circle in bigger fights, and Verdict kept for later
    const tryOut = (t, foes, skill, play) => { Object.assign(PLAY, { circleAt: 0.7, verdictKeep: 14 }, play); return line(t, foes, skill); };
    for (const [t, foes] of [[['warrior', 'rogue', 'scout', 'priest'], ['maw', 'foe', 'foe', 'foe']], [['warrior', 'rogue', 'mage', 'priest'], ['hard', 'hard', 'hard', 'hard', 'hard', 'hard']], [['warrior', 'holy warrior', 'rogue', 'scout', 'priest'], ['maw', 'maw']], [['rogue', 'scout', 'priest'], ['foe', 'foe', 'foe', 'foe', 'foe']]]) {
      console.log(`\n${t.join(' + ')} against ${foes.join(', ')}:`);
      console.log(`  no circle ${tryOut(t, foes, 'healing-circle', {})}`);
      for (const c of [0.8, 0.7, 0.5]) console.log(`  circle when two are under ${100 * c}%: ${tryOut(t, foes, null, { circleAt: c })}`);
    }
    for (const [t, foes] of [[['holy warrior'], ['hard']], [['holy warrior'], ['foe']], [['holy warrior', 'rogue'], ['maw']]]) {
      console.log(`\n${t.join(' + ')} against ${foes.join(', ')}:`);
      console.log(`  no Verdict ${tryOut(t, foes, 'verdict', {})}`);
      for (const k of [8, 14, 24]) console.log(`  Verdict while over ${k} Power: ${tryOut(t, foes, null, { verdictKeep: k })}`);
    }
    fs.rmSync(dataDir, { recursive: true, force: true });
    process.exit(0);
  }
  for (const [skill, who] of Object.entries(SKILL)) {
    if (only && only !== skill) continue;
    HOLY_GOD = skill === 'bear-the-wound' ? 'ilomadar' : 'praxas';
    for (const [what, foes] of [['the Coiled Saint', ['maw']], ['three of your level', ['foe', 'foe', 'foe']], ['two, 9 below, on sight', ['duo', 'duo']], ['three, 14 below, on sight', ['trio', 'trio', 'trio']], ['one, 3 above', ['hard']]]) {
      console.log(`\n${skill}, ${what}:`);
      const teams = /below|above/.test(what) ? [[who]] : boss.filter((t) => t.includes(who) && !(skill === 'bear-the-wound' && t.includes('priest')));
      for (const t of teams) console.log(`  ${t.join(' + ').padEnd(34)} ${line(t, foes, skill)} -> ${line(t, foes, null)}`);
    }
  }
  HOLY_GOD = 'praxas';
  console.log('\nAlone, the Coiled Saint:');
  for (const c of Object.keys(WEAPON)) console.log(`  ${c.padEnd(34)} ${line([c], ['maw'], null)}`);
  fs.rmSync(dataDir, { recursive: true, force: true });
  process.exit(0);
}
for (const [skill, teams] of [
  ['challenge', [['mage', 'warrior'], ['rogue', 'warrior'], ['priest', 'warrior'], ['mage', 'warrior', 'priest'], ['mage', 'scout', 'warrior'], ['rogue', 'scout', 'warrior']]],
  ['guard', [['mage', 'holy warrior'], ['rogue', 'holy warrior'], ['priest', 'holy warrior'], ['mage', 'priest', 'holy warrior'], ['mage', 'scout', 'holy warrior'], ['rogue', 'scout', 'holy warrior']]],
]) {
  for (const [what, foes, size] of [['Grandmother Maw', ['maw'], 0], ['two ordinary', ['foe', 'foe'], 2], ['three ordinary', ['foe', 'foe', 'foe'], 0]]) {
    console.log(`\n${skill}, ${what}:`);
    for (const t of teams) if (!size || t.length === size) console.log(`  ${t.join(' + ').padEnd(34)} ${line(t, foes, skill)} -> ${line(t, foes, null)}`);
  }
}
fs.rmSync(dataDir, { recursive: true, force: true });
process.exit(0);
