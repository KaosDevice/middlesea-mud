// gm invis, gm kill, gm revive and gm heal (the user's picks, 29 November
// 2026; notes 7.7, "GM invisible and GM kill").
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { pools } = require('../server/characters');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';

// Scripted dice: every roll succeeds unless queued otherwise.
function scripted(def) {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : def),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

// A GM (Ana) and a player (Bob, not a GM), both in the yard.
function world(room = YARD) {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: scripted(true), fumbles: scripted(false) });
  const join = (login, name, gm) => {
    const acc = made.accounts.register(login, 'secret1');
    if (gm) acc.gm = true;
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    acc.characters[0].room = room;
    acc.characters[0].zone = { done: true };
    const seen = [];
    const statuses = [];
    const p = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {}, (s) => statuses.push(s));
    made.game.command(p, 'prompt off');
    seen.length = 0;
    return { p, acc, seen, statuses, text: () => seen.join('\n'), clear: () => { seen.length = 0; } };
  };
  const gm = join('Gamemaster', 'Ana', true);
  const bob = join('Player', 'Bob', false);
  gm.clear();
  bob.clear();
  return { ...made, gm, bob, combat: made.game.combat };
}

// A monster template that fights back (not a sparring partner).
const fighter = (combat, extra = () => true) => Object.keys(combat.templates)
  .find((id) => !combat.templates[id].flags.includes('yields') && extra(combat.templates[id]));

test('gm invis: others don\'t see you go, come, stand here or speak; you are told you are invisible', () => {
  const w = world();
  w.game.command(w.gm.p, 'gm invis');
  assert.match(w.bob.text(), /Ana vanishes\./);
  assert.match(w.gm.text(), /you are invisible/);
  assert.equal(w.gm.p.character.gmInvisible, true);
  w.bob.clear();

  w.game.command(w.bob.p, 'look');
  assert.doesNotMatch(w.bob.text(), /Here: .*Ana/);
  w.game.command(w.bob.p, 'who');
  assert.doesNotMatch(w.bob.text(), /Ana/);
  w.gm.clear();
  w.game.command(w.gm.p, 'who');
  assert.match(w.gm.text(), /Ana \(invisible\)/);

  w.bob.clear();
  const exit = Object.keys(w.game.rooms[YARD].exits)[0];
  w.game.command(w.gm.p, exit);
  w.game.command(w.gm.p, 'look');
  const back = Object.entries(w.game.rooms[w.gm.p.character.room].exits).find(([, to]) => to === YARD)[0];
  w.game.command(w.gm.p, back);
  w.game.command(w.gm.p, 'say hello there');
  assert.doesNotMatch(w.bob.text(), /Ana/);
  assert.match(w.bob.text(), /A voice says, "hello there"/);

  w.gm.clear();
  w.game.command(w.gm.p, 'look');
  assert.match(w.gm.text(), /You are invisible \(GM\)\./);
  assert.equal(w.gm.statuses[w.gm.statuses.length - 1].invisible, true);
  assert.equal(w.bob.statuses[w.bob.statuses.length - 1].invisible, undefined);
});

