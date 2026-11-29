// A room that looks different once you've finished a quest (the user, 29
// November 2026: "I like that gap fix, implement it if you can"). The
// Winter Camp's empty hole: once you've brought the ancestor post back
// ("The Stolen Post"), the post stands there again, for you only.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld, loadWorld } = require('../server/areas');
const questScript = require('../server/quest-script');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const CAMP = 'near-tundra/winter-camp';
const HOLE = 'In the middle of the camp is a raw, empty hole in the frozen ground, as if something tall had been dug out of it.';
const POST = 'The ancestor post stands in the middle of the camp again.';

const realWorld = () => loadWorld(path.join(__dirname, '..', 'areas'));

function server() {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  const join = (name) => {
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    const ch = acc.characters.find((c) => c.name === name);
    ch.room = CAMP;
    ch.zone = { started: true, done: true };
    ch.level = 13;
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    made.game.command(player, 'prompt off');
    const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
    return { player, ch: player.character, say };
  };
  return { ...made, join };
}

test('before the quest: the empty hole, and Kesh by it', () => {
  const s = server();
  const look = s.join('Ana').say('look');
  assert.ok(look.includes(HOLE));
  assert.ok(!look.includes(POST));
  assert.match(look, /Kesh, the half-orc go-between for the tribes, stands by the empty hole/);
});

test('after the quest: the post stands again, for that player only', () => {
  const s = server();
  const ana = s.join('Ana');
  const bram = s.join('Bram');
  ana.ch.quests = { active: {}, done: { 'stolen-post': new Date().toISOString() } };
  const look = ana.say('look');
  assert.ok(look.includes(POST));
  assert.ok(!look.includes('empty hole'));
  assert.match(look, /Kesh, the half-orc go-between for the tribes, stands by the ancestor post in the middle of the camp\./);
  assert.ok(bram.say('look').includes(HOLE), 'someone who hasn\'t done it still sees the hole');
});

test('the checkers: the old words must be in the description, and the quest must exist', () => {
  const area = (line) => ({ 'x.txt': `area: x\nroom: r\nname: R\n${line}\ndescription:\n  A hole here.` });
  const ok = buildWorld(area('questdone: q | A hole here. | A post here.'), null);
  assert.equal(ok.errors.length, 0);
  assert.deepEqual(ok.rooms['x/r'].questDone, [{ quest: 'q', from: 'A hole here.', to: 'A post here.' }]);
  assert.match(buildWorld(area('questdone: q | A pit. | A post.'), null).errors[0].msg, /aren't in the description/);
  assert.match(buildWorld(area('questdone: q | A hole here.'), null).errors[0].msg, /Questdone must be/);
  // The quest named must exist: scripts/check-areas.js (run by check-all).
  for (const r of Object.values(realWorld().rooms)) for (const q of r.questDone || []) assert.ok(questScript.quests[q.quest], q.quest);
});
