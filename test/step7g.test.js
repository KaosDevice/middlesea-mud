// Build step 7, last piece: the fast start. Offered on the cot to accounts
// that already have a level 5+ character (and GMs); six questions, one per
// task before the Fog, then the mentor; nothing changes until the last
// answer; you arrive at the Fog Gate at level 5 with what a zone run gives,
// and play the last two tasks for real.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { tally, classesOffered, APPROACHES } = require('../server/zone');
const S = require('../server/zone-script');
const { pools } = require('../server/characters');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : true),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

// An account, optionally with an older character at oldLevel, and a
// brand-new character Ana entering the world for the first time.
function setup({ oldLevel = 7, gm = false, prepare = null } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: scripted() });
  const acc = made.accounts.register('Tester', 'secret1');
  if (gm) acc.gm = true;
  if (oldLevel) {
    made.accounts.createCharacter(acc, 'Old');
    made.accounts.finishCharacter(acc, 'Old', { ancestry: 'dwarf', spend: { ...EVEN } });
    acc.characters[0].level = oldLevel;
  }
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters.find((c) => c.name === 'Ana');
  if (prepare) prepare(ch);
  const seen = [];
  const enter = () => made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  const player = enter();
  const first = seen.join('\n');
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, acc, player, ch: player.character, say, first, enter, seen };
}

// The answer number that picks an approach in question i.
const pick = (i, approach) => String(S.fast.questions[i].answers.findIndex(([a]) => a === approach) + 1);
const pickMentor = (id) => String(S.fast.mentorAnswers.findIndex(([m]) => m === id) + 1);

test('the questions: six tasks before the Fog, each approach once per question, in varied order', () => {
  const ids = S.fast.questions.map((q) => q.task);
  assert.deepEqual(ids, ['sparring', 'practice-sword', 'chit', 'grain', 'wolf', 'herder']);
  for (const q of S.fast.questions) {
    assert.ok(S.tasks.find((t) => t.id === q.task), `${q.task} is a zone task`);
    assert.deepEqual(q.answers.map(([a]) => a).sort(), [...APPROACHES].sort());
  }
  for (let pos = 0; pos < 5; pos++) {
    const firstFive = S.fast.questions.slice(0, 5).map((q) => q.answers[pos][0]);
    assert.equal(new Set(firstFive).size, 5, `position ${pos + 1} holds a different approach in each of the first five`);
  }
  assert.deepEqual(S.fast.mentorAnswers.map(([m]) => m).sort(), Object.keys(S.mentors).sort());
});

