// Classes and trainers (build step 7, part 2, half A): "join" at a
// trainer (with a god for priests and holy warriors), "skills", "learn",
// and the gods' weapon rules. Using the moves and spells in a fight comes
// in half B. The data is in class-data.js.
//
// A character's class is saved as className ("warrior"), god ("krakatal",
// priests and holy warriors only), caster (arcane, divine or holy: which
// pools they have) and skills (a list of skill ids).
const { CLASSES, GODS, SKILLS, PRICES, JOIN_LEVEL, KITS, KIT_ARMOUR_SLOTS } = require('./class-data');
const { pools } = require('./characters');
const I = require('./items');

const a = (w) => (/^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
// Item names show bold bright white wherever they're listed (design-doc 7).
const itemText = (text) => `{item}${text}{/}`;
const list = (words, joiner = 'or') => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} ${joiner} ${words[words.length - 1]}`);

class Classes {
  constructor(game) {
    this.game = game;
  }

  trainerHere(roomId) {
    const room = this.game.rooms[roomId];
    return room && room.trainer && CLASSES[room.trainer] ? room.trainer : null;
  }

  // The classes this character may join: the two offered when they came
  // out of the fog. GMs may join any (for testing).
  offered(player) {
    if (player.account && player.account.gm) return Object.keys(CLASSES);
    const z = player.character.zone;
    return (z && Array.isArray(z.offered)) ? z.offered : [];
  }

  // A class's skills, in order, with the god's gift filled in.
  skillsFor(classId, godId) {
    const c = CLASSES[classId];
    if (!c) return [];
    const god = GODS[godId];
    const gifts = { gift: god && god.gift, 'second-gift': god && god.secondGift };
    return c.skills
      .map(([level, id]) => ({ level, id: id in gifts ? gifts[id] : id }))
      .filter((s) => s.id && SKILLS[s.id]);
  }

  // ---------- Where trainers are ----------

  // The word "talk" finds a trainer by: their name without a title
  // ("Sister Hester" is "hester").
  shortName(classId) {
    return CLASSES[classId].trainer.replace(/^(Sister|Brother)\s+/, '').split(/\s+/)[0].toLowerCase();
  }

  // "Dobran Hammerfall, at Hammerfall's Yard" for each class given.
  whereTrained(classIds) {
    return classIds.map((id) => {
      const room = Object.values(this.game.rooms).find((r) => r.trainer === id);
      return `${CLASSES[id].trainer}${room ? `, at ${room.name.replace(/^The /, 'the ')}` : ''}`;
    });
  }

  // For someone with no class: the classes they could take, and where.
  // ('' for a GM, who may join any.)
  yourClasses(player) {
    const offer = this.offered(player);
    if (!offer.length || (player.account && player.account.gm)) return '';
    return `You could become ${list(offer.map(a))}. (Trainers: ${this.whereTrained(offer).join('; ')}.)`;
  }

  // ---------- Looking ----------

  describeRoom(player, roomId) {
    const id = this.trainerHere(roomId);
    if (!id) return [];
    const c = CLASSES[id];
    const ch = player.character;
    const lines = [`${c.trainer} trains ${c.name}s here. ("talk ${this.shortName(id)}" to talk to them.)`];
    if (ch.className === id) lines.push('Type "skills" to see what you know, and "learn <skill>" when you\'re ready for more.');
    else if (!ch.className && this.offered(player).includes(id)) lines.push(c.god ? this.godHint() : `Type "join" to become ${a(c.name)}.`);
    else if (!ch.className && this.offered(player).length) lines.push(`You don't have the makings of ${a(c.name)}. ${this.yourClasses(player)}`);
    return lines;
  }

  // ---------- talk ----------

  // "talk <trainer>", or "talk" on its own where a trainer is. Returns
  // false if there's no trainer here by that name, so others can answer.
  // (The user's report, 27 November 2026: trainers didn't respond, and
  // nothing said how to deal with them.)
  talk(player, who) {
    const ch = player.character;
    const id = this.trainerHere(ch.room);
    if (!id) return false;
    const c = CLASSES[id];
    const w = String(who || '').trim().toLowerCase();
    const words = [...c.trainer.toLowerCase().split(/\s+/), 'trainer', ...c.name.split(/\s+/)];
    if (w && !words.includes(w) && !words.some((k) => k.startsWith(w))) return false;
    const offer = this.offered(player);
    let say;
    // Characters who joined before kits existed get theirs now, once; and
    // old gear the trainer kept (no room in your pack) comes back.
    if (ch.className === id && !ch.classKit) {
      player.send(this.giveKit(player, id).join('\n'));
      return true;
    }
    if (ch.className === id && (ch.trainerHeld || []).length) {
      player.send(this.returnHeld(player, id).join('\n'));
      return true;
    }
    if (ch.className === id) {
      say = `${c.trainer} nods. "Back for more? Let's see what you've learned." (Type "skills" to see what you know, and "learn <skill>" when you're ready for more.)`;
    } else if (ch.className) {
      say = `${c.trainer} looks you over. "You're ${a(ch.className)}. You've chosen your path; I can't teach you."`;
    } else if ((ch.level || 1) < JOIN_LEVEL) {
      say = `${c.trainer} looks you over. "Come back at level ${JOIN_LEVEL}, and we'll talk about making you ${a(c.name)}."`;
    } else if (offer.includes(id)) {
      say = `${c.trainer} looks you over. "You'd make ${a(c.name)}. Say the word." ${c.god ? this.godHint() : `(Type "join" to become ${a(c.name)}. It's for life.)`}`;
    } else {
      say = `${c.trainer} looks you over and shakes their head. "Not ${a(c.name)}, I think." ${this.yourClasses(player)}`;
    }
    player.send(say.trim());
    return true;
  }

  godHint() {
    const gods = Object.entries(GODS).map(([gid, g]) => `"join ${gid}" (${g.of})`);
    return `To join, name the god you will serve: ${list(gods)}.`;
  }

  scoreLines(ch, player) {
    if (ch.className) {
      const g = ch.god && GODS[ch.god];
      return g ? [`You serve ${g.name}, god of ${g.of}.`] : [];
    }
    const offer = player ? this.offered(player) : [];
    if (!offer.length || (player && player.account && player.account.gm && !(ch.zone && ch.zone.offered))) return [];
    return [`No class yet. You could become ${list(offer.map(a))}. (Trainers: ${this.whereTrained(offer).join('; ')}. "talk" to them, then "join".)`];
  }

  // ---------- join ----------

  join(player, rest) {
    const game = this.game;
    const ch = player.character;
    const id = this.trainerHere(ch.room);
    if (!id) return player.send('There\'s no trainer here to join.');
    const c = CLASSES[id];
    if (ch.className) return player.send(ch.className === id ? `You are already ${a(c.name)}.` : `You are ${a(ch.className)}, and that's for life.`);
    if ((ch.level || 1) < JOIN_LEVEL) return player.send(`${c.trainer} shakes their head. "Come back at level ${JOIN_LEVEL}."`);
    const offer = this.offered(player);
    if (!offer.includes(id)) {
      return player.send(`${c.trainer} looks you over. "Not for you, I think."${offer.length ? ` ${this.yourClasses(player)}` : ''}`);
    }
    let god = null;
    if (c.god) {
      const w = String(rest || '').trim().toLowerCase();
      god = Object.keys(GODS).find((g) => g === w || GODS[g].name.toLowerCase() === w);
      if (!god) return player.send(this.godHint());
    }

    // Join, for good.
    ch.className = id;
    ch.god = god;
    ch.caster = c.caster;
    const learned = this.skillsFor(id, god).filter((s) => s.level <= JOIN_LEVEL).map((s) => s.id);
    ch.skills = learned;
    const max = pools(ch);
    ch.power = max.power; // a new caster starts with a full Power pool
    ch.stamina = Math.min(ch.stamina || 0, max.stamina);
    const lines = [c.welcome, `You are now ${a(c.name)}${god ? ` of ${GODS[god].name}` : ''}.`];
    lines.push(`You learn: ${list(learned.map((s) => SKILLS[s].name), 'and')}.`);
    lines.push('Type "skills" to see them and how to use them.');

    // A god's faithful put away any melee weapon their god doesn't allow.
    for (const slot of ['main', 'off']) {
      const item = ch.equipment && ch.equipment[slot];
      const t = item && game.inventory.t(item);
      if (t && !this.mayWield(ch, t)) {
        delete ch.equipment[slot];
        if (game.inventory.fits(ch, [item])) ch.inventory.push(item);
        else if (t.unique) game.inventory.leaveFor(ch, item, ch.room);
        else game.inventory.putOnFloor(ch.room, item);
        lines.push(`${GODS[god].name}'s faithful don't fight with ${game.inventory.name(item)}, so you put it away.`);
      }
    }
    lines.push(...this.giveKit(player, id));
    game.save(player);
    game.toRoom(ch.room, `${ch.name} joins ${c.trainer} as ${a(c.name)}.`, player);
    return player.send(lines.join('\n'));
  }

  // ---------- the class kit ----------

  // The items in a class's kit, as { item, slot }, for this character's god.
  kitItems(classId, god) {
    const k = KITS[classId];
    if (!k) return [];
    const weapon = typeof k.weapon === 'string' ? k.weapon : k.weapon[god] || Object.values(k.weapon)[0];
    const inv = this.game.inventory;
    const out = [{ item: weapon, slot: I.slotsFor(inv.templates[weapon] || {})[0] || 'main' }];
    if (k.offhand) out.push({ item: k.offhand, slot: 'off' });
    for (const slot of KIT_ARMOUR_SLOTS) out.push({ item: `gear/t5-${k.armour}-${slot}`, slot });
    if (k.shield) out.push({ item: k.shield, slot: 'off' });
    return out.filter((e) => inv.templates[e.item]);
  }

  // Put the kit on: what you wore goes in your pack, and what doesn't fit
  // stays with the trainer (rather than on the floor, where it would
  // vanish). Once per character. Returns the lines to show.
  giveKit(player, classId) {
    const game = this.game;
    const inv = game.inventory;
    const ch = player.character;
    inv.setUp(ch);
    const kit = this.kitItems(classId, ch.god);
    if (!kit.length || ch.classKit) return [];
    const old = [];
    const takeOff = (slot) => { if (ch.equipment[slot]) { old.push(ch.equipment[slot]); delete ch.equipment[slot]; } };
    const twoHanded = (t) => t && t.kind === 'weapon' && (I.WEAPON_TYPES[t.weapon].place === 'both' || I.WEAPON_TYPES[t.weapon].twoHanded);
    for (const { item, slot } of kit) {
      takeOff(slot);
      // A two-handed kit weapon (a bow, a staff) leaves no hand for a shield,
      // and a kit shield none for a two-handed weapon.
      if (twoHanded(inv.templates[item])) takeOff('off');
      if (slot === 'off') for (const s of ['main', 'ranged']) if (ch.equipment[s] && twoHanded(inv.t(ch.equipment[s]))) takeOff(s);
      ch.equipment[slot] = { t: item, kit: true };
    }
    ch.classKit = true;
    const c = CLASSES[classId];
    const lines = [KITS[classId].line, `You put on: ${list(kit.map((e) => itemText(inv.name({ t: e.item }))), 'and')}. (Trainer's issue: shops won't buy it.)`];
    const packed = [];
    const held = [];
    for (const item of old) {
      if (inv.fits(ch, [item])) { ch.inventory.push(item); packed.push(item); } else held.push(item);
    }
    if (packed.length) lines.push(`Your old gear goes in your pack: ${list(packed.map((i) => itemText(inv.name(i))), 'and')}.`);
    if (held.length) {
      ch.trainerHeld = [...(ch.trainerHeld || []), ...held];
      lines.push(`Your pack is full, so ${c.trainer} keeps the rest for you: ${list(held.map((i) => itemText(inv.name(i))), 'and')}. ("talk ${this.shortName(classId)}" to collect it when you have room.)`);
    }
    game.save(player);
    return lines;
  }

  // Hand back what the trainer kept, as much as fits.
  returnHeld(player, classId) {
    const inv = this.game.inventory;
    const ch = player.character;
    inv.setUp(ch);
    const c = CLASSES[classId];
    const back = [];
    const still = [];
    for (const item of ch.trainerHeld || []) {
      if (inv.fits(ch, [item])) { ch.inventory.push(item); back.push(item); } else still.push(item);
    }
    ch.trainerHeld = still;
    if (!still.length) delete ch.trainerHeld;
    this.game.save(player);
    const lines = [];
    if (back.length) lines.push(`${c.trainer} hands back your old gear: ${list(back.map((i) => itemText(inv.name(i))), 'and')}.`);
    if (still.length) lines.push(`You have no room for the rest: ${list(still.map((i) => itemText(inv.name(i))), 'and')}. ${c.trainer} keeps it until you do.`);
    return lines;
  }

  // ---------- skills and learn ----------

  skills(player) {
    const ch = player.character;
    if (!ch.className) {
      const offer = this.offered(player);
      return player.send(`You have no class yet, so no skills.${offer.length ? ` You could become ${list(offer.map(a))}.` : ''}`);
    }
    const known = ch.skills || [];
    const all = this.skillsFor(ch.className, ch.god);
    const lines = [`Your skills as ${a(ch.className)}:`];
    for (const s of all.filter((x) => known.includes(x.id))) {
      const k = SKILLS[s.id];
      let how = '';
      if (k.soon) how = ' (Not usable yet.)';
      else if (k.timing === 'passive') how = ' (Always on.)';
      else if (k.timing === 'command' && k.pool !== 'power') how = ` Type "${k.verb}".`;
      else how = k.pool === 'power' ? ` Type "cast ${k.verb}".` : ` Type "${k.verb}".`;
      lines.push(`  ${k.name} (${k.cost}): ${k.effect}${how}`);
    }
    const later = all.filter((x) => !known.includes(x.id));
    if (later.length) {
      lines.push(`Still to learn, from ${CLASSES[ch.className].trainer}:`);
      for (const s of later) {
        const k = SKILLS[s.id];
        lines.push(`  Level ${s.level}: ${k.name}, for ${I.formatMoney(PRICES[s.level] || 0)}. ${k.effect}`);
      }
    }
    return player.send(lines.join('\n'));
  }

  learn(player, word) {
    const game = this.game;
    const ch = player.character;
    if (!ch.className) return player.send('You have no class yet. Find a trainer and "join" first.');
    if (this.trainerHere(ch.room) !== ch.className) return player.send(`Only ${CLASSES[ch.className].trainer} can teach you, at their own place.`);
    const w = String(word || '').trim().toLowerCase();
    if (!w) return player.send('Learn what? Type "skills" to see what\'s left.');
    const known = ch.skills || [];
    const all = this.skillsFor(ch.className, ch.god);
    const s = all.find((x) => x.id === w || SKILLS[x.id].name.toLowerCase() === w)
      || all.find((x) => x.id.startsWith(w) || SKILLS[x.id].name.toLowerCase().startsWith(w));
    if (!s) return player.send(`${a(ch.className).replace(/^./, (x) => x.toUpperCase())} has no skill called "${word}".`);
    const k = SKILLS[s.id];
    if (known.includes(s.id)) return player.send(`You already know ${k.name}.`);
    if ((ch.level || 1) < s.level) return player.send(`${k.name} is taught from level ${s.level}.`);
    const price = PRICES[s.level] || 0;
    game.inventory.setUp(ch);
    if (ch.coins < price) return player.send(`${k.name} costs ${I.formatMoney(price)}, and you have ${I.formatMoney(ch.coins)}.`);
    ch.coins -= price;
    ch.skills = [...known, s.id];
    game.save(player);
    return player.send(`${CLASSES[ch.className].trainer} teaches you ${k.name}${price ? `, for ${I.formatMoney(price)}` : ''}. ${k.effect}`);
  }

  // ---------- The gods' weapon rules ----------

  // May this character hold this item? Priests and holy warriors may only
  // fight hand to hand with their god's weapons; bows and firearms are
  // open to everyone.
  mayWield(ch, t) {
    if (!ch.god || !GODS[ch.god] || !t || t.kind !== 'weapon') return true;
    if (I.WEAPON_TYPES[t.weapon] && I.WEAPON_TYPES[t.weapon].place === 'ranged') return true;
    return GODS[ch.god].weapons.includes(t.weapon);
  }

  godWeaponsText(ch) {
    const g = GODS[ch.god];
    return `${g.name}'s faithful fight only with ${list(g.weapons.map((w) => `${w}s`), 'and')} (or bows and guns).`;
  }
}

module.exports = { Classes };
