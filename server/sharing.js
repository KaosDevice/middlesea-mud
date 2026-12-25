// Sharing a kill between the players who hurt the monster
// (design/archive/sharing-draft.md, section 4; approved 15 December 2026).
// Everyone who damaged it in this fight, and is alive in the room when it
// dies, gets a share of the experience, the coins and the items. With only
// one such player, nothing is shared and nothing is set aside.
//
// Healers count too (section 7): a Mend that gives Hits back to a player
// who is fighting makes the healer a helper in every monster that player is
// fighting just then. Blessing, Cleanse and Haste don't.
//
// m.hurtBy, m.healedBy: the (lower-case) names of those who damaged it, and
// of those who healed someone fighting it; cleared when it gets its Hits
// back. A corpse several players earned carries
//   shares: { until, coins: Map name -> bits, items: Map item -> name }
// (corpses are in memory only, so nothing here is ever saved).
const I = require('./items');
const R = require('./combat-rules');

const XP_SHARE = { 1: 1, 2: 0.75, 3: 0.6 }; // each, by number of helpers
const XP_SHARE_MANY = 0.5;                  // 4 or more
const SET_ASIDE_SECONDS = 120;              // then anyone may take what's left

const keyOf = (player) => player.character.name.toLowerCase();

class Sharing {
  constructor(game, combat) {
    this.game = game;
    this.combat = combat;
  }

  // This player took Hits off it.
  hurt(m, player, dmg) {
    if (dmg > 0) (m.hurtBy = m.hurtBy || new Set()).add(keyOf(player));
  }

  // This player gave Hits back to a friend.
  healed(healer, friend, hits) {
    if (!(hits > 0) || healer === friend || !friend.fight) return;
    for (const m of friend.fight.foes.keys()) {
      (m.healedBy = m.healedBy || new Set()).add(keyOf(healer));
      this.combat.joinsFight(m, healer); // a boss that fits the fight counts healers
    }
  }

  // Who shares the kill. A monster nobody hurt (it finished itself off)
  // counts for the player it was fighting.
  helpers(m, killer) {
    const here = [...this.game.players.values()].filter((p) => p.character.room === m.room && p.character.hits > 0);
    const hurt = here.filter((p) => m.hurtBy && m.hurtBy.has(keyOf(p)));
    const fighters = hurt.length ? hurt : [killer];
    const healers = here.filter((p) => m.healedBy && m.healedBy.has(keyOf(p)) && !fighters.includes(p));
    return [...fighters, ...healers];
  }

  // Did this player hurt it, or heal someone fighting it, wherever they are now?
  fought(m, player) {
    return Boolean((m.hurtBy && m.hurtBy.has(keyOf(player))) || (m.healedBy && m.healedBy.has(keyOf(player))));
  }

  // One helper's experience: worked out from their own level, or at the
  // highest-level helper's rate if that's lower, then their share of it.
  experience(player, m, helpers) {
    const own = this.combat.experienceFor(player, m);
    if (helpers.length < 2 || !own) return own;
    const top = Math.max(...helpers.map((p) => p.character.level || 1));
    const full = Math.min(own, this.combat.experienceAt(top, m));
    return Math.max(1, Math.round(full * (XP_SHARE[helpers.length] || XP_SHARE_MANY)));
  }

  // Who the items are for, taking turns: each goes to one of those with the
  // fewest so far, picked at random. Returns a function: item -> player (or
  // null, when nobody may have it).
  turns(m, helpers) {
    const inv = this.game.inventory;
    const gray = (p) => R.colourFor(p.character.level || 1, this.combat.dangerLevel(m)) === 'grey';
    const worthy = helpers.filter((p) => !gray(p));
    const taking = worthy.length ? worthy : helpers;
    const had = new Map(taking.map((p) => [p, 0]));
    return (item) => {
      const may = taking.filter((p) => !inv.isUnique(item) || !inv.owns(p.character, item.t));
      if (!may.length) return null;
      const least = Math.min(...may.map((p) => had.get(p)));
      const next = may.filter((p) => had.get(p) === least);
      const p = next[next.length > 1 ? this.combat.rng.range(0, next.length - 1) : 0];
      had.set(p, least + 1);
      return p;
    };
  }

