// Quests (build step 8, half A): quest givers, "talk", "accept",
// "journal", "abandon", the steps of a quest (kill, bring, go, talk, and
// tasks solved the grey zone's ways), handing in and rewards, and daily
// patrols that come back 24 real hours after you hand them in.
//
// The people and quests are in quest-script.js. A character's quests are
// saved as character.quests:
//   { active: { id: { step, n } }, done: { id: ISO time of hand-in } }
// step is the index of the step you're on (steps.length = go back to the
// giver); n counts kills for a kill step; shut: { way: time }, when a way
// past a task's foe last failed (design/archive/quest-risk-draft.md). The newer kinds
// of step (work, trail, persuade) are in story-tasks.js.
const R = require('./combat-rules');
const { readable } = require('./npcs');
const { formatMoney } = require('./items');
const DEFAULT_SCRIPT = require('./quest-script');

const { GROUPS } = require('./standing');
const { ancestryBonus } = require('./stealth');
const { ALWAYS } = require('./rng');
const { Work } = require('./work');
const { StoryTasks, problems, KINDS } = require('./story-tasks');

const DAILY_MS = 24 * 60 * 60 * 1000;
const APPROACHES = ['fight', 'sneak', 'talk', 'pray', 'study'];
// The ways that can fail while the task's foe is there: the stat each uses,
// its name in the odds, and what you read when it fails.
const SHUT_MS = 10 * 60 * 1000; // as long as an area takes to refill
const RISKY = {
  sneak: { stat: 'dex', word: 'Sneaking', failed: (foe) => `You're nearly past when ${foe} looks around.` },
  talk: { stat: 'wil', word: 'Talking', failed: (foe, Foe) => `${Foe} has heard enough.` },
  pray: { stat: 'spi', word: 'Praying', failed: (foe) => `You pray. When you look up, ${foe} is coming at you.` },
  study: { stat: 'int', word: 'Reading', failed: (foe) => `You're still reading when ${foe} sees you.` },
};
const oddsWord = (pct) => (pct >= 80 ? 'easy' : pct >= 60 ? 'fair' : pct >= 40 ? 'risky' : 'hard');

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Problems in a quest script, checked against the loaded world. Returns a
// list of messages (empty when all is well).
function validate(script, world) {
  const errors = [];
  const rooms = (world && world.rooms) || {};
  const monsters = (world && world.monsters) || {};
  const items = (world && world.items) || {};
  for (const [id, p] of Object.entries(script.people || {})) {
    if (!p.name || !Array.isArray(p.keywords) || !p.keywords.length) errors.push(`Person "${id}" needs a name and keywords.`);
    if (!rooms[p.room]) errors.push(`Person "${id}" stands in "${p.room}", which isn't a room.`);
    if (p.onlyFor && !(script.quests || {})[p.onlyFor]) errors.push(`Person "${id}" is only there for quest "${p.onlyFor}", which doesn't exist.`);
    if (p.goneOnceDead && !(monsters[p.goneOnceDead] || {}).lair) errors.push(`Person "${id}" leaves once "${p.goneOnceDead}" is dead, which isn't a dungeon's monster.`);
    if ((p.onlySteps || p.fromStep) && !p.onlyFor) errors.push(`Person "${id}" has "onlySteps" or "fromStep" without "onlyFor".`);
    if (p.answers && !(script.quests || {})[p.answers]) errors.push(`Person "${id}" answers for quest "${p.answers}", which doesn't exist.`);
    if (p.keeper && !(rooms[p.room] || {}).shop) errors.push(`Person "${id}" is a keeper, but "${p.room}" isn't a shop.`);
    if (p.onlyAfter && !(script.quests || {})[p.onlyAfter]) errors.push(`Person "${id}" is only there after quest "${p.onlyAfter}", which doesn't exist.`);
    if (p.notAfter && !(script.quests || {})[p.notAfter]) errors.push(`Person "${id}" leaves after quest "${p.notAfter}", which doesn't exist.`);
    if (p.movesTo && (!rooms[p.movesTo.room] || !(script.quests || {})[p.movesTo.quest])) errors.push(`Person "${id}": "movesTo" needs a room and a quest that exist.`);
    for (const f of ['hereDone', 'doneGreet', 'doneDescription', 'doneNothing', 'onceAfter']) {
      if (p[f] && (!p[f].text || !(script.quests || {})[p[f].quest])) errors.push(`Person "${id}": "${f}" needs text and a quest that exists.`);
    }
  }
  for (const [id, q] of Object.entries(script.quests || {})) {
    const where = `Quest "${id}"`;
    if (!script.people[q.giver]) errors.push(`${where}: no person "${q.giver}" to give it.`);
    if (!q.title || !q.offer) errors.push(`${where} needs a title and an offer.`);
    if (!Array.isArray(q.steps) || !q.steps.length) { errors.push(`${where} has no steps.`); continue; }
    q.steps.forEach((s, i) => {
      const at = `${where}, step ${i + 1}`;
      if (!s.journal) errors.push(`${at} needs a journal line.`);
      if (s.type === 'kill') {
        if (!monsters[s.monster]) errors.push(`${at}: no monster "${s.monster}".`);
        if (!(s.count >= 1)) errors.push(`${at}: count must be 1 or more.`);
      } else if (s.type === 'bring') {
        if (!items[s.item]) errors.push(`${at}: no item "${s.item}".`);
        if (!(s.count >= 1)) errors.push(`${at}: count must be 1 or more.`);
      } else if (s.type === 'go') {
        if (!rooms[s.room]) errors.push(`${at}: no room "${s.room}".`);
      } else if (s.type === 'talk') {
        if (!script.people[s.person]) errors.push(`${at}: no person "${s.person}".`);
      } else if (s.type === 'task') {
        if (!rooms[s.room]) errors.push(`${at}: no room "${s.room}".`);
        const ways = APPROACHES.filter((a) => s[a]);
        if (!ways.length) errors.push(`${at}: a task needs at least one way to solve it.`);
        if (s.fight && !monsters[s.fight.monster]) errors.push(`${at}: no monster "${s.fight.monster}" to fight.`);
        if (s.study && !(Array.isArray(s.study.read) && s.study.read.length && s.study.text)) errors.push(`${at}: study needs read words and text.`);
      } else if (KINDS.includes(s.type)) errors.push(...problems(s, { rooms, people: script.people }).map((e) => `${at}: ${e}`));
      else errors.push(`${at}: unknown step type "${s.type}".`);
    });
    if (q.friends && !GROUPS[q.friends]) errors.push(`${where}: "friends" must be a group in standing.js.`);
    for (const it of (q.reward && q.reward.items) || []) if (!items[it]) errors.push(`${where}: no reward item "${it}".`);
  }
  return errors;
}

