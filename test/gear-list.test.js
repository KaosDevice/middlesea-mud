// The gear list under the map (the user's request, 28 November 2026,
// notes 7.2): only what's worn, head down to feet, then rings and
// trinkets, then weapons; short names; a click examines the item.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

function world() {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  Object.assign(acc.characters[0], { room: 'west-square/west-square', zone: { started: true, done: true }, level: 40 });
  const seen = [];
  const statuses = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {}, (s) => statuses.push(s));
  const say = (cmd) => { seen.length = 0; statuses.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  // Template ids by item name.
  const id = (name) => Object.keys(made.game.inventory.templates).find((k) => made.game.inventory.templates[k].name === name);
  return { ...made, player, ch: player.character, say, last: () => statuses[statuses.length - 1], id };
}

test('only what is worn, head to feet, then rings and trinkets, then weapons', () => {
  const w = world();
  w.ch.equipment = {
    main: { t: w.id('a short sword') },
    feet: { t: w.id('leather boots') },
    finger1: { t: w.id('a sturdy ring') },
    head: { t: w.id('a sturdy helm') },
    legs: { t: w.id('a sturdy pair of mail leggings') },
    off: { t: w.id('a buckler') },
  };
  w.say('look');
  const gear = w.last().gear;
  assert.deepEqual(gear.map((g) => g.label), ['Head', 'Legs', 'Feet', 'Ring', 'Main hand', 'Off hand']);
  assert.deepEqual(gear.map((g) => g.short), ['sturdy helm', 'sturdy mail leggings', 'leather boots', 'sturdy ring', 'short sword', 'buckler']);
  const helm = gear[0];
  assert.match(helm.detail, /^a sturdy helm: armour \d+$/);
  assert.match(gear[4].detail, /^a short sword: \d+-\d+ damage$/);
  assert.match(gear[5].detail, /^a buckler: \+\d+ Defence$/);
  // A click types "examine <word>", which finds the worn item.
  for (const g of gear) assert.match(w.say(`examine ${g.word}`), new RegExp(`^${g.detail.split(':')[0].replace(/^a /, 'A ')}`, 'i'), g.word);
});

test('nothing worn: an empty list', () => {
  const w = world();
  w.ch.equipment = {};
  w.say('look');
  assert.deepEqual(w.last().gear, []);
});

test('the list follows what you wear and remove', () => {
  const w = world();
  w.ch.equipment = {};
  w.ch.inventory.push({ t: w.id('a sturdy helm') });
  w.say('wear helm');
  assert.deepEqual(w.last().gear.map((g) => g.short), ['sturdy helm']);
  w.say('remove helm');
  assert.deepEqual(w.last().gear, []);
});
