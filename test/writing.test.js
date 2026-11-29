// Writing you can read (the user's request, 29 November 2026: "can we
// have the runes under the serpent stones say something?"). Picked "Worn
// away" and "Dwarvish speakers": a room's "writing:" line; speakers of its
// language read what is in quotes, others see it garbled.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const human = (extraLanguage) => ({ ancestry: 'human', spend: { ...EVEN }, choices: { plus: ['str', 'dex'], minus: ['int', 'spi'] }, extraLanguage });
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const VAULT = 'west-road/serpent-vault';
const RUNES = 'Most of the runes are worn smooth. You make out: "...KRAKATAL... fire... the road... never let it..."';

function server() {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  const join = (name, build, { light = false } = {}) => {
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, build);
    const ch = acc.characters.find((c) => c.name === name);
    ch.room = VAULT;
    ch.zone = { started: true, done: true };
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(t), () => {});
    if (light) player.character.inventory.push({ t: 'common/lantern' });
    made.game.command(player, 'prompt off');
    const raw = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
    const say = (cmd) => plain(raw(cmd));
    return { player, ch: player.character, say, raw };
  };
  return { ...made, join };
}

test('a dwarf reads the worn runes (by "runes", "rune" or "rim")', () => {
  const s = server();
  const d = s.join('Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  for (const word of ['runes', 'rune', 'rim', 'the runes']) assert.equal(d.say(`read ${word}`), RUNES, word);
});

test('a human who knows Dwarvish reads them too', () => {
  const s = server();
  assert.equal(s.join('Bram', human('dwarvish'), { light: true }).say('read runes'), RUNES);
});

test('without Dwarvish, the words in quotes are a jumble', () => {
  const s = server();
  const out = s.join('Cyr', human('elvish'), { light: true }).say('read runes');
  assert.match(out, /^Most of the runes are worn smooth\. You make out: "\.\.\.[A-Z][a-z]+\.\.\. [a-z]+\.\.\. [a-z]+ [a-z]+\.\.\. [a-z]+ [a-z]+ [a-z]+\.\.\." \(It's in Dwarvish\.\)$/);
  assert.doesNotMatch(out, /KRAKATAL|fire|road/);
});

test('in the dark, no reading; the runes show as something to read', () => {
  const s = server();
  const c = s.join('Cyr', human('dwarvish'));
  assert.match(c.say('read runes'), /It's too dark to read anything\. You need a light\./);
  c.ch.inventory.push({ t: 'common/lantern' });
  assert.equal(c.say('read runes'), RUNES);
  assert.match(c.raw('look'), /ring of \{item\}runes\{\/\} round its rim/);
});

test('the area checker: language and shape of a "writing:" line', () => {
  const area = (line) => ({ 'x.txt': `area: x\nroom: r\nname: R\n${line}\ndescription:\n  R.` });
  const ok = buildWorld(area('writing: stone | Plain words.'), null);
  assert.equal(ok.errors.length, 0);
  assert.deepEqual(ok.rooms['x/r'].writing, { words: ['stone'], language: null, text: 'Plain words.' });
  assert.match(buildWorld(area('writing: stone | klingon | "Words."'), null).errors[0].msg, /language must be one of/);
  assert.match(buildWorld(area('writing: Just words.'), null).errors[0].msg, /Writing must be words/);
});

test('the room editor lists it among what it leaves alone', () => {
  const s = server();
  const { editor } = s;
  assert.ok(editor.room(VAULT).fixed.includes('writing to read (runes, rune, rim)'));
});
