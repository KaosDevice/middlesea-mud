// Any command by its first three letters or more (the user, 27 November
// 2026: "att and kil (target) not working", then picked "Any command, 3+
// letters (Recommended)").
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { SHORT_COMMANDS, FULL_WORD_ONLY, shortCommand } = require('../server/game');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

function world(room = 'proving-ground/yard') {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  acc.gm = true;
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].room = room;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, player, ch: player.character, say };
}

test('"kil" and "att" start a fight, like "kill"', () => {
  for (const word of ['kil', 'att', 'atta']) {
    const w = world();
    w.game.combat.spawn('proving-ground/rat', 'proving-ground/yard');
    assert.match(w.say(`${word} rat`), /You attack the .*rat/, word);
    assert.ok(w.game.combat.inFight(w.player), word);
  }
});

test('other commands by three letters or more', () => {
  const w = world();
  assert.match(w.say('inv'), /You are carrying/);
  assert.match(w.say('equ'), /You are wearing and holding/);
  assert.match(w.say('equip'), /You are wearing and holding/);
  assert.match(w.say('sco'), /Ana, Dwarf/);
  assert.match(w.say('exam bag'), /A small bag/i);
});

test('two commands starting the same way ask for more letters', () => {
  const w = world();
  assert.match(w.say('loo'), /"loo" could be look or loot\. Type a few more letters\./);
  assert.match(w.say('tra'), /"tra" could be trade or travel\./);
  assert.doesNotMatch(w.say('lan'), /could be/, 'language and languages are the same command');
});

test('commands that cannot be undone need the whole word', () => {
  for (const word of ['qui', 'quit'.slice(0, 3), 'aba', 'joi', 'rai', 'sel']) assert.deepEqual(shortCommand(word), [], word);
  const w = world();
  assert.match(w.say('qui'), /Unknown command "qui"/);
  assert.match(w.say('sel bag'), /Unknown command "sel"/);
});

test('moves you know still come first: "hea" is Heavy blow, not heal', () => {
  const w = world();
  w.game.setLevel(w.player, 5);
  w.ch.className = 'warrior';
  w.ch.skills = ['heavy-blow', 'shield-bash'];
  assert.doesNotMatch(w.say('hea'), /could be|Unknown/);
  assert.equal(shortCommand('hea')[0], 'heal', 'without the move, "hea" would be heal');
});

test('every command in the game is either shortenable or full-word only', () => {
  const src = fs.readFileSync(path.join(__dirname, '../server/game.js'), 'utf8');
  const body = src.slice(src.indexOf('  runCommand('), src.indexOf('  help(player'));
  const words = [...body.matchAll(/case '([a-z?]+)':/g)].map((m) => m[1]);
  // One- and two-letter aliases (l, k, i, eq, j) and existing short forms are fine as they are.
  const missing = words.filter((c) => c.length > 3 && !SHORT_COMMANDS.includes(c) && !FULL_WORD_ONLY.includes(c));
  assert.deepEqual(missing, [], 'add new commands to SHORT_COMMANDS or FULL_WORD_ONLY in server/game.js');
});

test('help says so', () => {
  const w = world();
  assert.match(w.say('help start'), /Most commands work by their first three letters or more: "kil rat", "att rat"/);
  assert.match(w.say('help commands'), /Most also work by their first three letters or more/);
});
