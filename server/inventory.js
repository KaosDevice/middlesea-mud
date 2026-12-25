// What players carry and wear, and the commands for it: inventory,
// equipment, wear/wield/remove, get/drop, loot, examine. Build step 5A.
//
// An item a player owns is saved as { t: "<area>/<item>" }, plus n (a
// count) for shot and powder. Coins are saved as a number of copper bits.
const I = require('./items');
const { isReady } = require('./characters');

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// Things you can use show bold bright white (the user's pick, 27 November 2026).
const itemText = (text) => `{item}${text}{/}`;
// "a dagger" -> "the dagger"; "worn clothes" -> "the worn clothes"; but
// "Mirka's bone amulet" stays as it is.
const the = (name) => (/^(a|an|some)\s+/i.test(name) ? name.replace(/^(a|an|some)\s+/i, 'the ') : /^the\s/i.test(name) || /^[A-Z]/.test(name) ? name : `the ${name}`);
// Dropped items vanish this long after they're dropped (the user,
// 27 November 2026: "dropped items should vanish after 20 minutes").
const DROPPED_ITEM_SECONDS = 20 * 60;

class Inventory {
  constructor(game) {
    this.game = game;
    this.templates = {};
    this.floor = new Map(); // room -> [items lying there]
    // When each item a player dropped vanishes (game seconds). Items placed
    // by the area files ("floor:") aren't in here and stay until taken.
    this.vanishAt = new WeakMap();
  }

  // Called every game tick: remove dropped items whose time is up.
  tick() {
    const now = this.game.combat.now;
    for (const [room, list] of this.floor) {
      const left = list.filter((item) => {
        const at = this.vanishAt.get(item);
        if (at === undefined || at > now) return true;
        this.game.toRoom(room, `${cap(the(this.name(item)))} is gone.`);
        return false;
      });
      if (left.length) this.floor.set(room, left); else this.floor.delete(room);
    }
  }

  setTemplates(templates = {}) {
    this.templates = templates;
    // Gear bonuses are worked out from the same templates.
    require('./characters').setItemTemplates(templates);
  }

  t(item) {
    return I.itemView(this.templates[item.t] || null, item);
  }

  // An item's name, with a count for ammunition and its quality if not "good".
  name(item) {
    const t = this.t(item);
    if (!t) return 'a strange, broken thing';
    const q = I.qualityWord(t.quality);
    const count = t.kind === 'ammo' ? ` (${item.n || 0} shots)` : '';
    return `${t.name}${q ? ` (${q})` : ''}${item.pit ? ' (slime-pitted)' : ''}${count}`;
  }

  // ---------- A character's things ----------

  setUp(ch) {
    if (!Array.isArray(ch.inventory)) ch.inventory = [];
    if (!ch.equipment || typeof ch.equipment !== 'object') ch.equipment = {};
    if (!Number.isInteger(ch.coins)) ch.coins = 0;
  }

  // The starting kit, given once to every set-up character.
  giveKit(ch, kit) {
    this.setUp(ch);
    if (ch.kitGiven || !isReady(ch)) return false;
    for (const id of kit.carry) ch.inventory.push({ t: id });
    for (const id of kit.wear) {
      const t = this.templates[id];
      if (t) ch.equipment[I.slotsFor(t)[0]] = { t: id };
    }
    ch.coins += kit.coins;
    ch.kitGiven = true;
    return true;
  }

  // Room: 10 items, plus each carried bag's capacity (up to 4 bags).
  capacity(ch) {
    return this.capacityOf(ch, ch.inventory);
  }

  used(ch, list = ch.inventory) {
    return list.reduce((sum, i) => {
      const t = this.t(i);
      return sum + (t ? I.carrySlots(t, i.n) : 1);
    }, 0);
  }

  // Would carrying these extra items (and losing these) still fit?
  fits(ch, adding = [], removing = []) {
    const after = ch.inventory.filter((i) => !removing.includes(i)).concat(adding);
    return this.used(ch, after) <= this.capacityOf(ch, after);
  }

