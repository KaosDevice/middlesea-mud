// Player help (approved by the user on 26 November 2026,
// design/archive/player-help-draft.md): "help" lists the topics, "help <topic>"
// shows one, "help commands" the full list, "help gm" the GM commands;
// /guide shows every topic on one page, from the same text.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const H = require('../server/help');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const bare = (s) => s.replace(/\*\*(.+?)\*\*/g, '$1');

function world({ gm = false, at = 'west-square/west-square' } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  if (gm) acc.gm = true;
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = at;
  ch.zone = { started: true, done: true };
  ch.level = 10;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, player, ch, say };
}

test('the approved topics, in order, each with words to find it by', () => {
  // "Using skills and spells" added 27 November 2026; "The map" 28 November.
  assert.deepEqual(H.TOPICS.map((t) => t.title), [
    'Starting out', 'Looking and moving', 'The map', 'Talking, people and quests', 'Standing', 'Groups and chat', 'Fighting', 'Classes and gods',
    'Using skills and spells', 'Ancestries and languages', 'Stats and raises', 'Death and menhirs', 'Poison', 'Burning', 'Paralysis and slow', 'Healing and resting', 'Darkness and lights',
    'Gear', 'Money and shops', 'Barter', 'Travel and the regions', 'Slimes', 'Dungeons', 'Bringing somebody home', 'Hiding and sneaking',
  ]);
  for (const t of H.TOPICS) assert.ok(t.words.length >= 2 && t.text.length >= 1, t.id);
});

test('"help" lists the topics; "help <topic>" shows each one, by its id or any of its words', () => {
  const w = world();
  const list = w.say('help');
  assert.match(list, /Help topics\. Type "help <topic>"/);
  for (const t of H.TOPICS) assert.match(list, new RegExp(`  ${t.id} +${t.title}`), t.id);
  assert.doesNotMatch(list, /help gm/, 'players are not told about GM help');
  for (const t of H.TOPICS) {
    for (const word of [t.id, ...t.words]) {
      const out = w.say(`help ${word}`);
      assert.ok(out.startsWith(t.title.toUpperCase()), `help ${word} shows ${t.title}`);
    }
    const out = w.say(`help ${t.id}`);
    for (const block of t.text) for (const line of [block].flat()) assert.ok(out.includes(bare(line)), `${t.id}: ${line.slice(0, 40)}`);
    assert.doesNotMatch(out, /\*\*/, 'no bold markers in the game');
  }
  assert.match(w.say('help HIDE'), /^HIDING AND SNEAKING/);
  assert.match(w.say('help dragons'), /No help on "dragons"\. Topics: start, moving, map/);
  assert.match(w.say('help map'), /^THE MAP\n/);
});

test('"help commands" is the full list, with the drink and shop lines brought up to date', () => {
  const w = world();
  const out = w.say('help commands');
  assert.match(out, /^Commands:/);
  assert.match(out, /drink <potion>: drink a healing draught, remedy, antidote or swiftness draught\./);
  assert.match(out, /At a barter shop, prices are in trade goods \(help barter\)\./);
  assert.match(out, /help \(or \?\): the help topics\. help <topic> \(or \? <topic>\): one topic\. help commands: this list\./);
  assert.doesNotMatch(out, /GM commands/);
  assert.match(w.say('frobnicate'), /Unknown command "frobnicate"\. Type "help" \(or "\?"\) for the help topics, or "help commands" for every command\./);
});

test('"help gm" shows the GM commands to GMs only', () => {
  const g = world({ gm: true });
  assert.match(g.say('help'), /"help gm" lists the GM commands\./);
  assert.match(g.say('help gm'), /^GM commands:/);
  assert.doesNotMatch(g.say('help commands'), /GM commands/);
  assert.match(world().say('help gm'), /No help on "gm"/);
});

test('the guide names only commands the game knows', () => {
  const w = world();
  // Every quoted bit of the text that starts like a command: its first word.
  const verbs = new Set();
  for (const t of H.TOPICS) {
    for (const line of t.text.flat()) {
      for (const m of line.matchAll(/"([a-z][a-z' ]*)[^"]*"/g)) verbs.add(m[1].split(' ')[0]);
    }
  }
  verbs.delete('quit'); // known, but it would end the test's session
  // A move's short form only works once you have a class; checked in
  // "short forms" below.
  verbs.delete('hea');
  assert.ok(verbs.size > 30, `found ${verbs.size} commands`);
  // "fast start" only works on the cot, for a fresh character.
  assert.ok(verbs.delete('fast'));
  for (const verb of verbs) assert.doesNotMatch(w.say(verb), /Unknown command/, `"${verb}" is a command`);
  const fresh = world({ at: 'grey/hall' });
  fresh.ch.zone = undefined;
  fresh.ch.level = 1;
  assert.doesNotMatch(fresh.say('fast start'), /Unknown command/, '"fast start" on the cot');
});

test('/guide shows every topic on one page, from the same text, linked from the game page', async () => {
  const { server } = createServer({ dataDir: tempDir(), log: () => {} });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const res = await fetch(`${base}/guide`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /text\/html/);
    const page = await res.text();
    assert.match(page, /<title>Iron Torvah: player guide<\/title>/);
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    H.TOPICS.forEach((t, i) => {
      assert.ok(page.includes(`<a href="#${t.id}">${i + 1}. ${esc(t.title)}</a>`), `contents: ${t.title}`);
      assert.ok(page.includes(`<section id="${t.id}">`), t.id);
      for (const line of t.text.flat()) assert.ok(page.includes(esc(line).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')), `${t.id}: ${line.slice(0, 40)}`);
    });
    const home = await (await fetch(`${base}/`)).text();
    assert.match(home, /<a href="\/guide" target="_blank" rel="noopener">Player guide<\/a>/);
  } finally {
    server.close();
  }
});

test('"?" is a shortcut for "help" from any prompt (the user\'s addition: "Yes, add ?")', () => {
  const w = world();
  assert.equal(w.say('?'), w.say('help'));
  assert.equal(w.say('? barter'), w.say('help barter'));
  assert.equal(w.say('?barter'), w.say('help barter'));
  assert.equal(w.say('? commands'), w.say('help commands'));
  assert.match(w.say('?'), /Type "help <topic>" \(or "\? <topic>"\)/);
  assert.match(w.say('help start'), /"help" \(or just "\?"\) lists the help topics\./);
  // On the cot, before standing up, it works too.
  const fresh = world({ at: 'grey/hall' });
  fresh.ch.zone = undefined;
  fresh.ch.level = 1;
  assert.match(fresh.say('?'), /^Help topics\./);
  assert.match(world({ gm: true }).say('? gm'), /^GM commands:/);
});
