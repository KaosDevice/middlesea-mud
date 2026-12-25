// Poison (design/archive/poison-draft.md; approved by the user, 29 November 2026).
//
// Half A, venom: a venomous monster's blow that lands poisons you 10% of
// the time (R.VENOM, the user's "Mild"); venom takes 1 Hit a round for 5
// rounds, and it can kill ("poison can kill you").
// Half B, numbing: 10% of a numbing monster's landed bites make your
// weapon blows 20% less likely to hit for 3 rounds (R.NUMBING, "Like
// chill"). It does no damage.
//
// Rounds pass in a fight (each round) or out of one (every 6 seconds). A
// new dose restarts the timer ("no stacking but timer restart is
// reasonable"). One poison at a time: a dose of the other kind replaces
// it. It's saved with the character (ch.poison), so logging out doesn't
// cure it; it waits until you're back. Cures: an antidote and the
// temple's "heal" (healing.js), Cleanse (skills.js), "gm heal", dying,
// or waiting it out.
// The bite rolls the fumble dice, like critical misses, so tests that
// script the fight dice get no poison unless they pass fumbles too.
const R = require('./combat-rules');
const { isReady } = require('./characters');

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const the = (name) => name.replace(/^(a|an|some)\s+/i, 'the ');
const green = (t) => `{green}${t}{/}`; // the user's pick: poison messages in green
const RULES = { venom: R.VENOM, numbing: R.NUMBING };
const WORDS = {
  venom: { status: 'Poisoned', name: 'venom', fresh: 'You are poisoned!', ends: 'The venom has run its course.', cured: 'The venom\'s burn fades. You are no longer poisoned.' },
  numbing: { status: 'Numbed', name: 'numbing poison', fresh: 'Your arm goes numb and clumsy!', ends: 'The numbness fades.', cured: 'Feeling floods back into your arm. You are no longer poisoned.' },
};

class Poison {
  constructor(game) {
    this.game = game;
  }

  // A blow from monster m landed on the player (combat.monsterAttacks).
  bitten(player, m) {
    const combat = this.game.combat;
    const t = combat.templates[m.template];
    const kind = t && t.poison;
    if (!RULES[kind]) return;
    if (!combat.fumbles.pct(RULES[kind].chance)) return;
    const ch = player.character;
    const again = Boolean(ch.poison && ch.poison.kind === kind);
    ch.poison = { kind, rounds: RULES[kind].rounds, from: the(m.name) };
    player.send(green(again
      ? `${cap(the(m.name))}'s ${t.attacks === 'weapon' ? 'jab' : 'bite'} ${kind === 'venom' ? 'burns' : 'stings'}. Fresh ${WORDS[kind].name}! (${RULES[kind].rounds} rounds again.)`
      : `${cap(the(m.name))}'s ${t.attacks === 'weapon' ? 'jab' : 'bite'} ${kind === 'venom' ? 'burns' : 'stings with cold'}. ${WORDS[kind].fresh}`));
  }

  // Your weapon blows' to-hit change while numbed (combat.playerAttacks).
  toHitMod(ch) {
    return ch.poison && ch.poison.kind === 'numbing' ? -R.NUMBING.toHit : 0;
  }

  // One round of poison. Returns true if it killed the player.
  tick(player) {
    const ch = player.character;
    const p = ch.poison;
    if (!p || !isReady(ch)) return false;
    p.rounds -= 1;
    if (p.kind === 'venom') {
      ch.hits -= R.VENOM.perRound;
      player.dirty = true;
      player.send(green(`The venom burns.${ch.numbers ? ` (${R.VENOM.perRound})` : ''}`));
      if (ch.hits <= 0 && !this.game.skills.stands(player)) { // (a Last stand)
        ch.hits = 0;
        ch.poison = null;
        this.game.death.dies(player, { name: `${p.from}'s venom` });
        return true;
      }
    }
    if (p.rounds <= 0) {
      ch.poison = null;
      player.send(green(WORDS[p.kind].ends));
    }
    return false;
  }

  // Ends any poison. Returns the line to show, or null if there was none.
  cure(ch) {
    const p = ch.poison;
    ch.poison = null;
    return p ? WORDS[p.kind].cured : null;
  }

  // For the status bar: "Poisoned" or "Numbed".
  statusWord(ch) {
    return ch.poison ? WORDS[ch.poison.kind].status : null;
  }

  scoreLines(ch) {
    const p = ch.poison;
    if (!p) return [];
    const what = p.kind === 'venom' ? 'venom' : `numbing poison (-${R.NUMBING.toHit}% to hit)`;
    return [`Poisoned: ${what} from ${p.from}, ${p.rounds} round${p.rounds === 1 ? '' : 's'} left (an antidote, the temple or Cleanse cures it).`];
  }
}

module.exports = { Poison };