  capacityOf(ch, list) {
    const bags = list.map((i) => this.t(i)).filter((t) => t && t.kind === 'bag')
      .map((t) => t.capacity).sort((a, b) => b - a).slice(0, I.MAX_BAGS);
    return I.CARRY_BASE + bags.reduce((a, b) => a + b, 0);
  }

  // Find an item in a list by what was typed: keywords or name words, or
  // the start of them ("sword", "fine helm", "ring of strength").
  findIn(list, word) {
    return I.findBest(list, (i) => this.t(i), word);
  }

  // ---------- Unique items (design/archive/sharing-draft.md, section 2) ----------
  // "unique: yes" in an area file: one to a character, and theirs alone.

  isUnique(item) {
    const t = this.t(item);
    return Boolean(t && t.unique);
  }

  // Everything that is this character's, wherever it is: carried, worn, on
  // their corpses, kept by their trainer, or lying where it fell (loose).
  owns(ch, id) {
    const all = [
      ...(ch.inventory || []), ...Object.values(ch.equipment || {}),
      ...(ch.corpses || []).flatMap((c) => c.items || []),
      ...(ch.trainerHeld || []), ...(ch.loose || []),
    ];
    return all.some((i) => i && i.t === id);
  }

  // Why this character can't take this item (a second unique one), or null.
  secondUnique(ch, item) {
    if (!this.isUnique(item) || !this.owns(ch, item.t)) return null;
    return `You already have ${the(this.name(item))}. There is only one for you.`;
  }

  // What the player is told when they try to pass a unique item on.
  yoursAlone(item) {
    return `${cap(the(this.name(item)))} is yours alone: it can't be sold, given away or dropped. ("discard" destroys it for good.)`;
  }

  // A unique item that has to lie on the ground (knocked from your hand, or
  // a reward you had no room for): only its owner can pick it up, it doesn't
  // vanish, and it is saved with them, since the ground isn't.
  leaveFor(ch, item, room) {
    item.only = ch.name;
    ch.loose = [...(ch.loose || []), item];
    this.putOnFloor(room, item);
  }

  // It's in its owner's hands again.
  noLongerLoose(ch, item) {
    delete item.only;
    ch.loose = (ch.loose || []).filter((i) => i !== item);
    if (!ch.loose.length) delete ch.loose;
  }

  // Logging in: whatever was left lying is back in your pack.
  returnLoose(ch) {
    const back = ch.loose || [];
    if (!back.length) return [];
    this.setUp(ch);
    for (const [room, list] of this.floor) {
      const left = list.filter((i) => i.only !== ch.name);
      if (left.length) this.floor.set(room, left); else this.floor.delete(room);
    }
    delete ch.loose;
    for (const item of back) {
      delete item.only;
      delete item.fumbled;
      delete item.fumbledBy;
      ch.inventory.push(item);
    }
    return back.map((i) => `${cap(the(this.name(i)))} is back in your pack.`);
  }

  // discard <item>, then discard <item> yes: destroy a unique item you carry.
  discard(player, rest) {
    const ch = player.character;
    this.setUp(ch);
    const m = /^(.*?)(\s+yes)?$/i.exec(String(rest || '').trim());
    const word = m[1];
    if (!word) return player.send('Discard what?');
    const uniques = ch.inventory.filter((i) => this.isUnique(i));
    const item = this.findIn(uniques, word);
    if (!item) {
      const other = this.findIn(ch.inventory, word);
      if (other) return player.send(`You can just "drop" ${the(this.name(other))}. "discard" is for unique items.`);
      return player.send(`You aren't carrying "${word}". (Remove things you're wearing first.)`);
    }
    if (!m[2] || player.discarding !== item) {
      player.discarding = item;
      return player.send(`This destroys ${the(this.name(item))} for good, and it can't be undone. Type "discard ${word} yes" if you are sure.`);
    }
    player.discarding = null;
    ch.inventory.splice(ch.inventory.indexOf(item), 1);
    this.game.save(player);
    return player.send(`You discard ${the(this.name(item))}. It is gone for good.`);
  }

