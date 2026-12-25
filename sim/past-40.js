// Shared by the tools for levels past 40 (sim/northern-sea.js,
// sim/deep-ice.js, sim/below.js, sim/rampart.js, sim/border.js and sim/last-door.js): the test characters, the monsters, and the fights alone
// and in groups. Usage: require('./past-40')(fightsPerLine, firstSeed).
const R = require('./rules');
const { makeRng, fight } = require('./fight-skills');
const { builtPlayer, builtOpts } = require('./built');
const CR = require('../server/combat-rules');

module.exports = (N, firstSeed) => {
const BUILDS = ['warrior', 'rogue', 'scout', 'mage', 'priest:ilomadar', 'priest:krakatal', 'priest:praxas',
  'holy warrior:ilomadar', 'holy warrior:krakatal', 'holy warrior:praxas'];
const SHORT = (b) => b.replace('holy warrior', 'hw').replace('priest', 'pr');

function player(build, L, gear) {
  const [cls, god] = build.split(':');
  const p = builtPlayer(cls, L, { weapon: god && god !== 'praxas' ? 'mace' : undefined, ...gear });
  if (gear && R.CLASSES[cls].grow.includes('dex')) { // gear adds at most +2 Dexterity (sim/built.js does this only for its own gear)
    const cut = Math.max(0, gear.gearStats - 2);
    p.s = { ...p.s, dex: p.s.dex - cut }; p.attack -= cut; p.defence -= cut;
  }
  const c = R.CLASSES[cls];
  const raw = { ...c.stats };
  const uncapped = { ...c.stats };
  const g = c.grow;
  const order = [...g, ...Object.keys(raw).filter((k) => !g.includes(k))];
  for (let i = 0; i < Math.floor(L / 5); i++) {
    uncapped[g[(2 * i) % g.length]]++; uncapped[g[(2 * i + 1) % g.length]]++;
    let left = 2;
    for (let j = 0; j < order.length && left; j++) {
      const k = j < g.length ? g[(2 * i + j) % g.length] : order[j];
      if (raw[k] < 25) { raw[k]++; left--; }
    }
  }
  const s0 = p.s;
  const d = {};
  p.s = { ...s0 };
  for (const k of Object.keys(raw)) { d[k] = raw[k] - uncapped[k]; p.s[k] += d[k]; }
  const holy = cls === 'priest' || cls === 'holy warrior';
  const sp = holy ? Math.max(0, R.statBonus(p.s.spi)) - Math.max(0, R.statBonus(s0.spi)) : 0;
  const extra = Math.max(0, Math.floor((L - 40) / 3));
  p.attack += d.dex + extra; p.defence += d.dex + extra + sp;
  p.skillDmg += Math.floor((20 + extra) / 5) - 4;
  p.maxHits += d.str + d.hea; p.hits = p.maxHits;
  if (p.maxStam) { p.maxStam += d.str + d.hea; p.stam = p.maxStam; }
  if (p.maxPower) { p.maxPower = c.power ? p.s[c.power] + L : Math.floor((p.s.spi + L) / 2); p.power = p.maxPower; }
  return p;
}
function monster(level, kind = 'ordinary', hitsMult = 3, dmgMult = 1.5) {
  if (kind !== 'named') return R.monsterAtLevel(level, kind);
  const m = R.monsterAtLevel(level, 'ordinary');
  const hits = Math.floor(m.hits * hitsMult);
  return { ...m, kind, hits, maxHits: hits, min: Math.floor(m.min * dmgMult), max: Math.floor(m.max * dmgMult) };
}
const SIGHT = { precast: false, startDist: 1, tune: { armourUp: true } };
const WAITS = { precast: true };
// Level 45 skills that work alone, as switches for the fight. All as
// approved except Pinning shot, drafted here as once a fight ("variants"
// measures it without a limit).
const NEW = {
  mage: (t, L) => ({ spellMult: t.spellMult * (1.15 + 0.05 * Math.floor((L - 45) / 10)) }),
  scout: () => ({ pin: true, pinMax: 1 }), priest: () => ({ renewAt: 0.6 }), rogue: () => ({ openMult: 3 }),
};
// Level 55 skills (design/archive/deep-ice-draft.md), by class or class:god. The
// gods' gifts as drafted: they don't take the round. Bear the wound (Ilomadar)
// needs a friend, so it isn't here.
const NEW55 = {
  warrior: () => ({ secondWind: 0.25 }), rogue: () => ({ vanish: true }), scout: (t, L) => ({ steady: 3 + Math.floor((L - 55) / 10) }),
  mage: () => ({ chain: true }), 'priest:krakatal': () => ({ forgefire: true, giftFree: true }), 'priest:praxas': () => ({ verdict: 0.25, giftFree: true }), 'holy warrior': () => ({ oath: 2 }),
};
// Level 65 skills (design/archive/below-draft.md). Holy warriors get their god's
// second gift. Hamstring and Snare are as drafted there, not as first
// approved; the test mage Wards only against two or more. Ilomadar's gift, and the priests' Healing circle, need a friend.
const NEW65 = {
  warrior: () => ({ wall: 3 }), rogue: (t, L, diff) => ({ ham: 4, hamTries: 1, hamSave: CR.monsterSave(L + diff, L) }), scout: (t, L, diff) => ({ snare: 3, snareAlways: true, snareAll: true, snareSave: CR.monsterSave(L + diff, L) }),
  mage: (t, L) => ({ ward: Math.floor(L / 2), wardSolo: false }), 'holy warrior:krakatal': () => ({ forgefire: true, giftFree: true }), 'holy warrior:praxas': () => ({ verdict: 0.25, giftFree: true }),
};
// Level 75 skills (design/archive/rampart-draft.md). Rapid fire and Deep frost are
// as drafted there, not as first approved. Priests'
// Banish is cast only to open a fight.
const NEW75 = {
  warrior: () => ({ sunder: 0.5 }), rogue: () => ({ riposte: 20 }), scout: () => ({ rapid: 50, rapidOther: true }), mage: () => ({ deep: true, deepMult: 2 }),
  priest: () => ({ banish: 1, banishOpen: true }), 'holy warrior': () => ({ hwInspire: true }),
};
// Level 85 skills (design/archive/border-draft.md). Unshaken only counts for the
// holy warrior here, and Sanctuary for the priest. Black venom (in options())
// does double damage, as drafted there, not as first approved.
const NEW85 = {
  warrior: () => ({ rhythm: 20 }), rogue: () => ({ blackVenom: { rounds: 8, save: 10, mult: 2 } }), scout: () => ({ volley: true }), mage: () => ({ quicken: 'instant' }),
  priest: () => ({ sanct: 2 }), 'holy warrior': () => ({ unshaken: 15 }),
};
// Level 95 skills (design/archive/last-door-draft.md). The priests' Call back brings
// back the dead between fights, so it isn't here.
const NEW95 = {
  warrior: () => ({ last: 3 }), rogue: () => ({ finish: 2 }), scout: () => ({ heart: 1 }), mage: () => ({ sky: 1 }), 'holy warrior': () => ({ judge: 2 }),
};
// skills: true = all of them; 85 = all but the level 95 ones; 75 = all but the level 85 ones too; 45 = only the level 45 ones; 55 = those and
// the level 55 ones; 65 = those and the level 65 ones; false = none.
function options(build, L, diff, how, skills = true) {
  const [cls, god] = build.split(':');
  const o = { ...builtOpts(cls, L, diff, how), god };
  if (skills && L >= 45 && NEW[cls]) o.tune = { ...o.tune, ...NEW[cls](o.tune, L) };
  const late = NEW55[build] || NEW55[cls];
  if ((skills === true || skills >= 55) && L >= 55 && late) o.tune = { ...o.tune, ...late(o.tune, L) };
  const last = NEW65[build] || NEW65[cls];
  if ((skills === true || skills >= 65) && L >= 65 && last) o.tune = { ...o.tune, ...last(o.tune, L, diff) };
  const newest = NEW75[build] || NEW75[cls];
  if ((skills === true || skills >= 75) && L >= 75 && newest) o.tune = { ...o.tune, ...newest(o.tune, L, diff) };
  const top = NEW85[build] || NEW85[cls];
  if ((skills === true || skills >= 85) && L >= 85 && top) o.tune = { ...o.tune, ...top(o.tune, L, diff) };
  const final = NEW95[build] || NEW95[cls];
  if (skills === true && L >= 95 && final) o.tune = { ...o.tune, ...final(o.tune, L, diff) };
  const bv = o.tune.blackVenom;
  if (bv && o.pPoison) o.pPoison = { ...o.pPoison, rounds: bv.rounds, save: Math.max(5, o.pPoison.save - bv.save), max: Math.floor(o.pPoison.max * (bv.mult || 1)), min: bv.mult > 1 ? bv.mult : o.pPoison.min, spread: bv.spread };
  return o;
}
let seed = firstSeed;
const nextSeed = () => seed++;
function one(build, L, foes, how, skills, hidden) {
  const p = player(build, L);
  if (hidden) p.hidden = true;
  const rng = makeRng(seed++);
  const o = options(build, L, foes[0].level - L, how, skills);
  let w = 0, rounds = 0, lost = 0;
  for (let i = 0; i < N; i++) {
    const r = fight(p, foes, rng, o);
    if (r.won) { w++; rounds += r.rounds; lost += (r.lostPct / 100) * p.maxHits; }
  }
  return { win: (100 * w) / N, secs: w ? (rounds / w) * 6 + (lost / w) * 8 + 30 : 0, rounds: w ? rounds / w : 0 };
}
function line(label, L, foes, how) {
  const rs = BUILDS.map((b) => ({ b, ...one(b, L, foes, how) }));
  const avg = rs.reduce((a, r) => a + r.win, 0) / rs.length;
  const low = rs.reduce((a, r) => (r.win < a.win ? r : a));
  console.log(`${label.padEnd(44)} ${avg.toFixed(0).padStart(3)}%  lowest ${SHORT(low.b)} ${low.win.toFixed(0)}`);
  return rs;
}

function averageDamage(build, L, boss) { // a round, over a fight of 20 rounds
  const rng = makeRng(seed++);
  const o = { ...options(build, L, boss.level - L, WAITS), maxRounds: 20 };
  let t = 0;
  for (let i = 0; i < 200; i++) t += 1e6 - fight(player(build, L), [{ ...boss, hits: 1e6, maxHits: 1e6, attack: -999, min: 0, max: 0 }], rng, o).foeHits;
  return t / 200 / 20;
}
function group(team, L, boss) {
  const rng = makeRng(seed++);
  const dmg = team.map((b) => averageDamage(b, L, boss));
  const ps = team.map((b) => player(b, L));
  let w = 0, fallen = 0;
  for (let i = 0; i < N; i++) {
    let hits = boss.hits, healsLeft = {};
    for (let k = 0; k < team.length && hits > 0; k++) {
      let rest = 0, heal = null;
      for (let j = k + 1; j < team.length; j++) {
        if (team[j].startsWith('priest')) {
          const s = R.spellAtLevel(4, 8, L), b = R.statBonus(ps[j].s.spi);
          heal = { casts: Math.floor(ps[j].maxPower / 4), min: s.min + b, max: s.max + b, at: 0.6, dmg: dmg[j] };
        } else rest += dmg[j];
      }
      const r = fight(ps[k], [{ ...boss, hits }], rng, { ...options(team[k], L, boss.level - L, k ? { precast: true, startDist: 1 } : WAITS), allyDmg: rest, allyHeal: heal });
      hits = r.won ? 0 : r.foeHits;
      if (!r.won) fallen++;
    }
    if (hits <= 0) w++;
  }
  return { win: (100 * w) / N, fallen: fallen / N };
}
const PAIRS = [['warrior', 'priest:ilomadar'], ['warrior', 'mage'], ['holy warrior:praxas', 'rogue'], ['scout', 'mage'], ['warrior', 'scout'], ['rogue', 'priest:praxas']];
const THREES = [['warrior', 'mage', 'priest:ilomadar'], ['holy warrior:praxas', 'scout', 'rogue'], ['warrior', 'rogue', 'scout'], ['warrior', 'mage', 'scout'], ['holy warrior:krakatal', 'mage', 'priest:praxas']];
return { BUILDS, SHORT, SIGHT, WAITS, NEW, NEW55, NEW65, NEW75, NEW85, NEW95, player, monster, options, one, line, averageDamage, group, PAIRS, THREES, nextSeed };
};
