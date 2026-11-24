// One fight under the draft rules. Distances: 2 = far, 1 = close, 0 = melee.
const R = require('./rules');

// Seeded random numbers (mulberry32), so every run repeats exactly.
function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    pct: (chance) => Math.floor(next() * 100) + 1 <= chance,
    range: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
  };
}

const MAX_ROUNDS = 200;

function fight(player, monsters, rng, opts = {}) {
  const p = { ...player };
  const ms = monsters.map((m) => ({ ...m, dist: opts.startDist ?? 2, away: 0 }));
  const log = { rounds: 0, stuns: 0, spoiled: 0, crits: 0, zeroSaves: 0 };
  // Counters for diagnosis only; they don't change any rolls.
  const diag = { swings: 0, hits: 0, dealt: 0, healed: 0, taken: 0, actions: {} };
  const act = (name) => { diag.actions[name] = (diag.actions[name] || 0) + 1; };
  // With opts.precast the priest cast Blessing before the fight.
  let blessRounds = opts.precast && p.cls === 'priest' ? 6 : 0;
  // Mage Armour. With opts.precast the mage cast it before the fight and
  // waited for Power to refill.
  let armourRounds = opts.precast && p.cls === 'mage' ? 11 : 0;
  let inspireRounds = 0; // Divine Inspiration
  let stunned = false;
  let reloading = false;
  let opening = p.hidden;
  let zeroUsed = false;
  let atZero = false;
  let dead = false;

  const present = () => ms.filter((m) => m.hits > 0 && m.away === 0);
  const remaining = () => ms.filter((m) => m.hits > 0);

  function playerHits(target, weapon, mod, mult) {
    const ch = R.hitChance(p.attack, target.defence, mod + (blessRounds > 0 ? 10 : 0));
    diag.swings++;
    if (!rng.pct(ch)) return false;
    diag.hits++;
    let dmg = rng.range(weapon.min, weapon.max);
    if (!weapon.firearm) dmg += weapon.dexBonus ? R.statBonus(p.s.dex) : R.statBonus(p.s.str);
    dmg += p.skillDmg;
    dmg = Math.floor(dmg * mult);
    if (rng.pct(R.critChance(p.s.dex, (weapon.crit && p.cls === 'rogue') ? weapon.crit : 0))) {
      dmg = Math.floor(dmg * 1.5);
      log.crits++;
    }
    target.hits -= Math.max(1, dmg - target.armourRed);
    diag.dealt += Math.max(1, dmg - target.armourRed);
    if (weapon.firearm && target.hits > 0 && target.gunShy) {
      const big = dmg >= target.maxHits / 3;
      if (rng.pct(big ? 60 : 30)) target.away = 3;
    }
    return true;
  }

  function spell(target, min, max, bonusStat) {
    // Spells: the draft gives no hit roll, so they always land.
    const s = R.spellAtLevel(min, max, p.level);
    const dmg = rng.range(s.min, s.max) + R.statBonus(p.s[bonusStat]);
    target.hits -= Math.max(1, dmg - target.armourRed);
  }

  while (!dead && remaining().length > 0 && log.rounds < MAX_ROUNDS) {
    log.rounds++;
    let casting = null; // a long spell resolving at the end of the round
    let reloadSpoiled = false;
    let reloadingNow = false; // this round is spent reloading
    const targets = present();
    const t = targets.sort((a, b) => a.dist - b.dist)[0];

    // --- Player acts ---
    if (stunned) {
      stunned = false;
      act('stunned');
    } else if (t) {
      const w = p.weapon;
      if (p.cls === 'mage') {
        if (armourRounds === 0 && p.power >= 5) { p.power -= 5; armourRounds = 11; } // Mage Armour, 10 rounds
        else if (p.power >= 4) { p.power -= 4; casting = { kind: 'firebolt', target: t }; }
        else if (p.power >= 2) { p.power -= 2; spell(t, 1, 4, 'int'); }
        else if (t.dist > 0) { t.dist--; }
        else playerHits(t, w, 0, 1);
      } else if (p.cls === 'priest' && p.hits < p.maxHits / 2 && p.power >= 4) {
        p.power -= 4; casting = { kind: 'mend' }; act('mend');
      } else if (p.cls === 'priest' && blessRounds === 0 && p.power >= 7) {
        p.power -= 3; blessRounds = 6; act('bless'); // +10% for 5 rounds after this one
      } else if (w.firearm) {
        if (reloading) { reloadingNow = true; }
        else {
          const mod = (t.dist === 2 ? 10 : 0) + (t.dist === 0 ? -10 : 0);
          playerHits(t, w, mod, 1);
          reloading = true;
        }
      } else if (w.ranged) {
        let mod = t.dist === 2 ? 10 : 0;
        if (p.cls === 'scout' && p.stam >= 3) { p.stam -= 3; mod += 15; }
        playerHits(t, w, mod, 1);
      } else if (t.dist > 0) {
        t.dist--;
        act('advance');
      } else {
        act('attack');
        // Divine Inspiration: 5 rounds; casting it doesn't use the round.
        if (p.cls === 'priest' && inspireRounds === 0 && p.power >= 9) {
          p.power -= 5; inspireRounds = 5; act('inspire');
        }
        let mod = 0, mult = 1;
        if (opening) { mod += 20; mult = 2; opening = false; }
        else if (p.cls === 'warrior' && p.stam >= 4) { p.stam -= 4; mod -= 10; mult = 1.5; }
        playerHits(t, w, mod, mult);
        if (inspireRounds > 0 && t.hits > 0) playerHits(t, w, 0, 1); // extra attack
        if (p.offhand && t.hits > 0) {
          const off = { ...p.offhand };
          const ch = R.hitChance(p.attack, t.defence, -20 + (blessRounds > 0 ? 10 : 0));
          if (rng.pct(ch)) {
            let dmg = rng.range(off.min, off.max) + Math.floor(R.statBonus(p.s.str) / 2) + p.skillDmg;
            if (rng.pct(R.critChance(p.s.dex, 5))) { dmg = Math.floor(dmg * 1.5); log.crits++; }
            t.hits -= Math.max(1, dmg - t.armourRed);
          }
        }
      }
    }

    // --- Monsters act (at most three attack) ---
    let attackers = 0;
    for (const m of present()) {
      if (m.dist > 0) { m.dist = Math.max(0, m.dist - m.speed); continue; }
      if (attackers >= 3) continue;
      attackers++;
      if (!rng.pct(R.hitChance(m.attack, p.defence))) continue;
      const extraArmour = armourRounds > 0 ? 3 + Math.floor(p.level / 5) : 0;
      const dmg = Math.max(1, rng.range(m.min, m.max) - p.armourRed - extraArmour);
      diag.taken += dmg;
      if (casting && rng.pct(R.spoilChance(p.s.wil, p.shield))) { casting = null; log.spoiled++; }
      if (reloadingNow) reloadSpoiled = true;
      if (atZero) { dead = true; break; }
      p.hits -= dmg;
      if (p.hits <= 0) {
        if (!zeroUsed && rng.pct(R.willChance(p.s.wil, -10))) {
          zeroUsed = true; atZero = true; p.hits = 0; log.zeroSaves++;
        } else { dead = true; break; }
      } else if (dmg >= Math.ceil(p.maxHits / 3)) {
        if (!rng.pct(R.willChance(p.s.wil))) { stunned = true; log.stuns++; }
      }
    }
    if (dead) break;

    // --- End of round ---
    if (casting && casting.kind === 'firebolt' && casting.target.hits > 0) spell(casting.target, 3, 8, 'int');
    if (casting && casting.kind === 'mend') {
      const heal = R.spellAtLevel(4, 8, p.level);
      const before = p.hits;
      p.hits = Math.min(p.maxHits, p.hits + rng.range(heal.min, heal.max) + R.statBonus(p.s.spi));
      diag.healed += p.hits - before;
      if (p.hits > 0) atZero = false;
    }
    // A reload takes the round after firing; a hit during it means reloading
    // again next round.
    if (reloadingNow && !reloadSpoiled) reloading = false;
    if (blessRounds > 0) blessRounds--;
    if (armourRounds > 0) armourRounds--;
    if (inspireRounds > 0) inspireRounds--;
    if (p.maxStam && log.rounds % 2 === 0) p.stam = Math.min(p.maxStam, p.stam + 1);
    for (const m of ms) {
      if (m.away > 0 && --m.away === 0 && !rng.pct(50)) m.hits = 0; // didn't come back
    }
  }

  return {
    diag,
    won: !dead && remaining().length === 0,
    timedOut: log.rounds >= MAX_ROUNDS,
    rounds: log.rounds,
    lostPct: dead ? 100 : Math.round(((p.maxHits - p.hits) / p.maxHits) * 100),
    stuns: log.stuns,
    spoiled: log.spoiled,
    zeroSaves: log.zeroSaves,
  };
}

module.exports = { makeRng, fight };
