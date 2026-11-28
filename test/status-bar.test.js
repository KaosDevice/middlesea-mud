// The game screen's status bar (approved by the user on 26 November 2026,
// notes 7.6): the server sends status data to the web page after each
// reply; on the web page the text status line is off unless "prompt on"
// is typed there; exits match "look"; the quick buttons are real commands.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const R = require('../server/combat-rules');
const { pools } = require('../server/characters');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const HUMAN = { ancestry: 'human', spend: { ...EVEN }, choices: { plus: ['str', 'dex'], minus: ['int', 'spi'] }, extraLanguage: 'dwarvish' };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

// web: true gives the connection a status bar, as the web page has.
function world({ at = 'west-square/west-square', level = 6, web = true, human = false } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', human ? HUMAN : { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = at;
  ch.zone = { started: true, done: true };
  ch.level = level;
  const seen = [];
  const statuses = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {}, web ? (s) => statuses.push(s) : null);
  const say = (cmd) => { seen.length = 0; statuses.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  const last = () => statuses[statuses.length - 1];
  return { ...made, player, ch, seen, statuses, say, last };
}

test('status data on entering and after each command, matching the character', () => {
  const w = world();
  assert.ok(w.statuses.length >= 1, 'status sent on entering');
  w.ch.coins = 321;
  w.ch.xp = 40;
  w.say('look');
  assert.equal(w.statuses.length, 1, 'one status per reply');
  const s = w.last();
  const max = pools(w.ch);
  // The map box's data rides along too (step 10; tested in map.test.js).
  assert.equal(s.map.area, 'West Square and the west gate');
  assert.ok(Array.isArray(s.gear), 'the gear list under the map (tested in gear-list.test.js)');
  const { map, gear, ...rest } = s;
  assert.deepEqual(rest, {
    name: 'Ana', level: 6, className: null,
    hits: w.ch.hits, maxHits: max.hits,
    stamina: w.ch.stamina, maxStamina: max.stamina,
    power: w.ch.power || 0, maxPower: max.power || 0,
    xp: 40, xpNext: R.experienceToNext(6),
    coins: 321,
    money: '3 gold towers, 2 silver moons, 1 copper bit',
    wealth: 'Wealth: 3g,2s,1c',
    room: w.game.rooms['west-square/west-square'].name,
    exits: ['north', 'east', 'south', 'west', 'up', 'down'].filter((d) => w.game.rooms['west-square/west-square'].exits[d]),
  });
  // Exits are the ones "look" lists.
  const listed = /Exits: ([^.]*)\./.exec(w.say('look'))[1];
  assert.equal(w.last().exits.join(', '), listed);
});

test('the bar\'s coins are short, always all three, zeros too (27 November 2026)', () => {
  const { shortMoney, formatMoney } = require('../server/items');
  assert.equal(shortMoney(268), 'Wealth: 2g,6s,8c');
  assert.equal(shortMoney(50), 'Wealth: 0g,5s,0c');
  assert.equal(shortMoney(0), 'Wealth: 0g,0s,0c');
  assert.equal(shortMoney(undefined), 'Wealth: 0g,0s,0c');
  assert.equal(shortMoney(1205), 'Wealth: 12g,0s,5c');
  // Everywhere else keeps the full words.
  assert.equal(formatMoney(268), '2 gold towers, 6 silver moons, 8 copper bits');
  const w = world();
  w.ch.coins = 0;
  w.say('look');
  assert.equal(w.last().wealth, 'Wealth: 0g,0s,0c');
  // The page shows the short form.
  const client = fs.readFileSync(path.join(__dirname, '..', 'public', 'client.js'), 'utf8');
  assert.match(client, /\$\('st-coins'\)\.textContent = s\.wealth/);
});

test('moving updates the room and exits; the top level has no xp target', () => {
  const w = world();
  const dir = w.last().exits[0];
  const to = w.game.rooms['west-square/west-square'].exits[dir];
  w.say(dir);
  assert.equal(w.last().room, w.game.rooms[to].name);
  assert.deepEqual(w.last().exits, ['north', 'east', 'south', 'west', 'up', 'down'].filter((d) => w.game.rooms[to].exits[d]));
  w.ch.level = R.LEVEL_CAP;
  w.say('look');
  assert.equal(w.last().xpNext, null);
});

test('on the web page the text status line is off until "prompt on" there', () => {
  const w = world();
  assert.ok(!w.seen.some((t) => t.startsWith('[Hits')), 'no text line on entering');
  assert.doesNotMatch(w.say('look'), /\[Hits/);
  w.say('prompt on');
  assert.match(w.say('look'), /\[Hits \d+\/\d+/);
  assert.equal(w.ch.webPrompt, true);
  assert.equal(w.ch.prompt, true, 'the other setting is left alone');
  w.say('prompt off');
  assert.doesNotMatch(w.say('look'), /\[Hits/);
  assert.equal(w.ch.prompt, true);
  // Without a status bar (tests now, telnet later) the line is on as before.
  const t = world({ web: false });
  assert.match(t.say('look'), /\[Hits \d+\/\d+/);
  assert.equal(t.statuses.length, 0);
});

test('in the dark the bar says Darkness but still gives the exits "look" feels', () => {
  const w = world({ at: 'old-mines/upper-gallery', human: true, level: 20 });
  w.ch.inventory = [];
  w.ch.equipment = {};
  const out = w.say('look');
  assert.match(out, /pitch dark/);
  assert.equal(w.last().room, 'Darkness');
  const felt = /exits ([^.]*)\./.exec(out)[1];
  assert.equal(w.last().exits.join(', '), felt);
  assert.notEqual(w.last().room, w.game.rooms['old-mines/upper-gallery'].name);
});

test('regeneration updates the bar without any command', () => {
  const w = world();
  w.ch.hits = 1;
  w.statuses.length = 0;
  w.game.tick(120);
  assert.ok(w.statuses.length >= 1);
  assert.equal(w.last().hits, w.ch.hits);
  assert.ok(w.ch.hits > 1);
  // Nothing changes at full: no status sent.
  const full = world();
  Object.assign(full.ch, { hits: pools(full.ch).hits, stamina: pools(full.ch).stamina });
  full.statuses.length = 0;
  full.game.tick(5);
  assert.equal(full.statuses.length, 0);
});

test('the page has the status bar and the four quick buttons, each a real command', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert.match(html, /id="status-bar"/);
  const commands = [...html.matchAll(/data-command="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(commands, ['look', 'inventory', 'equipment', 'help']);
  const w = world();
  for (const c of commands) assert.doesNotMatch(w.say(c), /Unknown command/, c);
  // The help text describes the bar.
  assert.match(w.say('help starting'), /The bar above the command box shows how you're doing/);
});
