// Two rewards with one small trick each in a fight, from the last two side
// stories past level 40 (design/archive/side-stories-draft.md; approved by the user
// on 23 December 2026: the arm guard "Fine as it is", the bell "One step
// back"). Each works by itself, once a fight, while it's worn.
//
// - Sumi's arm guard, with a heavy chest piece: the first blow that would
//   leave you under a third of your Hits does nothing to you. Ordinary blows
//   only: not a boss's big move, breath, venom or fire.
// - The mare's bell, with a bow or a loaded gun equipped (not just in your
//   pack; the user, 23 December 2026): the first foe to reach you is set
//   back one step, and has to close in again.
//
// What's been used is kept on the fight (player.fight), like a halfling's luck.
const { pools } = require('./characters');

const GUARD = 'border/sumis-arm-guard';
const BELL = 'last-door/mares-bell';
const UNDER = 1 / 3;

class FightGear {
  constructor(game) {
    this.game = game;
  }

  wears(ch, id) {
    return Object.values(ch.equipment || {}).some((i) => i && i.t === id);
  }

  // Does the arm guard take this blow? dmg: what would get through to you.
  takesBlow(player, dmg, name) {
    const ch = player.character;
    const f = player.fight;
    if (f.guardBent || !this.wears(ch, GUARD)) return false;
    const chest = ch.equipment.chest && this.game.inventory.t(ch.equipment.chest);
    if (!chest || chest.weight !== 'heavy') return false;
    if (ch.hits - dmg >= pools(ch).hits * UNDER) return false;
    f.guardBent = true;
    player.bentIn = f;
    player.send(`${name}'s blow lands on Sumi's arm guard and bends it. It does nothing to you.`);
    return true;
  }

  // Does the bell turn this foe round, just as it reaches you?
  turnsRound(player, name) {
    const f = player.fight;
    if (f.bellRung || !this.wears(player.character, BELL)) return false;
    if (!this.game.combat.chooseWeapon(player, 1)) return false; // nothing to shoot with
    f.bellRung = true;
    player.send(`The mare's bell rings, somewhere behind ${name}. It turns round to look, and has to come at you again.`);
    return true;
  }

  // Called each tick: the guard is hammered straight once the fight's over.
  tick() {
    for (const player of this.game.players.values()) {
      if (!player.bentIn || player.fight === player.bentIn) continue;
      player.bentIn = null;
      if (this.wears(player.character, GUARD)) player.send('You hammer Sumi\'s arm guard straight again.');
    }
  }
}

module.exports = { FightGear, GUARD, BELL };
