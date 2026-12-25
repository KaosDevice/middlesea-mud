// Paralysis and slow (design/archive/conditions-draft.md, half A; approved by the
// user, 29 November 2026). Only monsters do these, only to players
// ("Monsters only").
//
// Paralysis: a monster with "paralyses: yes" freezes you on 10% of its
// blows that land (R.PARALYSIS), unless a Will roll resists it (the same
// roll as being knocked off your feet; dwarves are Steady). Frozen, you
// lose your turns for 2 rounds and can't attack, cast, drink, move, flee
// or put out fire; you can still talk and look. No new freeze while
// frozen, and 3 safe rounds after one ends.
// Slow: a monster with "slows: yes" slows you on 10% of its landed blows
// (R.SLOW): for 5 rounds you act only every other round, the first one
// lost. A new slow restarts the 5 rounds.
//
// Rounds pass in a fight (each round) or out of one (every 6 seconds),
// as for poison. Both are saved with the character (ch.paralysis,
// ch.slow, ch.paralysisSafe). Cures: Cleanse and "gm heal" end both; the
// temple's "heal" ends slow; dying ends both; or they wear off.
// The catch and the Will roll use the fumble dice, like poison, so tests
// that script the fight dice get neither unless they pass fumbles too.
const R = require('./combat-rules');
const { isReady, effectiveStats } = require('./characters');

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const the = (name) => name.replace(/^(a|an|some)\s+/i, 'the ');
const plural = (n) => `${n} round${n === 1 ? '' : 's'}`;

// What a frozen player may still do: talk, look and check things.
const FROZEN_OK = new Set([
  'l', 'look', 'say', 'who', 'map', 'appeal', 'score', 'language', 'languages', 'prompt', 'numbers',
  'i', 'inv', 'inventory', 'eq', 'equipment', 'con', 'consider', 'exa', 'examine', 'skills',
  'j', 'journal', 'quests', 'talk', 'ask', 'list', 'trade', 'value', 'help', 'gm', 'quit',
  't', 'tell', 'r', 'reply', 'group', 'gt', 'chat', 'ignore', 'fight',
]);

class Conditions {
  constructor(game) {
    this.game = game;
  }

  frozen(ch) {
    return Boolean(ch && ch.paralysis);
  }

  // May a frozen player use this command word? (game.runCommand)
  allowedFrozen(word) {
    return FROZEN_OK.has(word);
  }

  // A blow from monster m landed on the player (combat.monsterAttacks).
  hit(player, m) {
    const combat = this.game.combat;
    const t = combat.templates[m.template];
    if (!t) return;
    const ch = player.character;
    if (t.paralyses && !ch.paralysis && !(ch.paralysisSafe > 0) && combat.fumbles.pct(R.PARALYSIS.chance)) {
      const steady = ch.ancestry === 'dwarf' ? 10 : 0;
      if (combat.fumbles.pct(R.willChance(effectiveStats(ch).wil, steady + combat.unshaken(player)))) {
        player.send(`A numbing chill spreads from ${the(m.name)}'s blow, but you shake it off.`);
      } else {
        ch.paralysis = { rounds: R.PARALYSIS.rounds, from: the(m.name) };
        player.send(`${cap(the(m.name))}'s blow sends a numbing chill through you. You can't move! (${plural(R.PARALYSIS.rounds)}.)`);
        this.game.toRoom(ch.room, `${ch.name} goes stiff and still.`, player);
      }
    }
    if (t.slows && combat.fumbles.pct(R.SLOW.chance)) {
      const again = Boolean(ch.slow);
      ch.slow = { rounds: R.SLOW.rounds, from: the(m.name), acts: again ? ch.slow.acts : false };
      player.send(again
        ? `${cap(the(m.name))} slows you again. (${plural(R.SLOW.rounds)} again.)`
        : `${cap(the(m.name))}'s blow leaves your limbs heavy and slow. You can act only every other round. (${plural(R.SLOW.rounds)}.)`);
    }
  }

  // At the start of your turn in a fight (combat.round): true if this
  // condition takes the turn. Paralysis counts down here, one lost turn a
  // round, so a freeze costs its full 2 turns.
  turnLost(player, { ignoreSlow = false } = {}) {
    const ch = player.character;
    if (ch.paralysis) {
      if (player.fight) player.fight.stunned = false; // already down
      player.send('You can\'t move!');
      this.thaw(player);
      return true;
    }
    if (ch.slow && !ignoreSlow) { // haste and slow cancel out
      if (!ch.slow.acts) {
        ch.slow.acts = true;
        player.send('You\'re too slow to act this round.');
        return true;
      }
      ch.slow.acts = false;
    }
    return false;
  }

  // One round of paralysis passes.
  thaw(player) {
    const ch = player.character;
    ch.paralysis.rounds -= 1;
    player.dirty = true;
    if (ch.paralysis.rounds <= 0) {
      ch.paralysis = null;
      ch.paralysisSafe = R.PARALYSIS.safe;
      player.send('You can move again.');
    }
  }

  // At the end of a round, in a fight or every 6 seconds out of one. Out
  // of a fight it also counts paralysis down (a fight does that at your
  // turn).
  tick(player, { inFight = false } = {}) {
    const ch = player.character;
    if (!isReady(ch)) return;
    if (!inFight && ch.paralysis) this.thaw(player);
    else if (!ch.paralysis && ch.paralysisSafe > 0) {
      ch.paralysisSafe -= 1;
      if (!ch.paralysisSafe) delete ch.paralysisSafe;
    }
    if (ch.slow) {
      ch.slow.rounds -= 1;
      player.dirty = true;
      if (ch.slow.rounds <= 0) {
        ch.slow = null;
        player.send('You feel quick again.');
      }
    }
  }

  // Is there anything for the out-of-fight clock to count down?
  ticking(ch) {
    return Boolean(ch.paralysis || ch.slow || ch.paralysisSafe > 0);
  }

  // Ends paralysis (and its safe rounds). Returns true if you were frozen.
  unfreeze(ch) {
    const was = Boolean(ch.paralysis);
    ch.paralysis = null;
    delete ch.paralysisSafe;
    return was;
  }

  // Ends slow. Returns true if you were slowed.
  unslow(ch) {
    const was = Boolean(ch.slow);
    ch.slow = null;
    return was;
  }

  scoreLines(ch) {
    const lines = [];
    if (ch.paralysis) lines.push(`Paralyzed: by ${ch.paralysis.from}, ${plural(ch.paralysis.rounds)} left (Cleanse ends it).`);
    if (ch.slow) lines.push(`Slowed: by ${ch.slow.from}, ${plural(ch.slow.rounds)} left; you act every other round (Cleanse or the temple ends it).`);
    return lines;
  }
}

module.exports = { Conditions };