  equipped(ch) {
    return Object.entries(ch.equipment).filter(([, i]) => i);
  }

  // The web page's gear list under the map (the user's request and picks,
  // 28 November 2026, notes 7.2): only what's worn, head down to feet,
  // then rings and trinkets, then weapons (the order of I.ALL_SLOTS).
  // short: the name without "a"/"pair of"; word: what "examine" is given
  // when it's clicked; detail: the hover text.
  gearList(ch) {
    this.setUp(ch);
    const out = [];
    for (const slot of I.ALL_SLOTS) {
      const item = ch.equipment[slot];
      if (!item) continue;
      const t = this.t(item);
      const full = this.name(item);
      const plain = t ? t.name.replace(/^(a|an|the) /i, '') : full;
      let detail = full;
      if (t && t.kind === 'armour' && I.armourValue(t)) detail += `: armour ${I.armourValue(t)}`;
      if (t && t.kind === 'weapon') { const w = I.weaponStats(t); detail += `: ${w.min}-${w.max} damage`; }
      if (t && t.kind === 'shield') detail += `: +${I.SHIELDS[t.shield]} Defence`;
      const label = { finger1: 'Ring', finger2: 'Ring' }[slot] || (I.SLOT_NAMES[slot] || slot).replace(/^./, (c) => c.toUpperCase());
      out.push({ slot, label, short: plain.replace(/\bpair of /i, ''), word: plain, detail });
    }
    return out;
  }

  // ---------- What gear does in a fight ----------

  weapon(ch, slot = 'main') {
    const i = ch.equipment && ch.equipment[slot];
    const t = i && this.t(i);
    return t && t.kind === 'weapon' ? { ...I.weaponStats(t), name: t.name } : null;
  }

  armourTotal(ch) {
    return this.equipped(ch).reduce((sum, [, i]) => {
      const t = this.t(i);
      return sum + (t && t.kind === 'armour' ? I.armourValue(t) : 0);
    }, 0);
  }

  shieldBonus(ch) {
    const i = ch.equipment && ch.equipment.off;
    const t = i && this.t(i);
    return t && t.kind === 'shield' ? I.SHIELDS[t.shield] : 0;
  }

  shots(ch) {
    return (ch.inventory || []).filter((i) => { const t = this.t(i); return t && t.kind === 'ammo'; })
      .reduce((sum, i) => sum + (i.n || 0), 0);
  }

  // Use one shot and powder. Returns false if there is none.
  useShot(ch) {
    const stack = ch.inventory.find((i) => { const t = this.t(i); return t && t.kind === 'ammo' && i.n > 0; });
    if (!stack) return false;
    stack.n -= 1;
    if (stack.n <= 0) ch.inventory.splice(ch.inventory.indexOf(stack), 1);
    return true;
  }

  // ---------- Commands ----------

  inventory(player) {
    const ch = player.character;
    this.setUp(ch);
    const lines = [`You are carrying ${this.used(ch)} of ${this.capacity(ch)} slots:`];
    if (!ch.inventory.length) lines.push('  nothing.');
    for (const i of ch.inventory) {
      const t = this.t(i);
      const slots = t ? I.carrySlots(t, i.n) : 1;
      lines.push(`  ${itemText(this.name(i))}${t && t.kind === 'bag' ? ` (+${t.capacity} slots)` : slots > 1 ? ` [${slots} slots]` : ''}`);
    }
    // What's in your hands and on you shows here too (the user's report,
    // 27 November 2026: weapons didn't show as equipped). "equipment"
    // still gives the full list by slot.
    const worn = this.equipped(ch);
    const held = worn.filter(([slot]) => ['main', 'off', 'ranged'].includes(slot));
    const onYou = worn.filter(([slot]) => !['main', 'off', 'ranged'].includes(slot));
    lines.push(`In your hands: ${held.length ? held.map(([slot, i]) => `${itemText(this.name(i))}${slot === 'main' ? '' : ` (${I.SLOT_NAMES[slot]})`}`).join(', ') : 'nothing'}.`);
    lines.push(`Wearing: ${onYou.length ? onYou.map(([, i]) => itemText(this.name(i))).join(', ') : 'nothing'}. (Type "equipment" for the full list.)`);
    lines.push(`Coins: ${I.formatMoney(ch.coins)}.`);
    return player.send(lines.join('\n'));
  }

