// The Big Pot, the first quest for friends of the free giants (approved by
// the user on 23 December 2026, "Build it"; design/archive/big-pot-draft.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { ALWAYS } = require('../server/rng');
const SCRIPT = require('../server/quest-script');

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const DOOR = 'rampart/low-door';
const PITS = 'rampart/cook-pits';
const STAIR = 'rampart/long-stair';
const BOTH = ['the-shepherds-count', 'small-collars'];

function world({ at = DOOR, done = BOTH, step = null, patrols = 30 } = {}) {
  const made = createServer({ dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-')), log: () => {}, luck: ALWAYS });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  Object.assign(ch, {
    room: at, zone: { started: true, done: true }, level: 80,
    // Oskel's own question is answered already.
    standing: { gifts: { giants: true }, patrols: { giants: patrols }, choices: { 'one-small-collar': 0 }, told: { 'one-small-collar': true } },
    quests: { active: step === null ? {} : { 'big-pot': { step, n: 0 } }, done: Object.fromEntries(done.map((id) => [id, '2026-01-01T00:00:00.000Z'])) },
  });
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, player, ch, say, seen };
}

test('only friends of the giants who finished Small Collars are offered it', () => {
  assert.match(world().say('talk gritha'), /The Big Pot \(a story quest, suggested level 80, for friends only\)/);
  assert.ok(!world({ patrols: 29 }).say('talk gritha').includes('The Big Pot'), 'one point short');
  const w = world({ done: BOTH.slice(0, 1), patrols: 60 });
  assert.equal(w.game.standing.rank(w.ch, 'giants').id, 'friend');
  assert.ok(!w.say('talk gritha').includes('The Big Pot'));
});

test('from Oskel to the pits, down the stair and back to supper', () => {
  const w = world();
  w.say('talk gritha');
  assert.match(w.say('accept pot'), /I don't ask for things[\s\S]*He had thirds/);
  w.ch.room = 'rampart/culvert';
  assert.match(w.say('talk oskel'), /I'll stand to one side/);
  w.ch.room = PITS;
  assert.match(w.say('look'), /as big as a hay cart[\s\S]*pit cook is here/i);
  assert.match(w.say('read slate'), /Ox and turnip[\s\S]*It rolls well/);
  w.ch.room = STAIR;
  assert.match(w.say('read chalk'), /She likes sticks[\s\S]*Got it!/);
  w.ch.room = DOOR;
  const before = w.ch.coins || 0;
  assert.match(w.say('talk gritha'), /spilling most of it[\s\S]*You receive a copper rivet[\s\S]*What would you do\?[\s\S]*1\. Keep the pot here[\s\S]*2\. Send it up/);
  assert.equal(w.ch.coins - before, 3700);
});

test('every way through the two scenes works, and the hound holds off', () => {
  for (const [room, step, ways, foe] of [[PITS, 1, ['sneak', 'pray', 'read slate'], 'pit-cook'], [STAIR, 2, ['sneak', 'pray', 'read chalk'], 'war-hound']]) {
    for (const way of ways) {
      const w = world({ at: room, step });
      for (let i = 0; i < 5; i++) w.game.combat.tick();
      assert.ok(!w.game.combat.inFight(w.player), `${way}: nobody attacks first`);
      w.say(way);
      assert.equal(w.ch.quests.active['big-pot'].step, step + 1, way);
    }
    const w = world({ at: room, step });
    w.game.combat.gmKill(w.player, [...w.game.combat.monsters].find((m) => m.template === `rampart/${foe}`));
    assert.equal(w.ch.quests.active['big-pot'].step, step + 1, foe);
  }
});

test('the pot: either answer, once, with no points, and it shows', () => {
  for (const [n, line, room, who, news] of [
    [1, /hangs over the fire\. There's a line for it/, DOOR, 'gritha', /I've given them blankets/],
    [2, /The pot has gone up the hill today/, 'rampart/culvert', 'oskel', /Two of them forgot to go back/],
  ]) {
    const w = world({ done: [...BOTH, 'big-pot'] });
    const points = w.game.standing.points(w.ch, 'giants');
    assert.match(w.say('talk gritha'), /holding an empty bowl/);
    w.say(`ask ${n}`);
    assert.equal(w.game.standing.points(w.ch, 'giants'), points);
    assert.match(w.say('look'), line);
    w.ch.room = room;
    const talk = w.say(`talk ${who}`);
    assert.match(talk, news);
    assert.ok(!talk.includes('holding an empty bowl'));
    assert.ok(!news.test(w.say(`talk ${who}`)));
  }
});

test('the stair is chipped afterward, and the reward is as drafted', () => {
  assert.ok(!world({ at: STAIR }).say('look').includes('fresh chips'));
  assert.match(world({ at: STAIR, done: [...BOTH, 'big-pot'] }).say('look').replace(/\s+/g, ' '), /fresh chips out of the edge/);
  assert.deepEqual(SCRIPT.quests['big-pot'].reward, { coins: 3700, xp: 20300, items: ['rampart/copper-rivet'] });
});
