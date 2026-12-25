// Using moves and spells (build step 7, part 2, half B). The skill data is
// in class-data.js; the numbers are the approved draft (design/
// classes-draft.md), and the ones the combat simulator tuned (Heavy blow,
// Aimed shot, Firebolt, Mage Armour, Mend, Blessing, Divine Inspiration)
// work exactly as they do there.
//
// Typing a move or spell:
//   next   - readies it for your next basic attack (paid when it lands)
//   free   - paid and done at once; doesn't use your round
//   action - queued for your turn, instead of your attack (paid then)
//   long   - queued for your turn; lands at the end of the round, unless a
//            hit spoils it (paid when you start casting)
// Effects last a number of rounds. Out of a fight, a round passes every
// 6 seconds, so a spell cast before a fight soon wears off.
//
// Player effects live on player.effects (not saved); monster effects on
// monster.effects. Moves readied for the next attack are fight.next; an
// action or spell waiting for your turn is fight.queued; a long spell
// being cast is fight.casting.
const { effectiveStats } = require('./characters');
const R = require('./combat-rules');
const traits = require('./traits');
const { SKILLS, GODS } = require('./class-data');
const { pools, isReady } = require('./characters');

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const the = (name) => name.replace(/^(a|an)\s+/i, 'the ');

// How long effects last, in rounds (the approved draft). Mage Armour lasts
// 50 rounds, 5 minutes out of a fight (the mage fix, 28 November 2026).
const ROUNDS = {
  bless: 5, armour: 50, inspire: 5, stance: 5, evade: 3, kindle: 5, endure: 5,
  trick: 3, rebuke: 5, frost: 2, mark: 5, pinned: R.PINNED.rounds, forge: R.FORGEFIRE.rounds, wall: R.SHIELD_WALL.rounds, sunder: R.SUNDER.rounds,
};
// Sim: Blessing and Mage Armour are cast on your turn and the round they
// are cast in doesn't count, so they are set one higher.
const SET_ON_TURN = { bless: 1, armour: 1 };
// Words for "on me", and the moves and spells that work on you.
const SELF_WORDS = ['self', 'me', 'myself'];
const ON_YOU = ['mage-armour', 'blessing', 'mend', 'endure', 'kindle', 'iron-stance', 'divine-inspiration', 'evade', 'blink', 'haste', 'renewal', 'second-wind', 'vanish', 'forgefire', 'shield-wall', 'ward', 'healing-circle', 'sanctuary', 'quicken', 'last-stand'];
// Spells that can be cast on another player here too (the user's pick, 15
// December 2026, "Yes, from level 5").
const ON_FRIENDS = ['mend', 'blessing', 'renewal', 'ward', 'sanctuary'];
// Moves for once a fight, and where the fight remembers them.
// Others that only make sense in the middle of a fight.
const IN_FIGHT = ['second-wind', 'vanish', 'ward', 'healing-circle', 'sanctuary', 'quicken', 'last-stand'];
const ONCE = { 'second-wind': 'windUsed', vanish: 'vanishUsed', quicken: 'quickenUsed', sanctuary: 'sanctUsed', 'last-stand': 'lastUsed', heartseeker: 'heartUsed', skyfall: 'skyUsed', judgment: 'judgeUsed' };
// What you can do on your turn under Sanctuary without ending it. Anything
// else is an attack.
const PEACEFUL = ['mend', 'healing-circle', 'blessing', 'renewal', 'mage-armour', 'endure', 'haste', 'cleanse', 'ward', 'sanctuary', 'second-wind', 'evade', 'blink', 'vanish'];
// Spells a hasted player casts again on their second turn (the second
// piece): the damage spells and Mend.
const REPEATS = ['firebolt', 'frost-dart', 'chain-lightning', 'smite', 'thunderclap', 'mend', 'deep-frost', 'banish'];

class Skills {
  constructor(game) {
    this.game = game;
  }

  get combat() { return this.game.combat; }

  get rng() { return this.game.combat.rng; }

  effects(player) {
    if (!player.effects) player.effects = {};
    return player.effects;
  }

  // ---------- Finding a skill ----------

  // A known skill by the word typed (its command word or its name).
  find(ch, word) {
    const w = String(word || '').trim().toLowerCase();
    if (!w) return null;
    const known = (ch.skills || []).filter((id) => SKILLS[id]);
    return known.find((id) => SKILLS[id].verb === w || id === w || SKILLS[id].name.toLowerCase() === w)
      || known.find((id) => (SKILLS[id].verb || '').startsWith(w) || SKILLS[id].name.toLowerCase().startsWith(w))
      || null;
  }

  // Is this word a skill's command word (for the command list)?
  static isVerb(word) {
    return Object.values(SKILLS).some((s) => s.verb && s.verb !== 'cast' && s.verb === word);
  }

  canPay(ch, skill) {
    if (!skill.pool) return true;
    return (ch[skill.pool] || 0) >= skill.amount;
  }

  pay(ch, skill) {
    if (skill.pool) ch[skill.pool] = Math.max(0, (ch[skill.pool] || 0) - skill.amount);
  }

  short(ch, skill) {
    return `You haven't the ${skill.pool === 'power' ? 'Power' : 'Stamina'} for ${skill.name} (${skill.cost}; you have ${ch[skill.pool] || 0}).`;
  }

  // ---------- Typing a move or spell ----------

  // "cast <spell> [target]", "use <skill> [target]", or a move's own word
  // ("heavy", "bash rat").
  use(player, word, targetWord = '') {
    const ch = player.character;
    const combat = this.combat;
    if (!ch.className) return player.send('You have no class yet, so no skills to use.');
    if (!word) return player.send('Use what? Type "skills" to see yours.');
    const id = this.find(ch, word);
    if (!id) return player.send(`You don't know a skill called "${word}".`);
    const skill = SKILLS[id];
    if (this.game.quests.tasks.spell(player, id, targetWord)) return undefined; // a firebolt at the pump's firebox
    if (id === 'hide') return this.game.stealth.hide(player);
    if (id === 'use-poison') return this.game.usePoison.apply(player, targetWord);
    if (id === 'guard') return this.guard(player, targetWord);
    if (id === 'challenge') return this.challenge(player);
    if (id === 'bear-the-wound') return this.bear(player, targetWord);
    if (id === 'snare') return this.snare(player);
    if (id === 'call-back') return this.game.callBack.cast(player, targetWord);
    if (IN_FIGHT.includes(id) && !combat.inFight(player)) return player.send(`${skill.name} is for the middle of a fight.`);
    if (skill.soon) return player.send(`${skill.name} can't be used yet.`);
    if (skill.timing === 'passive') return player.send(`${skill.name} is always at work; there's nothing to use.`);
    if (id === 'cleanse') return this.cleanse(player, targetWord); // aimed at players, not monsters
    if (id === 'haste') return this.haste(player, targetWord); // on you or another player
    if (ON_FRIENDS.includes(id) && targetWord) { // Mend and Blessing, on you or another player
      const friend = this.cleanseTarget(player, targetWord)
        || (id === 'mend' && this.game.escort && this.game.escort.find(player, targetWord)); // somebody you're taking home
      if (!friend) return player.send(`You don't see "${targetWord}" here.`);
      if (friend.captive) return this.onCaptive(player, friend);
      if (friend !== player) return this.onFriend(player, friend, id);
      targetWord = '';
    }
    // "self", "me" or "myself" means "on me" (the user's yes, 27 November
    // 2026): fine for what works on you, refused for what is aimed.
    if (SELF_WORDS.includes(String(targetWord || '').trim().toLowerCase())) {
      if (!ON_YOU.includes(id)) return player.send(`${skill.name} can't be aimed at yourself.`);
      targetWord = '';
    }
    if (!this.canPay(ch, skill)) return player.send(this.short(ch, skill));

    if (!combat.inFight(player)) {
      if (skill.precast) return this.precast(player, id);
      // Starting a fight with a move or spell: "firebolt rat".
      if (!targetWord) return player.send(`You're not fighting anyone. (Name a target to start a fight with it: "${skill.verb} rat".)`);
      if (!combat.find(ch.room, targetWord)) return player.send(`You don't see "${targetWord}" here.`);
      return combat.kill(player, targetWord, (f) => this.ready(player, f, id, null, true));
    }
    const f = player.fight;
    let target = null;
    if (targetWord) {
      target = combat.find(ch.room, targetWord, player); // one fighting you first
      if (!target || !f.foes.has(target)) return player.send(`You aren't fighting "${targetWord}".`);
      f.target = target;
    }
    return this.ready(player, f, id, target, false);
  }

