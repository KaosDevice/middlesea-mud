// Use Poison: players' venom (design/archive/player-conditions-draft.md, the first
// piece; the user's picks, 29 November 2026).
//
// Rogues learn Use Poison at 15 and scouts at 25. With it, "apply venom"
// coats your weapon with a dose of blade venom (2 moons at Vesna's stall,
// in the back cellar of Sokol's Locks; she sells only to those who know
// the skill). Out of a fight it's instant and lasts through your next
// fight; in a fight it takes your attack for the round and lasts to the
// end of that fight. One coat at a time.
//
// While coated, each blow that lands has a 50% chance to poison the
// target (R.PLAYER_VENOM), unless it saves (R.monsterSave: 25% at your
// level, by level, named monsters 25% more). Spirits can't be poisoned.
// Venom takes 1 to (2 + your level / 10) Hits at the end of each round for
// 5 rounds; a new dose restarts it. A monster the venom kills counts as
// your kill.
// Black venom (rogues, level 85): double damage, 8 rounds, and monsters
// save 10% less often (R.BLACK_VENOM, design/archive/border-draft.md).
// The catch and the save roll the fumble dice (as monsters' poison does);
// the damage rolls the fight dice.
const R = require('./combat-rules');
const { isReady } = require('./characters');

const green = (t) => `{green}${t}{/}`;

class UsePoison {
  constructor(game) {
    this.game = game;
  }

  knows(ch) {
    return (ch.skills || []).includes('use-poison');
  }

  // Is the player's weapon coated right now (in a fight, or ready for the next)?
  coated(player) {
    return Boolean((player.fight && player.fight.venomCoat) || player.character.weaponPoison);
  }

  // A fight starts (combat.engage): a coat put on beforehand moves to it.
  startFight(player) {
    const ch = player.character;
    if (!ch.weaponPoison || !player.fight) return;
    player.fight.venomCoat = ch.weaponPoison;
    ch.weaponPoison = null;
  }

  // "apply <poison>": coat your weapon.
  apply(player, word) {
    const game = this.game;
    const ch = player.character;
    if (!isReady(ch)) return player.send('Set up this character first.');
    if (!this.knows(ch)) return player.send('You don\'t know how to use poison safely. Rogues learn Use Poison at level 15, scouts at 25.');
    game.inventory.setUp(ch);
    const inv = game.inventory;
    const w = String(word || '').trim().toLowerCase();
    const doses = ch.inventory.filter((i) => (inv.t(i) || {}).coats);
    const dose = w ? doses.find((i) => {
      const t = inv.t(i);
      return t.name.toLowerCase().includes(w) || (t.keywords || []).includes(w);
    }) : doses[0];
    if (!dose) return player.send(doses.length ? `You have no poison called "${w}".` : 'You have no poison to apply.');
    if (this.coated(player)) return player.send('Your weapon is already coated.');
    const f = game.combat.inFight(player) ? player.fight : null;
    if (f && (f.stunned || f.skipNext || f.lose > 0)) return player.send('You have no time for that this round. Wait for the next one.');
    ch.inventory.splice(ch.inventory.indexOf(dose), 1);
    const coat = { kind: inv.t(dose).coats };
    if (f) {
      f.venomCoat = coat;
      f.skipNext = true; // it takes your attack this round
    } else {
      ch.weaponPoison = coat;
    }
    game.save(player);
    game.toRoom(ch.room, `${ch.name} carefully smears something dark along a weapon.`, player);
    return player.send(green(f
      ? 'You smear venom along your weapon. (It costs you your attack this round, and lasts the rest of this fight.)'
      : 'You smear venom along your weapon. It will last through your next fight.'));
  }

  // One of your blows landed on monster m and it's still alive (combat.playerAttacks).
  hit(player, m) {
    const f = player.fight;
    if (!f || !f.venomCoat || m.hits <= 0) return;
    const combat = this.game.combat;
    const t = combat.templates[m.template] || {};
    if (t.attacks === 'spirit') return; // nothing to poison
    // The undead (adventure 3, the user's pick): venom does nothing. The
    // coat isn't used up on them (Claude's addition, approved): it goes back
    // on the blade for your next fight.
    if (m.flags.includes('undead')) {
      player.character.weaponPoison = f.venomCoat;
      f.venomCoat = null;
      player.send(green('Your venom does nothing to dead flesh. It stays on the blade for your next fight.'));
      return;
    }
    if (!combat.fumbles.pct(R.PLAYER_VENOM.chance)) return;
    const ch = player.character;
    const name = combat.name(m);
    const black = (ch.skills || []).includes('black-venom');
    const save = R.monsterSave(m.level, ch.level, t.kind === 'named');
    if (combat.fumbles.pct(black ? R.blackVenomSave(save) : save)) {
      player.send(green(`${combat.name(m, true)} shrugs off your venom.`));
      return;
    }
    m.effects = m.effects || {};
    const again = Boolean(m.effects.venom);
    m.effects.venom = { rounds: black ? R.BLACK_VENOM.rounds : R.PLAYER_VENOM.rounds, by: player, level: ch.level || 1, ...(black ? { mult: R.BLACK_VENOM.mult } : {}) };
    player.send(green(again ? `Fresh venom gets into ${name}.` : `Your ${black ? 'black ' : ''}venom gets into ${name}!`));
  }

  // At the end of a round (combat.elementsTick): your venom burns in m.
  // Returns true if it killed m.
  tick(player, m) {
    const v = m.effects && m.effects.venom;
    if (!v || v.by !== player) return false;
    const combat = this.game.combat;
    const dmg = combat.rng.range(1, R.burnMax(v.level)) * (v.mult || 1);
    m.hits -= dmg;
    combat.sharing.hurt(m, player, dmg);
    player.send(green(`${combat.name(m, true)} shudders as your venom burns.${player.character.numbers ? ` (${dmg})` : ''}`));
    if (--v.rounds <= 0) m.effects.venom = null;
    if (m.hits <= 0) { combat.monsterDies(m, player); return true; }
    return false;
  }

  scoreLines(player) {
    if (!this.coated(player)) return [];
    return [player.fight && player.fight.venomCoat
      ? 'Your weapon is coated with venom for the rest of this fight.'
      : 'Your weapon is coated with venom, ready for your next fight.'];
  }
}

module.exports = { UsePoison };