class Quests {
  // luck: the dice for the ways that can fail, apart from the fight's dice.
  constructor(game, script = DEFAULT_SCRIPT, luck = ALWAYS) {
    this.game = game;
    this.luck = luck;
    this.script = script;
    this.work = new Work(this); // who has work near your level (design/archive/journal-draft.md)
    this.tasks = new StoryTasks(this); // steps of the newer kinds (design/archive/story-tasks-draft.md)
  }

  // Tests use their own practice quests.
  setScript(script) {
    this.script = script;
  }

  state(ch) {
    if (!ch.quests || typeof ch.quests !== 'object') ch.quests = {};
    if (!ch.quests.active || typeof ch.quests.active !== 'object') ch.quests.active = {};
    if (!ch.quests.done || typeof ch.quests.done !== 'object') ch.quests.done = {};
    return ch.quests;
  }

  now() {
    return this.game.clock().getTime();
  }

  quest(id) {
    return this.script.quests[id] || null;
  }

  // ---------- Looking ----------

  // People in a room. Someone with "onlyFor" is only there for characters
  // on that quest (Dusa, waiting below the Serpent Stones), and with
  // "onlySteps" for its first steps only (the herder, until freed); with
  // "onlyAfter", once they've finished it (Issa, back at her post); with
  // "notAfter", until they have (Dorotka, who goes home). With
  // "goneOnceDead" they leave a dungeon once that monster is dead (Olen); with
  // "movesTo" they stand somewhere else after that quest (Anezka). With
  // "onlyChoice" they're there while you have that choice to make, and with
  // "notChoice" they aren't (Olen, outside or in; standing.js). A
  // "keeper" is a shopkeeper with work to give (Taras): the shop answers
  // for them, and asks keeperWork.
  peopleIn(roomId, ch = null) {
    return Object.entries(this.script.people).filter(([, p]) => !p.keeper && this.isThere(p, roomId, ch));
  }