  // Ready a move or spell in a fight. quiet: the fight's opening message
  // says enough.
  // friend: the player a Mend or Blessing is for, if not yourself.
  ready(player, f, id, target, quiet, friend = null) {
    const { combat } = this;
    const skill = SKILLS[id];
    const say = (text) => { if (!quiet) player.send(text); };
    if (ONCE[id] && f[ONCE[id]]) return player.send(`You have already used ${skill.name} in this fight.`);
    if (skill.timing === 'free') return this.free(player, f, id);
    if (id === 'quick-shot' && f.quickUsed) return player.send('You have already used Quick shot in this fight.');
    if (id === 'pinning-shot' && f.pinUsed) return player.send('You have already used Pinning shot in this fight.');
    if (id === 'second-wind' && this.unhurt(player)) return player.send(this.noNeed(player));
    if (id === 'vanish' && f.opening) return player.send('You are already out of sight. Strike!');
    if (id === 'hamstring' && f.target && this.hamTried(player, f.target)) return player.send(`You have already tried to hamstring ${the(f.target.name)}.`);
    if ((id === 'ward' || id === 'sanctuary') && friend && !combat.inFight(friend)) return player.send(`${friend.character.name} isn't fighting anyone.`);
    if (skill.timing === 'next') {
      f.next = f.next || {};
      f.next[id] = true;
      if (f.sanct) f.sanct.waits = false; // a new attack: no more holding back
      return say(`You ready ${/^[aeiou]/i.test(skill.name) ? 'an' : 'a'} ${skill.name.toLowerCase()}.`);
    }
    // action or long: on your turn.
    if (f.stunned || f.skipNext || f.lose > 0) return player.send('You have no time for that this round. Wait for the next one.');
    if (f.queued && f.queued.id !== id) say(`You change your mind about ${SKILLS[f.queued.id].name}.`);
    f.queued = { id, target: target || null, ...(friend ? { player: friend } : {}) };
    if (friend) return say(`You prepare to cast ${skill.name} on ${friend.character.name}.`);
    // "cast hold" picks Hold Person or Hold Monster on your turn, so say neither yet.
    if (id === 'hold-person' || id === 'hold-monster') return say('You prepare to cast a hold.');
    if (id === 'second-wind') return say('You get ready to catch your breath.');
    return say(skill.pool === 'power' ? `You prepare to cast ${skill.name}.` : `You get ready to ${skill.name.toLowerCase()}.`);
  }

  // ---------- Cleanse (poison half B; the user's picks, 29 November 2026) ----------
  // "cast cleanse" or "cast cleanse me": on yourself; "cast cleanse <name>":
  // on a player in the same room. Out of a fight it's cast at once; in a
  // fight it waits for your turn and uses your action, like Blessing.

  cleanseTarget(player, word) {
    const w = String(word || '').trim().toLowerCase();
    if (!w || SELF_WORDS.includes(w)) return player;
    const p = this.game.players.get(w);
    return p && p.character.room === player.character.room ? p : null;
  }

  cleanse(player, word) {
    const ch = player.character;
    const skill = SKILLS.cleanse;
    const target = this.cleanseTarget(player, word);
    if (!target) return player.send(`You don't see "${word}" here.`);
    if (!this.cleansable(target.character)) return player.send(target === player ? 'You aren\'t poisoned, paralyzed or slowed.' : `${target.character.name} isn't poisoned, paralyzed or slowed.`);
    if (!this.canPay(ch, skill)) return player.send(this.short(ch, skill));
    if (!this.combat.inFight(player)) {
      this.pay(ch, skill);
      if (!this.misfired(player, skill)) this.cleanseLands(player, target);
      return this.game.save(player);
    }
    const f = player.fight;
    if (f.stunned || f.skipNext || f.lose > 0) return player.send('You have no time for that this round. Wait for the next one.');
    if (f.queued && f.queued.id !== 'cleanse') player.send(`You change your mind about ${SKILLS[f.queued.id].name}.`);
    f.queued = { id: 'cleanse', target: null, player: target };
    return player.send('You prepare to cast Cleanse.');
  }

  // ---------- Mend and Blessing on a friend (15 December 2026) ----------
  // "cast mend <name>", "cast blessing <name>": a player in the same room.
  // In a fight of your own they wait for your turn, as on yourself. Out of
  // one they're cast at once, but mending someone who is fighting still
  // takes a round's time, so standing by is no faster than joining in.

  onFriend(player, friend, id) {
    const ch = player.character;
    const skill = SKILLS[id];
    const combat = this.combat;
    if (!this.canPay(ch, skill)) return player.send(this.short(ch, skill));
    if (!isReady(friend.character)) return player.send(`You can't cast ${skill.name} on ${friend.character.name} yet.`);
    if (combat.inFight(player)) return this.ready(player, player.fight, id, null, false, friend);
    if (id === 'mend') {
      if (this.unhurt(friend)) return player.send(this.noNeed(friend, friend.character.name));
      if (combat.inFight(friend)) {
        if (combat.now < (player.mendAgain || 0)) return player.send('You are still gathering yourself after the last Mend. (One a round, on someone who is fighting.)');
        player.mendAgain = combat.now + combat.roundLength(friend);
      }
    }
    this.pay(ch, skill);
    if (!this.misfired(player, skill)) this.friendLands(player, friend, id);
    return this.game.save(player);
  }

  // The same for somebody you're taking home (escort.js): Mend only.
  onCaptive(player, c) {
    const ch = player.character;
    const skill = SKILLS.mend;
    if (!this.canPay(ch, skill)) return player.send(this.short(ch, skill));
    if (!this.game.escort.hurt(c)) return player.send(`${c.name} isn't hurt.`);
    if (this.combat.inFight(player)) return this.ready(player, player.fight, 'mend', null, false, c);
    this.pay(ch, skill);
    if (!this.misfired(player, skill)) this.friendLands(player, c, 'mend');
    return this.game.save(player);
  }

  // ---------- Challenge and Guard (the level 45 skills, 15 December 2026) ----------
  // A "friend" is anyone fighting the same monster as you.

  friendsOf(player) {
    if (!this.combat.inFight(player)) return [];
    return this.game.inRoom(player.character.room, player)
      .filter((p) => p.character.hits >= 0 && this.combat.inFight(p) && [...p.fight.foes.keys()].some((m) => player.fight.foes.has(m)));
  }

  // "challenge": everything here that's after a friend comes for you.
  challenge(player) {
    const ch = player.character;
    const combat = this.combat;
    const skill = SKILLS.challenge;
    if (!combat.inFight(player)) return player.send('You aren\'t fighting anyone.');
    const f = player.fight;
    const friends = this.friendsOf(player);
    // Somebody you're taking home is a friend too: your own foes leave them alone.
    const captive = this.game.escort && this.game.escort.beside(player);
    const foes = combat.monstersIn(ch.room).filter((m) => friends.includes(m.target) || (captive && m.target === player && !m.challenge));
    if (!foes.length) return player.send('Nothing here is attacking a friend of yours.');
    if (f.stunned) return player.send('You have no time for that this round. Wait for the next one.');
    if (f.challengedRound === f.rounds) return player.send('You have already shouted your challenge this round.');
    if (!this.canPay(ch, skill)) return player.send(this.short(ch, skill));
    f.challengedRound = f.rounds;
    this.pay(ch, skill);
    player.send('You bellow a challenge!');
    this.game.toRoom(ch.room, `${ch.name} bellows a challenge!`, player);
    for (const m of foes) {
      if (combat.fumbles.pct(R.monsterSave(m.level, ch.level, m.kind === 'named'))) {
        player.send(`${combat.name(m, true)} ignores you.`);
        continue;
      }
      const back = m.target;
      combat.engage(player, m, 1);
      m.target = player;
      m.challenge = { by: player, back, rounds: R.CHALLENGE.rounds };
      if (back === player) { player.send(`${combat.name(m, true)} leaves ${captive.name} alone, and comes for you.`); continue; }
      player.send(`${combat.name(m, true)} turns on you!`);
      back.send(`${combat.name(m, true)} turns away from you, towards ${ch.name}.`);
    }
    return undefined;
  }