  equipment(player) {
    const ch = player.character;
    this.setUp(ch);
    const lines = ['You are wearing and holding:'];
    let any = false;
    for (const slot of I.ALL_SLOTS) {
      const i = ch.equipment[slot];
      if (!i) continue;
      any = true;
      lines.push(`  ${(I.SLOT_NAMES[slot] || slot).padEnd(10)} ${itemText(this.name(i))}`);
    }
    if (!any) lines.push('  nothing.');
    lines.push(`Armour ${this.armourTotal(ch)} (blows reduced by ${Math.floor(this.armourTotal(ch) / 4)}).`);
    return player.send(lines.join('\n'));
  }

  // wear, wield and hold all do the same: put an item where it belongs.
  wear(player, word) {
    const ch = player.character;
    this.setUp(ch);
    if (!word) return player.send('Wear or wield what?');
    const item = this.findIn(ch.inventory, word);
    if (!item) return player.send(`You aren't carrying "${word}".`);
    const t = this.t(item);
    let places = t ? I.slotsFor(t) : [];
    // Two weapons (a trained skill): a second one-handed weapon goes in the
    // off hand.
    const oneHanded = t && t.kind === 'weapon' && I.WEAPON_TYPES[t.weapon].place === 'main';
    if (oneHanded && (ch.skills || []).includes('two-weapons')) places = ['main', 'off'];
    if (!places.length) return player.send(`You can't wear or wield ${the(this.name(item))}.`);
    // Not above your level (the user's rule, 25 November 2026). Gear you
    // already wear stays on; the rule applies when putting things on.
    if ((t.level || 1) > (ch.level || 1)) {
      return player.send(`You aren't experienced enough to use ${the(this.name(item))} yet. (It is item level ${t.level}; you are level ${ch.level || 1}.)`);
    }
    // Armour weights by class (the user's rule, 26 November 2026).
    if (t.kind === 'armour' && !I.mayWearWeight(ch.className, t.weight)) {
      return player.send(`${cap(the(this.name(item)))} is ${t.weight} armour; ${ch.className}s wear ${I.CLASS_WEIGHT[ch.className]} armour or lighter.`);
    }
    if (this.game.combat.inFight(player) && t.kind !== 'weapon') return player.send('Not in the middle of a fight!');
    if (this.game.classes && !this.game.classes.mayWield(ch, t)) return player.send(this.game.classes.godWeaponsText(ch));

    // Hands: a two-handed weapon (including bows and long guns) and a
    // shield can't be used together.
    const twoHanded = (it) => { const x = it && this.t(it); return x && x.kind === 'weapon' && (I.WEAPON_TYPES[x.weapon].place === 'both' || I.WEAPON_TYPES[x.weapon].twoHanded); };
    if (t.kind === 'shield' && (twoHanded(ch.equipment.main) || twoHanded(ch.equipment.ranged))) {
      return player.send('You need a free hand for a shield. Remove your two-handed weapon first.');
    }
    if (twoHanded(item) && ch.equipment.off) {
      return player.send(`${cap(the(this.name(item)))} needs both hands. Remove ${the(this.name(ch.equipment.off))} first.`);
    }

    const slot = places.find((s) => !ch.equipment[s]) || places[0];
    if (slot === 'off' && twoHanded(ch.equipment.main)) return player.send(`You can't hold a second weapon with ${the(this.name(ch.equipment.main))}.`);
    const old = ch.equipment[slot] || null;
    if (old && !this.fits(ch, [old], [item])) return player.send(`You have no room to put away ${the(this.name(old))}.`);
    ch.inventory.splice(ch.inventory.indexOf(item), 1);
    if (old) ch.inventory.push(old);
    ch.equipment[slot] = item;
    this.game.save(player);
    const verb = t.kind === 'weapon' || t.kind === 'shield' ? 'hold' : 'wear';
    player.send(`${old ? `You put away ${the(this.name(old))} and ` : 'You '}${verb} ${the(this.name(item))}.`);
    return this.game.toRoom(ch.room, `${ch.name} ${verb}s ${this.name(item)}.`, player);
  }

