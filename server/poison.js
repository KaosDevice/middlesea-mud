// Poison, half A (design/poison-draft.md; approved by the user, 29
// November 2026): venom. A venomous monster's blow that lands poisons you
// 10% of the time (R.VENOM, the user's "Mild"); venom takes 1 Hit a round
// for 5 rounds, in a fight (each round) or out of one (every 6 seconds),
// and it can kill ("poison can kill you"). A new dose restarts the 5
// rounds ("no stacking but timer restart is reasonable"). One poison at a
// time. It's saved with the character (ch.poison), so logging out doesn't
// cure it; it waits until you're back. Cures: an antidote (healing.js),
// the temple's "heal" (healing.js), "gm heal", or waiting it out.
// The bite rolls the fumble dice, like critical misses, so tests that
// script the fight dice get no poison unless they pass fumbles too.
const R = require('./combat-rules');
const { isReady } = require('./characters');

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const the = (name) => name.replace(/^(a|an|some)\s+/i, 'the ');
const green = (t) => `{green}${t}{/}`; // the user's pick: poison messages in green

class Poison {
  constructor(game) {
    this.game = game;
  }

  // A blow from monster m landed on the player (combat.monsterAttacks).
  bitten(player, m) {
    const combat = this.game.combat;
    const t = combat.templates[m.template];
    if (!t || t.poison !== 'venom') return;
    if (!combat.fumbles.pct(R.VENOM.chance)) return;
    const ch = player.character;
    const again = Boolean(ch.poison);
    ch.poison = { kind: 'venom', rounds: R.VENOM.rounds, from: the(m.name) };
    player.send(green(again
      ? `${cap(the(m.name))}'s bite burns. Fresh venom! (${R.VENOM.rounds} rounds again.)`
      : `${cap(the(m.name))}'s bite burns. You are poisoned!`));
  }

  // One round of poison. Returns true if it killed the player.
  tick(player) {
    const ch = player.character;
    const p = ch.poison;
    if (!p || !isReady(ch)) return false;
    p.rounds -= 1;
    ch.hits -= R.VENOM.perRound;
    player.dirty = true;
    player.send(green(`The venom burns.${ch.numbers ? ` (${R.VENOM.perRound})` : ''}`));
    if (ch.hits <= 0) {
      ch.hits = 0;
      ch.poison = null;
      this.game.death.dies(player, { name: `${p.from}'s venom` });
      return true;
    }
    if (p.rounds <= 0) {
      ch.poison = null;
      player.send(green('The venom has run its course.'));
    }
    return false;
  }

  // Ends any poison. Returns true if there was some.
  cure(ch) {
    const was = Boolean(ch.poison);
    ch.poison = null;
    return was;
  }

  scoreLines(ch) {
    const p = ch.poison;
    if (!p) return [];
    return [`Poisoned: venom from ${p.from}, ${p.rounds} round${p.rounds === 1 ? '' : 's'} left (an antidote or the temple cures it).`];
  }
}

module.exports = { Poison };