  roomOf(p, ch = null) {
    return p.movesTo && ch && this.state(ch).done[p.movesTo.quest] ? p.movesTo.room : p.room;
  }

  // Whether this person (a keeper too) is in that room for this character.
  isThere(p, roomId, ch = null) {
    return this.roomOf(p, ch) === roomId
      && (!p.goneOnceDead || !this.game.dungeons.fallen(roomId, p.goneOnceDead))
      && (!p.onlyFor || (ch && this.state(ch).active[p.onlyFor]))
      && (!p.fromStep || (ch && this.state(ch).active[p.onlyFor].step >= p.fromStep))
      && (!p.onlySteps || (ch && this.state(ch).active[p.onlyFor].step < p.onlySteps))
      && (!p.onlyAfter || (ch && this.state(ch).done[p.onlyAfter]))
      && (!p.notAfter || !ch || !this.state(ch).done[p.notAfter])
      && (!p.onlyChoice || (ch && this.game.standing.pending(ch, p.onlyChoice)))
      && (!p.notChoice || !ch || !this.game.standing.pending(ch, p.notChoice));
  }

  // "follow the sound": a sneak by another name, for a task with "follow".
  // False if there's nothing here to follow.
  follow(player, rest) {
    const word = String(rest || '').trim().toLowerCase().split(/\s+/).pop();
    const { character: ch } = player;
    return this.tasksHere(ch, ch.room).some(({ step }) => step.follow && (!word || step.follow.includes(word))) && this.task(player, 'sneak');
  }

  // The step you're on in a quest, or null once it's time to go back.
  current(ch, id) {
    const q = this.quest(id);
    const a = this.state(ch).active[id];
    return q && a ? q.steps[a.step] || null : null;
  }

  // Task steps waiting for you in this room.
  tasksHere(ch, roomId) {
    const out = [];
    for (const id of Object.keys(this.state(ch).active)) {
      const s = this.current(ch, id);
      if (s && s.type === 'task' && s.room === roomId) out.push({ id, step: s });
    }
    return out;
  }

  describeRoom(player, roomId) {
    const done = this.state(player.character).done;
    const lines = this.peopleIn(roomId, player.character).map(([, p]) => (p.hereDone && done[p.hereDone.quest] ? p.hereDone.text : p.here));
    for (const { id, step } of this.tasksHere(player.character, roomId)) {
      if (step.hint) lines.push(readable(step.hint, step.study && step.study.shows));
      const odds = this.oddsLine(player, id, step);
      if (odds) lines.push(odds);
    }
    if (roomId === player.character.room) lines.push(...this.tasks.describeRoom(player));
    return lines;
  }

  // ---------- Ways that can fail (design/archive/quest-risk-draft.md) ----------

  // The task's foes that would come for you: alive, here, and not busy with
  // somebody else. None (or an invisible GM), and nothing can fail.
  foesOf(player, step) {
    const { combat } = this.game;
    if (!step.fight || this.game.invisible(player)) return [];
    return combat.monstersIn(player.character.room).filter((m) => m.template === step.fight.monster && !m.target);
  }

  wayChance(player, way, foe) {
    const ch = player.character;
    const bonus = way === 'sneak' ? ancestryBonus(ch, this.game.rooms[ch.room]) : 0;
    return R.questWayChance(ch.stats[RISKY[way].stat], ch.level || 1, this.game.combat.dangerLevel(foe), foe.kind, bonus);
  }