  // A challenge wears off: it goes back to whoever it was after, if they're
  // still fighting it.
  challengeEnds(player, m) {
    const { back } = m.challenge;
    m.challenge = null;
    if (back === player) return; // it was only kept off somebody you're taking home
    if (!this.isHere(player, back) || !back.fight || !back.fight.foes.has(m) || back.character.hits < 0) return;
    m.target = back;
    player.send(`${this.combat.name(m, true)} turns back to ${back.character.name}.`);
    back.send(`${this.combat.name(m, true)} turns back to you!`);
  }

  // "guard <name>": half of every blow that lands on them lands on you.
  guard(player, word) {
    const ch = player.character;
    const skill = SKILLS.guard;
    if (!word) return player.send('Guard whom? ("guard <name>")');
    const friend = this.cleanseTarget(player, word);
    if (!friend && this.game.escort && this.game.escort.guard(player, word, () => {
      if (!this.canPay(ch, skill)) { player.send(this.short(ch, skill)); return false; }
      this.pay(ch, skill);
      return true;
    })) return undefined; // somebody you're taking home
    if (!friend) return player.send(`You don't see "${word}" here.`);
    if (friend === player) return player.send('You can\'t guard yourself.');
    if (!this.friendsOf(player).includes(friend)) return player.send(`You and ${friend.character.name} aren't fighting the same foe.`);
    if (player.fight.stunned) return player.send('You have no time for that this round. Wait for the next one.');
    if (!this.canPay(ch, skill)) return player.send(this.short(ch, skill));
    this.pay(ch, skill);
    for (const p of this.game.players.values()) if (p !== friend && p.effects && p.effects.guard && p.effects.guard.by === player) p.effects.guard = null; // one friend at a time
    this.effects(friend).guard = { by: player, rounds: R.GUARD.rounds };
    player.send(`You step in front of ${friend.character.name}. (Guard: half of each blow lands on you, ${R.GUARD.rounds} rounds.)`);
    friend.send(`${ch.name} steps in front of you. (Guard: half of each blow lands on them, ${R.GUARD.rounds} rounds.)`);
    return undefined;
  }

  // A blow of dmg lands on a guarded player: what's left for them.
  guarded(player, dmg) {
    const g = player.effects && player.effects.guard;
    const share = Math.floor(dmg / 2);
    if (!g || share < 1) return dmg;
    const by = g.by;
    if (!this.isHere(player, by) || by.character.hits < 1) { player.effects.guard = null; return dmg; }
    if (by.character.hits - share < 1) {
      player.effects.guard = null;
      by.send(`You are too badly hurt to guard ${player.character.name} any longer.`);
      player.send(`${by.character.name} is too badly hurt to guard you any longer.`);
      return dmg;
    }
    by.character.hits -= share;
    by.send(`You take part of a blow meant for ${player.character.name}.${by.character.numbers ? ` (${share})` : ''}`);
    this.game.sendStatus(by);
    return dmg - share;
  }

  // ---------- The level 55 skills (design/archive/deep-ice-draft.md, section 8) ----------

  // "cast bear <name>" (priests of Ilomadar): a friend's harm becomes yours,
  // and you lose only half of it. A free move, once a round.
  bear(player, word) {
    const ch = player.character;
    const combat = this.combat;
    const skill = SKILLS['bear-the-wound'];
    if (!word) return player.send('Whose wound? ("cast bear <name>")');
    const friend = this.cleanseTarget(player, word);
    if (!friend) return player.send(`You don't see "${word}" here.`);
    if (friend === player) return player.send('You already bear your own wounds.');
    const fch = friend.character;
    if (!isReady(fch)) return player.send(`You can't cast ${skill.name} on ${fch.name} yet.`);
    if (this.unhurt(friend)) return player.send(this.noNeed(friend, fch.name));
    if (player.fight && player.fight.stunned) return player.send('You have no time for that this round. Wait for the next one.');
    if (combat.now < (player.bearAgain || 0)) return player.send('You can only bear one wound a round.');
    if (ch.hits <= 1) return player.send('You are too badly hurt to bear anyone else\'s wounds.');
    if (!this.canPay(ch, skill)) return player.send(this.short(ch, skill));
    this.pay(ch, skill);
    player.bearAgain = combat.now + combat.roundLength(player);
    if (!this.misfired(player, skill)) {
      const taken = Math.min(R.BEAR.most, this.mostHits(friend) - fch.hits, 2 * (ch.hits - 1));
      const lost = Math.ceil(taken / 2);
      fch.hits += taken;
      ch.hits -= lost;
      if (friend.fight) friend.fight.atZero = false;
      combat.sharing.healed(player, friend, taken); // a healer shares the kill
      player.send(`You take ${fch.name}'s wounds on yourself. (They get back ${taken} Hit${taken === 1 ? '' : 's'}; you lose ${lost}.)`);
      friend.send(`${ch.name} takes your wounds on themselves. (You get back ${taken} Hit${taken === 1 ? '' : 's'}.)`);
      this.game.save(friend);
      this.game.sendStatus(friend);
    }
    this.game.sendStatus(player);
    return this.game.save(player);
  }

  // Oath strike, on a blow that landed: pay for it, and the extra damage.
  oathLands(player, m, opts) {
    const ch = player.character;
    const skill = SKILLS['oath-strike'];
    delete player.fight.next['oath-strike'];
    this.pay(ch, skill);
    if (this.misfired(player, skill)) return 0;
    opts.moves.push(skill.name);
    return R.oathStrike(effectiveStats(ch).spi, m.flags.includes('undead'));
  }

  // A monster's blow did dmg to the player: Forgefire sets it alight, and
  // Verdict gives part of the blow back.
  struck(player, m, dmg) {
    const name = this.combat.name(m, true);
    const { verdict } = m.effects || {};
    if (verdict && verdict.by === player) {
      const back = Math.floor(dmg * R.VERDICT.share);
      if (back > 0) {
        m.hits -= back;
        this.combat.sharing.hurt(m, player, back);
        player.send(`${name} suffers for its own blow.${player.character.numbers ? ` (${back})` : ''}`);
        if (m.hits <= 0) { this.combat.monsterDies(m, player); return; }
      }
    }
    if (this.effects(player).forge > 0 && this.combat.elementMult(m, 'fire') > 0) {
      // It burns as if from a fire weapon of your level.
      this.monsterEffects(m).burn = { rounds: R.FORGEFIRE.burns, w: { itemLevel: player.character.level || 1 }, by: player };
      player.send(`${name} catches fire!`);
    }
  }

  // Vanish: foes after you turn on a friend who is fighting them too.
  vanish(player) {
    const f = player.fight;
    f.opening = true;
    f.unseen = true; // for this round
    player.send('You drop out of sight. (Your next blow is a strike from hiding.)');
    this.game.toRoom(player.character.room, `${player.character.name} drops out of sight!`, player);
    const friends = this.friendsOf(player);
    for (const m of f.foes.keys()) {
      if (m.target !== player) continue;
      const other = friends.find((p) => p.fight.foes.has(m));
      if (!other) continue;
      m.target = other;
      m.challenge = null;
      player.send(`${this.combat.name(m, true)} loses you, and turns on ${other.character.name}.`);
      other.send(`${this.combat.name(m, true)} turns on you!`);
    }
  }

  // ---------- The level 65 skills (design/archive/below-draft.md, section 8) ----------

  // "wall": you and every friend fighting beside you now.
  shieldWall(player) {
    const { name } = player.character;
    const friends = this.friendsOf(player);
    const words = `(Shield wall: ${R.SHIELD_WALL.less} less from every blow, ${R.SHIELD_WALL.rounds} rounds.)`;
    for (const p of [player, ...friends]) this.effects(p).wall = ROUNDS.wall;
    player.send(`You set your shield${friends.length ? ' and call the others in behind it' : ''}. ${words}`);
    for (const p of friends) p.send(`${name} calls you in behind a shield. ${words}`);
  }

