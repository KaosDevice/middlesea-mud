// One fight with the full class skill lists (build step 7, part 2, half
// B): the same model as fight.js, plus the new skills, the gods' gifts and
// holy warriors. fight.js is left exactly as it was, so the main run's
// fingerprint still proves the tuned numbers haven't moved.
//
// The tactics (when the test character uses each skill) are SIM-ONLY
// choices by Claude, meant to be sensible rather than perfect:
//   warrior: Heavy blow every round it can; Shield bash once per fight, on
//     first reaching melee; Cleave when two foes are in melee (from 25); Iron stance
//     when a fight reaches melee (from 35).
//   rogue: two daggers; Dirty trick once per fight on reaching melee
//     (from 15); Evade when below 70% Hits (from 25); both take the round.
//     Precise strike when Stamina allows (from 35).
//   scout: Aimed shot every shot; Quick shot once per fight (from 25);
//     Mark prey on the target (from 35).
//   mage: Mage Armour, Firebolt; Frost grip once on each foe still at a
//     distance (from 15); Thunderclap against two or more (from 25); Blink when
//     hurt and in melee (from 35). No Spark (not in the approved list).
//   priest: Mend below half Hits, Blessing, Divine Inspiration; their
//     god's gift; Smite in reach (from 25).
//   holy warrior: Heavy blow; their god's gift; Shield bash once per
//     fight (from 15); Mend below half Hits (from 25); Blessing (from 35).
// Gifts: Kindle when not burning (free); Endure when below 40% Hits; Rebuke on
// the target once per fight.
const R = require('./rules');
const { makeRng } = require('../server/rng');

const MAX_ROUNDS = 200;

