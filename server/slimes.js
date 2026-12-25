// Slimes (the lighthouse, adventure 4; the user's picks, 4 and 23 December
// 2026; design/archive/lighthouse-slimes-draft.md). Two lines in an area file:
//
// - "splits: once" or "splits: twice": down to half its Hits, it pulls itself
//   in two. Each piece has half of what was left and hits for 80% of what it
//   did. "twice": each half does the same once more. Fire stops it: not while
//   it burns, or within a round of being hurt by fire.
//   All the pieces are one kill: they share who hurt them, everybody
//   fighting one is fighting them all, and only the last one pays and leaves
//   anything. If nobody is fighting them any more, they run back together.
// - "acid: yes": 10% of its blows that hurt you mark a piece of armour you
//   have on, or your shield, as slime-pitted. It's only the look (the item's
//   "pit", saved with it). Ondra Broznez cleans it off for a fee: "clean".
//   The mark rolls the fumble dice, like poison and burning.
const I = require('./items');

const PIECE = 80; // percent of the damage of what it split from
const SEARED = 6; // seconds that fire keeps it from splitting
const ACID = 10; // percent of blows that hurt you
const FEE = 20; // bits a piece: 2 silver moons
const SMITHY = 'west-square/broznez-smithy';
const PITS = ['head', 'shoulders', 'back', 'chest', 'wrists', 'hands', 'waist', 'legs', 'feet', 'off'];

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const the = (name) => name.replace(/^(a|an|some|the)\s+/i, 'the ');

class Slimes {
  constructor(game) {
    this.game = game;
  }

  // ---------- Splitting ----------

  // Fire hurt it (combat.element, a fire spell, Kindle, burning).
  seared(m) { m.seared = this.game.combat.now; }

  onFire(m) {
    return Boolean(m.effects && m.effects.burn) || (m.seared !== undefined && this.game.combat.now - m.seared <= SEARED);
  }

  tick() {
    const { combat } = this.game;
    for (const m of [...combat.monsters]) {
      const t = combat.templates[m.template];
      if (!t || !t.splits || m.hits < 2 || m.hits > m.maxHits / 2 || (m.splits || 0) >= t.splits) continue;
      const fighters = [...this.game.players.values()].filter((p) => p.fight && p.fight.foes.has(m));
      if (!fighters.length) continue;
      if (!this.onFire(m)) this.split(m, fighters);
      else if (!m.kept) {
        m.kept = true;
        this.game.toRoom(m.room, `${cap(the(m.name))} tries to pull itself in two, but the fire won't let it.`);
      }
    }
  }

  split(m, fighters) {
    const { combat } = this.game;
    this.game.toRoom(m.room, `${cap(the(m.name))} pulls itself in two!`);
    if (!m.brood) {
      m.brood = { pieces: new Set([m]), whole: { name: m.name, keywords: m.keywords, maxHits: m.maxHits, min: m.min, max: m.max } };
      m.name = `a piece of ${the(m.name)}`;
      m.keywords = [...m.keywords, 'piece'];
      m.hurtBy = m.hurtBy || new Set(); // from here on, the same lists for every piece
      m.healedBy = m.healedBy || new Set();
    }
    m.splits = (m.splits || 0) + 1;
    m.kept = false;
    m.hits = m.maxHits = Math.ceil(m.hits / 2);
    m.min = Math.max(1, Math.round((m.min * PIECE) / 100));
    m.max = Math.max(1, Math.round((m.max * PIECE) / 100));
    // The first piece is the one it was (with whatever is on it); the other
    // is new, and goes for somebody else if there is somebody.
    const other = { ...m, effects: {}, stunned: false, challenge: null, target: fighters.find((p) => p !== m.target) || m.target };
    m.brood.pieces.add(other);
    combat.monsters.add(other);
    combat.numberFoe(other);
    for (const p of fighters) p.fight.foes.set(other, p.fight.foes.get(m));
  }

  // The other pieces of it.
  others(m) { return m.brood ? [...m.brood.pieces].filter((o) => o !== m) : []; }

  // One piece is dead. True if there are more, so it isn't over.
  pieceDies(m, killer) {
    if (!m.brood) return false;
    const { brood } = m;
    brood.pieces.delete(m);
    if (!brood.pieces.size) { // the last one: now the whole slime is dead
      Object.assign(m, { name: brood.whole.name, keywords: brood.whole.keywords, brood: null });
      return false;
    }
    this.game.combat.monsters.delete(m);
    for (const p of this.game.players.values()) {
      if (!p.fight || !p.fight.foes.has(m)) continue;
      p.fight.foes.delete(m);
      if (p.fight.target === m) p.fight.target = null;
    }
    const left = brood.pieces.size;
    const text = `${cap(the(m.name))} goes flat. ${left === 1 ? 'There\'s one left.' : `There are ${['two', 'three'][left - 2] || left} left.`}`;
    killer.send(text);
    this.game.toRoom(m.room, text, killer);
    return true;
  }