  hamTried(player, m) {
    return Boolean(player.fight && player.fight.hamTried && player.fight.hamTried.has(m));
  }

  // A melee blow landed with Hamstring readied. It stays readied for another
  // foe if this one has been tried, or is slowed already.
  hamstring(player, m) {
    const ch = player.character;
    const f = player.fight;
    const skill = SKILLS.hamstring;
    if (this.hamTried(player, m) || (m.effects && m.effects.slowed)) return;
    delete f.next.hamstring;
    if (!this.canPay(ch, skill)) { player.send(this.short(ch, skill)); return; }
    this.pay(ch, skill);
    (f.hamTried = f.hamTried || new Set()).add(m);
    if (this.combat.fumbles.pct(R.monsterSave(m.level, ch.level, m.kind === 'named'))) {
      player.send(`You cut low, but ${this.combat.name(m)} keeps its feet.`);
      return;
    }
    this.monsterEffects(m).slowed = { acts: false, rounds: R.HAMSTRING.rounds };
    player.send(`You cut low, and ${this.combat.name(m)} staggers. (Hamstring: it acts only every other round, ${R.HAMSTRING.rounds} rounds.)`);
  }

  // Everyone fighting this monster.
  fighting(m) {
    return [...this.game.players.values()].filter((p) => p.fight && p.fight.foes.has(m));
  }

  // Why Slow won't take on a boss a second time.
  slowOver(m) {
    return `${cap(the(m.name))} has shaken off your Slow. It won't work again in this fight.`;
  }

  // The level 75 skills (design/archive/rampart-draft.md, section 8). A blow landed
  // with Sunder readied. It stays readied if this foe's armor is split already.
  sunder(player, m) {
    const ch = player.character;
    const skill = SKILLS.sunder;
    const me = this.monsterEffects(m);
    if (me.sunder > 0) return;
    delete player.fight.next.sunder;
    if (!this.canPay(ch, skill)) { player.send(this.short(ch, skill)); return; }
    this.pay(ch, skill);
    me.sunder = ROUNDS.sunder + 1; // this round doesn't count
    player.send(`You split ${this.combat.name(m)}'s armor open. (Sunder: half its armor is gone, ${ROUNDS.sunder} rounds.)`);
  }

  // ---------- The level 85 skills (design/archive/border-draft.md, section 8) ----------

  // Sanctuary on a player who is fighting. "waits": they hold back their
  // usual attack, so it isn't thrown away, until they choose to attack.
  shelter(player) {
    player.fight.sanct = { rounds: R.SANCTUARY.rounds, waits: true };
    player.send(`A hush falls around you, and nothing dares to strike. (Sanctuary: ${R.SANCTUARY.rounds} rounds, or until you attack.)`);
  }

  // They attacked: the sanctuary is over.
  leaveSanctuary(player) {
    const f = player.fight;
    if (!f || !f.sanct) return;
    f.sanct = null;
    player.send('(You attack, and the sanctuary is gone.)');
  }

  // Did this turn's move or spell count as an attack?
  isAttack(id) {
    return !PEACEFUL.includes(id);
  }

  // Volley: an arrow at every foe, the target first. A dropped bow ends it.
  volley(player, t) {
    const combat = this.combat;
    const f = player.fight;
    const bow = () => this.game.inventory.weapon(player.character, 'ranged');
    const w = bow();
    player.send('You loose an arrow at every foe you can see!');
    const foes = [...f.foes.keys()];
    for (const m of [t, ...foes.filter((x) => x !== t)]) {
      if (player.fight !== f || !bow()) return;
      if (!m || !f.foes.has(m) || !combat.monsters.has(m) || m.hits <= 0) continue;
      combat.playerAttacks(player, m, w, f.foes.get(m), { moves: [SKILLS.volley.name] });
    }
  }

  // Unshaken: how much better this player's Will rolls are. One holy
  // warrior is enough; two don't add up.
  unshaken(player) {
    const has = (p) => (p.character.skills || []).includes('unshaken');
    return has(player) || this.friendsOf(player).some(has) ? R.UNSHAKEN : 0;
  }

  // ---------- The level 95 skills (design/archive/last-door-draft.md, section 8) ----------
  // Call back is in call-back.js; Finishing blow, Heartseeker and Judgment
  // are in combat.attackRound.

  // "last": nothing takes you below 1 Hit for a few rounds. If you were on
  // your feet at 0, you're back at 1.
  lastStand(player) {
    const ch = player.character;
    const f = player.fight;
    f.lastUsed = true;
    f.atZero = false;
    ch.hits = Math.max(1, ch.hits);
    this.effects(player).last = R.LAST_STAND.rounds;
    this.game.toRoom(ch.room, `${ch.name} will not fall!`, player);
    this.game.sendStatus(player);
    return player.send(`You plant your feet. You are not going down. (Last stand: nothing takes you below 1 Hit, ${R.LAST_STAND.rounds} rounds.)`);
  }

  // Something has taken a player to 0 or under. Do they stand all the same?
  stands(player) {
    const ch = player.character;
    if (!(player.effects && player.effects.last > 0)) return false;
    ch.hits = Math.max(1, ch.hits);
    return true;
  }

  // Counted down by itself, after venom and burning have had their turn.
  tickLast(player) {
    const e = player.effects;
    if (e && e.last > 0 && --e.last === 0) player.send('(Your last stand is over.)');
  }

  // "snare": set before a fight; kept on the character until one springs it.
  snare(player) {
    const ch = player.character;
    const skill = SKILLS.snare;
    if (this.combat.inFight(player)) return player.send('There\'s no time to set a snare now. (Set it before a fight.)');
    if (ch.snareSet) return player.send('You already have a snare ready.');
    if (!this.canPay(ch, skill)) return player.send(this.short(ch, skill));
    this.pay(ch, skill);
    ch.snareSet = true;
    player.send('You knot a snare and keep it ready to throw down. (Snare: in your next fight, each foe that reaches you may be caught.)');
    this.game.sendStatus(player);
    return this.game.save(player);
  }

  // A foe has just closed to melee with this player.
  springSnare(player, m) {
    const ch = player.character;
    const f = player.fight;
    if (ch.snareSet) { f.snared = new Set(); delete ch.snareSet; }
    if (!f.snared || f.snared.has(m)) return;
    f.snared.add(m);
    if (this.combat.fumbles.pct(R.monsterSave(m.level, ch.level, m.kind === 'named'))) {
      player.send(`${this.combat.name(m, true)} tears through your snare.`);
      return;
    }
    const e = this.monsterEffects(m);
    e.held = R.SNARE.rounds + 1; // this round doesn't count
    e.heldBy = 'snare';
    player.send(`Your snare catches ${this.combat.name(m)}! (It can't attack for ${R.SNARE.rounds} rounds.)`);
  }

  // Ward: a blow of dmg lands on a warded player; what's left for them.
  soaks(player, dmg, name) {
    const { ward } = player.fight;
    const soaked = Math.min(ward.left, dmg);
    ward.left -= soaked;
    this.combat.sharing.healed(ward.by, player, soaked); // as a healer, they share the kill
    const num = player.character.numbers ? ` (${soaked})` : '';
    player.send(soaked < dmg ? `Your ward takes part of ${name.replace(/^The /, 'the ')}'s blow.${num}` : `${name}'s blow breaks on your ward.${num}`);
    if (ward.left <= 0) {
      player.fight.ward = null;
      player.send('(Your ward is gone.)');
    }
    return dmg - soaked;
  }