function fight(player, monsters, rng, opts = {}) {
  const p = { ...player };
  const god = opts.god || null;
  // Tuning switches for experiments (sim/tune-skills.js). The defaults are
  // the game as built: the approved draft plus the four fixes the user
  // chose on 25 November 2026 (Evade and Dirty trick take your round and
  // are 10% each; Quick shot once per fight; Kindle doesn't use your round;
  // holy warriors' Spirit bonus to Defence is in rules.js).
  const T = {
    trickPct: 10, evadePct: 10, trickAction: true, evadeAction: true,
    quickCost: 5, quickMod: 0, quickOnce: true, quickNoAim: false, kindleFree: true,
    // Heavy blow as approved: +50% damage, -10% to hit, 4 Stamina (sim/tune-heavy.js tries others).
    heavyMult: 1.5, heavyMod: -10, heavyCost: 4,
    // Critical misses (draft, sim/crit-miss.js), all off by default:
    // critMiss - 5% of your missed blows lose your next turn; dropPct of
    //   those drop your weapon, and picking it up costs another turn.
    // misfirePct - a cast's chance to misfire (Power spent, no effect).
    // monsterCritPct - monster critical hits (1.5x damage).
    // monsterCritMiss - 5% of monster misses lose its next attack; 10% of
    //   those: 'drop' (a weapon: another lost attack) or 'injure' (tooth
    //   and claw: 1-3 damage to itself).
    critMiss: false, critMissPct: 5, dropPct: 10, misfirePct: 0,
    monsterCritPct: 0, monsterCritMiss: false, monsterFumble: 'injure',
    // Mage fixes (sim/mage-fixes.js). The defaults are the game as built
    // since the mage fix the user approved on 28 November 2026 (A+B+F+I:
    // armourRounds 50, armourDef 10, spellMult 1.25, clapMult 2). Before
    // it: armourRounds 11, armourDef 0, spellMult 1, clapMult 1
    // (BEFORE_MAGE_FIX below).
    // armourRounds - how long Mage Armour lasts (rounds).
    // armourUp - Mage Armour already up when the fight starts, even on sight
    //   (as if it lasted long enough to keep up between fights).
    // armourDef - Mage Armour also makes you harder to hit (-N% to monsters' hit chance).
    // armourExtra - extra reduction from Mage Armour on top of 3 + level/5.
    // boltSafe - a blow can't spoil a mage's spell.
    // spellMult - mage spell damage multiplier.
    // blink - false: the test mage never casts Blink (a tactic, not a rule).
    // powerPerLevel - extra Power for a mage per level (0 = Intellect + level, as built).
    // boltCost - Firebolt's Power cost (4 as built).
    armourRounds: 50, armourUp: false, armourDef: 10, armourExtra: 0, boltSafe: false, spellMult: 1.25, blink: true,
    // clapMult - Thunderclap damage multiplier (on top of spellMult).
    powerPerLevel: 0, boltCost: 4, clapMult: 2,
    // Mage trials (sim/mage-whatif.js, combat draft section 30), as built by default:
    // blinkAt - the test mage Blinks in melee below this share of Hits
    //   (0.5 as built; a tactic, not a rule; blink: false = never).
    // spellSmooth - mage spell dice grow a little every level (on average
    //   +0.3 a level) instead of +1/+2 every 5 levels; the same at each step.
    blinkAt: 0.5, spellSmooth: false,
    // bowDex - share of the Dexterity bonus a bow adds to damage (1 as
    // built; draft trial in sim/trim-ws.js, combat draft section 25).
    bowDex: 1,
    // Priest and holy warrior trials (sim/priest-whatif.js, combat draft
    // section 26), all as built by default:
    // blessFree - Blessing doesn't use the round (cast as a free move).
    // mendAt - Mend when below this share of Hits (0.5 as built; 0 = never).
    // smiteFrom - the level priests get Smite (25 as built).
    // smiteMult - Smite damage multiplier.
    // holyPowerMult - Power pool multiplier for priests and holy warriors.
    // holyDmg - extra damage on priests' and holy warriors' weapon blows.
    // smiteReserve - Power the test priest keeps back when it Smites (a
    //   tactic, not a rule: 4 as built, i.e. Smite with 10 or more).
    // smiteCost - Smite's Power cost (6 as built).
    // hwBlessFirst - the test holy warrior casts Blessing before the fight
    //   (from 35), as the test priest already does (a tactic, not a rule;
    //   combat draft section 29). Off as built.
    blessFree: false, mendAt: 0.5, smiteFrom: 25, smiteMult: 1, holyPowerMult: 1, holyDmg: 0, smiteReserve: 4, smiteCost: 6,
    hwBlessFirst: false,
    // Rogue trials (sim/rogue-whatif.js, combat draft section 27), all as
    // built by default. Tactics (no rule change):
    // trickUse - 'once' (as built: once per fight on reaching melee),
    //   'renew' (again whenever it has run out) or 'never'.
    // evadeAt - Evade when below this share of Hits (0.7 as built; 0 =
    //   never; 1 = whenever it has run out).
    // precise - false: the test rogue never uses Precise strike.
    // Rules:
    // offStr - share of the Strength bonus the off-hand blow adds (0.5 as built).
    // offMod - the off-hand blow's to-hit modifier (-20 as built).
    // rogueCrit - critical chance a rogue's dagger adds (as built: the
    //   weapon's own, 5); a number replaces it on main and off hand.
    trickUse: 'once', evadeAt: 0.7, precise: true, offStr: 0.5, offMod: -20, rogueCrit: null,
    // Level 45 skills (sim/northern-sea.js, design/archive/northern-sea-draft.md), all off:
    // openMult - an opening strike's damage (2 as built; Deep cut 3).
    // pin - Pinning shot: a ranged hit (5 Stamina) keeps the target off for 2 rounds,
    //   at most pinMax times a fight.
    // renewAt - Renewal (6 Power, takes the round) when below this share of
    //   Hits: 4 + half the Spirit bonus back a round, 5 rounds. 0 = never.
    openMult: 2, pin: false, pinMax: Infinity, renewAt: 0,
    // Level 55 skills (sim/deep-ice.js, design/archive/deep-ice-draft.md), all off:
    // secondWind - once a fight, below half Hits: this share of them back; takes the round.
    // vanish - once a fight, in melee: 10 Stamina and the round to hide. Nothing
    //   hits you that round, and the next blow is a strike from hiding.
    //   vanishFree: it doesn't take the round.
    // steady - extra damage on ranged hits.
    // chain - Chain lightning (chainCost Power): 5-12 + Intellect bonus, half to
    //   up to two others (chainShare). chainSolo: cast at a single foe;
    //   chainMany: cast at two or more, in place of Thunderclap (tactics).
    // forgefire - 8 Power, 5 rounds: a foe that hits you burns for 3 rounds,
    //   1 to 2 + a tenth of your level each.
    // verdict - 8 Power, 5 rounds: this share of the damage it does comes back on it.
    // opts.shock - 2: the foes are weak to lightning.
    // bear - Bear the wound alone (8 Power, below 60% Hits): this much healed.
    // giftFree - those three don't take the round.
    // oath - 6 Power: the next hit adds this many times the Spirit bonus.
    secondWind: 0, windAt: 0.5, vanish: false, vanishFree: false, steady: 0, chain: false, chainSolo: true, chainMany: false, chainCost: 9, chainShare: 0.5,
    // Level 65 skills (sim/below.js, design/archive/below-draft.md), all off:
    // wall - Shield wall (8 Stamina, free): this much less from every blow, wallRounds rounds.
    // ham - Hamstring (5 Stamina): a hit slows the target for this many rounds
    //   (it acts every other round) unless it saves (hamSave %); hamTries a fight.
    // snare - set before a fight that waits for you: the first foe to reach
    //   you is held this many rounds unless it saves (snareSave %).
    //   snareAlways: also when they attack on sight; snareAll: every foe, once each.
    // ward - Ward (wardCost Power): soaks this much damage; cast below wardAt
    //   of your Hits with a foe in melee. wardFree: it doesn't take the round.
    //   wardSolo: false = only against two or more foes (a tactic).
    wall: 0, wallRounds: 4, ham: 0, hamSave: 35, hamTries: Infinity, snare: 0, snareSave: 35, snareAlways: false, snareAll: false, ward: 0, wardCost: 10, wardAt: 1, wardFree: false, wardMax: Infinity, wardSolo: true,
    // Level 75 skills (sim/rampart.js, design/archive/rampart-draft.md), all off:
    // sunder - Sunder (6 Stamina, free): a hit cuts the target's armor by this share
    //   for sunderRounds rounds.
    // riposte - % chance to strike back with the main hand when a blow in melee misses you.
    // rapid - % chance each round of a second shot (no aim, no extra cost).
    //   rapidMult: its damage; rapidOther: only at another foe, if there is one.
    // deep - Deep frost (12 Power, long): 4-10 to every foe, and none can move
    //   closer for 2 rounds. deepNear: also cast once they're all in melee (a tactic).
    // banish - Banish (10 Power, long): 8-18 + Spirit bonus, times this;
    //   cast only with banishKeep more Power left (a tactic); banishOpen: only at a distance.
    // hwInspire - holy warriors get Divine Inspiration (5 Power, free).
    sunder: 0, sunderRounds: 5, riposte: 0, rapid: 0, rapidMult: 1, rapidOther: false, deep: false, deepMult: 1, deepNear: false, banish: 0, banishKeep: 8, banishOpen: false, hwInspire: false,
    // Level 85 skills (sim/border.js, design/archive/border-draft.md), all off:
    // rhythm - Battle rhythm: % chance, in a round you strike in melee, of one
    //   more plain main-hand blow.
    // volley - Volley (10 Stamina, takes the round): one arrow at every foe,
    //   cast at volleyMin foes or more (a tactic). volleyMod: its to-hit
    //   modifier; volleyMult: its damage.
    // quicken - Quicken (8 Power, once a fight): 'instant' = the next long spell
    //   lands at once and can't be spoiled; 'free' = it doesn't take the round either.
    //   Used on the first long spell cast with a foe in melee (a tactic).
    // sanct - Sanctuary (12 Power, once a fight, takes the round): nothing
    //   attacks you for this many rounds, or until you attack. Cast below
    //   sanctAt of your Hits; the test priest Mends under it (a tactic).
    // unshaken - this much better on your Will rolls.
    // (Black venom is opts.pPoison: more rounds, a lower save.)
    rhythm: 0, volley: false, volleyMin: 2, volleyMod: 0, volleyMult: 1, quicken: null, sanct: 0, sanctAt: 0.5, unshaken: 0,
    // Level 95 skills (sim/last-door.js, design/archive/last-door-draft.md), all off:
    // last - Last stand (12 Stamina, once a fight, free): for this many rounds
    //   nothing takes you below 1 Hit. Used below lastAt of your Hits (a
    //   tactic). lastHeal: this share of your Hits back when it ends.
    // finish - Finishing blow (finishCost Stamina): the main blow does this many
    //   times its damage to a foe under finishAt of its Hits. finishOnce: once a foe.
    // heart - Heartseeker (12 Stamina, once a fight): the first shot can't miss
    //   and is always critical, and does this many times its damage.
    // sky - Skyfall (20 Power, long, once a fight): 12-30 fire + Intellect bonus, times
    //   this; skyShare of it to the rest. skyMin: foes needed before it's cast (a tactic).
    //   skySafe: only cast from far off, or made instant by Quicken (a tactic).
    // judge - Judgment (15 Power, once a fight): the next blow can't miss, does
    //   this many times its damage and costs the target its next attack.
    last: 0, lastAt: 0.3, lastHeal: 0, finish: 0, finishAt: 0.25, finishCost: 10, finishOnce: false, heart: 0, sky: 0, skyMin: 1, skySafe: true, skyShare: 0.5, judge: 0,
    giftFree: false, bear: 0, forgefire: false, verdict: 0, oath: 0, oathKeep: 4,
    ...(opts.tune || {}),
  };
  if (p.cls === 'mage' && T.powerPerLevel) { p.maxPower += Math.floor(T.powerPerLevel * p.level); p.power = p.maxPower; }
  const HOLY = p.cls === 'priest' || p.cls === 'holy warrior';
  if (HOLY && T.holyPowerMult !== 1) { p.maxPower = Math.floor(p.maxPower * T.holyPowerMult); p.power = p.maxPower; }
  let lose = 0; // your turns lost to a critical miss (and picking up a dropped weapon)
  // On one of your missed weapon blows: a critical miss?
  const fumble = () => {
    if (!T.critMiss || !rng.pct(T.critMissPct)) return;
    lose = Math.max(lose, 1);
    if (rng.pct(T.dropPct)) lose = 2;
  };
  let trickUsed = false;
  let quickUsed = false;
  const L = p.level;
  // Step 9 (draft): fighting in the dark without a light, -20% to hit (opts.dark).
  const DARK = opts.dark ? -20 : 0;
  // Poison (draft, design/archive/poison-draft.md; sim/poison.js), off unless
  // opts.poison = { chance, perRound, rounds }: a landed blow gives venom
  // on chance% (a new dose restarts the timer, no stacking); at each
  // round's end it takes perRound Hits. It can kill.
  // Numbing (half B): opts.poison = { kind: 'numbing', chance, rounds, toHit }:
  // while it lasts your blows are toHit% less likely to hit.
  const PO = opts.poison || null;
  let venom = 0;
  let numb = 0;
  const NUMB = () => (numb > 0 ? -PO.toHit : 0);
  // Burning (draft, design/archive/burning-draft.md; sim/burning.js), off unless
  // opts.burn = { chance, rounds, min, max }: a landed blow sets you alight
  // on chance% (a new flame restarts the timer); each round's end burns
  // min-max Hits. It can kill. Separate from poison.
  const BU = opts.burn || null;
  let burning = 0;
  // Fire weakness for Kindle and Firebolt (draft): opts.fire = 'weak'
  // (double) or 'resist' (none), or a number to multiply by; off unless given.
  const FIRE = typeof opts.fire === 'number' ? opts.fire : opts.fire === 'weak' ? 2 : opts.fire === 'resist' ? 0 : 1;
  // The undead (draft, design/archive/lighthouse-undead-draft.md; sim/lighthouse-undead.js),
  // both off unless given:
  // opts.holy = N: priests' and holy warriors' Smite and Kindle damage times N.
  // opts.fear = { every, mod }: every "every" rounds (while a foe stands) a
  //   Will roll (mod added); failing it, you cower and lose that round's turn.
  const HOLYM = HOLY && opts.holy ? opts.holy : 1;
  const FEAR = opts.fear || null;
  // Paralysis, slow and speed (draft, design/archive/conditions-draft.md;
  // sim/conditions.js), all off unless given:
  // opts.paralyse = { chance, rounds, will, immune }: a landed blow freezes
  //   you on chance% (if will, a Will roll resists it); you lose your turns
  //   while it lasts (no new freeze while frozen); afterwards "immune"
  //   rounds when it can't happen again.
  // opts.slow = { chance, rounds, toHit }: a landed blow slows you on
  //   chance% (a new one restarts the timer); while slowed you act only
  //   every other round (the first one lost), and toHit% less likely to hit.
  // opts.haste = N: you act twice a round for the fight's first N rounds
  //   (as if from a potion or spell just before the fight).
  const PA = opts.paralyse || null;
  let frozen = 0;
  let immune = 0;
  const SL = opts.slow || null;
  let slow = 0;
  let slowActs = false;
  const SLOW = () => (slow > 0 && SL.toHit ? -SL.toHit : 0);
  const HASTE = opts.haste || 0;
  // The player side (design/archive/player-conditions-draft.md), all off unless given:
  // opts.pPoison = { kind: 'venom' | 'numbing', chance, rounds, min, max,
  //   toHit, save }: a poisoned weapon; each landed blow (main or off hand)
  //   poisons the target on chance% unless it saves (save%). Venom takes
  //   min-max a round; numbing makes it toHit% less likely to hit you.
  // opts.pSlow = { rounds, cost, save }: a mage casts Slow once on the
  //   target (takes the turn); unless it saves, it acts every other round.
  // opts.pHold = { rounds, cost, save, tries, hw }: a priest (and a holy
  //   warrior if hw) casts Hold when the target reaches melee, up to
  //   "tries" times a fight; unless it saves, it does nothing for "rounds".
  const PP = opts.pPoison || null;
  const PSL = opts.pSlow || null;
  // Level gap (draft, 30 November 2026, combat draft section 24): opts.gap
  // = percent per level a monster is above you; it is that much likelier
  // to hit you and that much harder to hit. Off unless given.
  const GAP = (m) => (opts.gap ? opts.gap * Math.max(0, m.level - L) : 0);
  const PH = opts.pHold || null;
  // opts.pPoison.spread: a dose that takes also goes to every other foe at
  //   hand, each with its own save (sim/border.js); off unless given.
  const poisonOn = (t) => { if (PP && PP.spread) return poisonAll(t); if (PP && t.hits > 0 && rng.pct(PP.chance) && !rng.pct(PP.save || 0)) t.fx[PP.kind === 'numbing' ? 'pnumb' : 'venom'] = PP.rounds; };
  function poisonAll(t) {
    if (t.hits <= 0 || !rng.pct(PP.chance)) return;
    for (const m of ms) if (m.hits > 0 && (m === t || m.dist === 0) && !rng.pct(PP.save || 0)) m.fx.venom = PP.rounds;
  }
  let lostTurns = 0;
  let poisonDeath = false;
  const ms = monsters.map((m) => ({ ...m, dist: opts.startDist ?? 2, away: 0, fx: {} }));
  const log = { rounds: 0, stuns: 0, spoiled: 0, crits: 0, zeroSaves: 0 };
  // What each of your turns went on, and damage dealt by source
  // (sim/priest-whatif.js). Counting only: it uses no dice.
  const acts = {};
  const tally = (k) => { acts[k] = (acts[k] || 0) + 1; };
  const dealt = { weapon: 0, spell: 0 };
  const fx = { bless: 0, armour: 0, inspire: 0, stance: 0, evade: 0, kindle: 0, endure: 0, endureUsed: false };
  if (opts.precast && (p.cls === 'priest' || (T.hwBlessFirst && p.cls === 'holy warrior' && L >= 35))) fx.bless = 6;
  if ((opts.precast || T.armourUp) && p.cls === 'mage') fx.armour = T.armourRounds;
  let stunned = false;
  let reloading = false;
  let opening = p.hidden;
  let zeroUsed = false;
  let atZero = false;
  let dead = false;
  let rebuked = false;
  let bashed = false;

  const present = () => ms.filter((m) => m.hits > 0 && m.away === 0);
  const remaining = () => ms.filter((m) => m.hits > 0);
  const has = (lvl) => L >= lvl;
  const AR = (t) => (t.fx.sunder > 0 ? Math.floor(t.armourRed * (1 - T.sunder)) : t.armourRed);
  const stam = (n) => p.maxStam && p.stam >= n;
  const power = (n) => p.power >= n;

  function playerHits(target, weapon, mod, mult, extra = {}) {
    const ch = R.hitChance(p.attack, target.defence, mod + (fx.bless > 0 ? 10 : 0) + DARK + NUMB() + SLOW() - GAP(target));
    if (!extra.sure && !rng.pct(ch)) { fumble(); return false; }
    let dmg = rng.range(weapon.min, weapon.max);
    if (!weapon.firearm) dmg += weapon.dexBonus ? Math.floor(R.statBonus(p.s.dex) * T.bowDex) : R.statBonus(p.s.str);
    dmg += p.skillDmg;
    if (weapon.ranged || weapon.firearm) dmg += T.steady;
    if (HOLY) dmg += T.holyDmg;
    dmg = Math.floor(dmg * mult);
    const critExtra = ((weapon.crit && p.cls === 'rogue') ? (T.rogueCrit ?? weapon.crit) : 0) + (extra.critExtra || 0);
    if (extra.sureCrit || rng.pct(R.critChance(p.s.dex, critExtra))) { dmg = Math.floor(dmg * 1.5); log.crits++; }
    if (extra.add) dmg += extra.add;
    if (fx.kindle > 0) dmg += Math.floor(rng.range(1, 3) * FIRE * HOLYM);
    if (target.fx.mark > 0) dmg += 2;
    target.hits -= Math.max(1, dmg - AR(target));
    dealt.weapon += Math.max(1, dmg - AR(target));
    if (E && weapon === p.weapon) element(target);
    if (PP) poisonOn(target);
    return true;
  }

  // Gear step (draft): a weapon effect, only when opts.effect is given.
  // { el: 'fire' | 'frost' | 'lightning', min, max, chance, vs: 'weak' |
  // 'resist' | null }. Extra element damage ignores armour; doubled
  // against a weak target, none against a resistant one. A special on
  // "chance"% of hits: fire burns 3 rounds, frost chills (-20% to hit you)
  // 3 rounds, lightning stuns (the target loses its next attack).
  const E = opts.effect || null;
  const elMult = E ? (E.vs === 'weak' ? 2 : E.vs === 'resist' ? 0 : 1) : 0;
  function element(target) {
    target.hits -= rng.range(E.min, E.max) * elMult;
    if (target.hits > 0 && rng.pct(E.chance)) {
      log.specials = (log.specials || 0) + 1;
      if (E.el === 'fire') target.fx.burn = 3;
      if (E.el === 'frost') target.fx.chill = 3;
      if (E.el === 'lightning') target.fx.stunned = true;
    }
  }

  function spell(target, min, max, bonusStat, mult = 1) {
    const s = R.spellAtLevel(min, max, p.level);
    let dmg = rng.range(s.min, s.max) + (bonusStat ? R.statBonus(p.s[bonusStat]) : 0);
    if (T.spellSmooth && p.cls === 'mage') {
      // The average of +1 min / +2 max (1.5) spread over the 5 levels before the next step.
      const extra = 0.3 * (p.level % 5);
      dmg += Math.floor(extra) + (rng.pct(Math.round(100 * (extra % 1))) ? 1 : 0);
    }
    if (p.cls === 'mage' && T.spellMult * mult !== 1) dmg = Math.floor(dmg * T.spellMult * mult);
    if (p.cls !== 'mage' && mult !== 1) dmg = Math.floor(dmg * mult);
    target.hits -= Math.max(1, dmg - AR(target));
    dealt.spell += Math.max(1, dmg - AR(target));
  }

  function offhand(t) {
    if (!p.offhand || t.hits <= 0) return;
    const off = p.offhand;
    const ch = R.hitChance(p.attack, t.defence, T.offMod + (fx.bless > 0 ? 10 : 0) + DARK + NUMB() + SLOW() - GAP(t));
    if (rng.pct(ch)) {
      let dmg = rng.range(off.min, off.max) + Math.floor(R.statBonus(p.s.str) * T.offStr) + p.skillDmg;
      if (rng.pct(R.critChance(p.s.dex, p.cls === 'rogue' ? (T.rogueCrit ?? 5) : 5))) { dmg = Math.floor(dmg * 1.5); log.crits++; }
      if (fx.kindle > 0) dmg += Math.floor(rng.range(1, 3) * FIRE * HOLYM);
      if (t.fx.mark > 0) dmg += 2;
      t.hits -= Math.max(1, dmg - t.armourRed);
      dealt.off = (dealt.off || 0) + Math.max(1, dmg - t.armourRed);
      if (PP) poisonOn(t);
    } else fumble();
  }

  // The god's gift, used by priests and holy warriors. Returns true if it
  // used the turn.
  function gift(t) {
    if (!god || !power(4)) return false;
    if (god === 'krakatal' && !T.kindleFree && fx.kindle === 0 && t.dist <= 1) { p.power -= 4; fx.kindle = 6; return true; }
    if (god === 'ilomadar' && fx.endure === 0 && !fx.endureUsed && p.hits < p.maxHits * 0.4) { p.power -= 4; fx.endure = 6; return true; }
    if (god === 'praxas' && !rebuked) { p.power -= 4; t.fx.rebuke = 6; rebuked = true; return true; }
    return false;
  }

  let casts = []; // spells landing at this round's end (two with speed)
  let reloadingNow = false;
  // Your turn: everything you do in one round (twice with speed).
  function act() {
    const t = present().sort((a, b) => a.dist - b.dist)[0];
    if (!t) return;
    const inMelee = present().filter((m) => m.dist === 0);
    let casting = null;
    const w = p.weapon;
    // Free moves first: they don't use the round.
    if (p.cls === 'warrior' && has(35) && fx.stance === 0 && t.dist === 0 && stam(6)) { p.stam -= 6; fx.stance = 5; }
    if (!T.trickAction && p.cls === 'rogue' && has(15) && t.dist === 0 && !t.fx.trick && stam(3)) { p.stam -= 3; t.fx.trick = 3; }
    if (!T.evadeAction && p.cls === 'rogue' && has(25) && t.dist === 0 && fx.evade === 0 && stam(5)) { p.stam -= 5; fx.evade = 3; }
    if (T.kindleFree && god === 'krakatal' && fx.kindle === 0 && t.dist <= 1 && power(4)) { p.power -= 4; fx.kindle = 5; }
    if (p.cls === 'scout' && has(35) && !t.fx.mark && stam(4)) { p.stam -= 4; t.fx.mark = 5; }
    if (T.blessFree && (p.cls === 'priest' || (p.cls === 'holy warrior' && has(35))) && fx.bless === 0 && power(p.cls === 'priest' ? 7 : 3)) { p.power -= 3; fx.bless = 6; }

    if (T.last && !fx.lastUsed && p.hits < p.maxHits * T.lastAt && stam(12)) {
      p.stam -= 12; fx.lastUsed = true; fx.last = T.last; p.hits = Math.max(1, p.hits); atZero = false; tally('last stand');
    }
    if (T.vanish && !fx.vanished && t.dist === 0 && !opening && stam(10)) {
      p.stam -= 10; fx.vanished = true; opening = true; tally('vanish');
      if (!T.vanishFree) { fx.unseen = true; return; }
    }
    if (T.wall && p.shield && t.dist === 0 && !(fx.wall > 0) && stam(8)) { p.stam -= 8; fx.wall = T.wallRounds; }
    if (T.ward && (T.wardSolo || present().length >= 2) && t.dist === 0 && !(fx.ward > 0) && p.hits <= p.maxHits * T.wardAt && power(T.wardCost) && (fx.wards || 0) < T.wardMax) {
      p.power -= T.wardCost; fx.ward = T.ward; fx.wards = (fx.wards || 0) + 1; tally('ward');
      if (!T.wardFree) return;
    }
    if (T.giftFree && power(8)) {
      if (T.forgefire && !(fx.forge > 0) && t.dist === 0) { p.power -= 8; fx.forge = 5; }
      else if (T.verdict && !(t.fx.verdict > 0) && t.dist === 0) { p.power -= 8; t.fx.verdict = 5; }
      else if (T.bear && p.hits < p.maxHits * 0.6) { p.power -= 8; p.hits = Math.min(p.maxHits, p.hits + T.bear); atZero = false; }
    }
    if (T.sanct && !fx.sanctUsed && p.hits < p.maxHits * T.sanctAt && power(12)) {
      p.power -= 12; fx.sanctUsed = true; fx.sanct = T.sanct; tally('sanctuary'); return;
    }
    if (fx.sanct > 0) {
      if (p.hits < p.maxHits * 0.9 && power(4)) { p.power -= 4; casts.push({ kind: 'mend' }); tally('mend'); return; }
      fx.sanct = 0; // about to attack
    }
    if (T.secondWind && !fx.winded && p.hits < p.maxHits * T.windAt) {
      fx.winded = true; p.hits = Math.min(p.maxHits, p.hits + Math.floor(p.maxHits * T.secondWind)); atZero = false; tally('second wind'); return;
    }
    if (p.cls === 'mage') {
      if (fx.armour === 0 && power(5)) { p.power -= 5; fx.armour = T.armourRounds; tally('Mage Armour'); }
      else if (PSL && !t.slowTried && power(PSL.cost)) {
        p.power -= PSL.cost; t.slowTried = true; tally('Slow');
        if (!rng.pct(PSL.save)) { t.fx.slow = PSL.rounds; t.fx.slowActs = false; }
      }
      else if (T.blink && has(35) && t.dist === 0 && p.hits < p.maxHits * T.blinkAt && power(6)) {
        p.power -= 6; for (const m of present()) m.dist = Math.min(2, m.dist + 1); tally('Blink');
      } else if (T.sky && !fx.skyUsed && present().length >= T.skyMin && power(20) && (!T.skySafe || t.dist > 1 || (t.dist === 0 && T.quicken && !fx.quickened && power(28)))) { p.power -= 20; fx.skyUsed = true; casting = { kind: 'sky', target: t }; tally('Skyfall');
      } else if (T.deep && present().length >= 2 && (T.deepNear || present().some((m) => m.dist > 0 && !(m.fx.frost > 0))) && power(12)) { p.power -= 12; casting = { kind: 'deep' }; tally('Deep frost');
      } else if (T.chain && (present().length >= 2 ? T.chainMany : T.chainSolo && (t.dist === 0 || t.frosted)) && power(T.chainCost)) { p.power -= T.chainCost; casting = { kind: 'chain', target: t }; tally('Chain lightning');
      } else if (has(25) && present().length >= 2 && power(8)) { p.power -= 8; casting = { kind: 'thunderclap' }; tally('Thunderclap'); }
      else if (has(15) && t.dist > 0 && !t.frosted && power(5)) {
        p.power -= 5; t.frosted = true; tally('Frost grip');
        if (!(T.misfirePct && rng.pct(T.misfirePct))) { spell(t, 2, 6, null); t.fx.frost = 2; }
      }
      else if (power(T.boltCost)) { p.power -= T.boltCost; casting = { kind: 'firebolt', target: t }; tally('Firebolt'); }
      else if (t.dist > 0) { t.dist--; tally('close'); }
      else { playerHits(t, w, 0, 1); tally('blow (no Power)'); }
    } else if (PH && (p.cls === 'priest' || (PH.hw && p.cls === 'holy warrior')) && t.dist === 0 && !(t.fx.held > 0) && (t.holdTries || 0) < PH.tries && power(PH.cost)) {
      p.power -= PH.cost; t.holdTries = (t.holdTries || 0) + 1;
      if (!rng.pct(PH.save)) t.fx.held = PH.rounds;
    } else if (T.renewAt && p.cls === 'priest' && !(fx.renew > 0) && p.hits < p.maxHits * T.renewAt && power(6)) {
      p.power -= 6; fx.renew = 5; tally('renewal');
    } else if ((p.cls === 'priest' || (p.cls === 'holy warrior' && has(25))) && p.hits < p.maxHits * T.mendAt && power(4)) {
      p.power -= 4; casting = { kind: 'mend' }; tally('mend');
    } else if (T.banish && p.cls === 'priest' && t.dist <= 1 && (!T.banishOpen || t.dist > 0) && power(10 + T.banishKeep)) {
      p.power -= 10; casting = { kind: 'banish', target: t }; tally('banish');
    } else if (!T.blessFree && (p.cls === 'priest' || (p.cls === 'holy warrior' && has(35))) && fx.bless === 0 && power(p.cls === 'priest' ? 7 : 3)) {
      p.power -= 3; fx.bless = 6; tally('bless');
    } else if ((p.cls === 'priest' || p.cls === 'holy warrior') && gift(t)) {
      tally('gift'); // the god's gift used the turn
    } else if (T.forgefire && !T.giftFree && !(fx.forge > 0) && t.dist <= 1 && power(8)) {
      p.power -= 8; fx.forge = 6; tally('forgefire');
    } else if (T.verdict && !T.giftFree && !(t.fx.verdict > 0) && t.dist <= 1 && power(8)) {
      p.power -= 8; t.fx.verdict = 6; tally('verdict');
    } else if (T.trickAction && p.cls === 'rogue' && has(15) && t.dist === 0
      && (T.trickUse === 'once' ? !trickUsed : T.trickUse === 'renew' ? !(t.fx.trick > 0) : false) && stam(3)) {
      // Dirty trick taking the round: once per fight, on reaching melee.
      p.stam -= 3; t.fx.trick = 4; trickUsed = true; tally('trick');
    } else if (T.evadeAction && p.cls === 'rogue' && has(25) && t.dist === 0 && fx.evade === 0 && (p.hits < p.maxHits * T.evadeAt || T.evadeAt >= 1) && stam(5)) {
      // Evade taking the round: when hurt.
      p.stam -= 5; fx.evade = 4; tally('evade');
    } else if (p.cls === 'priest' && has(T.smiteFrom) && t.dist <= 1 && power(T.smiteCost + T.smiteReserve)) {
      p.power -= T.smiteCost; casting = { kind: 'smite', target: t }; tally('smite');
    } else if (w.firearm) {
      if (reloading) { reloadingNow = true; }
      else {
        playerHits(t, w, (t.dist === 2 ? 10 : 0) + (t.dist === 0 ? -10 : 0), 1);
        reloading = true;
      }
    } else if (w.ranged && T.volley && !opening && present().length >= T.volleyMin && stam(10)) {
      p.stam -= 10; tally('volley');
      for (const m of present()) playerHits(m, w, (m.dist === 2 ? 10 : 0) + T.volleyMod, T.volleyMult);
    } else if (w.ranged) {
      let mod = t.dist === 2 ? 10 : 0;
      const quick = p.cls === 'scout' && has(25) && stam(T.quickCost) && !(T.quickOnce && quickUsed);
      if (p.cls === 'scout' && stam(3) && !(quick && T.quickNoAim)) { p.stam -= 3; mod += 15; }
      // An opening strike from hiding works with a bow too (as in the game).
      let mult = 1;
      if (opening) { mod += 20; mult = T.openMult; opening = false; }
      const pin = T.pin && (p.pins || 0) < T.pinMax && t.dist > 0 && !(t.fx.frost > 0) && stam(5);
      const heart = T.heart && !fx.heartUsed && stam(12);
      if (heart) { p.stam -= 12; fx.heartUsed = true; mult *= T.heart; tally('heartseeker'); }
      if (playerHits(t, w, mod, mult, heart ? { sure: true, sureCrit: true } : {}) && pin) { p.stam -= 5; t.fx.frost = 2; p.pins = (p.pins || 0) + 1; }
      if (T.rapid && rng.pct(T.rapid)) {
        const o = T.rapidOther ? present().find((m) => m !== t) : t.hits > 0 && t;
        if (o) { playerHits(o, w, o.dist === 2 ? 10 : 0, T.rapidMult); tally('rapid'); }
      }
      if (quick && t.hits > 0 && stam(T.quickCost)) { p.stam -= T.quickCost; quickUsed = true; playerHits(t, w, (t.dist === 2 ? 10 : 0) + T.quickMod, 1); }
    } else if (t.dist > 0) {
      t.dist--; tally('close');
    } else if ((p.cls === 'warrior' || (p.cls === 'holy warrior' && has(15))) && !bashed && stam(7) && p.shield) {
      // Shield bash: uses the round; once per fight, on first reaching melee.
      bashed = true; tally('bash');
      p.stam -= 3;
      t.hits -= Math.max(1, rng.range(1, 3) - t.armourRed);
      if (t.hits > 0 && rng.pct(30)) t.fx.stunned = true;
    } else {
      tally(HOLY && p.maxPower && p.power < 4 ? 'blow (no Power)' : 'blow');
      if ((p.cls === 'priest' || (T.hwInspire && p.cls === 'holy warrior')) && fx.inspire === 0 && power(9)) { p.power -= 5; fx.inspire = 5; }
      let mod = 0, mult = 1;
      const extra = {};
      let cleave = false;
      if (opening) { mod += 20; mult = T.openMult; opening = false; }
      else if (p.cls === 'warrior' && has(25) && inMelee.length >= 2 && stam(5)) { p.stam -= 5; cleave = true; }
      else if ((p.cls === 'warrior' || p.cls === 'holy warrior') && stam(T.heavyCost)) { p.stam -= T.heavyCost; mod += T.heavyMod; mult = T.heavyMult; }
      if (p.cls === 'rogue' && has(35) && T.precise && stam(4)) { p.stam -= 4; extra.critExtra = 20; }
      const oath = T.oath && power(6 + T.oathKeep);
      if (oath) extra.add = Math.max(0, R.statBonus(p.s.spi)) * T.oath;
      if (T.finish && t.hits < t.maxHits * T.finishAt && stam(T.finishCost) && !(T.finishOnce && t.fx.finished)) { p.stam -= T.finishCost; t.fx.finished = true; mult *= T.finish; tally('finishing blow'); }
      const judge = T.judge && !fx.judged && power(15);
      if (judge) { p.power -= 15; fx.judged = true; extra.sure = true; mult *= T.judge; tally('judgment'); }
      const hit = playerHits(t, w, mod, mult, extra);
      if (judge && t.hits > 0) t.fx.stunned = true;
      if (oath && hit) p.power -= 6; // it waits for a hit
      if (T.sunder && hit && t.hits > 0 && !(t.fx.sunder > 0) && stam(6)) { p.stam -= 6; t.fx.sunder = T.sunderRounds + 1; }
      if (T.ham && hit && t.hits > 0 && !(t.fx.slow > 0) && stam(5) && (t.hams || 0) < T.hamTries) {
        p.stam -= 5; t.hams = (t.hams || 0) + 1;
        if (!rng.pct(T.hamSave)) { t.fx.slow = T.ham; t.fx.slowActs = false; }
      }
      if (cleave && hit) { const o = inMelee.find((m) => m !== t && m.hits > 0); if (o) playerHits(o, w, 0, 1); }
      if (fx.inspire > 0 && t.hits > 0) playerHits(t, w, 0, 1);
      offhand(t);
      if (T.rhythm && rng.pct(T.rhythm)) { const o = t.hits > 0 ? t : present().find((m) => m.dist === 0); if (o) { playerHits(o, w, 0, 1); tally('rhythm'); } }
    }
    if (casting && T.quicken && !fx.quickened && p.cls === 'mage' && inMelee.length && power(8)) {
      p.power -= 8; fx.quickened = true; tally('quicken');
      land(casting);
      if (T.quicken === 'free' && !dead) act();
      return;
    }
    if (casting) casts.push(casting);
  }

  // A spell lands (at the round's end, or at once if quickened).
  function land(casting) {
    if (casting && T.misfirePct && rng.pct(T.misfirePct)) casting = null; // a misfire: Power spent, no effect
    if (casting && casting.kind === 'firebolt' && casting.target.hits > 0) {
      if (FIRE === 1) spell(casting.target, 3, 8, 'int');
      else if (FIRE > 0) spell(casting.target, 3, 8, 'int', FIRE);
    }
    if (casting && casting.kind === 'chain') {
      const hit = present().filter((m) => m !== casting.target).slice(0, 2);
      if (casting.target.hits > 0) spell(casting.target, 5, 12, 'int', opts.shock || 1);
      for (const m of hit) spell(m, 5, 12, 'int', T.chainShare * (opts.shock || 1));
    }
    if (casting && casting.kind === 'sky') {
      for (const m of present()) if (m !== casting.target) spell(m, 12, 30, 'int', T.skyShare * T.sky * (FIRE || 0.01));
      if (casting.target.hits > 0) spell(casting.target, 12, 30, 'int', T.sky * (FIRE || 0.01));
    }
    if (casting && casting.kind === 'deep') for (const m of present()) { spell(m, 4, 10, null, T.deepMult); m.fx.frost = 3; }
    if (casting && casting.kind === 'banish' && casting.target.hits > 0) spell(casting.target, 8, 18, 'spi', T.banish * HOLYM);
    if (casting && casting.kind === 'smite' && casting.target.hits > 0) spell(casting.target, 4, 10, 'spi', T.smiteMult * HOLYM);
    if (casting && casting.kind === 'thunderclap') for (const m of present()) spell(m, 2, 6, null, T.clapMult);
    if (casting && casting.kind === 'mend') {
      const heal = R.spellAtLevel(4, 8, p.level);
      p.hits = Math.min(p.maxHits, p.hits + rng.range(heal.min, heal.max) + R.statBonus(p.s.spi));
      if (p.hits > 0) atZero = false;
    }
  }

  const AH = opts.allyHeal ? { ...opts.allyHeal, left: opts.allyHeal.casts } : null;
  while (!dead && remaining().length > 0 && log.rounds < (opts.maxRounds || MAX_ROUNDS)) {
    log.rounds++;
    // Friends (sim/northern-sea.js), off unless given: opts.allyDmg = their
    // damage a round to the first foe; opts.allyHeal = { casts, min, max,
    // at, dmg }: a healer mends you below "at" instead of doing "dmg".
    if (opts.allyDmg || AH) {
      const t = remaining()[0];
      let d = opts.allyDmg || 0;
      if (AH && AH.left > 0 && p.hits < p.maxHits * AH.at) { AH.left--; p.hits = Math.min(p.maxHits, p.hits + rng.range(AH.min, AH.max)); atZero = false; }
      else if (AH) d += AH.dmg;
      t.hits -= Math.round(d * rng.range(50, 150) / 100);
      if (!remaining().length) break;
    }
    casts = [];
    let reloadSpoiled = false;
    reloadingNow = false;
    const cower = Boolean(FEAR && log.rounds % FEAR.every === 0 && present().length && !rng.pct(R.willChance(p.s.wil, FEAR.mod || 0)));
    if (cower) log.cowered = (log.cowered || 0) + 1;

    if (cower) {
      lostTurns++; // cowering from a wail
    } else if (stunned) {
      stunned = false;
    } else if (lose > 0) {
      lose--; // a critical miss (or picking your weapon back up)
    } else if (frozen > 0) {
      frozen--; lostTurns++; // paralysed
      if (frozen === 0) immune = PA.immune || 0;
    } else if (slow > 0 && !slowActs) {
      slowActs = true; lostTurns++; // slowed: this round lost
    } else {
      if (slow > 0) slowActs = false;
      act();
      if (HASTE && log.rounds <= HASTE) act(); // speed: a second turn
    }

    // --- Monsters act (at most three attack) ---
    let attackers = 0;
    const unseen = fx.unseen; fx.unseen = false;
    for (const m of present()) {
      if (unseen && m.dist === 0) continue; // vanished this round
      if (fx.sanct > 0 && m.dist === 0) continue; // under Sanctuary
      if (m.fx.held > 0) continue; // held by a priest
      if (m.fx.slow > 0) { // slowed by a mage: every other round
        if (!m.fx.slowActs) { m.fx.slowActs = true; continue; }
        m.fx.slowActs = false;
      }
      if (m.dist > 0) {
        if (m.fx.frost > 0) continue;
        m.dist = Math.max(0, m.dist - m.speed);
        if (T.snare && (opts.precast || T.snareAlways) && m.dist === 0 && !(T.snareAll ? m.fx.snared : fx.snared)) { m.fx.snared = true; fx.snared = true; if (!rng.pct(T.snareSave)) m.fx.held = T.snare + 1; }
        continue;
      }
      if (attackers >= 3) continue;
      if (m.fx.stunned) { m.fx.stunned = false; continue; }
      if (m.fx.skip > 0) { m.fx.skip--; continue; } // a critical miss
      attackers++;
      const mod = (fx.evade > 0 ? -T.evadePct : 0) + (m.fx.trick > 0 ? -T.trickPct : 0) + (m.fx.rebuke > 0 ? -10 : 0) + (m.fx.chill > 0 ? -20 : 0) + (m.fx.pnumb > 0 ? -PP.toHit : 0)
        + (fx.armour > 0 ? -T.armourDef : 0) + GAP(m);
      if (!rng.pct(R.hitChance(m.attack, p.defence, mod))) {
        if (T.riposte && m.hits > 0 && rng.pct(T.riposte)) { playerHits(m, p.weapon, 0, 1); tally('riposte'); }
        if (T.monsterCritMiss && rng.pct(5)) {
          m.fx.skip = 1;
          if (rng.pct(10)) {
            if (T.monsterFumble === 'drop') m.fx.skip = 2;
            else m.hits -= rng.range(1, 3);
          }
        }
        continue;
      }
      const reduce = p.armourRed + (fx.armour > 0 ? 3 + Math.floor(p.level / 5) + T.armourExtra : 0) + (fx.stance > 0 ? 2 : 0) + (fx.wall > 0 ? T.wall : 0) + (m.fx.rebuke > 0 ? 2 : 0);
      let raw = rng.range(m.min, m.max);
      if (T.monsterCritPct && rng.pct(T.monsterCritPct)) raw = Math.floor(raw * 1.5);
      let dmg = Math.max(1, raw - reduce);
      if (fx.ward > 0) { const soaked = Math.min(fx.ward, dmg); fx.ward -= soaked; dmg -= soaked; if (dmg <= 0) continue; }
      if (casts.length && !(T.boltSafe && p.cls === 'mage') && rng.pct(R.spoilChance(p.s.wil, p.shield))) { casts.pop(); log.spoiled++; }
      if (reloadingNow) reloadSpoiled = true;
      if (atZero && !(fx.last > 0)) { dead = true; break; }
      if (BU && rng.pct(BU.chance)) burning = BU.rounds;
      if (PO && rng.pct(PO.chance)) { if (PO.kind === 'numbing') numb = PO.rounds; else venom = PO.rounds; }
      if (PA && frozen === 0 && immune === 0 && rng.pct(PA.chance) && !(PA.will && rng.pct(R.willChance(p.s.wil)))) {
        frozen = PA.rounds; log.frozen = (log.frozen || 0) + 1;
      }
      if (SL && rng.pct(SL.chance)) { if (slow === 0) slowActs = false; slow = SL.rounds; }
      if (p.hits - dmg <= 0 && fx.endure > 0 && !fx.endureUsed) { fx.endureUsed = true; p.hits = 1; continue; }
      p.hits -= dmg;
      if (fx.last > 0 && p.hits < 1) p.hits = 1;
      if (fx.forge > 0) m.fx.forge = 3;
      if (m.fx.verdict > 0) m.hits -= Math.floor(dmg * T.verdict);
      if (p.hits <= 0) {
        if (!zeroUsed && rng.pct(R.willChance(p.s.wil, -10 + T.unshaken))) {
          zeroUsed = true; atZero = true; p.hits = 0; log.zeroSaves++;
        } else { dead = true; break; }
      } else if (dmg >= Math.ceil(p.maxHits / 3)) {
        if (!rng.pct(R.willChance(p.s.wil, T.unshaken))) { stunned = true; log.stuns++; }
      }
    }
    if (dead) break;

    // --- End of round ---
    for (const c of casts) land(c);
    if (fx.last > 0 && --fx.last === 0 && T.lastHeal) p.hits = Math.min(p.maxHits, p.hits + Math.floor(p.maxHits * T.lastHeal));
    if (numb > 0) numb--;
    if (slow > 0 && --slow === 0) slowActs = false;
    if (frozen === 0 && immune > 0) immune--;
    if (BU && burning > 0) {
      burning--;
      p.hits -= rng.range(BU.min, BU.max);
      if (p.hits <= 0) { dead = true; poisonDeath = true; break; }
    }
    if (PO && venom > 0) {
      venom--;
      p.hits -= PO.perRound;
      if (p.hits <= 0) { dead = true; poisonDeath = true; break; }
    }
    if (fx.renew > 0) { fx.renew--; p.hits = Math.min(p.maxHits, p.hits + 4 + Math.floor(R.statBonus(p.s.spi) / 2)); if (p.hits > 0) atZero = false; }
    if (reloadingNow && !reloadSpoiled) reloading = false;
    for (const k of ['bless', 'armour', 'inspire', 'stance', 'evade', 'kindle', 'endure', 'forge', 'wall', 'sanct']) if (fx[k] > 0) fx[k]--;
    if (T.forgefire) for (const m of ms) if (m.fx.forge > 0 && m.hits > 0) m.hits -= rng.range(1, 2 + Math.floor(L / 10));
    if (E) for (const m of ms) if (m.fx.burn > 0 && m.hits > 0) m.hits -= rng.range(E.min, E.max) * elMult;
    if (PP) for (const m of ms) if (m.fx.venom > 0 && m.hits > 0) { const v = rng.range(PP.min, PP.max); m.hits -= v; dealt.venom = (dealt.venom || 0) + v; }
    for (const m of ms) for (const k of ['trick', 'rebuke', 'frost', 'mark', 'burn', 'chill', 'venom', 'pnumb', 'slow', 'held', 'forge', 'verdict', 'sunder']) if (m.fx[k] > 0) m.fx[k]--;
    if (p.maxStam && log.rounds % 2 === 0) p.stam = Math.min(p.maxStam, p.stam + 1);
    for (const m of ms) {
      if (m.away > 0 && --m.away === 0 && !rng.pct(50)) m.hits = 0;
    }
  }

  return {
    won: !dead && remaining().length === 0,
    timedOut: log.rounds >= MAX_ROUNDS,
    rounds: log.rounds,
    lostPct: dead ? 100 : Math.round(((p.maxHits - p.hits) / p.maxHits) * 100),
    stuns: log.stuns,
    spoiled: log.spoiled,
    zeroSaves: log.zeroSaves,
    specials: log.specials || 0,
    // What's left for a next fight straight after (sim/west-road-mix.js).
    end: { hits: Math.max(0, p.hits), stam: p.stam, power: p.power },
    // Poison (sim/poison.js): rounds of venom still to run after the fight,
    // and whether venom itself struck the killing blow.
    venomLeft: venom,
    burningLeft: burning,
    // Paralysis and slow (sim/conditions.js): turns lost to them, and how
    // many times you were frozen.
    lostTurns,
    frozenTimes: log.frozen || 0,
    cowered: log.cowered || 0,
    poisonDeath,
    // sim/priest-whatif.js: what your turns went on, and damage by source.
    foeHits: remaining().reduce((a, m) => a + m.hits, 0),
    acts,
    dealt,
    powerLeft: p.maxPower ? p.power / p.maxPower : null,
  };
}

// The mage's numbers before the mage fix (28 November 2026), for
// comparisons: pass as opts.tune.
const BEFORE_MAGE_FIX = { armourRounds: 11, armourDef: 0, spellMult: 1, clapMult: 1 };

module.exports = { makeRng, fight, BEFORE_MAGE_FIX };
