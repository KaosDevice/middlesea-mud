// Paid healing (build step 6, half B): "heal" at a temple, and "drink"
// for healing draughts. Prices approved by the user: the temple asks 1
// copper bit for each Hit it restores; a healing draught heals 10 Hits and
// costs 2 silver moons (its price is in areas/common.txt). A draught can
// be drunk mid-fight, but your basic attack is skipped that round.
const I = require('./items');
const { pools, isReady } = require('./characters');

const HEAL_BITS_PER_HIT = 1;

const the = (name) => name.replace(/^(a|an|some)\s+/i, 'the ');

class Healing {
  constructor(game) {
    this.game = game;
  }

  // A line for "look" in a room with a healer.
  describeRoom(roomId) {
    const room = this.game.rooms[roomId];
    if (!room || !room.healer) return [];
    return [`${room.healer} heals wounds for ${I.formatMoney(HEAL_BITS_PER_HIT)} a Hit. Type "heal".`];
  }

  // heal: as many Hits as you are missing, or as many as you can pay for.
  heal(player) {
    const game = this.game;
    const ch = player.character;
    const room = game.rooms[ch.room];
    if (!isReady(ch)) return player.send('Set up this character first.');
    if (!room || !room.healer) return player.send('There is no one here to heal you.');
    if (game.combat.inFight(player)) return player.send('Not in the middle of a fight!');
    game.inventory.setUp(ch);
    const missing = pools(ch).hits - ch.hits;
    if (missing <= 0) return player.send(`${room.healer} looks you over. "You're not hurt. Go on with you."`);
    const afford = Math.floor(ch.coins / HEAL_BITS_PER_HIT);
    if (afford <= 0) {
      return player.send(`${room.healer} asks ${I.formatMoney(HEAL_BITS_PER_HIT)} for each Hit she heals, and you have no coins.`);
    }
    const healed = Math.min(missing, afford);
    const cost = healed * HEAL_BITS_PER_HIT;
    ch.coins -= cost;
    ch.hits += healed;
    player.regen.hits = 0;
    game.save(player);
    const lines = [`${room.healer} lays her hands on your wounds and murmurs a prayer to Ilomadar.`];
    lines.push(`You are healed of ${healed} Hit${healed === 1 ? '' : 's'}, for ${I.formatMoney(cost)}.`);
    if (healed < missing) lines.push(`That is all you can pay for. Healing the rest would cost ${I.formatMoney((missing - healed) * HEAL_BITS_PER_HIT)} more.`);
    game.toRoom(ch.room, `${room.healer} tends to ${ch.name}'s wounds.`, player);
    return player.send(lines.join('\n'));
  }

  // drink <potion>
  drink(player, word) {
    const game = this.game;
    const inv = game.inventory;
    const ch = player.character;
    if (!isReady(ch)) return player.send('Set up this character first.');
    inv.setUp(ch);
    if (!word) return player.send('Drink what?');
    const item = inv.findIn(ch.inventory, word);
    if (!item) return player.send(`You aren't carrying "${word}".`);
    const t = inv.t(item);
    if (!t || t.kind !== 'potion') return player.send(`You can't drink ${the(inv.name(item))}.`);

    // In a fight it takes your next action: one draught a round, and not
    // while knocked down or still trying to get away.
    const f = game.combat.inFight(player) ? player.fight : null;
    if (f) {
      if (f.stunned) return player.send('You\'re knocked off your feet! Wait for the next round.');
      if (f.skipNext) return player.send('You have no time for that this round. Wait for the next one.');
    }
    const max = pools(ch).hits;
    if (ch.hits >= max) return player.send('You aren\'t hurt.');
    ch.inventory.splice(ch.inventory.indexOf(item), 1);
    const healed = Math.min(t.heals, max - ch.hits);
    ch.hits += healed;
    player.regen.hits = 0;
    if (f) {
      f.skipNext = true; // your basic attack is skipped this round
      if (ch.hits > 0) f.atZero = false; // no longer standing at 0 Hits by will alone
    }
    game.save(player);
    game.toRoom(ch.room, `${ch.name} drinks ${inv.name(item)}.`, player);
    return player.send(`You drink ${the(inv.name(item))}. It heals ${healed} Hit${healed === 1 ? '' : 's'}.${f ? ' (It costs you your attack this round.)' : ''}`);
  }
}

module.exports = { Healing, HEAL_BITS_PER_HIT };
