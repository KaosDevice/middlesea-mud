// Build step 7, part 3, half A tests: stat raises. Every 5 levels, +1 to
// two different stats; never above 25; raises wait until spent; older
// characters get the ones they're owed; "start over" undoes them.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { pools } = require('../server/characters');
const { statFor } = require('../server/raises');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

// A dwarf (Str 10, Dex 9, Hea 11, Int 9, Spi 10, Wil 11) at a level.
function dwarf({ level = 1, room = 'east-square/east-square', prepare = null } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = room;
  ch.zone = { started: true, done: true };
  if (prepare) prepare(ch);
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  const first = seen.join('\n');
  made.game.command(player, 'prompt off');
  if (level > 1) made.game.setLevel(player, level);
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, player, ch: player.character, say, first, seen };
}

test('stat names: short or full', () => {
  assert.equal(statFor('str'), 'str');
  assert.equal(statFor('Dexterity'), 'dex');
  assert.equal(statFor('health'), 'hea');
  assert.equal(statFor('will'), 'wil');
  assert.equal(statFor('spir'), 'spi');
  assert.equal(statFor('xx'), null);
});

test('reaching level 5 earns a raise; spending it raises two different stats', () => {
  const s = dwarf({ level: 4 });
  s.ch.xp = 0;
  s.game.gainExperience(s.player, 200);
  const out = s.seen.join('\n');
  assert.match(out, /You have reached level 5!\nYou have earned a stat raise: \+1 to two different stats\./);
  assert.match(s.say('score'), /Stat raises waiting: 1\./);
  assert.match(s.say('raise str'), /Raise which two stats\?/);
  assert.match(s.say('raise str str'), /two different stats/);
  assert.match(s.say('raise str luck'), /"luck" isn't a stat\./);
  const hits = s.ch.hits;
  assert.match(s.say('raise strength dex'), /You raise your Strength to 11 and your Dexterity to 10\./);
  assert.equal(s.ch.stats.str, 11);
  assert.equal(s.ch.stats.dex, 10);
  assert.equal(pools(s.ch).hits, 11 + 11 + 5);
  assert.equal(s.ch.hits, hits + 1, 'current Hits rise with the maximum');
  assert.doesNotMatch(s.say('score'), /Stat raises waiting/);
  assert.match(s.say('raise str dex'), /You have no stat raises to spend\. The next comes at level 10\./);
});

test('raises wait: several can be saved, and older characters get the ones they\'re owed', () => {
  const s = dwarf({ prepare: (ch) => { ch.level = 17; } });
  assert.match(s.first, /Stat raises waiting: 3\./, 'told at login');
  s.say('raise str dex');
  assert.match(s.say('raise hea wil'), /\(1 more to spend\.\)/);
  assert.deepEqual(s.ch.raises, [['str', 'dex'], ['hea', 'wil']]);
});

test('no stat goes above 25', () => {
  const s = dwarf({ level: 40 });
  s.ch.stats.str = 25;
  assert.match(s.say('raise str dex'), /Your Strength is already 25, as high as it can go\./);
  s.ch.stats.str = 24;
  s.say('raise str dex');
  assert.equal(s.ch.stats.str, 25);
  assert.match(s.say('raise str hea'), /already 25/);
});

test('raises are saved with the character', () => {
  const dataDir = tempDir();
  const made = createServer({ dataDir, log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].zone = { started: true, done: true };
  acc.characters[0].room = 'east-square/east-square';
  const p = made.game.enter(acc, 'Ana', () => {}, () => {});
  made.game.setLevel(p, 5);
  made.game.command(p, 'raise int spi');
  const saved = JSON.parse(fs.readFileSync(path.join(dataDir, 'accounts', 'tester.json'), 'utf8')).characters[0];
  assert.equal(saved.stats.int, 10);
  assert.deepEqual(saved.raises, [['int', 'spi']]);
});

test('"start over" in the fog takes back spent raises', () => {
  const s = dwarf({ level: 5, room: 'grey/fog' });
  s.ch.zone = { started: true };
  s.say('raise str dex');
  assert.equal(s.ch.stats.str, 11);
  s.say('start over yes');
  assert.equal(s.ch.stats.str, 10);
  assert.equal(s.ch.stats.dex, 9);
  assert.deepEqual(s.ch.raises, []);
  assert.equal(s.ch.hits, pools(s.ch).hits, 'full Hits at the original stats');
});
