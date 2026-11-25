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
const WEIGHT = { task: 1, mentor: 2, item: 0.5 }; // the user's weights

// The tally: how much each approach has been used.
function tally(zone) {
  const t = Object.fromEntries(APPROACHES.map((a) => [a, 0]));
  for (const a of Object.values((zone && zone.tasks) || {})) t[a] += WEIGHT.task;
  if (zone && zone.mentor && S.mentors[zone.mentor]) t[S.mentors[zone.mentor].approach] += WEIGHT.mentor;
  for (const a of (zone && zone.items) || []) t[a] += WEIGHT.item;
  return t;
}

// The classes on offer: the best fit plus the next best (always two).
// Ties go to the order in CLASSES.
function classesOffered(t) {
  const scored = CLASSES.map((c, i) => {
    let score = c.from.reduce((sum, a) => sum + t[a], 0);
    if (c.plusBest) score += Math.min(score, Math.max(...APPROACHES.filter((a) => a !== 'study').map((a) => t[a])));
    return { name: c.name, score, i };
  });
  scored.sort((a, b) => b.score - a.score || a.i - b.i);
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
    if (ch.zone === undefined) {
      this.state(ch);
      ch.room = S.HALL;
      ch.zone.started = true;
      ch.zone.lying = true;
      return S.wake;
    }
    const z = this.state(ch);
    if (!z.started) {
      z.started = true;
      if (ch.room === S.HALL) { z.lying = true; return S.wake; }
    }
    return [];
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
      lines.push(task.hint);
      if (mentor && task.mentorHints[mentor.approach]) lines.push(task.mentorHints[mentor.approach]);
    }
    if (roomId === S.FOG) lines.push(S.fogOffer);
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
    return player.send(S.nothing.read);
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