  // Healing circle: a Mend for each of those who were beside you.
  circleLands(player, circle) {
    const ch = player.character;
    player.send('Your Healing circle opens around you.');
    for (const p of circle) {
      if (p !== player && (!this.isHere(player, p) || p.character.hits < 0)) continue;
      const healed = this.heal(p, ch);
      const hits = `${healed} Hit${healed === 1 ? '' : 's'}`;
      if (p === player) { player.send(`It heals you for ${hits}.`); continue; }
      this.combat.sharing.healed(player, p, healed); // a healer shares the kill
      player.send(`It heals ${p.character.name} for ${hits}.`);
      p.send(`${ch.name}'s Healing circle heals you for ${hits}.`);
      this.game.save(p);
      this.game.sendStatus(p);
    }
  }

  // Renewal: this round's healing.
  renew(player) {
    const r = player.effects.renew;
    const ch = player.character;
    const before = ch.hits;
    ch.hits = Math.max(ch.hits, Math.min(this.mostHits(player), ch.hits + r.heal));
    const healed = ch.hits - before;
    if (player.fight && ch.hits > 0) player.fight.atZero = false;
    if (healed > 0) {
      this.combat.sharing.healed(r.by, player, healed); // a healer shares the kill
      player.send(`Renewal heals ${healed} Hit${healed === 1 ? '' : 's'}.`);
    }
    if (--r.rounds <= 0) {
      player.effects.renew = null;
      player.send('(The renewal fades.)');
    }
    this.game.sendStatus(player);
  }

  unhurt(player) {
    return player.character.hits >= this.mostHits(player);
  }

  // The most Hits healing can bring someone to: all of them, unless frostbite
  // has set in during this fight (design/archive/dragon-draft.md, section 5).
  mostHits(player) {
    const full = pools(player.character).hits;
    const bitten = (player.fight && player.fight.bitten) || 0;
    return bitten ? Math.max(1, Math.floor((full * (100 - bitten)) / 100)) : full;
  }

  // Why healing would do nothing for them.
  noNeed(player, who) {
    if (player.character.hits < pools(player.character).hits) return `${who ? `${who} is` : 'You are'} frostbitten, and can't be healed any higher until this fight ends.`;
    return who ? `${who} isn't hurt.` : 'You aren\'t hurt.';
  }

  // Still in the world, and in the same room?
  isHere(player, friend) {
    if (friend.captive) return this.game.escort.isHere(player, friend);
    return this.game.players.get(friend.character.name.toLowerCase()) === friend && friend.character.room === player.character.room;
  }

  friendLands(player, friend, id) {
    if (friend.captive) return this.game.escort.mended(player, friend, this.mendRoll(player.character));
    const name = friend.character.name;
    if (id === 'mend') {
      const healed = this.heal(friend, player.character);
      this.combat.sharing.healed(player, friend, healed); // a healer shares the kill
      const hits = `${healed} Hit${healed === 1 ? '' : 's'}`;
      player.send(`Your Mend heals ${name} for ${hits}.`);
      friend.send(`${player.character.name} casts Mend on you. It heals ${hits}.`);
    } else {
      player.send(`You cast ${SKILLS[id].name} on ${name}.`);
      friend.send(`${player.character.name} casts ${SKILLS[id].name} on you.`);
      this.applySelf(friend, id, player);
    }
    this.game.save(friend);
    this.game.sendStatus(friend);
  }

  // ---------- Haste (the second piece; the user's picks, 29 November 2026) ----------
  // "cast haste" or "cast haste me": on yourself; "cast haste <name>": on a
  // player here. Out of a fight it's cast at once (its rounds then pass
  // every 6 seconds); in a fight it waits for your turn, like Cleanse.

  haste(player, word) {
    const ch = player.character;
    const skill = SKILLS.haste;
    const target = this.cleanseTarget(player, word);
    if (!target) return player.send(`You don't see "${word}" here.`);
    if (!this.canPay(ch, skill)) return player.send(this.short(ch, skill));
    if (!this.combat.inFight(player)) {
      this.pay(ch, skill);
      if (!this.misfired(player, skill)) this.hasteLands(player, target);
      return this.game.save(player);
    }
    const f = player.fight;
    if (f.stunned || f.skipNext || f.lose > 0) return player.send('You have no time for that this round. Wait for the next one.');
    if (f.queued && f.queued.id !== 'haste') player.send(`You change your mind about ${SKILLS[f.queued.id].name}.`);
    f.queued = { id: 'haste', target: null, player: target };
    return player.send('You prepare to cast Haste.');
  }

  // Haste on a player (the spell or a swiftness draught). In a fight the
  // round it's cast in doesn't count, as Blessing.
  hasteOn(target) {
    this.effects(target).haste = R.HASTE.rounds + (this.combat.inFight(target) ? 1 : 0);
    const slowed = target.character.slow ? ' (Haste and slow cancel each other out while both last.)' : '';
    this.game.sendStatus(target);
    return `The world seems to slow around you. (Haste: two turns a round, ${R.HASTE.rounds} rounds.)${slowed}`;
  }

  hasteLands(player, target) {
    const line = this.hasteOn(target);
    if (target === player) return player.send(`You cast Haste. ${line}`);
    player.send(`You cast Haste on ${target.character.name}.`);
    return target.send(`${player.character.name} casts Haste on you. ${line}`);
  }

  // A long spell starts: a hasted player may have a second one going. With
  // Quicken it lands at once instead.
  startCasting(player, c) {
    const f = player.fight;
    const { name } = SKILLS[c.id];
    const on = c.player ? ` on ${c.player.character.name}` : '';
    if (f.quicken) {
      f.quicken = false;
      player.send(`You cast ${name}${on} in a single breath! (Quicken)`);
      this.landCast(player, f, c);
      return;
    }
    if (f.casting) f.casting2 = c;
    else f.casting = c;
    player.send(`You begin to cast ${name}${on}...`);
  }

  // What Cleanse ends: poison, paralysis and slow (conditions half A).
  cleansable(ch) {
    return Boolean(ch.poison || ch.paralysis || ch.slow);
  }

  cleanseLands(player, target) {
    const tch = target.character;
    const ended = [tch.poison && 'poison', tch.paralysis && 'paralysis', tch.slow && 'slow'].filter(Boolean);
    const poison = this.game.poison.cure(tch);
    const lines = [poison && `{green}${poison}{/}`];
    if (this.game.conditions.unfreeze(tch)) lines.push('You can move again.');
    if (this.game.conditions.unslow(tch)) lines.push('You feel quick again.');
    const cured = lines.filter(Boolean).join(' ');
    if (target === player) {
      player.send(`You cast Cleanse. ${cured}`);
    } else {
      const what = ended.length > 1 ? `${ended.slice(0, -1).join(', ')} and ${ended[ended.length - 1]}` : ended[0];
      player.send(`You cast Cleanse on ${tch.name}. {green}${what === 'poison' ? 'The poison leaves them.' : `It ends their ${what}.`}{/}`);
      target.send(`${player.character.name} casts Cleanse on you. ${cured}`);
      this.game.save(target);
      this.game.sendStatus(target);
    }
  }

  // A spell (anything paid with Power) misfires 2% of the time: the Power
  // is spent and nothing happens; you keep your next turn (the user's pick,
  // 27 November 2026, "Misfire only, no lost turn").
  misfired(player, skill) {
    if (skill.pool !== 'power' || !this.combat.fumbles.pct(R.MISFIRE_PCT)) return false;
    player.send(`Your ${skill.name} fizzles out. (The Power is spent.)`);
    return true;
  }

  // Spells that may be cast outside a fight: Mage Armour, Blessing, Mend.
  precast(player, id) {
    const ch = player.character;
    const skill = SKILLS[id];
    this.pay(ch, skill);
    if (this.misfired(player, skill)) return this.game.save(player);
    if (id === 'mend') {
      const healed = this.heal(player);
      player.send(`You cast Mend. It heals ${healed} Hit${healed === 1 ? '' : 's'}.`);
    } else {
      this.applySelf(player, id);
    }
    this.game.save(player);
  }

  // ---------- Free moves (no round used) ----------