  // Milliseconds until a way that failed can be tried again; 0 if it can be now.
  shutFor(ch, id, way) {
    const { shut } = this.state(ch).active[id];
    return shut && shut[way] ? Math.max(0, shut[way] + SHUT_MS - this.now()) : 0;
  }

  // "(Sneaking looks easy. Praying looks hard.)", or null with nothing to fear.
  oddsLine(player, id, step) {
    const [foe] = this.foesOf(player, step);
    const ways = Object.keys(RISKY).filter((w) => step[w]);
    if (!foe || !ways.length) return null;
    return `(${ways.map((w) => (this.shutFor(player.character, id, w) ? `${RISKY[w].word} won't work again yet.` : `${RISKY[w].word} looks ${oddsWord(this.wayChance(player, w, foe))}.`)).join(' ')})`;
  }

  // It went wrong: that way is shut for a while, and the task's foes attack.
  failWay(player, id, step, way, foes) {
    const { combat, stealth } = this.game;
    const a = this.state(player.character).active[id];
    a.shut = { ...a.shut, [way]: this.now() };
    player.send(RISKY[way].failed(combat.name(foes[0]), combat.name(foes[0], true)));
    stealth.reveal(player);
    for (const m of foes.slice(0, step.fight.count || 1)) if (!m.target) combat.ambush(player, m); // a band has joined already
    this.game.save(player);
  }

  // A task that blocks a way ("blocks: { dir, text }") while it's the step
  // you're on: the reason you can't go that way, or null.
  blocked(player, dir) {
    const ch = player.character;
    const hit = this.tasksHere(ch, ch.room).find(({ step }) => step.blocks && step.blocks.dir === dir);
    return hit ? hit.step.blocks.text : null;
  }

  // ---------- Offers and taking quests ----------

  // A daily quest is ready again 24 hours after it was handed in.
  readyAt(ch, id) {
    const at = this.state(ch).done[id];
    return at ? new Date(at).getTime() + DAILY_MS : 0;
  }

  available(ch, giver) {
    const st = this.state(ch);
    return Object.entries(this.script.quests)
      .filter(([id, q]) => q.giver === giver && !st.active[id])
      .filter(([id, q]) => (q.daily ? this.readyAt(ch, id) <= this.now() : !st.done[id]))
      // maxLevel: not offered above it (Karl's cellar rats, the user: "quest
      // won't be offered to pcs over level" 10). Once taken, it can be finished.
      .filter(([, q]) => !q.maxLevel || (ch.level || 1) <= q.maxLevel)
      // after: not offered until that quest is finished (Petr's daily after
      // Brakka's story, design/archive/ice-crabs-draft.md, 30 November 2026).
      .filter(([, q]) => !q.after || st.done[q.after])
      // friends: only for friends of that group (standing.js).
      .filter(([, q]) => !q.friends || this.game.standing.rank(ch, q.friends).id === 'friend')
      .map(([id]) => id);
  }

  findPerson(roomId, word, ch = null) {
    const w = String(word || '').trim().toLowerCase();
    if (!w) return null;
    const here = this.peopleIn(roomId, ch);
    const hit = here.find(([id, p]) => id === w || p.keywords.includes(w))
      || here.find(([, p]) => p.keywords.some((k) => k.startsWith(w)) || p.name.toLowerCase().startsWith(w));
    return hit ? hit[0] : null;
  }