  remove(player, word) {
    const ch = player.character;
    this.setUp(ch);
    if (!word) return player.send('Remove what?');
    const entry = this.equipped(ch).find(([, i]) => this.findIn([i], word));
    if (!entry) return player.send(`You aren't wearing or holding "${word}".`);
    const [slot, item] = entry;
    if (!this.fits(ch, [item])) return player.send('You have no room to carry it.');
    delete ch.equipment[slot];
    ch.inventory.push(item);
    this.game.save(player);
    return player.send(`You take off ${the(this.name(item))}.`);
  }

  // get <item> | get all | get <item> from corpse | get all from corpse
  get(player, rest) {
    const ch = player.character;
    this.setUp(ch);
    const m = /^(.*?)\s+from\s+(.+)$/.exec(rest || '');
    if (m) return this.getFromCorpse(player, m[1], m[2]);
    if (!rest) return player.send('Get what?');
    const here = this.floor.get(ch.room) || [];
    const picks = rest === 'all' ? [...here] : [this.findIn(here, rest)].filter(Boolean);
    if (!picks.length) return player.send(rest === 'all' ? 'There is nothing here to pick up.' : `You don't see "${rest}" here.`);
    const fighting = this.game.combat.inFight(player);
    let picked = false;
    for (const item of picks) {
      const mine = item.only === ch.name;
      if (item.only && !mine) { player.send(`Only ${item.only} can pick up ${the(this.name(item))}.`); continue; }
      const second = mine ? null : this.secondUnique(ch, item);
      if (second) { player.send(second); continue; }
      // A weapon knocked from your hand by a critical miss goes back in
      // your hand, if it's free.
      const back = item.fumbled && item.fumbledBy === ch.name && !ch.equipment[item.fumbled] ? item.fumbled : null;
      delete item.fumbled;
      delete item.fumbledBy;
      if (!back && !this.fits(ch, [item])) { player.send(`You have no room for ${the(this.name(item))}.`); continue; }
      here.splice(here.indexOf(item), 1);
      if (mine) this.noLongerLoose(ch, item);
      picked = true;
      if (back) {
        ch.equipment[back] = item;
        player.send(`You snatch up ${the(this.name(item))} and grip it again.`);
      } else {
        ch.inventory.push(item);
        player.send(`You pick up ${the(this.name(item))}.`);
      }
      this.game.toRoom(ch.room, `${ch.name} picks up ${this.name(item)}.`, player);
      if (this.game.zone) this.game.zone.onPickUp(player, item);
      if (this.game.quests) this.game.quests.onPickUp(player, item);
    }
    // In a fight, picking things up uses your turn (the user's pick, 27
    // November 2026, for a dropped weapon).
    if (fighting && picked && player.fight) player.fight.skipNext = true;
    if (!here.length) this.floor.delete(ch.room);
    return this.game.save(player);
  }

  drop(player, word) {
    const ch = player.character;
    this.setUp(ch);
    if (!word) return player.send('Drop what?');
    const item = this.findIn(ch.inventory, word);
    if (!item) return player.send(`You aren't carrying "${word}".`);
    const t = this.t(item);
    if (this.isUnique(item)) return player.send(this.yoursAlone(item));
    if (t && t.kind === 'bag' && !this.fits(ch, [], [item])) return player.send('You can\'t drop that bag: everything in it wouldn\'t fit without it.');
    ch.inventory.splice(ch.inventory.indexOf(item), 1);
    this.dropToFloor(ch.room, item);
    this.game.save(player);
    player.send(`You drop ${the(this.name(item))}.`);
    return this.game.toRoom(ch.room, `${ch.name} drops ${this.name(item)}.`, player);
  }

