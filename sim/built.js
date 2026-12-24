// The class balance as built in the game (30 November 2026; the user: "Yes,
// build it all"), for the simulator. The simulator's own defaults stay as
// they were before, so the what-if tools of combat draft sections 24-30
// still measure what they measured; anything that should match the game
// as it is now uses these helpers.
//
// Rules (from server/combat-rules.js, shared with the game):
//   gear adds at most +2 Dexterity; half a priest's gear Spirit counts for Defence; the 3% level gap (more past 50); extra Hits for
//   rogues, priests and holy warriors; priests' and holy warriors' weapon
//   damage; mage spells x1.1 with dice growing every level.
// The test characters' play (tactics, not rules), as in the measurements:
//   rogues coat their blade with venom from 15 and never Evade; priests
//   never Smite; holy warriors cast Blessing first from 35; mages never
//   Blink (Blink is now an escape, and balance fights never flee).
const R = require('./rules');
const CR = require('../server/combat-rules');

function builtPlayer(cls, L, extra = {}) {
  const p = R.makePlayer(cls, L, extra);
  if (R.CLASSES[cls].grow.includes('dex') && extra.gearStats === undefined) {
    // The tuned gear assumption gives +1 Dexterity per 5 levels from 10;
    // the cap keeps it to +2 (as sim/gear-classes.js --dexgear=2).
    const g = Math.max(0, Math.floor((L - 5) / 5)) * (L >= 10 ? 1 : 0);
    const cut = Math.max(0, g - CR.GEAR_DEX_CAP);
    p.s = { ...p.s, dex: p.s.dex - cut };
    p.attack -= cut;
    p.defence -= cut;
  }
  if (cls === 'priest') { // only half the Spirit from gear counts for Defence
    const g = extra.gearStats ?? (Math.max(0, Math.floor((L - 5) / 5)) * (L >= 10 ? 1 : 0));
    p.defence += CR.spiritDefence('priest', p.s.spi - g, p.s.spi) - Math.max(0, CR.statBonus(p.s.spi));
  }
  const realCls = cls === 'warrior-arquebus' ? 'warrior' : cls;
  p.maxHits += CR.classExtraHits(realCls, L);
  p.hits = p.maxHits;
  return p;
}

const venom = (L, diff) => ({
  kind: 'venom', chance: CR.PLAYER_VENOM.chance, rounds: CR.PLAYER_VENOM.rounds,
  save: CR.monsterSave(L + diff, L), min: 1, max: 2 + Math.floor(L / 10),
});

// Fight options for sim/fight-skills.js: the level gap and the class's
// tune, plus the test character's play. `diff` = monster level - yours.
function builtOpts(cls, L, diff, base = {}) {
  const o = { ...base, gap: CR.levelGapPct(L) };
  const tune = { ...(base.tune || {}) };
  if (cls === 'mage') Object.assign(tune, { blink: false, spellSmooth: true, spellMult: CR.MAGE_SPELL_MULT });
  if (cls === 'priest') Object.assign(tune, { smiteReserve: 9999, holyDmg: CR.holyWeaponDamage('priest', L) });
  if (cls === 'holy warrior') Object.assign(tune, { hwBlessFirst: true, holyDmg: CR.holyWeaponDamage('holy warrior', L) });
  if (cls === 'rogue') {
    Object.assign(tune, { evadeAt: 0 });
    if (L >= 15) o.pPoison = venom(L, diff);
  }
  o.tune = tune;
  return o;
}

module.exports = { builtPlayer, builtOpts, venom };