  free(player, f, id) {
    const ch = player.character;
    const skill = SKILLS[id];
    const e = this.effects(player);
    const t = f.target && f.foes.has(f.target) ? f.target : null;
    if ((id === 'mark-prey' || id === 'verdict') && !t) return player.send('You need a target.');
    if (id === 'shield-wall' && !this.game.inventory.shieldBonus(ch)) return player.send('You need a shield for a shield wall.');
    this.pay(ch, skill);
    if (id === 'quicken') f.quickenUsed = true; // once a fight, even if it misfires
    if (this.misfired(player, skill)) return undefined;
    if (id === 'quicken') { f.quicken = true; return player.send('The words of your next spell crowd onto your tongue. (Quicken: your next long spell lands at once.)'); }
    if (id === 'last-stand') return this.lastStand(player);
    if (id === 'iron-stance') { e.stance = ROUNDS.stance; return player.send('You plant your feet and set your guard. (Iron stance, 5 rounds.)'); }
    if (id === 'divine-inspiration') { e.inspire = ROUNDS.inspire; return player.send('Divine strength fills your arms. (Divine Inspiration, 5 rounds.)'); }
    if (id === 'kindle') return this.applySelf(player, 'kindle');
    if (id === 'shield-wall') return this.shieldWall(player);
    if (id === 'forgefire') { e.forge = ROUNDS.forge; return player.send(`The fire of Krakatal's forge wraps itself round you. (Forgefire: whatever strikes you burns, ${ROUNDS.forge} rounds.)`); }
    if (id === 'verdict') {
      this.monsterEffects(t).verdict = { by: player, rounds: R.VERDICT.rounds };
      return player.send(`You pass judgment on ${the(t.name)} in the name of Praxas! (Verdict: a quarter of the damage it does to you comes back on it, ${R.VERDICT.rounds} rounds.)`);
    }
    if (id === 'mark-prey') { this.monsterEffects(t).mark = { by: player, rounds: ROUNDS.mark }; return player.send(`You mark ${the(t.name)} as your prey. (+2 damage for 5 rounds.)`); }
    return undefined;
  }

  monsterEffects(m) {
    if (!m.effects) m.effects = {};
    return m.effects;
  }

  // ---------- Effects on yourself ----------

  // by: the caster, when it's a friend's spell.
  applySelf(player, id, by = player) {
    const e = this.effects(player);
    const ch = player.character;
    if (id === 'mage-armour') {
      e.armour = ROUNDS.armour + (this.combat.inFight(player) ? SET_ON_TURN.armour : 0);
      return player.send(`A shimmer of force settles around you. (Mage Armour: blows reduced by ${this.mageArmour(ch)}, -${R.MAGE_ARMOUR_DODGE}% to hit you, ${ROUNDS.armour} rounds.)`);
    }
    if (id === 'blessing') {
      e.bless = ROUNDS.bless + (this.combat.inFight(player) ? SET_ON_TURN.bless : 0);
      return player.send('You feel blessed. (+10% to hit, 5 rounds.)');
    }
    if (id === 'renewal') {
      const heal = R.renewalHeals(effectiveStats(by.character).spi);
      e.renew = { by, heal, rounds: R.RENEWAL.rounds };
      return player.send(`Warmth spreads through you. (Renewal: ${heal} Hits a round, ${R.RENEWAL.rounds} rounds.)`);
    }
    if (id === 'ward') {
      const soak = R.wardSoaks(by.character.level);
      player.fight.ward = { by, left: Math.max(soak, player.fight.ward ? player.fight.ward.left : 0) };
      return player.send(`A pane of hard light turns slowly around you. (Ward: soaks the next ${player.fight.ward.left} damage from blows.)`);
    }
    if (id === 'sanctuary') return this.shelter(player);
    if (id === 'endure') {
      e.endure = ROUNDS.endure;
      e.endureUsed = false;
      return player.send('Ilomadar\'s patience settles on you. (Endure, 5 rounds.)');
    }
    if (id === 'kindle') {
      e.kindle = ROUNDS.kindle;
      return player.send('Your weapon bursts into Krakatal\'s flame! (Kindle, 5 rounds.)');
    }
    return undefined;
  }

  mageArmour(ch) {
    return 3 + Math.floor((ch.level || 1) / 5);
  }

  // What a Mend by this caster heals.
  mendRoll(by) {
    const s = R.spellAtLevel(4, 8, by.level || 1);
    return this.rng.range(s.min, s.max) + R.statBonus(effectiveStats(by).spi);
  }

  // by: the caster, whose level and Spirit count.
  heal(player, by = player.character) {
    const ch = player.character;
    const before = ch.hits;
    ch.hits = Math.max(before, Math.min(this.mostHits(player), before + this.mendRoll(by)));
    if (player.fight && ch.hits > 0) player.fight.atZero = false;
    return ch.hits - before;
  }

  // ---------- On your turn ----------