  // Set a new corpse's coins and items aside. owners: item -> player.
  setAside(corpse, helpers, killer, owners, seconds = SET_ASIDE_SECONDS) {
    const each = Math.floor(corpse.coins / helpers.length);
    const coins = new Map(helpers.map((p) => [keyOf(p), each]));
    // The odd bits go to whoever struck the last blow.
    const last = helpers.includes(killer) ? killer : helpers[0];
    coins.set(keyOf(last), each + corpse.coins - each * helpers.length);
    const items = new Map();
    for (const [item, p] of owners) if (p) items.set(item, keyOf(p));
    corpse.shares = { until: this.combat.now + seconds, coins, items };
  }

  // The same for a hoard (combat.leaveHoard): all of it stays set aside until
  // it's gone. fell: those who aren't there any more.
  tellHoard(heap, helpers, fell, name) {
    const inv = this.game.inventory;
    const minutes = Math.round((heap.rotAt - this.combat.now) / 60);
    for (const p of [...helpers, ...fell]) {
      const { coins, items } = this.partFor(p, heap);
      const mine = [...(coins ? [I.formatMoney(coins)] : []), ...items.map((i) => inv.name(i))];
      const news = fell.includes(p) ? `${name} is beaten. ` : '';
      if (mine.length) p.send(`${news}Yours, from ${heap.name}: ${mine.join(', ')}. (${news ? 'Go back up and "loot"' : '"loot"'} within ${minutes} minutes.)`);
      else if (news) p.send(news.trim());
    }
  }

  // Tell each helper what is theirs.
  tell(corpse, helpers) {
    const inv = this.game.inventory;
    for (const p of helpers) {
      const { coins, items } = this.partFor(p, corpse);
      const mine = [...(coins ? [I.formatMoney(coins)] : []), ...items.map((i) => inv.name(i))];
      const what = mine.length ? `Yours: ${mine.join(', ')}. ("loot" within 2 minutes; then it's free to anyone.)` : 'There is nothing on the corpse for you.';
      p.send(`The kill is shared between ${helpers.length} of you. ${corpse.coins || corpse.items.length ? what : ''}`.trim());
    }
  }

  // What this player may take from a corpse now: everything, unless part of
  // it is still set aside for others.
  partFor(player, corpse) {
    const s = corpse.shares;
    if (!s || this.combat.now >= s.until) return { coins: corpse.coins || 0, items: corpse.items || [], others: [] };
    const me = keyOf(player);
    const theirs = (i) => s.items.has(i) && s.items.get(i) !== me;
    return {
      coins: s.coins.get(me) || 0,
      items: corpse.items.filter((i) => !theirs(i)),
      others: corpse.items.filter(theirs),
    };
  }

  // This player took their coins.
  coinsTaken(player, corpse, bits) {
    corpse.coins -= bits;
    if (corpse.shares) corpse.shares.coins.set(keyOf(player), 0);
  }

  // "The rest is set aside for Bor and Cat (95 seconds more)."
  restLine(player, corpse) {
    const s = corpse.shares;
    if (!s || this.combat.now >= s.until) return null;
    const me = keyOf(player);
    const keys = new Set([...s.coins].filter(([, n]) => n > 0).map(([k]) => k));
    for (const i of corpse.items) if (s.items.has(i)) keys.add(s.items.get(i));
    keys.delete(me);
    if (!keys.size) return null;
    const names = [...keys].map((k) => {
      const p = this.game.players.get(k);
      if (p && this.game.invisible(p)) return 'someone else';
      return p ? p.character.name : k.charAt(0).toUpperCase() + k.slice(1);
    });
    const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
    const left = Math.ceil(s.until - this.combat.now);
    return `What's left is set aside for ${list}. (${left} second${left === 1 ? '' : 's'} more; then it's free to anyone.)`;
  }
}

module.exports = { Sharing, SET_ASIDE_SECONDS };
