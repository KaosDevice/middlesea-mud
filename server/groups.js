// Talking to people elsewhere (tell, reply, group talk, chat), ignoring
// somebody, groups of players, and following one of your group
// (design/archive/groups-draft.md, approved 23 December 2026).
//
// Groups live in memory only: a restart ends them. A group changes who
// "enter" takes into a dungeon or the lighthouse, and nothing about
// experience, coins, loot or fights. Nothing said here is saved or shown to
// GMs. Who you ignore and "chat off" are saved with the character.
const { pools } = require('./characters');
const { wayWord } = require('./areas');

const MOST = 10; // Kethis's lair takes ten
const INVITE_MS = 2 * 60 * 1000;
const LOST_MS = 10 * 60 * 1000; // a dropped connection keeps its place this long
const MAX_TEXT = 300;
const BURST = 5; // messages...
const BURST_MS = 10 * 1000; // ...in this long
const MAX_IGNORED = 50;

// What a player typed, made safe to show: no color codes or control
// characters, single spaces, not too long.
const clean = (text) => String(text || '').replace(/[{}]/g, '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
const key = (name) => String(name || '').trim().toLowerCase();
const nameOf = (p) => p.character.name;
const keyOf = (p) => key(nameOf(p));

class Groups {
  constructor(game) {
    this.game = game;
    this.groups = new Set(); // { leader: key, members: [{ key, name, lostAt }] }, in the order they joined
    this.invites = new Map(); // who is asked (key) -> { from: key, name, until }
  }

  now() { return this.game.clock().getTime(); }

  // ---------- Finding people ----------

  // Somebody playing, by their whole name. An invisible GM isn't there,
  // except to other GMs.
  find(player, word) {
    const p = this.game.players.get(key(word));
    if (!p || (p !== player && this.game.invisible(p) && !player.account.gm)) return null;
    return p;
  }

  missing(player, word) {
    return player.send(`Nobody called "${clean(word)}" is playing just now.`);
  }

  // The name others see on a message.
  shownName(p) {
    return this.game.invisible(p) ? 'A GM' : nameOf(p);
  }

  // Has p chosen not to hear from player? Nobody can ignore a GM.
  ignoring(p, player) {
    return !player.account.gm && (p.character.ignoring || []).includes(keyOf(player));
  }

  // At most a few messages in a few seconds. Says so, and returns true.
  tooFast(player) {
    const now = this.now();
    player.sentAt = (player.sentAt || []).filter((t) => now - t < BURST_MS);
    if (player.sentAt.length >= BURST) {
      player.send('You\'re sending messages too fast. Wait a few seconds.');
      return true;
    }
    player.sentAt.push(now);
    return false;
  }

  // ---------- tell and reply ----------

  tell(player, rest) {
    const [, who, words] = /^(\S*)\s*([\s\S]*)$/.exec(String(rest || ''));
    if (!who) return player.send('Tell whom? Type "tell <name> <words>".');
    const p = this.find(player, who);
    if (!p) return this.missing(player, who);
    return this.sendTell(player, p, words);
  }

  reply(player, rest) {
    if (!player.replyTo) return player.send('Nobody has sent you a tell yet.');
    // Straight from the world's list: an invisible GM who wrote to you can
    // be answered.
    const p = this.game.players.get(player.replyTo.key);
    if (!p) return player.send(`${player.replyTo.name} isn't playing just now.`);
    return this.sendTell(player, p, rest, player.replyTo.name);
  }

  sendTell(player, p, words, shown = null) {
    if (p === player) return player.send('You mutter to yourself.');
    const text = clean(words);
    const name = shown === 'A GM' ? 'the GM' : shown || nameOf(p);
    if (!text) return player.send(`Tell ${name} what?`);
    if (this.tooFast(player)) return undefined;
    player.send(`{tell}You tell ${name}, "${text}"{/}`);
    if (this.ignoring(p, player)) return undefined; // the sender isn't told
    p.replyTo = { key: keyOf(player), name: this.shownName(player) };
    return p.send(`{tell}${this.shownName(player)} tells you, "${text}"{/}`);
  }

  // ---------- chat ----------

  chat(player, rest) {
    const ch = player.character;
    const word = key(rest);
    if (word === 'on' || word === 'off') {
      ch.chatOff = word === 'off';
      this.game.save(player);
      return player.send(ch.chatOff ? 'Chat is off. You won\'t see it until you type "chat on".' : 'Chat is on.');
    }
    if (!word) return player.send(`Chat is ${ch.chatOff ? 'off' : 'on'}. "chat <words>" talks to everybody playing. "chat ${ch.chatOff ? 'on' : 'off'}" turns it ${ch.chatOff ? 'on' : 'off'} for you.`);
    if (ch.chatOff) return player.send('Your chat is off. Type "chat on" first.');
    const text = clean(rest);
    if (!text) return player.send('Chat what?');
    if (this.tooFast(player)) return undefined;
    for (const p of this.game.players.values()) {
      if (p.character.chatOff || this.ignoring(p, player)) continue;
      p.send(`{chat}[Chat] ${this.shownName(player)}: "${text}"{/}`);
    }
    return undefined;
  }

  // ---------- ignore ----------

  ignore(player, rest) {
    const ch = player.character;
    const list = ch.ignoring || [];
    const word = key(rest);
    const { accounts } = this.game;
    const shown = (k) => k.charAt(0).toUpperCase() + k.slice(1);
    if (!word) {
      return player.send(list.length ? `You are ignoring: ${list.map(shown).join(', ')}. "ignore <name>" again stops ignoring them.` : 'You aren\'t ignoring anybody. "ignore <name>" stops their tells, chat and invitations.');
    }
    if (word === keyOf(player)) return player.send('You can\'t ignore yourself.');
    if (list.includes(word)) {
      ch.ignoring = list.filter((k) => k !== word);
      this.game.save(player);
      return player.send(`You are no longer ignoring ${shown(word)}.`);
    }
    const owner = accounts.characterOwner.get(word);
    if (!owner) return player.send(`There's no character called "${clean(rest)}".`);
    const account = accounts.load(owner);
    if (account && account.gm) return player.send('You can\'t ignore a GM.');
    if (list.length >= MAX_IGNORED) return player.send(`You can ignore up to ${MAX_IGNORED} people.`);
    ch.ignoring = [...list, word];
    this.game.save(player);
    const invite = this.invites.get(keyOf(player));
    if (invite && invite.from === word) this.invites.delete(keyOf(player));
    return player.send(`You are ignoring ${shown(word)}: no tells, chat or invitations from them. They aren't told. Type "ignore ${shown(word)}" again to stop.`);
  }

  // ---------- Groups ----------

  of(player) {
    const k = keyOf(player);
    for (const g of this.groups) if (g.members.some((m) => m.key === k)) return g;
    return null;
  }

  together(a, b) {
    const g = this.of(a);
    return Boolean(g && g === this.of(b));
  }

  // Does p go in with player, when player opens a dungeon or the
  // lighthouse? Your group if you have one; otherwise anybody there.
  goesWith(player, p) {
    return !this.of(player) || this.together(player, p);
  }

  online(g) {
    return g.members.map((m) => this.game.players.get(m.key)).filter(Boolean);
  }

  toGroup(g, text, except = null) {
    for (const p of this.online(g)) if (p !== except) p.send(`{group}[Group] ${text}{/}`);
  }

  // "group ...": every form of it.
  command(player, rest) {
    const [, first, more] = /^(\S*)\s*([\s\S]*)$/.exec(String(rest || ''));
    switch (first.toLowerCase()) {
      case '': return this.show(player);
      case 'yes':
      case 'accept': return this.answer(player, true);
      case 'no':
      case 'decline': return this.answer(player, false);
      case 'leave': return this.leave(player);
      case 'say': return this.say(player, more);
      case 'remove': return this.removeOther(player, more);
      case 'leader': return this.hand(player, more);
      case 'invite': return this.invite(player, more);
      default:
        if (more) return player.send('To talk to your group, type "group say <words>" or "gt <words>". To ask somebody in, type "group <name>".');
        return this.invite(player, first);
    }
  }

  say(player, words) {
    const g = this.of(player);
    if (!g) return player.send('You aren\'t in a group.');
    const text = clean(words);
    if (!text) return player.send('Say what to your group?');
    if (this.tooFast(player)) return undefined;
    return this.toGroup(g, `${nameOf(player)}: "${text}"`);
  }

  // The grey zone is played alone.
  inZone(player) {
    return this.game.zone.inZone(player.character.room);
  }

  // An invitation still open, or null.
  invitation(player) {
    const k = keyOf(player);
    const invite = this.invites.get(k);
    if (invite && this.now() >= invite.until) { this.invites.delete(k); return null; }
    return invite || null;
  }

  invite(player, word) {
    if (!word) return player.send('Ask whom? Type "group <name>".');
    if (this.inZone(player)) return player.send('You can\'t be in a group yet. Groups start once you\'re out in the city.');
    if (this.game.invisible(player)) return player.send('GM: you can\'t be in a group while you\'re invisible.');
    const p = this.find(player, word);
    if (!p || this.game.invisible(p)) return this.missing(player, word);
    if (p === player) return player.send('You can\'t ask yourself.');
    const g = this.of(player);
    if (this.together(player, p)) return player.send(`${nameOf(p)} is already in your group.`);
    if (g && g.members.length >= MOST) return player.send(`Your group is full. It takes up to ${MOST}.`);
    if (this.inZone(p)) return player.send(`${nameOf(p)} is new here, and can't be in a group yet.`);
    if (this.of(p)) return player.send(`${nameOf(p)} is already in a group.`);
    if (this.tooFast(player)) return undefined;
    const asked = `You ask ${nameOf(p)} to join your group.`;
    if (this.ignoring(p, player)) return player.send(asked); // the sender isn't told
    const open = this.invitation(p);
    if (open && open.from !== keyOf(player)) return player.send(`${nameOf(p)} has another invitation to answer first.`);
    this.invites.set(keyOf(p), { from: keyOf(player), name: nameOf(player), until: this.now() + INVITE_MS });
    player.send(asked);
    p.send(`{group}${nameOf(player)} asks you to join their group. Type "group yes" or "group no".{/}`);
    return this.game.sendStatus(p);
  }

  answer(player, yes) {
    const invite = this.invitation(player);
    if (!invite) return player.send('Nobody has asked you to join a group, or it was too long ago.');
    this.invites.delete(keyOf(player));
    const from = this.game.players.get(invite.from);
    if (!yes) {
      if (from) from.send(`${nameOf(player)} says no to joining your group.`);
      return player.send(`You say no to ${invite.name}.`);
    }
    if (this.game.invisible(player)) return player.send('GM: you can\'t be in a group while you\'re invisible.');
    if (this.of(player)) return player.send('You\'re already in a group. Type "leave" first.');
    if (this.inZone(player)) return player.send('You can\'t be in a group yet.');
    if (!from || this.inZone(from) || this.game.invisible(from)) return player.send(`${invite.name} can't be in a group just now.`);
    let g = this.of(from);
    if (g && g.members.length >= MOST) return player.send('That group is full now.');
    if (!g) {
      g = { leader: keyOf(from), members: [this.member(from)] };
      this.groups.add(g);
    }
    g.members.push(this.member(player));
    this.toGroup(g, `${nameOf(player)} joins the group.`, player);
    player.send(`{group}You join ${invite.name}'s group. "group" shows who's in it, "gt <words>" talks to them, and "leave" leaves it.{/}`);
    return this.refresh();
  }

  member(p) {
    return { key: keyOf(p), name: nameOf(p), lostAt: null };
  }

  // Take one out. The group ends when only one is left; a leader's place
  // goes to whoever joined next, one who is playing if there is one.
  drop(g, k) {
    g.members = g.members.filter((m) => m.key !== k);
    const gone = this.game.players.get(k);
    if (gone) { gone.following = null; this.game.sendStatus(gone); }
    for (const p of this.online(g)) if (p.following === k) this.stopFollowing(p);
    if (g.members.length < 2) {
      this.toGroup(g, 'Nobody else is left, so the group ends.');
      this.groups.delete(g);
      for (const p of this.online(g)) {
        if (p.following) this.stopFollowing(p);
        this.game.sendStatus(p);
      }
      return;
    }
    if (g.leader === k) {
      const next = g.members.find((m) => this.game.players.has(m.key)) || g.members[0];
      g.leader = next.key;
      this.toGroup(g, `${next.name} leads the group now.`);
    }
    this.refresh();
  }

  // "leave" (the user's addition) and "group leave".
  leave(player) {
    const g = this.of(player);
    if (!g) return player.send('You aren\'t in a group.');
    const { exits } = this.game.rooms[player.character.room];
    player.send(`You leave the group.${exits.out ? ' (To go outside, type "out".)' : ''}`);
    this.toGroup(g, `${nameOf(player)} leaves the group.`, player);
    return this.drop(g, keyOf(player));
  }

  // One of the player's group, by name, for the leader's commands.
  pick(player, word, what) {
    const g = this.of(player);
    if (!g) { player.send('You aren\'t in a group.'); return null; }
    if (g.leader !== keyOf(player)) { player.send(`Only the leader can ${what}.`); return null; }
    const m = g.members.find((x) => x.key === key(word));
    if (!m) { player.send(word ? `Nobody called "${clean(word)}" is in your group.` : 'Whom? Give a name.'); return null; }
    return { g, m };
  }

  removeOther(player, word) {
    const found = this.pick(player, word, 'take somebody out of the group');
    if (!found) return undefined;
    const { g, m } = found;
    if (m.key === keyOf(player)) return this.leave(player);
    const p = this.game.players.get(m.key);
    if (p) p.send(`${nameOf(player)} takes you out of the group.`);
    this.toGroup(g, `${m.name} is out of the group.`, p);
    return this.drop(g, m.key);
  }

  hand(player, word) {
    const found = this.pick(player, word, 'choose a new leader');
    if (!found) return undefined;
    const { g, m } = found;
    if (m.key === keyOf(player)) return player.send('You lead the group already.');
    if (!this.game.players.has(m.key)) return player.send(`${m.name} isn't playing just now.`);
    g.leader = m.key;
    this.toGroup(g, `${m.name} leads the group now.`);
    return this.refresh();
  }

  // Who's in the group, for "group" and the page's Group box.
  rows(player, g) {
    return g.members.map((m) => {
      const p = this.game.players.get(m.key);
      const row = { name: m.name, you: m.key === keyOf(player), leader: m.key === g.leader };
      if (!p) return { ...row, lost: true };
      const ch = p.character;
      const room = this.game.rooms[ch.room];
      return {
        ...row,
        level: ch.level || 1,
        className: ch.className || null,
        hits: ch.hits,
        maxHits: pools(ch).hits,
        room: room ? room.name : '',
        here: ch.room === player.character.room,
      };
    });
  }

  show(player) {
    const g = this.of(player);
    if (!g) {
      const invite = this.invitation(player);
      return player.send(invite ? `You aren't in a group. ${invite.name} has asked you to join theirs: type "group yes" or "group no".` : 'You aren\'t in a group. Type "group <name>" to ask somebody to join you.');
    }
    const rows = this.rows(player, g).map((r) => [
      `${r.you ? 'You' : r.name}${r.leader ? ' (leader)' : ''}`,
      r.lost ? 'lost their connection' : `level ${r.level}${r.className ? ` ${r.className}` : ''}`,
      r.lost ? '' : `Hits ${r.hits}/${r.maxHits}`,
      r.lost ? '' : r.room,
    ]);
    const wide = [0, 1, 2].map((i) => Math.max(...rows.map((r) => r[i].length)));
    const lines = rows.map((r) => `  ${r[0].padEnd(wide[0])}  ${r[1].padEnd(wide[1])}  ${r[2].padEnd(wide[2])}  ${r[3]}`.trimEnd());
    return player.send([`Your group (${rows.length}):`, ...lines].join('\n'));
  }

  // The status data's part: only there when there's something to show.
  status(player) {
    const g = this.of(player);
    const invite = g ? null : this.invitation(player);
    return {
      ...(g ? { group: this.rows(player, g) } : {}),
      ...(invite ? { groupInvite: invite.name } : {}),
    };
  }

  // Send the Group box to anybody whose box has changed.
  refresh() {
    for (const g of this.groups) {
      for (const p of this.online(g)) {
        if (!p.status) continue;
        const now = JSON.stringify(this.rows(p, g));
        if (now === p.groupBox) continue;
        p.groupBox = now;
        this.game.sendStatus(p);
      }
    }
  }

  // ---------- Coming and going ----------

  // Left the world. A dropped connection keeps its place for a while;
  // "quit" gives it up.
  gone(player, quit) {
    if (quit) this.invites.delete(keyOf(player));
    const g = this.of(player);
    if (!g) return;
    if (quit) {
      this.toGroup(g, `${nameOf(player)} stops playing and leaves the group.`, player);
      this.drop(g, keyOf(player));
      return;
    }
    g.members.find((m) => m.key === keyOf(player)).lostAt = this.now();
    this.toGroup(g, `${nameOf(player)} has lost their connection.`, player);
    this.refresh();
  }

  back(player) {
    const g = this.of(player);
    if (!g) return;
    const m = g.members.find((x) => x.key === keyOf(player));
    if (m.lostAt === null) return; // logged in again over the old connection
    m.lostAt = null;
    this.toGroup(g, `${nameOf(player)} is back.`, player);
    this.refresh();
  }

  // Once a second: places given up, people back in the grey zone,
  // invitations run out, followers left behind, and the Group boxes.
  tick() {
    const now = this.now();
    for (const [k, invite] of [...this.invites]) {
      if (now < invite.until) continue;
      this.invites.delete(k);
      const p = this.game.players.get(k);
      if (p) this.game.sendStatus(p); // takes the Yes and No buttons away
    }
    for (const g of [...this.groups]) {
      for (const m of [...g.members]) {
        if (!this.groups.has(g)) break;
        const p = this.game.players.get(m.key);
        if (p ? this.inZone(p) : m.lostAt !== null && now - m.lostAt >= LOST_MS) {
          this.toGroup(g, `${m.name} is out of the group.`);
          this.drop(g, m.key);
        }
      }
    }
    for (const p of this.game.players.values()) if (p.following) this.checkFollowing(p);
    this.refresh();
  }

  // ---------- Following ----------

  follow(player, word) {
    const w = key(word);
    if (!w) {
      if (!player.following) return player.send('You aren\'t following anybody. Type "follow <name>" to follow one of your group.');
      return this.stopFollowing(player);
    }
    const p = this.game.players.get(w);
    if (p === player) return player.send('You can\'t follow yourself.');
    if (!p || p.character.room !== player.character.room || this.game.unseen(p)) return player.send(`You don't see "${clean(word)}" here.`);
    if (!this.together(player, p)) return player.send(`You can only follow somebody in your group. Type "group ${nameOf(p)}" to ask them in.`);
    if (this.game.combat.inFight(player) || this.game.combat.inFight(p)) return player.send('Not in the middle of a fight!');
    if (player.following === w) return player.send(`You're already following ${nameOf(p)}.`);
    player.following = w;
    p.send(`${nameOf(player)} starts following you.`);
    return player.send(`You start following ${nameOf(p)}. Type "follow" to stop.`);
  }

  stopFollowing(player, why = null) {
    const p = this.game.players.get(player.following);
    const name = p ? nameOf(p) : player.following.charAt(0).toUpperCase() + player.following.slice(1);
    player.following = null;
    player.send(why ? `${why(name)} You stop following.` : `You stop following ${name}.`);
  }

  // Still possible to follow? A fight stops it, and so does losing sight.
  checkFollowing(player) {
    const p = this.game.players.get(player.following);
    if (!p || p.character.room !== player.character.room || this.game.unseen(p)) {
      this.stopFollowing(player, (name) => `You've lost sight of ${name}.`);
      return false;
    }
    if (this.game.combat.inFight(player) || this.game.combat.inFight(p)) {
      this.stopFollowing(player, () => 'There\'s a fight.');
      return false;
    }
    return true;
  }

  // Somebody walked from one room to another (game.move). Whoever follows
  // them takes the same step, as if they'd typed it.
  walked(player, from, dir, led) {
    if (player.following && !led) this.stopFollowing(player);
    const k = keyOf(player);
    for (const p of this.game.inRoom(from, player)) {
      if (p.following !== k) continue;
      if (this.game.combat.inFight(p)) { this.stopFollowing(p, () => 'There\'s a fight.'); continue; }
      if (this.game.conditions.frozen(p.character)) p.send('You can\'t move! You\'re paralyzed.');
      else {
        p.send(`You follow ${nameOf(player)} ${wayWord(dir)}.`);
        this.game.move(p, dir, '', true);
      }
      if (p.following) {
        const lead = this.game.players.get(p.following);
        if (!lead || lead.character.room !== p.character.room) this.stopFollowing(p, (name) => `You can't keep up with ${name}.`);
      }
      this.game.prompt(p);
    }
  }
}

module.exports = { Groups, clean, MOST, INVITE_MS, LOST_MS, MAX_TEXT, BURST };