  // "talk <person>". Returns false if nobody here goes by that name, so the
  // grey zone's mentors can answer instead.
  talk(player, word) {
    if (this.tasks.talk(player, word)) return true;
    const ch = player.character;
    const pid = this.findPerson(ch.room, word, ch);
    if (!pid) return false;
    const person = this.script.people[pid];
    const st = this.state(ch);
    const { standing } = this.game;
    if (pid === 'vorta' && this.game.escort) this.game.escort.news(player);
    // Someone who is part of a task answers for it (Stevko and Jasko).
    if (person.answers && this.tasksHere(ch, ch.room).some(({ id }) => id === person.answers) && this.task(player, 'talk')) return true;
    this.checkBring(player);
    standing.gift(player, pid);
    if (this.handBack(player, pid)) {
      standing.offer(player, pid); // a question that comes with the ending
      return true;
    }
    // "Talk to this person" steps (one talk finishes all of them).
    const talkSteps = Object.keys(st.active).filter((id) => {
      const s = this.current(ch, id);
      return s && s.type === 'talk' && s.person === pid;
    });
    if (talkSteps.length) { for (const id of talkSteps) this.advance(player, id); return true; }
    standing.news(player, { person: pid });
    // "onceAfter": how things are with them since that quest, said once.
    const once = person.onceAfter;
    if (once && st.done[once.quest] && !(st.told || {})[pid]) {
      st.told = { ...st.told, [pid]: true };
      this.game.save(player);
      player.send(once.text);
      if (!this.available(ch, pid).length) return true;
    }
    // How they greet someone they trust, or a friend (standing.js). It takes
    // the place of the plain greeting, and follows one a story has changed.
    const warm = standing.personGreeting(ch, pid);
    const offers = this.available(ch, pid);
    if (offers.length) {
      player.offer = { person: pid, room: ch.room, ids: offers };
      const dg = person.doneGreet;
      const changed = dg && st.done[dg.quest] ? dg.text : null;
      const lines = [changed, warm].filter(Boolean);
      if (!lines.length) lines.push(person.greet);
      lines.push(...this.offerLines(offers));
      player.send(lines.join('\n'));
      standing.offer(player, pid);
      return true;
    }
    // Still working on something for them.
    if (this.stillWorking(player, pid)) {
      standing.offer(player, pid);
      return true;
    }
    if (warm) player.send(warm);
    const dn = person.doneNothing;
    player.send(dn && st.done[dn.quest] ? dn.text : person.nothing);
    standing.offer(player, pid);
    return true;
  }

  // Handing in: a quest of theirs with every step done. True if there was one.
  handBack(player, pid) {
    const ch = player.character;
    const ready = Object.keys(this.state(ch).active).find((id) => this.quest(id).giver === pid && !this.current(ch, id));
    if (!ready) return false;
    // You must still have what you were asked to bring (things can be
    // given away; design/archive/sharing-draft.md, section 3).
    const short = this.quest(ready).steps.find((s) => s.type === 'bring' && this.holding(ch, s.item) < s.count);
    if (short) player.send(`${this.script.people[pid].name} looks over what you have. "That isn't all of it." (${this.quest(ready).title}: ${short.journal} You have ${this.holding(ch, short.item)} of ${short.count}.)`);
    else this.handIn(player, ready);
    return true;
  }

  offerLines(offers) {
    if (offers.length === 1) {
      const q = this.quest(offers[0]);
      return [q.offer, `(${q.title}: ${this.label(q)}. Type "accept" to take it.)`];
    }
    return ['There is work on offer:',
      ...offers.map((id, i) => `  ${i + 1}. ${this.quest(id).title} (${this.label(this.quest(id))})`),
      '(Type "accept <number>" to hear more and take one.)'];
  }

  // You're still busy with something for them. True if you are.
  stillWorking(player, pid) {
    const ch = player.character;
    const mine = Object.keys(this.state(ch).active).find((id) => this.quest(id).giver === pid);
    if (!mine) return false;
    player.send(`${this.script.people[pid].name} says, "How goes it?" (${this.quest(mine).title}: ${this.current(ch, mine).journal})`);
    return true;
  }

  // ---------- A shopkeeper with work to give (Taras) ----------

  keeperOf(roomId) {
    return Object.keys(this.script.people).find((id) => this.script.people[id].keeper && this.script.people[id].room === roomId) || null;
  }

  // Before the shop's own talk: handing in, or a question they're waiting
  // on. True if that was all there is to say for now.
  keeperFirst(player) {
    const pid = this.keeperOf(player.character.room);
    if (!pid) return false;
    this.checkBring(player);
    const handed = this.handBack(player, pid);
    return this.game.standing.offer(player, pid) || handed;
  }