  // Resolve an action or start a long spell on the player's turn. Returns
  // true if it used the turn; false to fall back to a normal attack.
  takeTurn(player, q) {
    const combat = this.combat;
    const ch = player.character;
    const f = player.fight;
    const skill = SKILLS[q.id];
    const t = q.target && f.foes.has(q.target) ? q.target : (f.target && f.foes.has(f.target) ? f.target : null);
    if (!this.canPay(ch, skill)) { player.send(this.short(ch, skill)); return false; }
    const band = t ? f.foes.get(t) : null;
    switch (q.id) {
      case 'shield-bash': {
        if (!this.game.inventory.shieldBonus(ch)) { player.send('You need a shield to bash with.'); return false; }
        if (!t || band > 0) { player.send('You need to be in melee to bash.'); return false; }
        this.pay(ch, skill);
        const dmg = Math.max(1, this.rng.range(1, 3) - combat.armourOf(t));
        t.hits -= dmg;
        combat.sharing.hurt(t, player, dmg);
        const stun = this.rng.pct(30);
        player.send(`You slam your shield into ${combat.name(t)}${stun && t.hits > 0 ? ' and leave it reeling!' : '.'}${ch.numbers ? ` (${dmg})` : ''}`);
        if (t.hits <= 0) combat.monsterDies(t, player);
        else if (stun) t.stunned = true;
        return true;
      }
      case 'frost-grip': {
        if (!t) return false;
        this.pay(ch, skill);
        if (this.misfired(player, skill)) return true;
        player.send(`Frost grips ${combat.name(t)}!`);
        this.monsterEffects(t).frost = ROUNDS.frost;
        this.spellDamage(player, t, 2, 6, null, skill.name, R.MAGE_SPELL_MULT, 'frost');
        return true;
      }
      case 'blink': {
        // Blink is an escape (the class balance, design/archive/mage-balance-draft.md):
        // it tries to flee at once, at the chance for having nothing in melee.
        this.pay(ch, skill);
        if (this.misfired(player, skill)) return true;
        this.combat.flee(player, { blink: true });
        return true;
      }
      case 'dirty-trick': {
        if (!t || band > 0) { player.send('You need to be in melee for a dirty trick.'); return false; }
        this.pay(ch, skill);
        this.monsterEffects(t).trick = ROUNDS.trick + 1; // counted down at the end of this round
        player.send(`You throw grit in ${the(t.name)}'s eyes! (It is -10% to hit for 3 rounds.)`);
        return true;
      }
      case 'second-wind': {
        f.windUsed = true;
        const max = pools(ch).hits;
        const before = ch.hits;
        ch.hits = Math.max(before, Math.min(this.mostHits(player), before + Math.floor(max * R.SECOND_WIND)));
        f.atZero = false;
        const got = ch.hits - before;
        player.send(`You catch your breath and set your teeth. (Second wind: ${got} Hit${got === 1 ? '' : 's'} back.)`);
        return true;
      }
      case 'vanish':
        this.pay(ch, skill);
        f.vanishUsed = true;
        this.vanish(player);
        return true;
      case 'volley': {
        const w = this.game.inventory.weapon(ch, 'ranged');
        if (!w || w.firearm) { player.send('You need a bow for a volley.'); return false; }
        this.pay(ch, skill);
        this.volley(player, t);
        return true;
      }
      case 'evade':
        this.pay(ch, skill);
        this.effects(player).evade = ROUNDS.evade + 1; // counted down at the end of this round
        player.send('You start weaving and ducking. (Evade, 3 rounds.)');
        return true;
      case 'rebuke': {
        if (!t) return false;
        this.pay(ch, skill);
        if (this.misfired(player, skill)) return true;
        this.monsterEffects(t).rebuke = ROUNDS.rebuke;
        player.send(`You rebuke ${combat.name(t)} in the name of Praxas! (It is -10% to hit and does 2 less damage for 5 rounds.)`);
        return true;
      }
      case 'slow': {
        if (!t) return false;
        const me = this.monsterEffects(t);
        if (me.slowed && !me.slowed.rounds) { player.send(`${cap(the(t.name))} is already slowed.`); return false; }
        if (me.slowOver) { player.send(this.slowOver(t)); return false; }
        this.pay(ch, skill);
        if (this.misfired(player, skill)) return true;
        if (combat.fumbles.pct(R.monsterSave(t.level, ch.level, t.kind === 'named'))) {
          player.send(`${combat.name(t, true)} shrugs off your Slow.`);
          return true;
        }
        me.slowed = { acts: false };
        if (t.kind === 'named') me.slowed.left = R.BOSS_SLOW.rounds;
        player.send(`${combat.name(t, true)} slows to a crawl! (It acts only every other round ${t.kind === 'named' && this.fighting(t).length > 1 ? `for ${R.BOSS_SLOW.rounds} rounds` : 'for the rest of the fight'}.)`);
        return true;
      }
      case 'haste': {
        const tp = q.player;
        const here = tp && this.game.players.get(tp.character.name.toLowerCase()) === tp && tp.character.room === ch.room;
        if (!here) { player.send('They aren\'t here any more.'); return false; }
        this.pay(ch, skill);
        if (!this.misfired(player, skill)) this.hasteLands(player, tp);
        return true;
      }
      case 'hold-person':
      case 'hold-monster': {
        if (!t) return false;
        if (band > 0) { player.send(`${cap(the(t.name))} is too far away to hold. (It has to be next to you.)`); return false; }
        if (f.holdUsed) { player.send('You have already used a hold in this fight.'); return false; }
        // The undead can't be held (adventure 3, the user's pick); no Power spent.
        if (t.flags.includes('undead')) { player.send(`${cap(the(t.name))} is dead already. There's nothing to hold.`); return false; }
        const person = (combat.templates[t.template] || {}).attacks === 'weapon';
        // "cast hold" picks the hold that works: Hold Monster on a beast if you know it.
        let id = q.id;
        if (id === 'hold-person' && !person && (ch.skills || []).includes('hold-monster')) id = 'hold-monster';
        if (id === 'hold-person' && !person) { player.send(`Hold Person only works on people (foes that fight with a weapon). ${cap(the(t.name))} isn't one.`); return false; }
        const spell = SKILLS[id];
        if (!this.canPay(ch, spell)) { player.send(this.short(ch, spell)); return false; }
        this.pay(ch, spell);
        f.holdUsed = true;
        if (this.misfired(player, spell)) return true;
        if (combat.fumbles.pct(R.monsterSave(t.level, ch.level, t.kind === 'named'))) {
          player.send(`${combat.name(t, true)} shrugs off your ${spell.name}.`);
          return true;
        }
        this.monsterEffects(t).held = R.HOLD.rounds;
        t.effects.heldBy = 'hold';
        const god = GODS[ch.god] ? `You call on ${GODS[ch.god].name}, and ` : '';
        player.send(`${god}${god ? combat.name(t) : combat.name(t, true)} freezes in place! (${spell.name}: it can't move or attack for ${R.HOLD.rounds} rounds.)`);
        return true;
      }
      case 'cleanse': {
        const tp = q.player;
        const here = tp && this.game.players.get(tp.character.name.toLowerCase()) === tp && tp.character.room === ch.room;
        if (!here || !this.cleansable(tp.character)) { player.send('There\'s nothing left to cleanse.'); return false; }
        this.pay(ch, skill);
        if (!this.misfired(player, skill)) this.cleanseLands(player, tp);
        return true;
      }
      case 'ward':
      case 'sanctuary':
        if (q.player && !combat.inFight(q.player)) { player.send(`${q.player.character.name} isn't fighting any more.`); return false; }
        if (q.id === 'sanctuary') f.sanctUsed = true; // once a fight, even if it misfires
      // falls through
      case 'mage-armour':
      case 'blessing':
      case 'renewal':
      case 'endure':
        if (q.player && !this.isHere(player, q.player)) { player.send(`${q.player.character.name} isn't here any more.`); return false; }
        this.pay(ch, skill);
        if (q.player) {
          if (!this.misfired(player, skill)) this.friendLands(player, q.player, q.id);
          return true;
        }
        if (!this.misfired(player, skill)) this.applySelf(player, q.id);
        return true;
      // Long spells: start casting now, land at the end of the round.
      case 'firebolt':
      case 'frost-dart':
      case 'chain-lightning':
      case 'smite':
      case 'banish':
        if (!t) return false;
        if ((q.id === 'smite' || q.id === 'banish') && band > 1) { player.send(`${cap(the(t.name))} is too far away to ${q.id}.`); return false; }
        this.pay(ch, skill);
        this.startCasting(player, { id: q.id, target: t });
        return true;
      case 'healing-circle':
        this.pay(ch, skill);
        // Who is beside you now: the foe may be dead when it lands.
        this.startCasting(player, { id: q.id, target: null, circle: [player, ...this.friendsOf(player)] });
        return true;
      case 'skyfall':
      case 'thunderclap':
      case 'deep-frost':
      case 'mend':
        if (q.player && !this.isHere(player, q.player)) { player.send(`${q.player.character.name} isn't here any more.`); return false; }
        this.pay(ch, skill);
        if (q.id === 'skyfall') f.skyUsed = true; // once a fight, even if it's spoiled
        this.startCasting(player, { id: q.id, target: null, ...(q.player ? { player: q.player } : {}) });
        return true;
      default:
        return false;
    }
  }

  // Spell damage: no hit roll (as in the simulator); grows with level.
  // mult: the mage fix (28 November 2026) multiplies the roll, after the
  // stat bonus and before the target's armor.
  // el: 'fire', 'frost' or 'lightning' (Firebolt, Frost Dart, Chain lightning, Deep frost): double
  // against a monster weak to it, nothing against one that resists it,
  // as fire weapons (design/archive/burning-draft.md, the user's picks, 29
  // November 2026).
  spellDamage(player, m, min, max, stat, name, mult = 1, el = null) {
    const ch = player.character;
    const elMult = el ? this.combat.elementMult(m, el) : 1;
    if (elMult === 0) {
      player.send(`${cap(the(m.name))} shrugs off your ${name}.`);
      return;
    }
    const its = this.combat.templates[m.template];
    const s = R.spellAtLevel(min, max, ch.level || 1);
    let roll = this.rng.range(s.min, s.max) + (stat ? R.statBonus(effectiveStats(ch)[stat]) : 0);
    // Mage spell dice grow a little every level (the class balance).
    if (ch.className === 'mage') {
      const sm = R.mageSpellSmooth(ch.level);
      roll += sm.whole + (sm.chance > 0 && this.rng.pct(sm.chance) ? 1 : 0);
    }
    const focus = (ch.skills || []).includes('arcane-focus') ? R.ARCANE_FOCUS : 1;
    // A mage's spells do less to a monster above them, past level 50.
    const gap = ch.className === 'mage' ? R.spellGapLeft(m.level, ch.level) : 1;
    const dmg = Math.max(1, Math.floor(roll * mult * traits.share(its, 'spells') * focus * elMult * gap) - this.combat.armourOf(m));
    if (el === 'fire' && this.game.slimes) this.game.slimes.seared(m);
    m.hits -= dmg;
    this.combat.sharing.hurt(m, player, dmg);
    player.send(`Your ${name} strikes ${this.combat.name(m)}.${elMult > 1 ? ` It is weak to ${el}!` : ''}${ch.numbers ? ` (${dmg})` : ''}`);
    traits.notice(player, its, 'spells', true);
    if (m.hits <= 0) this.combat.monsterDies(m, player);
  }

  // At the end of the round: a long spell that wasn't spoiled lands.
  finishCasting(player) {
    const f = player.fight;
    if (!f) return;
    const both = [f.casting, f.casting2].filter(Boolean); // a hasted player may cast two
    f.casting = null;
    f.casting2 = null;
    for (const c of both) {
      if (!player.fight) return;
      this.landCast(player, f, c);
    }
  }