  // Put back any "floor:" item from the area files that is no longer
  // lying in its room. Called when the world loads and when areas refill.
  restock(rooms) {
    for (const [id, room] of Object.entries(rooms)) {
      for (const t of room.floor || []) {
        const here = this.floor.get(id) || [];
        if (!here.some((i) => i.t === t)) this.putOnFloor(id, { t });
      }
    }
  }

  // Something a player let go of (dropped, or knocked from their hand):
  // on the floor, gone after 20 minutes if nobody picks it up.
  dropToFloor(room, item) {
    this.putOnFloor(room, item);
    this.vanishAt.set(item, this.game.combat.now + DROPPED_ITEM_SECONDS);
  }

  putOnFloor(room, item) {
    const list = this.floor.get(room) || [];
    list.push(item);
    this.floor.set(room, list);
  }

  // loot [corpse]: take everything from the first corpse here.
  loot(player, word) {
    return this.getFromCorpse(player, 'all', word || 'corpse');
  }

  // Your own corpse comes first; then a monster's. Another player's corpse
  // can only be looted by its owner.
  getFromCorpse(player, what, from) {
    const ch = player.character;
    // (or from what one that gave up has left: "loot heap")
    const word = from.trim().toLowerCase();
    const hoard = (this.game.combat.corpses.get(ch.room) || []).some((c) => c.hoard && c.name.toLowerCase().split(' ').includes(word));
    if (!/^corpse/.test(word) && !hoard) return player.send(`You can only take things from a corpse.`);
    const death = this.game.death;
    const own = death.ownCorpsesHere(player)[0] || null;
    const corpses = this.game.combat.corpses.get(ch.room) || [];
    // The first with something for this player (a shared kill's corpse may
    // hold only other players' shares), or else the first with anything.
    const { sharing } = this.game.combat;
    const full = corpses.filter((c) => c.coins || (c.items && c.items.length));
    const corpse = own || full.find((c) => { const p = sharing.partFor(player, c); return p.coins || p.items.length; }) || full[0];
    if (!corpse) {
      const other = death.othersCorpseHere(player);
      if (other) return player.send(`That is ${other.corpse.name}. Only ${other.owner.name} can loot it.`);
      if (!corpses.length) return player.send('There is no corpse here.');
      return player.send(`${cap(corpses[0].name)} has nothing left on it.`);
    }
    const result = this.takeFrom(player, corpse, what, own ? 'your corpse' : corpse.name, Boolean(own));
    if (own) death.tidy(player);
    return result;
  }

  takeFrom(player, corpse, what, from, own = false) {
    const ch = player.character;
    let took = false;
    let refused = false;
    // Only your part of a shared kill, while the rest is set aside.
    const { sharing } = this.game.combat;
    const part = sharing.partFor(player, corpse);
    if (what === 'all' && part.coins) {
      ch.coins += part.coins;
      player.send(`You take ${I.formatMoney(part.coins)} from ${from}.`);
      sharing.coinsTaken(player, corpse, part.coins);
      took = true;
    }
    // Bags first, so the room they give is there for everything else.
    const isBag = (i) => { const t = this.t(i); return t && t.kind === 'bag' ? 0 : 1; };
    const picks = what === 'all' ? [...part.items].sort((a, b) => isBag(a) - isBag(b)) : [this.findIn(part.items, what)].filter(Boolean);
    for (const item of picks) {
      const second = own ? null : this.secondUnique(ch, item);
      if (second) { player.send(second); refused = true; continue; }
      if (!this.fits(ch, [item])) { player.send(`You have no room for ${the(this.name(item))}.`); refused = true; continue; }
      corpse.items.splice(corpse.items.indexOf(item), 1);
      ch.inventory.push(item);
      player.send(`You take ${itemText(this.name(item))} from ${from}.`);
      took = true;
    }
    // Whose the rest is: after "loot", or when you asked for their item.
    const rest = what === 'all' || (!picks.length && this.findIn(part.others, what)) ? sharing.restLine(player, corpse) : null;
    if (rest) player.send(rest);
    else if (!took && !refused && what !== 'all') player.send(`${cap(from)} has no "${what}".`);
    if (took) this.game.toRoom(ch.room, `${ch.name} loots ${corpse.name}.`, player);
    return this.game.save(player);
  }

