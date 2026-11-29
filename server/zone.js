// The grey newbie zone (build step 7, part 1): waking in the Hall, "stand",
// the five mentors ("talk", "follow"), the zone's eight tasks (solved with
// kill, sneak, say, pray or read), items that nudge the tally, the tally
// of approaches, the level-5 check, leaving through the fog (one way) and
// the do-over ("start over"), and moving characters made before the zone
// existed into the Hall.
//
// The words are in zone-script.js. A character's zone progress is saved
// as character.zone:
//   { started, lying, met: [mentor ids], mentor, tasks: { id: approach },
//     items: [approach], itemIds: [item ids], done, offered: [classes] }
// A character without "zone" was made before the zone existed.
const R = require('./combat-rules');
const S = require('./zone-script');
const { pools } = require('./characters');
const { garble, languageName } = require('./languages');
const { readable } = require('./npcs');

const APPROACHES = ['fight', 'sneak', 'talk', 'pray', 'study'];
// Which approaches open which class (the user's mapping). Mage is study
// plus your best other approach; that other approach counts no more than
// study itself, so one study task can't turn a sneak into a mage.
const CLASSES = [
  { name: 'warrior', from: ['fight'] },
  { name: 'rogue', from: ['sneak', 'talk'] },
  { name: 'scout', from: ['sneak', 'fight'] },
  { name: 'priest', from: ['pray', 'talk'] },
  { name: 'holy warrior', from: ['pray', 'fight'] },
  { name: 'mage', from: ['study'], plusBest: true },
];
// The user's weights. Items picked up were worth 0.5 until 27 November
// 2026, when the user pointed out that players pick everything up to
// sell, and chose "Stop counting them". They are still recorded.
const WEIGHT = { task: 1, mentor: 2, item: 0 };

// The tally: how much each approach has been used.
function tally(zone) {
  const t = Object.fromEntries(APPROACHES.map((a) => [a, 0]));
  for (const a of Object.values((zone && zone.tasks) || {})) t[a] += WEIGHT.task;
  if (zone && zone.mentor && S.mentors[zone.mentor]) t[S.mentors[zone.mentor].approach] += WEIGHT.mentor;
  for (const a of (zone && zone.items) || []) t[a] += WEIGHT.item;
  return t;
}

// The classes on offer: the best fit plus the next best (always two).
// Ties go to the order in CLASSES. A class made of two approaches scores
// their average, not their total (the user's go-ahead, 27 November 2026):
// added together, a fighter who picked up a lockpick and a prayer item
// was offered scout and holy warrior but never warrior.
// A tie goes to the class with your strongest single approach in it
// (so a sneak whose rogue and warrior tie is offered rogue), then to the
// order in CLASSES.
function classesOffered(t) {
  const scored = CLASSES.map((c, i) => {
    let score = c.from.reduce((sum, a) => sum + t[a], 0);
    let parts = c.from.length;
    let top = Math.max(...c.from.map((a) => t[a]));
    if (c.plusBest) {
      const best = Math.min(score, Math.max(...APPROACHES.filter((a) => a !== 'study').map((a) => t[a])));
      score += best;
      parts = 2;
      top = Math.max(top, best);
    }
    return { name: c.name, score: score / parts, top, i };
  });
  scored.sort((a, b) => b.score - a.score || b.top - a.top || a.i - b.i);
  return scored.slice(0, 2).map((c) => c.name);
}

class Zone {
  constructor(game) {
    this.game = game;
  }

  state(ch) {
    if (!ch.zone || typeof ch.zone !== 'object') ch.zone = {};
    const z = ch.zone;
    if (!Array.isArray(z.met)) z.met = [];
    if (!z.tasks || typeof z.tasks !== 'object') z.tasks = {};
    if (!Array.isArray(z.items)) z.items = [];
    if (!Array.isArray(z.itemIds)) z.itemIds = [];
    return z;
  }