  landCast(player, f, c) {
    const name = SKILLS[c.id].name;
    if (this.misfired(player, SKILLS[c.id])) return; // the Power was spent when casting began
    if (c.id === 'healing-circle') return this.circleLands(player, c.circle);
    if (c.id === 'mend' && c.player) {
      if (!this.isHere(player, c.player)) return player.send(`${c.player.character.name} isn't here any more. Your ${name} comes to nothing.`);
      return this.friendLands(player, c.player, 'mend');
    }
    if (c.id === 'mend') {
      const healed = this.heal(player);
      player.send(`Your ${name} heals ${healed} Hit${healed === 1 ? '' : 's'}.`);
      return;
    }
    if (c.id === 'thunderclap') {
      player.send('Thunder cracks around you!');
      for (const m of [...f.foes.keys()]) if (this.combat.monsters.has(m) && m.hits > 0) this.spellDamage(player, m, 2, 6, null, name, R.MAGE_SPELL_MULT * R.THUNDERCLAP_MULT);
      return;
    }
    if (c.id === 'skyfall') { // full damage to every foe (the user's yes, 15 December 2026)
      player.send('Fire comes down on everything around you!');
      for (const m of [...f.foes.keys()]) if (this.combat.monsters.has(m) && m.hits > 0) this.spellDamage(player, m, 12, 30, 'int', name, R.MAGE_SPELL_MULT * R.SKYFALL_MULT, 'fire');
      return;
    }
    if (c.id === 'deep-frost') {
      player.send('The cold of the deep ice rolls out from you!');
      for (const m of [...f.foes.keys()]) {
        if (!this.combat.monsters.has(m) || m.hits <= 0) continue;
        const me = this.monsterEffects(m);
        me.frost = Math.max(me.frost || 0, R.DEEP_FROST.rounds + 1); // this round doesn't count
        this.spellDamage(player, m, 4, 10, null, name, R.MAGE_SPELL_MULT * R.DEEP_FROST.mult, 'frost');
      }
      return;
    }
    if (!c.target || !this.combat.monsters.has(c.target) || c.target.hits <= 0) return;
    player.send(`Your ${name} flies!`);
    if (c.id === 'firebolt') this.spellDamage(player, c.target, 3, 8, 'int', name, R.MAGE_SPELL_MULT, 'fire');
    if (c.id === 'frost-dart') this.spellDamage(player, c.target, 3, 8, 'int', name, R.MAGE_SPELL_MULT, 'frost');
    if (c.id === 'chain-lightning') {
      const others = [...f.foes.entries()].filter(([m]) => m !== c.target && this.combat.monsters.has(m) && m.hits > 0)
        .sort((a, b) => a[1] - b[1]).slice(0, R.CHAIN.others).map(([m]) => m);
      this.spellDamage(player, c.target, 5, 12, 'int', name, R.MAGE_SPELL_MULT, 'lightning');
      for (const m of others) if (this.combat.monsters.has(m)) this.spellDamage(player, m, 5, 12, 'int', name, R.MAGE_SPELL_MULT * R.CHAIN.share, 'lightning');
    }
    if (c.id === 'banish') this.spellDamage(player, c.target, 8, 18, 'spi', name, c.target.flags.includes('undead') ? R.BANISH_UNDEAD : 1);
    if (c.id === 'smite') this.spellDamage(player, c.target, 4, 10, 'spi', name, c.target.flags.includes('undead') ? R.UNDEAD_HOLY : 1);
  }

  // A hit while casting may spoil the spell (Will lowers the chance; a
  // shield raises it). The Power is spent either way.
  maybeSpoil(player) {
    const f = player.fight;
    if (!f || !f.casting || f.casting.id === 'banish') return; // nothing spoils a Banish
    const ch = player.character;
    if (this.rng.pct(R.spoilChance(effectiveStats(ch).wil, Boolean(this.game.inventory.shieldBonus(ch))))) {
      const which = f.casting2 ? 'casting2' : 'casting'; // the latest spell first
      player.send(`The blow spoils your ${SKILLS[f[which].id].name}!`);
      f[which] = null;
    }
  }

  // Haste's second turn: the spell to cast again, if the first turn cast one.
  repeats(id) {
    return REPEATS.includes(id);
  }

  // ---------- Counting down ----------

  // One round passes for a player's own effects, and for the effects on
  // monsters fighting them.
  tickRound(player) {
    const e = this.effects(player);
    for (const k of ['bless', 'armour', 'inspire', 'stance', 'evade', 'kindle', 'endure', 'haste', 'forge', 'wall']) {
      if (!(e[k] > 0)) continue;
      e[k]--;
      // Mage Armour warns 3 rounds before it ends, and both lines are
      // yellow (the user's picks, 28 November 2026).
      if (k === 'armour' && e[k] === ARMOUR_WARNING) player.send(`{yellow}Your Mage Armour flickers. (${ARMOUR_WARNING} rounds left.){/}`);
      else if (k === 'armour' && e[k] === 0) player.send('{yellow}Your Mage Armour flickers and dies.{/}');
      else if (e[k] === 0) player.send(`(${WEARS_OFF[k]})`);
    }
    if (e.renew) this.renew(player);
    if (e.guard && --e.guard.rounds <= 0) {
      const { by } = e.guard;
      e.guard = null;
      player.send(`(${by.character.name} is no longer guarding you.)`);
      by.send(`(You are no longer guarding ${player.character.name}.)`);
    }
    if (player.fight && player.fight.sanct && --player.fight.sanct.rounds <= 0) {
      player.fight.sanct = null;
      player.send('(The sanctuary fades.)');
    }
    if (player.fight) {
      for (const m of [...player.fight.foes.keys()]) {
        if (m.effects && m.effects.verdict && m.effects.verdict.by === player && --m.effects.verdict.rounds <= 0) m.effects.verdict = null;
        if (m.target !== player) continue;
        if (m.challenge && m.challenge.by === player && --m.challenge.rounds <= 0) this.challengeEnds(player, m);
        if (!m.effects) continue;
        for (const k of ['trick', 'rebuke', 'frost', 'pinned', 'sunder']) if (m.effects[k] > 0) m.effects[k]--;
        if (m.effects.held > 0 && --m.effects.held === 0 && this.combat.monsters.has(m)) player.send(`${this.combat.name(m, true)} breaks free of the ${m.effects.heldBy || 'hold'}.`);
        if (m.effects.slowed && m.effects.slowed.rounds && --m.effects.slowed.rounds <= 0) { // a Hamstring
          m.effects.slowed = null;
          if (this.combat.monsters.has(m)) player.send(`${this.combat.name(m, true)} finds its feet again.`);
        }
        // A boss with two or more people on it shakes off Slow; for one, the count waits.
        if (m.effects.slowed && m.effects.slowed.left && this.fighting(m).length > 1 && --m.effects.slowed.left <= 0) {
          m.effects.slowed = null;
          m.effects.slowOver = true;
          if (this.combat.monsters.has(m)) for (const p of this.fighting(m)) p.send(`${this.combat.name(m, true)} shakes off the Slow.`);
        }
        if (m.effects.mark && m.effects.mark.by === player && --m.effects.mark.rounds <= 0) m.effects.mark = null;
      }
    }
  }
}

const ARMOUR_WARNING = 3; // rounds left when Mage Armour flickers

const WEARS_OFF = {
  bless: 'Your blessing fades.',
  inspire: 'Your Divine Inspiration fades.',
  stance: 'You ease out of your iron stance.',
  evade: 'You stop evading.',
  kindle: 'The flames on your weapon die down.',
  endure: 'Ilomadar\'s patience leaves you.',
  haste: 'You come back up to speed.',
  wall: 'The shield wall breaks up.',
  forge: 'The forge fire around you dies down.',
};

module.exports = { Skills, ROUNDS, SELF_ONLY_IN_FIGHT: IN_FIGHT, ONCE_A_FIGHT: ONCE, FRIEND_SPELLS: ON_FRIENDS };