  // After it: what they'd like you to do, or how it's going.
  keeperWork(player) {
    const ch = player.character;
    const pid = this.keeperOf(ch.room);
    if (!pid) return;
    const offers = this.available(ch, pid);
    if (offers.length) {
      player.offer = { person: pid, room: ch.room, ids: offers };
      player.send(this.offerLines(offers).join('\n'));
    } else this.stillWorking(player, pid);
  }

  label(q) {
    return `${q.daily ? 'a daily patrol' : 'a story quest'}${q.level ? `, suggested level ${q.level}` : ''}${q.maxLevel ? `, up to level ${q.maxLevel}` : ''}${q.friends ? ', for friends only' : ''}`;
  }

  accept(player, rest) {
    const ch = player.character;
    const o = player.offer;
    if (!o || o.room !== ch.room) return player.send('Nobody has offered you anything. "talk" to someone first.');
    let id = o.ids[0];
    if (o.ids.length > 1) {
      // By number (the numbers can shift once a daily patrol is done), or by
      // a word from the title: "accept burrowers".
      const word = String(rest || '').trim().toLowerCase();
      const n = Number(word);
      const named = word && Number.isNaN(n) ? o.ids.filter((qid) => this.quest(qid).title.toLowerCase().includes(word)) : [];
      if (named.length === 1) id = named[0];
      else if (n >= 1 && n <= o.ids.length) id = o.ids[n - 1];
      else return player.send(`Accept which? Type "accept 1" to "accept ${o.ids.length}". You can also use a word from its title.`);
    }
    const q = this.quest(id);
    if (!this.available(ch, o.person).includes(id)) return player.send('That offer has gone.');
    player.offer = null;
    this.state(ch).active[id] = { step: 0, n: 0 };
    const lines = [];
    if (o.ids.length > 1) lines.push(q.offer);
    lines.push(q.accept || 'You take the job.', `(Added to your journal: ${q.title}. Type "journal" to see it.)`);
    player.send(lines.join('\n'));
    this.game.save(player);
    // A step that's already done (you're standing there, or carry the goods).
    this.onEnter(player);
    this.checkBring(player);
    return undefined;
  }

  // ---------- Progress ----------

  // Finish the step you're on and move to the next.
  advance(player, id) {
    const ch = player.character;
    const q = this.quest(id);
    const a = this.state(ch).active[id];
    const s = q.steps[a.step];
    if (s && s.done) player.send(s.done);
    a.step += 1;
    a.n = 0;
    delete a.shut;
    delete a.sign;
    delete a.won;
    const next = q.steps[a.step];
    if (next) player.send(`(${q.title}: ${next.journal})`);
    else player.send(`(${q.title}: done. Go back to ${this.script.people[q.giver].name}.)`);
    this.game.save(player);
    // The next step may already be done.
    if (next && ['go', 'trail'].includes(next.type) && next.room === ch.room) this.advance(player, id);
    else if (next && KINDS.includes(next.type)) this.tasks.begin(player, next);
    else if (next && next.type === 'bring') this.checkBring(player);
    // A trail that ends at a task: say what's there, since you've already looked.
    else if (next && next.type === 'task' && s.type === 'trail' && next.room === ch.room && next.hint) {
      player.send([readable(next.hint, next.study && next.study.shows), this.oddsLine(player, id, next)].filter(Boolean).join('\n'));
    }
  }

  onEnter(player) {
    const ch = player.character;
    for (const id of Object.keys(this.state(ch).active)) {
      const s = this.current(ch, id);
      if (s && ['go', 'trail'].includes(s.type) && s.room === ch.room) this.advance(player, id);
    }
  }

