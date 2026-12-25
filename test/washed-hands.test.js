// Washed Hands, the first quest for friends of the camps (approved by the
// user on 23 December 2026, "Build it"; design/archive/washed-hands-draft.md).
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
const ANTLER = 'tribe-lands/antler-camp';
const RIDGE = 'northern-sea/pressure-ridge';
const SHORE = 'northern-sea/shore-ice';
const HUNTERS = 'northern-sea/hunters-camp';
const FRIEND = ['stolen-post', 'silent-drum', 'burnt-camp', 'the-taken', 'the-walkers'];

function world({ at = ANTLER, done = FRIEND, step = null } = {}) {
  const made = createServer({ dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-')), log: () => {}, luck: ALWAYS });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  Object.assign(ch, {
    room: at, zone: { started: true, done: true }, level: 48, standing: { gifts: { camps: true } },
    quests: { active: step === null ? {} : { 'washed-hands': { step, n: 0 } }, done: Object.fromEntries(done.map((id) => [id, '2026-01-01T00:00:00.000Z'])) },
  });
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, player, ch, say, seen };
}

test('only friends of the camps who finished The Burnt Camp are offered it', () => {
  assert.match(world().say('talk toruk'), /Washed Hands \(a story quest, suggested level 48, for friends only\)/);
  // Four of the five stories: trusted, not a friend.
  assert.ok(!world({ done: FRIEND.slice(0, 4) }).say('talk toruk').includes('Washed Hands'));
  // A friend by other means, without The Burnt Camp.
  const w = world({ done: FRIEND.filter((x) => x !== 'burnt-camp') });
  w.ch.standing.patrols = { camps: 10 };
  assert.equal(w.game.standing.rank(w.ch, 'camps').id, 'friend');
  assert.ok(!w.say('talk toruk').includes('Washed Hands'));
});

test('from Halka to the ice and home again, by talking and reading', () => {
  const w = world();
  w.say('talk toruk');
  assert.match(w.say('accept washed'), /past the antler fence[\s\S]*Tell her I'm sorry I shouted/);
  w.ch.room = 'tribe-lands/sledge-camp';
  assert.match(w.say('talk halka'), /where the ice stands up/);
  w.ch.room = RIDGE;
  assert.match(w.say('look'), /Arvo Far-Spear is here[\s\S]*trying to mend a boot/);
  assert.match(w.say('talk arvo'), /If you're from my brother[\s\S]*They took me in/);
  assert.match(w.say('talk arvo'), /say you didn't find me/);
  assert.match(w.say('ask 4'), /I can't get past her/);
  assert.match(w.say('talk arvo'), /by the signpost/);
  w.ch.room = SHORE;
  assert.match(w.say('read signpost'), /can't read Common[\s\S]*anything to eat at that camp/);
  assert.match(w.say('read signpost'), /NORTH: GO BACK/, 'the sign itself, once she has gone');
  w.ch.room = RIDGE;
  assert.ok(!w.say('look').includes('Arvo'));
  w.ch.room = HUNTERS;
  assert.match(w.say('talk sanna'), /One boot[\s\S]*Go back to Hunt-leader Toruk Far-Spear/);
  w.ch.room = ANTLER;
  const before = w.ch.coins || 0;
  assert.match(w.say('talk toruk'), /everybody is sung over[\s\S]*You receive Arvo's mittens[\s\S]*What would you do\?[\s\S]*1\. Let him stay[\s\S]*2\. Let him go/);
  assert.equal(w.ch.coins - before, 2200);
});

test('every way through the two scenes works', () => {
  for (const [room, step, ways] of [[RIDGE, 1, ['sneak', 'pray', 'read marks', 'say hello', 'talk arvo']], [SHORE, 3, ['sneak', 'pray', 'read signpost']]]) {
    for (const way of ways) {
      const w = world({ at: room, step });
      w.say(way);
      assert.equal(w.ch.quests.active['washed-hands'].step, step + 1, way);
    }
  }
  const w = world({ at: SHORE, step: 3 });
  w.game.combat.gmKill(w.player, [...w.game.combat.monsters].find((m) => m.template === 'northern-sea/red-tracker'));
  assert.equal(w.ch.quests.active['washed-hands'].step, 4);
});

test('Arvo is only at the ridge while you need him there', () => {
  const here = (step) => world({ at: RIDGE, step }).say('look').includes('Arvo');
  assert.deepEqual([null, 0, 1, 2, 3, 4, 5].map(here), [false, false, true, true, true, false, false]);
});

test('where Arvo lives: either answer, once, with no points, and it shows', () => {
  for (const [n, room, line, who, news] of [
    [1, ANTLER, /carrying water from tent to tent/, 'toruk', /Now she just tells him he's late/],
    [2, HUNTERS, /mending a seal net/, 'sanna', /he can't fish/],
  ]) {
    const w = world({ done: [...FRIEND, 'washed-hands'] });
    const points = w.game.standing.points(w.ch, 'camps');
    assert.match(w.say('talk toruk'), /nobody's cousin/);
    w.say(`ask ${n}`);
    assert.equal(w.game.standing.points(w.ch, 'camps'), points);
    assert.ok(!w.say('talk toruk').includes('nobody\'s cousin'));
    for (const r of [ANTLER, HUNTERS]) { w.ch.room = r; assert.equal(line.test(w.say('look')), r === room); }
    const v = world({ done: [...FRIEND, 'washed-hands'] });
    v.say('talk toruk');
    v.say(`ask ${n}`);
    v.ch.room = room;
    assert.match(v.say(`talk ${who}`), news);
    assert.ok(!news.test(v.say(`talk ${who}`)));
  }
});

test('the burnt camp is sung over afterward', () => {
  const at = 'tribe-lands/burnt-camp';
  assert.match(world({ at }).say('look').replace(/\s+/g, ' '), /a scorched drum lies on its side/);
  assert.match(world({ at, done: [...FRIEND, 'washed-hands'] }).say('look').replace(/\s+/g, ' '), /a new cairn stands by the old fire, with a scorched drum set upright/);
});

test('the tracker doesn\'t attack first, and the reward is as drafted', () => {
  const { game } = world();
  const t = game.combat.templates['northern-sea/red-tracker'];
  assert.equal(t.level, 47);
  assert.ok(!t.flags.includes('aggressive'));
  assert.deepEqual(SCRIPT.quests['washed-hands'].reward, { coins: 2200, xp: 12200, items: ['northern-sea/arvos-mittens'] });
});