  examine(player, word) {
    const ch = player.character;
    this.setUp(ch);
    if (!word) return player.send('Examine what?');
    const npc = this.game.npcs && this.game.npcs.find(player, word);
    const m = this.game.combat.find(ch.room, word);
    let item = this.findIn(ch.inventory, word)
      || this.findIn(this.equipped(ch).map(([, i]) => i), word)
      || this.findIn(this.floor.get(ch.room) || [], word);
    // "look runa" means Runa, if she's here, and not Runa's rope belt.
    const owner = `${word.trim().toLowerCase()}'s`;
    if (item && (npc || m) && this.t(item) && this.t(item).name.toLowerCase().split(/\s+/).includes(owner)) item = null;
    if (!item) {
      if (npc) return player.send(this.game.npcs.describe(npc, player));
      if (m) return player.send(this.game.combat.describe(player, m));
      return player.send(this.game.describePlayer(player, word) || `You don't see "${word}" here.`);
    }
    const t = this.t(item);
    if (!t) return player.send('It is too broken to make sense of.');
    const lines = [`${itemText(cap(this.name(item)))}: ${t.description}`];
    if (t.kind === 'weapon') {
      const w = I.weaponStats(t);
      const hands = w.place === 'both' || w.twoHanded ? 'two-handed' : 'one-handed';
      lines.push(`A ${hands} ${t.weapon}${w.place === 'ranged' ? ' (ranged)' : ''}: ${w.min}-${w.max} damage${w.firearm ? ', fires every other round and needs shot and powder' : ''}.`);
    }
    if (t.kind === 'armour') lines.push(`Armour ${I.armourValue(t)}, worn on the ${t.slot}${t.weight ? ` (${t.weight} armour)` : ''}.`);
    if (t.kind === 'shield') lines.push(`A ${t.shield} shield: +${I.SHIELDS[t.shield]} Defence.`);
    if (t.kind === 'bag') lines.push(`Lets you carry ${t.capacity} more items.`);
    if (t.kind === 'potion') lines.push(`Heals ${t.heals} Hits when you "drink" it. In a fight, that costs your attack for the round.`);
    const bonus = Object.entries(t.bonus || {});
    if (bonus.length) {
      const { STAT_NAMES } = require('./ancestries');
      lines.push(`While worn: ${bonus.map(([s, n]) => `${n > 0 ? '+' : ''}${n} ${STAT_NAMES[s]}`).join(', ')}.`);
    }
    if (t.effect) lines.push(I.EFFECT_TEXT[t.effect]);
    if (t.trade) lines.push('A trade good: the tribes take it in barter.');
    if (t.unique) lines.push('Unique: one to a character. It can\'t be sold, given away or dropped.');
    if (item.kit) lines.push('Trainer\'s issue, from your class kit: shops won\'t buy it.');
    lines.push(`Item level ${t.level}, ${t.quality}. Worth about ${I.formatMoney(t.value * (t.kind === 'ammo' ? item.n || 1 : 1))}.`);
    if ((t.level || 1) > (player.character.level || 1)) lines.push(`(You need to be level ${t.level} to use it.)`);
    return player.send(lines.join('\n'));
  }

  // Lines for "look": items lying on the floor.
  describeFloor(roomId) {
    return (this.floor.get(roomId) || []).map((i) => `${itemText(cap(this.name(i)))} lies on the ground.`);
  }
}

module.exports = { Inventory, DROPPED_ITEM_SECONDS };
