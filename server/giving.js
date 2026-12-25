// Giving things and coins to another player (design/archive/sharing-draft.md,
// section 3; approved 15 December 2026):
//   give <item> to <player>       give 10 shot to <player>
//   give 3 moons to <player>      give 2 towers 5 moons to <player>
// Same room, neither of you in a fight, from your pack only, and only if
// it fits in theirs. It happens at once. Not unique items, not class kit
// items, and not in the grey zone (where "start over" resets a character).
const I = require('./items');
const { isReady } = require('./characters');

// The whole text is an amount of money: "3 moons", "2 towers, 5 moons",
// "1 gold tower and 4 bits". Anything else is looked for in your pack.
const MONEY = /^(\d+\s*((gold|silver|copper)\s+)?(towers?|moons?|bits?|gold|silver|copper)\s*(,|and)?\s*)+$/i;

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

class Giving {
  constructor(game) {
    this.game = game;
  }

  give(player, rest) {
    const game = this.game;
    const ch = player.character;
    const m = /^(.+)\s+to\s+(.+)$/i.exec(String(rest || '').trim());
    if (!m) return player.send('Give what to whom? ("give dagger to Ana", or "give 3 moons to Ana".)');
    const what = m[1].trim();
    const who = m[2].trim();
    if (!isReady(ch)) return player.send('You have nothing to give yet.');
    if (game.zone.inZone(ch.room)) return player.send('Things stay with their owners in this place. You can give once you\'re in the city.');
    if (game.combat.inFight(player)) return player.send('Not in the middle of a fight!');
    if (!game.canSee(player)) return player.send('It\'s too dark to hand anything over. You need a light.');

    const to = game.players.get(who.toLowerCase());
    if (to === player) return player.send('You already have it.');
    if (!to || to.character.room !== ch.room || !isReady(to.character) || game.unseen(to)) {
      const npc = game.npcs.find(player, who);
      if (npc) return player.send(`You can only give things to other players. To hand in work, "talk" to ${npc.name}.`);
      return player.send(`You don't see "${who}" here.`);
    }
    if (game.combat.inFight(to)) return player.send(`${to.character.name} is busy fighting.`);
    game.inventory.setUp(ch);
    game.inventory.setUp(to.character);
    if (MONEY.test(what)) return this.coins(player, to, I.parseMoney(what));
    if (/^\d+$/.test(what)) return player.send('Give how much? Say which coins: "give 3 moons to Ana" (towers, moons or bits).');
    return this.item(player, to, what);
  }

  coins(player, to, bits) {
    const ch = player.character;
    if (!bits) return player.send('Give at least one copper bit.');
    if (bits > ch.coins) return player.send(`You don't have that much. You have ${I.formatMoney(ch.coins)}.`);
    ch.coins -= bits;
    to.character.coins += bits;
    const money = I.formatMoney(bits);
    // Onlookers don't see how much.
    return this.done(player, to, money, 'some coins', `You have ${I.formatMoney(ch.coins)} left.`);
  }

  item(player, to, what) {
    const inv = this.game.inventory;
    const ch = player.character;
    const tch = to.character;
    const n = /^(\d+)\s+(.+)$/.exec(what);
    const word = n ? n[2] : what;
    const item = inv.findIn(ch.inventory, word);
    if (!item) return player.send(`You aren't carrying "${word}". (Remove things you're wearing first.)`);
    const t = inv.t(item);
    if (inv.isUnique(item)) return player.send(inv.yoursAlone(item));
    if (item.kit) return player.send('That\'s trainer\'s issue, from your class kit. It isn\'t yours to give away.');
    if (t && t.kind === 'ammo') return this.ammo(player, to, item, n ? Number(n[1]) : item.n || 0);
    if (n && Number(n[1]) !== 1) return player.send('You can only give one thing at a time (shot and powder aside).');
    if (t && t.kind === 'bag' && !inv.fits(ch, [], [item])) return player.send('You can\'t give that bag away: everything in it wouldn\'t fit without it.');
    if (!inv.fits(tch, [item])) return this.noRoom(player, to, inv.name(item));
    ch.inventory.splice(ch.inventory.indexOf(item), 1);
    tch.inventory.push(item);
    this.done(player, to, inv.name(item), inv.name(item));
    this.game.quests.onPickUp(to, item); // it may be what they were asked to bring
    return undefined;
  }

  // Some or all of a stack; it joins any stack they already carry.
  ammo(player, to, item, count) {
    const inv = this.game.inventory;
    const ch = player.character;
    const tch = to.character;
    if (count < 1) return player.send('Give at least one shot.');
    if (count > (item.n || 0)) return player.send(`You only have ${inv.name(item)}.`);
    const stack = tch.inventory.find((i) => i.t === item.t);
    const part = { ...item, n: count };
    const fits = stack ? inv.fits(tch, [{ ...stack, n: (stack.n || 0) + count }], [stack]) : inv.fits(tch, [part]);
    if (!fits) return this.noRoom(player, to, inv.name(part));
    item.n -= count;
    if (!item.n) ch.inventory.splice(ch.inventory.indexOf(item), 1);
    if (stack) stack.n = (stack.n || 0) + count; else tch.inventory.push(part);
    return this.done(player, to, inv.name(part), inv.name(part));
  }

  noRoom(player, to, name) {
    to.send(`${this.giverName(player)} tries to give you ${name}, but you have no room for it.`);
    this.game.prompt(to);
    return player.send(`${to.character.name} has no room for ${name}. You keep it.`);
  }

  // An invisible GM stays unseen (the user's pick, "Fully unseen").
  giverName(player) {
    return this.game.invisible(player) ? 'Someone' : player.character.name;
  }

  // It has changed hands: save both characters at once, and tell everyone.
  done(player, to, what, seenAs, after = '') {
    const game = this.game;
    game.save(to);
    if (to.account !== player.account) game.save(player);
    game.stealth.reveal(player, 'You step out of hiding.');
    player.send(`You give ${what} to ${to.character.name}.${after ? ` ${after}` : ''}`);
    to.send(`${cap(this.giverName(player))} gives you ${what}.`);
    if (!game.invisible(player)) {
      for (const p of game.inRoom(player.character.room)) {
        if (p !== player && p !== to) p.send(`${player.character.name} gives ${seenAs} to ${to.character.name}.`);
      }
    }
    game.prompt(to); // their status bar's money
    return undefined;
  }
}

module.exports = { Giving };