  onKill(player, monster) {
    const ch = player.character;
    for (const id of Object.keys(this.state(ch).active)) {
      const s = this.current(ch, id);
      if (!s) continue;
      if (s.type === 'kill' && s.monster === monster.template) {
        const a = this.state(ch).active[id];
        a.n += 1;
        if (a.n >= s.count) this.advance(player, id);
        else { player.send(`(${this.quest(id).title}: ${a.n} of ${s.count}.)`); this.game.save(player); }
      } else if (s.type === 'task' && s.fight && s.fight.monster === monster.template && s.room === ch.room) {
        // "count": all of a band, not only the first (the Hall of Hands).
        const a = this.state(ch).active[id];
        a.n = (a.n || 0) + 1;
        if (a.n < (s.fight.count || 1)) { player.send(`(${this.quest(id).title}: ${a.n} of ${s.fight.count}.)`); this.game.save(player); continue; }
        if (s.fight.text) player.send(s.fight.text);
        this.advance(player, id);
      }
    }
  }

  holding(ch, item) {
    return (ch.inventory || []).filter((i) => i.t === item).length;
  }

  checkBring(player) {
    const ch = player.character;
    for (const id of Object.keys(this.state(ch).active)) {
      const s = this.current(ch, id);
      if (s && s.type === 'bring' && this.holding(ch, s.item) >= s.count) this.advance(player, id);
    }
  }

  onPickUp(player) {
    this.checkBring(player);
  }

  // sneak, pray, read <word>, or speaking, where a quest task waits.
  // Returns true if a task took it. With the task's foe there it can fail.
  task(player, approach, word = '') {
    const ch = player.character;
    if (this.game.combat.inFight(player)) return false;
    const w = String(word || '').trim().toLowerCase().replace(/^the\s+/, '');
    for (const { id, step } of this.tasksHere(ch, ch.room)) {
      if (!step[approach]) continue;
      if (approach === 'study' && !step.study.read.includes(w)) continue;
      const foes = this.foesOf(player, step);
      if (foes.length) {
        const left = this.shutFor(ch, id, approach);
        if (left) {
          if (approach === 'talk') continue; // just talking, then
          const mins = Math.ceil(left / 60000);
          player.send(`You've just tried that. Give it ${mins === 1 ? 'a minute' : `${mins} minutes`}, or find another way.`);
          return true;
        }
        if (!this.luck.pct(this.wayChance(player, approach, foes[0]))) {
          this.failWay(player, id, step, approach, foes);
          return true;
        }
      }
      if (approach === 'study') {
        player.send(step.study.text);
      } else player.send(step[approach]);
      // "gone": the foe goes for good, and this is what others here see.
      if (step.gone && foes.length) {
        this.game.combat.goesAway(foes[0]);
        this.game.toRoom(ch.room, step.gone, player);
      }
      // A fight earns its own experience from the kill; other ways earn
      // what the fight would have, as in the grey zone.
      const worth = step.fight && this.game.combat.templates[step.fight.monster];
      if (worth) this.game.gainExperience(player, R.experienceFor(ch.level || 1, worth));
      this.advance(player, id);
      return true;
    }
    return false;
  }

  // ---------- Handing in ----------

  handIn(player, id) {
    const game = this.game;
    const ch = player.character;
    const q = this.quest(id);
    const st = this.state(ch);
    // Take what you were asked to bring.
    for (const s of q.steps.filter((x) => x.type === 'bring')) {
      let left = s.count;
      ch.inventory = ch.inventory.filter((i) => !(i.t === s.item && left > 0 && left--));
    }
    const tell = this.game.standing.watch(player);
    delete st.active[id];
    st.done[id] = new Date(this.now()).toISOString();
    player.send(q.handIn || `${this.script.people[q.giver].name} nods. "Good work."`);
    const r = q.reward || {};
    if (r.coins) {
      ch.coins = (ch.coins || 0) + r.coins;
      player.send(`You are paid ${formatMoney(r.coins)}.`);
    }
    for (const it of r.items || []) this.receive(player, it);
    if (r.xp) game.gainExperience(player, this.worth(q, ch.level || 1));
    if (q.daily) {
      this.game.standing.patrol(ch, q.giver);
      player.send('(You can take this patrol again in a day.)');
    }
    tell();
    game.save(player);
  }