  // Nobody is fighting it any more: it's whole again, in this piece.
  unite(m) {
    if (!m.brood) return;
    const { combat } = this.game;
    for (const o of this.others(m)) combat.monsters.delete(o);
    const { name, keywords, maxHits, min, max } = m.brood.whole;
    Object.assign(m, { name, keywords, maxHits, hits: maxHits, min, max, brood: null, splits: 0, kept: false, fitFor: null });
    if (combat.fitsFight(m)) combat.setStrength(m); // for one again
    this.game.toRoom(m.room, `The pieces of ${the(name)} run back together.`);
  }

  // ---------- Acid ----------

  // A blow from monster m hurt the player (combat.monsterAttacks).
  hit(player, m) {
    const { combat, inventory } = this.game;
    const t = combat.templates[m.template];
    if (!t || !t.acid || !combat.fumbles.pct(ACID)) return;
    const eq = player.character.equipment || {};
    const can = PITS.map((s) => eq[s]).filter((i) => i && !i.pit && ['armour', 'shield'].includes((inventory.t(i) || {}).kind));
    if (!can.length) return;
    const item = can[can.length > 1 ? combat.fumbles.range(0, can.length - 1) : 0];
    player.send(`${cap(the(m.brood ? m.brood.whole.name : m.name))}'s acid eats into ${the(inventory.name(item))}. (It's only the look. Ondra Broznez can clean it.)`);
    item.pit = true;
    player.dirty = true;
    this.game.save(player);
  }

  // Everything pitted that they have with them, worn first.
  pitted(ch) {
    return [...I.ALL_SLOTS.map((s) => (ch.equipment || {})[s]), ...(ch.inventory || [])].filter((i) => i && i.pit);
  }

  wearsPitted(ch) { return Object.values(ch.equipment || {}).some((i) => i && i.pit); }

  // "clean <item>" or "clean all", at the smithy.
  clean(player, word) {
    const ch = player.character;
    const inv = this.game.inventory;
    const w = String(word || '').trim();
    const list = this.pitted(ch);
    if (ch.room !== SMITHY) return player.send(list.length ? 'You rub at it, and it doesn\'t come off. Ondra Broznez can do it, at the smithy on Harbour Road.' : 'Nothing you have needs cleaning.');
    if (!list.length) return player.send('"There\'s nothing on that," says Ondra Broznez.');
    if (!w) return player.send(`"${I.formatMoney(FEE)} a piece," says Ondra Broznez. (Type "clean all", or "clean" and the name of a thing: ${list.map((i) => inv.name(i)).join(', ')}.)`);
    let jobs = list;
    if (w.toLowerCase() !== 'all') {
      const item = inv.findIn(list, w);
      if (!item) return player.send(`You have nothing called "${w}" with slime on it.`);
      jobs = [item];
    }
    const price = FEE * jobs.length;
    if ((ch.coins || 0) < price) return player.send(`That comes to ${I.formatMoney(price)}, and you have ${I.formatMoney(ch.coins || 0)}.`);
    ch.coins -= price;
    for (const i of jobs) delete i.pit;
    player.dirty = true;
    player.send(`Ondra Broznez goes over ${jobs.length === 1 ? the(inv.name(jobs[0])) : 'each piece'} with ash and a wire brush until the slime is gone. You pay ${I.formatMoney(price)}.`);
    return this.game.save(player);
  }

  // What Ondra adds when you talk with something pitted on: once in full.
  atSmithy(player) {
    const ch = player.character;
    if (ch.room !== SMITHY || !this.pitted(ch).length) return null;
    const hint = `(Ondra cleans off slime for ${I.formatMoney(FEE)} a piece: "clean all", or "clean" and the name of a thing.)`;
    if (ch.ondraSlime || !this.wearsPitted(ch)) return hint;
    ch.ondraSlime = true;
    this.game.save(player);
    return `"Don't put that on my counter," says Ondra. "Hold it up. No, higher."\n${hint}`;
  }
}

module.exports = { Slimes, PIECE, SEARED, ACID, FEE, SMITHY };