test('gm invis lasts after logging out, and typing it again makes you seen', () => {
  const w = world();
  w.game.command(w.gm.p, 'gm invis');
  w.game.leave(w.gm.p);
  w.bob.clear();
  const seen = [];
  const again = w.game.enter(w.gm.acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  assert.equal(w.game.invisible(again), true);
  assert.doesNotMatch(w.bob.text(), /Ana/); // no "fades away" or "appears"
  w.game.command(again, 'gm invis');
  assert.match(w.bob.text(), /Ana appears\./);
  assert.match(seen.join('\n'), /visible again/);
  assert.equal(again.character.gmInvisible, false);
});

test('monsters that attack on sight ignore an invisible GM', () => {
  const w = world();
  const id = fighter(w.combat);
  w.game.command(w.gm.p, 'gm invis');
  w.game.leave(w.bob.p);
  const m = w.combat.spawn(id, YARD, null, { aggressive: true });
  assert.equal(m.target, null);
  assert.equal(w.combat.inFight(w.gm.p), false);
  w.combat.onEnter(w.gm.p);
  assert.equal(w.combat.inFight(w.gm.p), false);
});

test('a non-GM gets no gm commands', () => {
  const w = world();
  w.game.command(w.bob.p, 'gm invis');
  assert.equal(w.bob.p.character.gmInvisible, undefined);
  w.game.command(w.bob.p, 'gm kill all');
  w.game.command(w.bob.p, 'gm heal me');
  assert.doesNotMatch(w.bob.text(), /GM:|calm settles/);
});

test('gm kill: it dies at once, leaves a corpse and counts as your kill', () => {
  const w = world();
  w.game.leave(w.bob.p);
  const id = fighter(w.combat);
  const m = w.combat.spawn(id, YARD);
  const ch = w.gm.p.character;
  const xpBefore = ch.xp || 0;
  const levelBefore = ch.level;
  const earned = w.combat.experienceFor(w.gm.p, m);
  w.game.command(w.gm.p, `gm kill ${m.keywords[0]}`);
  assert.equal(w.combat.monsters.has(m), false);
  assert.match(w.gm.text(), /dies\./);
  assert.ok((w.combat.corpses.get(YARD) || []).some((c) => c.name.includes(m.name)));
  assert.ok(earned > 0, 'the test monster is worth experience');
  assert.ok(ch.level > levelBefore || (ch.xp || 0) > xpBefore, 'experience for the kill');
  assert.equal(w.combat.inFight(w.gm.p), false);
});

test('gm kill all kills every monster here; a name not here says so', () => {
  const w = world();
  const id = fighter(w.combat);
  w.combat.spawn(id, YARD);
  w.combat.spawn(id, YARD);
  w.game.command(w.gm.p, 'gm kill all');
  assert.equal(w.combat.monstersIn(YARD).length, 0);
  w.gm.clear();
  w.game.command(w.gm.p, 'gm kill dragon');
  assert.match(w.gm.text(), /GM: no "dragon" here\./);
  w.gm.clear();
  w.game.command(w.gm.p, 'gm kill all');
  assert.match(w.gm.text(), /no monsters here/);
});

test('gm revive <player>: full Hits, Stamina and Power and no half experience, anywhere by name', () => {
  const w = world();
  const bc = w.bob.p.character;
  bc.room = 'west-square/west-square';
  bc.hits = 1;
  bc.stamina = 0;
  bc.penaltyUntil = Date.now() + 60000;
  w.game.command(w.gm.p, 'gm revive bob');
  const max = pools(bc);
  assert.equal(bc.hits, max.hits);
  assert.equal(bc.stamina, max.stamina || 0);
  assert.equal(bc.power, max.power || 0);
  assert.equal(bc.penaltyUntil, null);
  assert.match(w.bob.text(), /A warmth washes over you\. You are fully restored\./);
  assert.doesNotMatch(w.bob.text(), /Ana|GM/);
  assert.match(w.gm.text(), /GM: Bob is fully restored\./);
  w.gm.p.character.hits = 1;
  w.game.command(w.gm.p, 'gm revive me');
  assert.equal(w.gm.p.character.hits, pools(w.gm.p.character).hits);
});

test('gm revive <monster>: heals a living one; with none alive, a dead one comes back now', () => {
  const w = world();
  w.game.leave(w.bob.p);
  const slot = w.combat.slots.find((s) => !s.group && s.instance && !s.instance.flags.includes('aggressive'));
  assert.ok(slot, 'a single spawn place with a waiting monster');
  const room = slot.room;
  w.game.command(w.gm.p, `gm goto ${room}`);
  if (w.combat.inFight(w.gm.p)) w.combat.disengage(w.gm.p);
  const m = slot.instance;
  const word = m.keywords[0];
  m.hits = 1;
  w.game.command(w.gm.p, `gm revive ${word}`);
  assert.equal(m.hits, m.maxHits);
  assert.match(w.gm.text(), /GM: healed/);

  for (const other of w.combat.monstersIn(room)) if (other.keywords.includes(word)) w.combat.gmKill(w.gm.p, other);
  assert.equal(slot.instance, null);
  w.gm.clear();
  w.game.command(w.gm.p, `gm revive ${word}`);
  assert.ok(slot.instance && w.combat.monsters.has(slot.instance), 'back in its place');
  assert.match(w.gm.text(), /is here again\./);
  assert.match(w.gm.text(), /GM: brought back/);
});

test('gm revive all heals and brings back the whole room; nothing to revive says so', () => {
  const w = world();
  w.game.leave(w.bob.p);
  const slot = w.combat.slots.find((s) => !s.group && s.instance && !s.instance.flags.includes('aggressive'));
  w.game.command(w.gm.p, `gm goto ${slot.room}`);
  if (w.combat.inFight(w.gm.p)) w.combat.disengage(w.gm.p);
  w.game.command(w.gm.p, 'gm kill all');
  w.game.command(w.gm.p, 'gm revive all');
  for (const s of w.combat.slots.filter((x) => x.room === slot.room)) assert.ok(s.instance, 'every place here filled');
  w.gm.clear();
  w.game.command(w.gm.p, 'gm revive nobody');
  assert.match(w.gm.text(), /no player "nobody" in the world, and no monster "nobody" here/);
});

test('gm heal clears every condition and leaves Hits alone', () => {
  const w = world();
  const bp = w.bob.p;
  bp.character.penaltyUntil = Date.now() + 60000;
  bp.character.hits = 3;
  bp.fight = w.combat.newFight();
  bp.fight.stunned = true;
  bp.fight.skipNext = true;
  bp.fight.lose = 1;
  w.game.command(w.gm.p, 'gm heal bob');
  assert.equal(bp.character.penaltyUntil, null);
  assert.equal(bp.fight.stunned, false);
  assert.equal(bp.fight.skipNext, false);
  assert.equal(bp.fight.lose, 0);
  assert.equal(bp.character.hits, 3);
  assert.match(w.bob.text(), /A calm settles over you\. Whatever ailed you is gone\./);
  w.gm.clear();
  w.game.command(w.gm.p, 'gm heal nobody');
  assert.match(w.gm.text(), /GM: no player "nobody" in the world\./);
});

// ---------- Invisible GMs, blocks and NPCs (the user's picks, 29 November 2026) ----------

const S = require('../server/zone-script');
const freshZone = () => ({ started: true, lying: false, met: [], tasks: {}, items: [], itemIds: [] });

test('gm invis takes you out of a fight at once; the monster stops and heals', () => {
  const w = world();
  w.game.leave(w.bob.p);
  const m = w.combat.spawn(fighter(w.combat), YARD);
  w.combat.engage(w.gm.p, m, 0);
  m.hits = 1;
  const xp = w.gm.p.character.xp || 0;
  w.game.command(w.gm.p, 'gm invis');
  assert.equal(w.combat.inFight(w.gm.p), false);
  assert.equal(m.target, null);
  assert.equal(m.hits, m.maxHits);
  assert.equal(w.gm.p.character.xp || 0, xp);
  assert.match(w.gm.text(), /out of the fight/);
});

test('an invisible GM walks out of a fight they started, by any exit', () => {
  const w = world();
  w.game.leave(w.bob.p);
  w.game.command(w.gm.p, 'gm invis');
  const m = w.combat.spawn(fighter(w.combat), YARD);
  w.combat.engage(w.gm.p, m, 0);
  const exit = Object.keys(w.game.rooms[YARD].exits)[0];
  w.game.command(w.gm.p, exit);
  assert.notEqual(w.gm.p.character.room, YARD);
  assert.equal(w.combat.inFight(w.gm.p), false);
  assert.match(w.gm.text(), /You walk away from the fight\./);
});

test('an invisible GM walks through grey-zone blocks: the cot, a task in a doorway, the level-5 fog edge', () => {
  const w = world();
  const ch = w.gm.p.character;
  w.game.command(w.gm.p, 'gm invis');

  // Lying on the cot in the Hall.
  ch.zone = { ...freshZone(), lying: true };
  ch.room = S.HALL;
  const out = Object.keys(w.game.rooms[S.HALL].exits)[0];
  w.game.command(w.gm.p, out);
  assert.notEqual(ch.room, S.HALL);
  assert.equal(ch.zone.lying, false);

  // A task standing in a doorway (Gorm at the gate).
  const task = S.tasks.find((t) => t.blocks);
  ch.zone = freshZone();
  ch.room = task.room;
  w.game.command(w.gm.p, task.blocks.dir);
  assert.equal(ch.room, w.game.rooms[task.room].exits[task.blocks.dir]);

  // The fog edge at level 1.
  ch.zone = freshZone();
  ch.level = 1;
  ch.room = S.FOG_EDGE;
  w.game.command(w.gm.p, 'east');
  assert.equal(ch.room, w.game.rooms[S.FOG_EDGE].exits.east);
});

test('a visible GM is still blocked, as before', () => {
  const w = world();
  const ch = w.gm.p.character;
  const task = S.tasks.find((t) => t.blocks);
  ch.zone = freshZone();
  ch.room = task.room;
  w.game.command(w.gm.p, task.blocks.dir);
  assert.equal(ch.room, task.room);
  assert.match(w.gm.text(), new RegExp(task.blocks.text.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
});

test('an invisible GM passes a quest step that blocks an exit', () => {
  const w = world();
  const ch = w.gm.p.character;
  const qs = w.game.quests;
  const found = Object.entries(qs.script.quests).flatMap(([id, q]) => q.steps.map((s, i) => ({ id, i, s })))
    .find(({ s }) => s.blocks && s.room);
  assert.ok(found, 'a quest step with a block');
  qs.state(ch).active[found.id] = { step: found.i, n: 0 };
  ch.room = found.s.room;
  assert.ok(qs.blocked(w.gm.p, found.s.blocks.dir), 'blocked while visible');
  w.game.command(w.gm.p, 'gm invis');
  w.game.command(w.gm.p, found.s.blocks.dir);
  assert.equal(ch.room, w.game.rooms[found.s.room].exits[found.s.blocks.dir]);
});

test('NPCs don\'t hear an invisible GM: no say-tasks, no rope', () => {
  const w = world();
  const ch = w.gm.p.character;
  w.game.command(w.gm.p, 'gm invis');
  const task = S.tasks.find((t) => t.blocks && t.talk);
  ch.zone = freshZone();
  ch.room = task.room;
  w.game.command(w.gm.p, 'say hello there');
  assert.equal(ch.zone.tasks[task.id], undefined);
  w.game.command(w.gm.p, 'gm invis'); // seen again: the same words solve it
  w.game.command(w.gm.p, 'say hello there');
  assert.ok(ch.zone.tasks[task.id], 'a visible GM solves it by speaking');
  w.game.command(w.gm.p, 'gm invis');

  const bottom = Object.values(w.game.rooms).find((r) => r.rope && r.rope.dir === 'up');
  ch.room = bottom.id;
  w.game.command(w.gm.p, 'say rope');
  assert.ok(!w.gm.p.ropePending, 'the guards don\'t hear');
  w.game.command(w.gm.p, 'up');
  assert.ok(w.gm.p.ropePending, '"up" still works');
});

test('help gm lists the four, and the GM screen marks an invisible GM', () => {
  const w = world();
  w.game.command(w.gm.p, 'help gm');
  for (const c of ['gm invis', 'gm kill', 'gm revive', 'gm heal']) assert.match(w.gm.text(), new RegExp(c));
  w.game.command(w.gm.p, 'gm invis');
  const snap = w.game.gmScreen.snapshot();
  const ana = snap.players.find((p) => p.name === 'Ana');
  assert.match(ana.doing, /invisible \(GM\)/);
});