  // An item given to you: into your pack, or at your feet if it won't fit.
  receive(player, id) {
    const inv = this.game.inventory;
    const ch = player.character;
    const item = { t: id };
    inv.setUp(ch);
    const second = inv.secondUnique(ch, item);
    if (second) return player.send(second);
    if (inv.fits(ch, [item])) {
      ch.inventory.push(item);
      return player.send(`You receive ${inv.name(item)}.`);
    }
    if (inv.isUnique(item)) inv.leaveFor(ch, item, ch.room);
    else inv.putOnFloor(ch.room, item);
    return player.send(`You have no room for ${inv.name(item)}, so it is set on the ground.`);
  }

  // A reward's experience. The patrols past level 40 pay 5% of a level, once a
  // day: someone below the patrol's level, helped by stronger friends, gets the
  // same share of their own level (design/archive/leveling-draft.md).
  worth(q, level) {
    const xp = q.reward.xp;
    if (!q.daily || q.level <= 40 || level >= q.level) return xp;
    return Math.round((xp * R.experienceToNext(level)) / R.experienceToNext(q.level));
  }

  // ---------- The journal ----------

  // "journal work": only who has work, whatever you've taken on.
  journal(player, rest = '') {
    const ch = player.character;
    const inZone = this.game.zone && this.game.zone.inZone(ch.room); // the mentors lead you there
    if (String(rest || '').trim().toLowerCase() === 'work' && !inZone) return player.send(this.work.lines(ch, true).join('\n'));
    const st = this.state(ch);
    const lines = [];
    const active = Object.keys(st.active).filter((id) => this.quest(id));
    const home = this.game.escort ? this.game.escort.journal(player) : [];
    if (!active.length) {
      const work = inZone ? ['Quest givers will have work for you.'] : this.work.lines(ch, false);
      if (!home.length) lines.push(`Your journal is empty. ${work.shift()}`);
      else lines.push('Your journal:', ...home);
      if (!home.length || !inZone) lines.push(...work);
    } else {
      lines.push('Your journal:', ...home);
      for (const id of active) {
        const q = this.quest(id);
        const s = this.current(ch, id);
        const a = st.active[id];
        let next = s ? s.journal : `Go back to ${this.script.people[q.giver].name}.`;
        if (s && s.type === 'kill') next += ` (${a.n} of ${s.count})`;
        if (s) next += this.tasks.journal(s, a);
        if (s && s.type === 'bring') next += ` (${Math.min(this.holding(ch, s.item), s.count)} of ${s.count})`;
        lines.push(`  ${q.title} (${q.daily ? 'patrol' : 'story'}): ${next}`);
      }
    }
    const resting = Object.entries(this.script.quests)
      .filter(([id, q]) => q.daily && !st.active[id] && this.readyAt(ch, id) > this.now());
    for (const [id, q] of resting) {
      const hours = Math.ceil((this.readyAt(ch, id) - this.now()) / (60 * 60 * 1000));
      lines.push(`  ${q.title}: done; ready again in ${hours} hour${hours === 1 ? '' : 's'}.`);
    }
    const stories = Object.keys(st.done).filter((id) => this.quest(id) && !this.quest(id).daily);
    if (stories.length) lines.push(`Finished: ${stories.map((id) => this.quest(id).title).join(', ')}.`);
    return player.send(lines.join('\n'));
  }

  // "abandon <quest>": a story quest can be taken again from the start; a
  // patrol can be taken again straight away.
  abandon(player, rest) {
    const ch = player.character;
    const st = this.state(ch);
    const w = String(rest || '').trim().toLowerCase();
    if (!w) return player.send('Abandon which quest? (See "journal".)');
    const id = Object.keys(st.active).find((x) => x === w || this.quest(x).title.toLowerCase() === w)
      || Object.keys(st.active).find((x) => this.quest(x).title.toLowerCase().includes(w));
    if (!id) return player.send(`You have no quest called "${rest.trim()}". (See "journal".)`);
    delete st.active[id];
    this.game.save(player);
    const q = this.quest(id);
    return player.send(`You abandon ${q.title}. ${cap(q.daily ? 'you can take the patrol again whenever you like.' : `${this.script.people[q.giver].name} will offer it again, from the start.`)}`);
  }
}

module.exports = { Quests, validate, DAILY_MS };
