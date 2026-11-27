// Trainers and the class offer (27 November 2026, from the user's walk
// around): two-approach classes score the average of their approaches, a
// classless character's offer is worked out again on logging in, and
// trainers answer "talk".
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { tally, classesOffered } = require('../server/zone');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

// Burt's real record: Bora, every task but two by fighting, all five items.
const BURT = {
  started: true,
  done: true,
  mentor: 'bora',
  tasks: { sparring: 'fight', chit: 'fight', grain: 'fight', wolf: 'fight', herder: 'fight', 'practice-sword': 'fight', gatekeeper: 'talk', 'last-lesson': 'study' },
  items: ['fight', 'talk', 'sneak', 'study', 'pray'],
  offered: ['scout', 'holy warrior'], // what the old rule gave him
};

// A level-5 character with the given start-zone record, in a room.
function after(zone, room, { level = 5 } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = room;
  ch.level = level;
  ch.zone = JSON.parse(JSON.stringify(zone));
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  const entered = seen.join('\n');
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, player, ch: player.character, say, entered };
}

test('a fighter who picks up every item is offered warrior, not scout and holy warrior', () => {
  assert.deepEqual(classesOffered(tally(BURT)), ['warrior', 'scout']);
  const allFight = { mentor: 'bora', tasks: Object.fromEntries(Object.keys(BURT.tasks).map((k) => [k, 'fight'])), items: BURT.items };
  assert.deepEqual(classesOffered(tally(allFight)), ['warrior', 'scout']);
  // Other pure players are offered what they were before.
  const pure = (mentor, a) => ({ mentor, tasks: Object.fromEntries(Object.keys(BURT.tasks).map((k) => [k, a])), items: BURT.items });
  assert.deepEqual(classesOffered(tally(pure('nix', 'sneak'))), ['rogue', 'scout']);
  assert.deepEqual(classesOffered(tally(pure('oska', 'talk'))), ['rogue', 'priest']);
  assert.deepEqual(classesOffered(tally(pure('teodor', 'pray'))), ['priest', 'holy warrior']);
  assert.equal(classesOffered(tally(pure('sefira', 'study')))[0], 'mage');
});

test('a classless character\'s offer is worked out again on logging in, and saying so', () => {
  const s = after(BURT, 'west-square/hammerfall-yard');
  assert.deepEqual(s.ch.zone.offered, ['warrior', 'scout']);
  assert.match(s.entered, /you have the makings of a warrior, or perhaps a scout\. Find their trainer and type "join"\./);
  assert.match(s.entered, /Type "join" to become a warrior\./);
  // Once it matches, nothing more is said.
  const again = after({ ...BURT, offered: ['warrior', 'scout'] }, 'west-square/hammerfall-yard');
  assert.doesNotMatch(again.entered, /Looking back on your time/);
  // With the new offer, Burt can join Dobran.
  const made = after({ ...BURT }, 'west-square/hammerfall-yard');
  assert.match(made.say('join'), /You are now a warrior\./);
});

test('trainers answer "talk": join if it suits you, or where to go if not', () => {
  const s = after(BURT, 'west-square/hammerfall-yard');
  assert.match(s.say('look'), /Dobran Hammerfall trains warriors here\. \("talk dobran" to talk to them\.\)/);
  const yes = s.say('talk dobran');
  assert.match(yes, /^Dobran Hammerfall looks you over\. "You'd make a warrior\. Say the word\." \(Type "join" to become a warrior\. It's for life\.\)$/);
  assert.equal(s.say('talk'), yes);
  assert.equal(s.say('talk to hammerfall'), yes);
  assert.equal(s.say('talk trainer'), yes);
  assert.match(s.say('talk nobody'), /There's no one here called "nobody"/);
  s.say('join');
  assert.match(s.say('talk dobran'), /"Back for more\?/);

  const chapel = after(BURT, 'west-square/dalan-chapel');
  assert.match(chapel.say('look'), /You don't have the makings of a holy warrior\. You could become a warrior or a scout\. \(Trainers: Dobran Hammerfall, at Hammerfall's Yard; Urza Two-Rivers, at the Butts Yard\.\)/);
  assert.match(chapel.say('talk mirko'), /"Not a holy warrior, I think\." You could become a warrior or a scout\./);
  assert.match(chapel.say('join praxas'), /"Not for you, I think\." You could become a warrior or a scout\. \(Trainers:/);

  const young = after(BURT, 'west-square/hammerfall-yard', { level: 3 });
  assert.match(young.say('talk dobran'), /"Come back at level 5, and we'll talk about making you a warrior\."/);
  const temple = after(BURT, 'west-square/temple');
  assert.match(temple.say('talk hester'), /^Sister Hester looks you over and shakes their head\./);
});

test('score names the trainers; help explains the two classes, talk and join', () => {
  const s = after(BURT, 'west-square/west-square');
  assert.match(s.say('score'), /No class yet\. You could become a warrior or a scout\. \(Trainers: Dobran Hammerfall, at Hammerfall's Yard; Urza Two-Rivers, at the Butts Yard\. "talk" to them, then "join"\.\)/);
  const help = s.say('help trainers');
  assert.match(help, /decides which two classes you can take/);
  assert.match(help, /"talk <trainer>" to hear what they think of you, then "join"/);
});
