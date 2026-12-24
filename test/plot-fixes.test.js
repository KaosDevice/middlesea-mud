// The plot review (22 December 2026): places and people that change once a
// story is over, and the herder who is let go.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const flat = (t) => t.replace(/\s+/g, ' ');

function world(at) {
  const made = createServer({ dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-')), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 } });
  const ch = acc.characters[0];
  Object.assign(ch, { room: at, zone: { started: true, done: true }, level: 100 });
  made.game.combat.setWorld(made.game.combat.templates, []);
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  ch.inventory.push({ t: 'common/lantern' });
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return flat(seen.join('\n')); };
  return { ...made, ch, say };
}

test('every room that changes after a quest shows the new words, and only then', () => {
  const w = world('west-square/west-gate');
  for (const [id, room] of Object.entries(w.game.rooms)) {
    for (const q of room.questDone || []) {
      // Words in a journey instead (Osku's team, test/side-stories.test.js).
      if (room.journeys.some((j) => j.text.includes(q.from))) continue;
      w.ch.room = id;
      w.ch.quests = { active: {}, done: {} };
      const before = w.say('look');
      assert.ok(before.includes(flat(q.from)), `${id}, before ${q.quest}`);
      assert.ok(!before.includes(flat(q.to)), `${id}, before ${q.quest}`);
      w.ch.quests.done[q.quest] = new Date().toISOString();
      const after = w.say('look');
      assert.ok(after.includes(flat(q.to)), `${id}, after ${q.quest}`);
      // Some new words keep the old ones inside them (the Beast Tunnel).
      if (!q.to.includes(q.from)) assert.ok(!after.includes(flat(q.from)), `${id}, after ${q.quest}`);
    }
  }
});

test('the chained herder is let go once you know where the post went', () => {
  const w = world('near-tundra/abandoned-camp');
  w.ch.quests = { active: { 'stolen-post': { step: 0 } }, done: {} };
  assert.match(w.say('look'), /A herder sits chained to a stake/);
  assert.match(w.say('pray'), /the herder runs for the Winter Camp/);
  assert.doesNotMatch(w.say('look'), /herder/);
});

test('people have something else to say once the story is over', () => {
  const w = world('tribe-lands/sledge-camp');
  assert.match(w.say('talk halka'), /some of them are missing/);
  w.ch.quests.done['the-taken'] = new Date().toISOString();
  assert.match(w.say('talk halka'), /they're all home/);
});