  inZone(roomId) {
    const room = this.game.rooms[roomId];
    return Boolean(room && room.area === S.AREA);
  }

  hasZone() {
    return Boolean(this.game.rooms[S.HALL]);
  }

  // ---------- Arriving ----------

  // Called when a character comes into the world, before they look round.
  // Returns lines to show them first.
  onEnter(player) {
    const ch = player.character;
    if (!this.hasZone()) return [];
    // Made before the zone existed: through the zone, keeping everything.
    // (Never offered the fast start: "moved" marks them.)
    if (ch.zone === undefined) {
      this.state(ch);
      ch.room = S.HALL;
      ch.zone.started = true;
      ch.zone.lying = true;
      ch.zone.moved = true;
      return S.wake;
    }
    const z = this.state(ch);
    // Out of the zone with no class yet: the offer is worked out again
    // from the record, in case the rule changed (it did, 27 November 2026).
    if (z.done && !ch.className && Array.isArray(z.offered) && (z.mentor || Object.keys(z.tasks).length)) {
      const now = classesOffered(tally(z));
      if (now.join() !== z.offered.join()) {
        z.offered = now;
        const a = (w) => (/^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
        return [S.reoffered.replace('{first}', a(now[0])).replace('{second}', a(now[1]))];
      }
    }
    if (!z.started) {
      z.started = true;
      if (ch.room === S.HALL) {
        z.lying = true;
        return this.canFastStart(player) === true ? [...S.wake, S.fast.offer] : S.wake;
      }
    }
    // Back again, still on the cot: the offer stands.
    if (this.canFastStart(player) === true) return [S.fast.offer];
    return [];
  }

  // ---------- The fast start ----------

  // True, or the reason this character can't take the fast start.
  canFastStart(player) {
    const ch = player.character;
    const account = player.account;
    if (!this.hasZone()) return S.fast.notFresh;
    const z = ch.zone || {};
    const fresh = ch.room === S.HALL && z.lying && !z.moved && !z.done && !z.mentor
      && (ch.level || 1) === 1 && !(z.met || []).length && !Object.keys(z.tasks || {}).length;
    if (!fresh) return S.fast.notFresh;
    const others = (account && account.characters) || [];
    const qualifies = (account && account.gm) || others.some((c) => c !== ch && (c.level || 1) >= S.fast.LEVEL);
    return qualifies ? true : S.fast.notAccount;
  }

  // "fast start", and "fast start stop".
  fastStart(player, rest) {
    if (/^stop$/i.test(String(rest || '').trim())) {
      if (!player.fastStart) return player.send('You aren\'t answering any questions.');
      player.fastStart = null;
      return player.send(S.fast.stopped);
    }
    const ok = this.canFastStart(player);
    if (ok !== true) return player.send(ok);
    player.fastStart = { step: 0, answers: [] };
    player.send(S.fast.intro.join('\n'));
    return this.askFast(player);
  }

  askFast(player) {
    const q = player.fastStart;
    const question = S.fast.questions[q.step];
    const [ask, answers] = question
      ? [question.ask, question.answers]
      : [S.fast.mentorAsk, S.fast.mentorAnswers];
    const total = S.fast.questions.length + 1;
    const lines = [`Question ${q.step + 1} of ${total}. ${ask}`];
    answers.forEach(([, text], i) => lines.push(`  ${i + 1}. ...${text}`));
    return player.send(lines.join('\n'));
  }

  // Input while answering. Returns true if it was dealt with here.
  fastInput(player, text) {
    const q = player.fastStart;
    if (!q) return false;
    if (/^fast\s+start\s+stop$/i.test(text)) return false; // the command itself
    if (/^quit$/i.test(text)) { player.fastStart = null; return false; }
    const question = S.fast.questions[q.step];
    const answers = question ? question.answers : S.fast.mentorAnswers;
    const n = /^\d+$/.test(text) ? Number(text) : NaN;
    if (!(n >= 1 && n <= answers.length)) {
      player.send(S.fast.remind.replace('{n}', answers.length));
      return true;
    }
    q.answers.push(answers[n - 1][0]);
    q.step += 1;
    if (q.step <= S.fast.questions.length) this.askFast(player);
    else this.finishFast(player);
    return true;
  }

  // The last answer: only now does anything change.
  finishFast(player) {
    const game = this.game;
    const ch = player.character;
    const { answers } = player.fastStart;
    player.fastStart = null;
    const z = this.state(ch);
    S.fast.questions.forEach((question, i) => { z.tasks[question.task] = answers[i]; });
    z.mentor = answers[S.fast.questions.length];
    z.met = Object.keys(S.mentors);
    z.lying = false;
    z.fast = true;
    game.setLevel(player, S.fast.LEVEL);
    ch.xp = 0;
    const full = pools(ch);
    Object.assign(ch, { hits: full.hits, stamina: full.stamina, power: full.power });
    game.inventory.setUp(ch);
    for (const id of S.fast.rewards) {
      const task = S.tasks.find((t) => t.id === id);
      if (task && task.reward && game.inventory.templates[task.reward]) ch.inventory.push({ t: task.reward });
    }
    game.save(player);
    player.send(S.fast.done.join('\n'));
    const raise = game.raises.levelLine(ch);
    if (raise) player.send(raise);
    game.moveTo(player, null, `${ch.name} fades into the fog.`, S.fast.GATE, `${ch.name} steps out of the grey.`);
  }

  // ---------- Looking ----------

  describeRoom(player, roomId) {
    if (!this.inZone(roomId)) return [];
    const z = this.state(player.character);
    const lines = [];
    const mentor = z.mentor && S.mentors[z.mentor];
    if (roomId === S.YARD) {
      for (const m of Object.values(S.mentors)) lines.push(m.here);
      if (!mentor) lines.push(S.yardHint);
    } else if (mentor) lines.push(mentor.with);
    for (const task of S.tasks.filter((t) => t.room === roomId)) {
      if (z.tasks[task.id]) { lines.push(task.done); continue; }
      lines.push(readable(task.hint, task.study.shows));
      if (mentor && task.mentorHints[mentor.approach]) lines.push(task.mentorHints[mentor.approach]);
    }
    if (roomId === S.FOG) lines.push(S.fogThought, S.fogOffer);
    return lines;
  }

  scoreLines(ch) {
    const z = ch.zone;
    if (!z || !z.mentor || !S.mentors[z.mentor]) return [];
    return [`You follow ${S.mentors[z.mentor].name}.`];
  }

  // ---------- Lying down and standing ----------

  // A reason the player can't walk that way yet, or null: still lying
  // down, a task in the way, or not yet level 5 at the fog.
  blocked(player, dir) {
    const ch = player.character;
    const z = ch.zone;
    if (z && z.lying) return S.lying;
    if (!this.inZone(ch.room)) return null;
    const task = S.tasks.find((t) => t.room === ch.room && t.blocks && t.blocks.dir === dir && !this.state(ch).tasks[t.id]);
    if (task) return task.blocks.text;
    if (ch.room === S.FOG_EDGE && dir === 'east' && (ch.level || 1) < S.LEAVE_LEVEL) {
      const mentor = z && z.mentor && S.mentors[z.mentor];
      return mentor ? S.notReady.mentor.replace('{mentor}', mentor.name) : S.notReady.none;
    }
    return null;
  }

  // Walking out of the zone (east out of the fog): one way. The zone is
  // done, and the classes on offer are worked out and saved.
  beforeMove(player, from, to) {
    if (!this.inZone(from) || this.inZone(to)) return;
    const z = this.state(player.character);
    z.done = true;
    z.offered = classesOffered(tally(z));
    const a = (w) => (/^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
    const [first, second] = z.offered.map(a);
    player.send([...S.arrive, S.offered.replace('{first}', first).replace('{second}', second)].join('\n'));
    this.game.save(player);
  }

  // "start over" in the fog: back to level 1 and the cot, with only a
  // starting kit. Asks first.
  startOver(player, rest) {
    const game = this.game;
    const ch = player.character;
    if (ch.room !== S.FOG) return player.send(S.startOverNotHere);
    if (!/^yes$/i.test(String(rest || '').trim())) return player.send(S.startOverAsk);
    game.combat.disengage(player);
    if (game.raises) game.raises.undoAll(ch); // spent stat raises are taken back
    game.setLevel(player, 1);
    ch.xp = 0;
    ch.inventory = [];
    ch.equipment = {};
    ch.coins = 0;
    ch.kitGiven = false;
    game.inventory.giveKit(ch, game.kit);
    const full = pools(ch);
    Object.assign(ch, { hits: full.hits, stamina: full.stamina, power: full.power });
    ch.penaltyUntil = null;
    ch.zone = { started: true, lying: true, met: [], tasks: {}, items: [], itemIds: [] };
    player.send(S.startOverDone);
    player.send(S.wake.join('\n'));
    game.moveTo(player, null, `${ch.name} fades into the fog.`, S.HALL, `${ch.name} is lying on a cot.`);
    if (this.canFastStart(player) === true) player.send(S.fast.offer);
    return undefined;
  }

  // Picking up an item that nudges the tally (once per item, in the zone).
  onPickUp(player, item) {
    const ch = player.character;
    const t = this.game.inventory.t(item);
    if (!t || !t.nudges || !this.inZone(ch.room)) return;
    const z = this.state(ch);
    if (z.done || z.itemIds.includes(t.id)) return;
    z.itemIds.push(t.id);
    z.items.push(t.nudges);
    this.game.save(player);
  }

  stand(player) {
    const z = this.state(player.character);
    if (!z.lying) return player.send('You\'re already standing.');
    z.lying = false;
    this.game.save(player);
    return player.send(S.stood.join('\n'));
  }

  // ---------- Mentors ----------

  findMentor(word) {
    const w = String(word || '').trim().toLowerCase();
    if (!w) return null;
    const hit = Object.entries(S.mentors).find(([id, m]) => id === w || m.keywords.includes(w))
      || Object.entries(S.mentors).find(([, m]) => m.keywords.some((k) => k.startsWith(w)) || m.name.toLowerCase().startsWith(w));
    return hit ? hit[0] : null;
  }

  talk(player, word) {
    const ch = player.character;
    if (!word) return player.send('Talk to whom?');
    const id = ch.room === S.YARD ? this.findMentor(word) : null;
    if (!id) return player.send(`There's no one here called "${word}" to talk to.`);
    const z = this.state(ch);
    if (!z.met.includes(id)) z.met.push(id);
    this.game.save(player);
    const lines = [...S.mentors[id].lesson];
    const left = Object.keys(S.mentors).filter((m) => !z.met.includes(m));
    if (!z.mentor) {
      lines.push(left.length
        ? `(Still to meet: ${left.map((m) => S.mentors[m].name).join(', ')}.)`
        : '(You have met them all. "follow" the one you want to learn from. You can only choose once.)');
    }
    return player.send(lines.join('\n'));
  }

  follow(player, word) {
    const ch = player.character;
    const z = this.state(ch);
    if (z.mentor) return player.send(`You already follow ${S.mentors[z.mentor].name}. That choice is made.`);
    if (!word) return player.send('Follow whom?');
    const id = ch.room === S.YARD ? this.findMentor(word) : null;
    if (!id) return player.send(`There's no one here called "${word}" to follow.`);
    const left = Object.keys(S.mentors).filter((m) => !z.met.includes(m));
    if (left.length) return player.send(`Meet them all first. You haven't talked to ${left.map((m) => S.mentors[m].name).join(', ')} yet.`);
    z.mentor = id;
    this.game.save(player);
    return player.send(`You choose to follow ${S.mentors[id].name}.\n${S.mentors[id].follow}`);
  }

  // ---------- Tasks ----------

  taskHere(player) {
    const ch = player.character;
    const z = this.state(ch);
    return S.tasks.find((t) => t.room === ch.room && !z.tasks[t.id]) || null;
  }

  solve(player, task, approach, text) {
    const game = this.game;
    const ch = player.character;
    const z = this.state(ch);
    z.tasks[task.id] = approach;
    if (text) player.send(text);
    // A fight already earned its experience from the kill; any other way
    // earns what that fight would have.
    if (approach !== 'fight') {
      const worth = game.combat.templates[task.worth];
      if (worth) game.gainExperience(player, R.experienceFor(ch.level || 1, worth));
    }
    if (task.reward && game.inventory.templates[task.reward]) {
      const item = { t: task.reward };
      game.inventory.setUp(ch);
      if (game.inventory.fits(ch, [item])) {
        ch.inventory.push(item);
        player.send(task.rewardText || `You now have ${game.inventory.name(item)}.`);
      } else {
        game.inventory.putOnFloor(ch.room, item);
        player.send(`You have no room for ${game.inventory.name(item)}, so it lies on the ground.`);
      }
    }
    game.save(player);
  }

  // A task command (sneak, pray) used where no task needs it.
  simple(player, approach, verb) {
    if (this.game.combat.inFight(player)) return player.send('Not in the middle of a fight!');
    const task = this.taskHere(player);
    if (!task) return player.send(S.nothing[verb]);
    return this.solve(player, task, approach, task[approach]);
  }

  sneak(player) {
    return this.simple(player, 'sneak', 'sneak');
  }

  pray(player) {
    return this.simple(player, 'pray', 'pray');
  }

  read(player, word) {
    if (!word) return player.send('Read what?');
    if (this.game.combat.inFight(player)) return player.send('Not in the middle of a fight!');
    const w = word.trim().toLowerCase().replace(/^the\s+/, '');
    const task = this.taskHere(player);
    if (task && task.study.read.includes(w)) return this.solve(player, task, 'study', task.study.text);
    // A room's sign ("sign:" in the area file), anywhere in the world.
    const room = this.game.rooms[player.character.room];
    if (room && room.sign && ['sign', 'signs', 'signpost', 'post'].includes(w)) return player.send(room.sign);
    // Writing ("writing:" in the area file), like the runes under the
    // Serpent Stones: in a language, only its speakers read the words.
    if (room && room.writing && room.writing.words.includes(w)) return player.send(this.writingFor(player, room.writing));
    return player.send(S.nothing.read);
  }

  // What a player reads of a room's writing. Without the language, what's
  // "in quotes" is garbled, as speech is (the user's pick, 29 November
  // 2026: "Dwarvish speakers").
  writingFor(player, writing) {
    const { language, text } = writing;
    if (!language || (player.character.languages || ['common']).includes(language)) return text;
    return `${text.replace(/"([^"]*)"/g, (_, q) => `"${garble(q, language)}"`)} (It's in ${languageName(language)}.)`;
  }

  // After the player says something.
  onSay(player) {
    if (this.game.combat.inFight(player)) return;
    const task = this.taskHere(player);
    if (task) this.solve(player, task, 'talk', task.talk);
  }

  // After a player helps kill a monster.
  onKill(player, monster, roomId) {
    const z = player.character.zone;
    if (!z) return;
    const task = S.tasks.find((t) => t.room === roomId && t.fight && t.fight.monster === monster.template && !this.state(player.character).tasks[t.id]);
    if (task) this.solve(player, task, 'fight', null);
  }
}

module.exports = { Zone, tally, classesOffered, APPROACHES, CLASSES, WEIGHT };
