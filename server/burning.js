// Burning (design/archive/burning-draft.md, half B; approved by the user, 29
// November 2026). A monster with "burns: yes" sets you alight on 10% of
// its blows that land (R.BURNING). You burn 1 to (2 + its level / 10) Hits
// at the end of each round for 3 rounds, in a fight (each round) or out of
// one (every 6 seconds), and it can kill ("Yes, like venom"). A new flame
// restarts the 3 rounds (no stacking). It's separate from poison: you can
// be poisoned and burning at once. Saved with the character
// (ch.burning), so logging out doesn't put it out.
// Putting it out: "roll" (always works; in a fight it costs your attack
// that round, like drinking), the temple's "heal", "gm heal", dying, or
// waiting. Messages are orange (the user's wish).
// The catch rolls the fumble dice, like poison; the burn rolls the fight dice.
const R = require('./combat-rules');
const { isReady } = require('./characters');

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const the = (name) => name.replace(/^(a|an|some)\s+/i, 'the ');
const orange = (t) => `{orange}${t}{/}`;

class Burning {
  constructor(game) {
    this.game = game;
  }

  // A blow from monster m landed on the player (combat.monsterAttacks).
  hit(player, m) {
    const combat = this.game.combat;
    const t = combat.templates[m.template];
    if (!t || !t.burns) return;
    if (!combat.fumbles.pct(R.BURNING.chance)) return;
    const ch = player.character;
    const again = Boolean(ch.burning);
    ch.burning = { rounds: R.BURNING.rounds, from: the(m.name), level: m.level };
    player.send(orange(again
      ? `${cap(the(m.name))}'s flames catch you again! (${R.BURNING.rounds} rounds again.)`
      : `${cap(the(m.name))}'s flames catch your clothes. You are burning! (Type "roll" to put them out.)`));
  }

  // One round of burning. Returns true if it killed the player.
  tick(player) {
    const ch = player.character;
    const b = ch.burning;
    if (!b || !isReady(ch)) return false;
    b.rounds -= 1;
    const dmg = this.game.combat.rng.range(1, R.burnMax(b.level));
    ch.hits -= dmg;
    player.dirty = true;
    player.send(orange(`You burn.${ch.numbers ? ` (${dmg})` : ''}`));
    if (ch.hits <= 0 && !this.game.skills.stands(player)) { // (a Last stand)
      ch.hits = 0;
      ch.burning = null;
      this.game.death.dies(player, { name: `${b.from}'s fire` });
      return true;
    }
    if (b.rounds <= 0) {
      ch.burning = null;
      player.send(orange('The flames die out.'));
    }
    return false;
  }

  // Ends burning. Returns true if you were burning.
  putOut(ch) {
    const was = Boolean(ch.burning);
    ch.burning = null;
    return was;
  }

  // "roll": drop and roll. Always puts it out; in a fight it costs your
  // attack this round (the user's pick, "A 'roll' command").
  roll(player) {
    const ch = player.character;
    if (!isReady(ch)) return player.send('Set up this character first.');
    if (!ch.burning) return player.send('You aren\'t on fire.');
    const f = this.game.combat.inFight(player) ? player.fight : null;
    if (f && (f.stunned || f.skipNext)) return player.send('You have no time for that this round. Wait for the next one.');
    this.putOut(ch);
    if (f) f.skipNext = true;
    this.game.save(player);
    this.game.toRoom(ch.room, `${ch.name} drops and rolls on the ground, beating out flames.`, player);
    return player.send(orange(`You drop and roll, and beat out the flames.${f ? ' (It costs you your attack this round.)' : ''}`));
  }

  scoreLines(ch) {
    const b = ch.burning;
    if (!b) return [];
    return [`Burning: fire from ${b.from}, ${b.rounds} round${b.rounds === 1 ? '' : 's'} left (type "roll" to put it out).`];
  }
}

module.exports = { Burning };
