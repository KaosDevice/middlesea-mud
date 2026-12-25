// Call back, the priests' level 95 spell (design/archive/classes-to-100-draft.md;
// changed and approved in design/archive/last-door-draft.md, 15 December 2026).
//
// - "cast call back <name>": a player who died in the last 10 minutes is
//   asked to come back. If they type "return", they stand where they fell,
//   with at least half their Hits and no experience penalty. The priest has
//   to be standing there too, and stay until they answer.
// - "cast call back" or "cast call back me": the priest's own corpses come
//   to them. This shares its hour with "recover".
//
// Once an hour, out of a fight. The Power is paid when it's cast; the hour
// only starts when somebody (or a corpse) has come back.
const { pools } = require('./characters');
const { SKILLS } = require('./class-data');
const { RECOVER_EVERY_MS } = require('./death');

const DIED_WITHIN_MS = 10 * 60 * 1000;
const ANSWER_MS = 60 * 1000; // how long the dead have to answer
const SELF_WORDS = ['', 'me', 'self', 'myself'];

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const wait = (ms) => { const n = Math.max(1, Math.ceil(ms / 60000)); return `${n} minute${n === 1 ? '' : 's'}`; };

class CallBack {
  constructor(game) {
    this.game = game;
  }

  now() {
    return this.game.clock().getTime();
  }

  // Is this offer still good? The caster must be standing where they fell.
  open(offer) {
    return Boolean(offer) && this.now() < offer.until
      && this.game.players.get(offer.by.character.name.toLowerCase()) === offer.by
      && offer.by.character.room === offer.room && !this.game.combat.inFight(offer.by);
  }

  cast(player, word) {
    const ch = player.character;
    const { game } = this;
    const { skills } = game;
    const skill = SKILLS['call-back'];
    const w = String(word || '').trim().toLowerCase();
    const own = SELF_WORDS.includes(w) || w === ch.name.toLowerCase();
    if (game.combat.inFight(player)) return player.send('Call back is for after the fight.');
    const since = this.now() - (ch.calledBackAt || 0);
    if (since < RECOVER_EVERY_MS) return player.send(`You can only call back once an hour. Try again in ${wait(RECOVER_EVERY_MS - since)}.`);
    return own ? this.ownCorpse(player, skill, skills, w) : this.friend(player, skill, skills, w, word);
  }

  ownCorpse(player, skill, skills, w) {
    const ch = player.character;
    const { game } = this;
    const corpses = ch.corpses || [];
    if (!corpses.length) return player.send(w ? 'You have no corpse to call.' : 'Call back whom? ("cast call back <name>")');
    if (corpses.every((c) => c.room === ch.room)) return player.send('Your corpse is already here.');
    const since = this.now() - (ch.recoveredAt || 0);
    if (since < RECOVER_EVERY_MS) return player.send(`You recovered your corpse less than an hour ago. Try again in ${wait(RECOVER_EVERY_MS - since)}.`);
    if (!skills.canPay(ch, skill)) return player.send(skills.short(ch, skill));
    skills.pay(ch, skill);
    if (!skills.misfired(player, skill)) {
      for (const c of corpses) {
        if (c.room === ch.room) continue;
        game.toRoom(c.room, `${cap(c.name)} fades away.`, player);
        c.room = ch.room;
      }
      ch.calledBackAt = ch.recoveredAt = this.now();
      player.send('You call, and your own corpse lies at your feet. ("loot" it.)');
      game.toRoom(ch.room, `${cap(corpses[0].name)} appears.`, player);
    }
    game.sendStatus(player);
    return game.save(player);
  }

  friend(player, skill, skills, w, word) {
    const ch = player.character;
    const { game } = this;
    const friend = game.players.get(w);
    if (!friend || game.invisible(friend)) return player.send(`Nobody called "${word}" is in the world.`);
    const fch = friend.character;
    const died = fch.lastDeath;
    if (!died || this.now() - died.at >= DIED_WITHIN_MS) return player.send(`${fch.name} hasn't died in the last 10 minutes.`);
    if (died.room !== ch.room) return player.send(`You have to stand where ${fch.name} fell.`);
    if (!game.dungeons.mayBeIn(friend, ch.room)) return player.send(`${fch.name} isn't one of those who came in with you.`);
    if (game.combat.inFight(friend)) return player.send(`${fch.name} is in a fight, and can't hear you.`);
    if (this.open(player.calling)) return player.send(`You are still waiting for ${player.calling.to.character.name} to answer.`);
    if (this.open(friend.called)) return player.send(`${friend.called.by.character.name} is already calling ${fch.name}.`);
    if (!skills.canPay(ch, skill)) return player.send(skills.short(ch, skill));
    skills.pay(ch, skill);
    if (!skills.misfired(player, skill)) {
      player.calling = friend.called = { by: player, to: friend, room: ch.room, until: this.now() + ANSWER_MS };
      player.send(`You call ${fch.name} back. (They have a minute to answer. Stay here until they do.)`);
      game.toRoom(ch.room, `${ch.name} kneels, and calls ${fch.name} back.`, player);
      friend.send(`${ch.name} is calling you back to where you fell. Type "return" within a minute to go: you'll have half your Hits, and full experience again.`);
    }
    game.sendStatus(player);
    return game.save(player);
  }

  // "return": the dead answer.
  answer(player) {
    const ch = player.character;
    const { game } = this;
    const offer = player.called;
    if (!offer) return player.send('Nobody is calling you back.');
    if (!this.open(offer)) {
      player.called = null;
      if (offer.by.calling === offer) offer.by.calling = null;
      return player.send(`${offer.by.character.name} has stopped calling.`);
    }
    if (!game.dungeons.mayBeIn(player, offer.room)) return player.send('You can\'t get back in there now.');
    if (game.combat.inFight(player)) return player.send('You\'re fighting! Use "flee" to get away first.');
    const { by } = offer;
    player.called = by.calling = null;
    by.character.calledBackAt = this.now();
    ch.hits = Math.max(ch.hits, Math.ceil(pools(ch).hits / 2));
    delete ch.penaltyUntil;
    delete ch.lastDeath;
    game.stealth.reveal(player, 'You step out of hiding.');
    player.send(`You follow ${by.character.name}'s voice back to where you fell.`);
    game.moveTo(player, null, `${ch.name} is gone between one breath and the next.`, offer.room, `${ch.name} sits up, alive.`);
    game.sendStatus(player);
    game.save(by);
    return game.save(player);
  }
}

module.exports = { CallBack, DIED_WITHIN_MS, ANSWER_MS };