test('offered on the cot to an account with a level 5+ character; not without one', () => {
  const s = setup();
  assert.match(s.first, /Up you get, there's work[\s\S]*Done this before, have you\?" \(Type "fast start"/);
  const n = setup({ oldLevel: 4 });
  assert.doesNotMatch(n.first, /fast start/);
  assert.match(n.say('fast start'), /Only accounts that already have a character of level 5 or more/);
  const none = setup({ oldLevel: 0 });
  assert.doesNotMatch(none.first, /fast start/);
});

test('GMs can always take it', () => {
  const g = setup({ oldLevel: 0, gm: true });
  assert.match(g.first, /Done this before/);
  assert.match(g.say('fast start'), /Question 1 of 7\./);
});

test('the whole questionnaire: tasks, mentor, level 5, full pools, gear, the Fog Gate', () => {
  const s = setup();
  const kitCount = s.ch.inventory.length;
  const coinsBefore = s.ch.coins;
  assert.ok(coinsBefore > 0, 'the kit\'s money');
  const intro = s.say('fast start');
  assert.match(intro, /Tell me how you'd handle a few things/);
  assert.match(intro, /Question 1 of 7\. A grinning sparring partner blocks a gate/);
  assert.match(intro, / {2}1\. \.\.\.give him his bout\./);
  const plan = ['fight', 'sneak', 'talk', 'pray', 'study', 'fight'];
  for (let i = 0; i < plan.length; i++) {
    const out = s.say(pick(i, plan[i]));
    assert.match(out, new RegExp(`Question ${i + 2} of 7\\.`));
    assert.equal(s.ch.level, 1, 'nothing changes before the last answer');
    assert.equal(s.ch.room, 'grey/hall');
  }
  const done = s.say(pickMentor('nix'));
  assert.match(done, /That'll do\./);
  assert.match(done, /You are level 5\./);
  assert.match(done, /You have earned a stat raise/);
  assert.match(done, /The Edge of the Wilds/);
  assert.match(done, /Nix is here somewhere\. You think\./, 'your mentor is with you');
  assert.match(done, /The gatekeeper looks up from their slate/, 'the gatekeeper is still to do');
  assert.match(done, /Nix says, "Gatekeepers write slowly\. Sneak\."/);

  const z = s.ch.zone;
  assert.deepEqual(z.tasks, { sparring: 'fight', 'practice-sword': 'sneak', chit: 'talk', grain: 'pray', wolf: 'study', herder: 'fight' });
  assert.equal(z.mentor, 'nix');
  assert.equal(z.lying, false);
  assert.equal(z.fast, true);
  assert.deepEqual([...z.met].sort(), Object.keys(S.mentors).sort());
  assert.deepEqual(z.items, [], 'no nudging items');
  assert.equal(s.ch.room, 'grey/fog-gate');
  assert.equal(s.ch.level, 5);
  assert.equal(s.ch.xp, 0);
  const full = pools(s.ch);
  assert.equal(s.ch.hits, full.hits);
  assert.equal(s.ch.stamina, full.stamina);
  assert.equal(s.game.raises.waiting(s.ch), 1);
  const got = s.ch.inventory.slice(kitCount).map((i) => i.t);
  assert.deepEqual(got, ['grey/practice-sword', 'common/leather-cap', 'common/healing-draught']);
  assert.equal(s.ch.coins, coinsBefore, 'no money beyond the kit\'s 5 silver moons');

  // The tally works as in the zone: fight 2 + sneak 1 + mentor (sneak) 2...
  const t = tally(z);
  assert.equal(t.fight, 2);
  assert.equal(t.sneak, 3);
  assert.deepEqual(classesOffered(t), ['scout', 'rogue']);
});

test('after the questions, the last two tasks are played for real and the fog lets you out', () => {
  const s = setup();
  s.say('fast start');
  for (let i = 0; i < 6; i++) s.say(pick(i, 'talk'));
  s.say(pickMentor('oska'));
  assert.match(s.say('east'), /The fog|Fog's Edge/, 'nothing blocks the way to the fog\'s edge'); // the gatekeeper doesn't block
  s.say('west');
  assert.match(s.say('say I mean to listen.'), /You tell the gatekeeper who you mean to be/);
  assert.equal(s.ch.zone.tasks.gatekeeper, 'talk');
  s.say('east');
  assert.match(s.say('say Hello.'), /You speak to the shape/);
  s.say('east');
  assert.equal(s.ch.room, 'grey/fog');
  const out = s.say('east');
  assert.match(out, /You have the makings of a rogue, or perhaps a priest\./);
  assert.equal(s.ch.zone.done, true);
});

test('stopping part way changes nothing; bad answers get a reminder; you can start again', () => {
  const s = setup();
  s.say('fast start');
  assert.match(s.say('7'), /Answer with a number from 1 to 5, or type "fast start stop"\./);
  assert.match(s.say('look'), /Answer with a number/);
  s.say('1');
  s.say('2');
  assert.match(s.say('fast start stop'), /Suit yourself\." Nothing has changed/);
  assert.deepEqual(s.ch.zone.tasks, {});
  assert.equal(s.ch.zone.lying, true);
  assert.equal(s.ch.level, 1);
  assert.match(s.say('look'), /The Grey Hall/, 'commands work again');
  assert.match(s.say('fast start stop'), /You aren't answering any questions\./);
  assert.match(s.say('fast start'), /Question 1 of 7/);
});

test('only for a fresh character: not after standing up, nor for older characters moved into the Hall', () => {
  const s = setup();
  s.say('stand');
  assert.match(s.say('fast start'), /only for a new character still lying on their cot/);
  const old = setup({ prepare: (ch) => { delete ch.zone; } });
  assert.equal(old.ch.zone.moved, true);
  assert.doesNotMatch(old.first, /Done this before/);
  assert.match(old.say('fast start'), /only for a new character/);
});

test('logging back in while still on the cot: the offer stands', () => {
  const s = setup();
  s.seen.length = 0;
  s.enter();
  assert.match(s.seen.join('\n'), /Done this before, have you\?/);
});

test('starting over in the fog offers the fast start again', () => {
  const s = setup();
  s.say('fast start');
  for (let i = 0; i < 6; i++) s.say(pick(i, 'fight'));
  s.say(pickMentor('bora'));
  s.ch.room = 'grey/fog';
  assert.match(s.say('start over yes'), /Done this before, have you\?/);
  assert.equal(s.ch.level, 1);
  assert.match(s.say('fast start'), /Question 1 of 7/);
});
