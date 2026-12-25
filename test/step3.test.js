// Build step 3 tests: ancestries, point buy, pools, regeneration, the
// prompt, languages, GM cheats, and older characters needing set-up.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { buildCharacter, pools } = require('../server/characters');
const { ANCESTRIES } = require('../server/ancestries');
const { garble } = require('../server/languages');
const { createServer } = require('../server/index');
const { Store } = require('../server/store');
const { Accounts } = require('../server/accounts');
const { GameError } = require('../server/errors');
const config = require('../server/config');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));

// 30 points spread evenly: 5 each, so every stat is 10 before ancestry.
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const build = (ancestry, extra = {}) => buildCharacter({ ancestry, spend: { ...EVEN }, ...extra });

test('ancestry adjustments match the table in the notes', () => {
  // From iron-torvah-notes.md, 4.2 "Stat adjustment table".
  const expected = {
    dwarf: { hea: 11, wil: 11, dex: 9, int: 9, str: 10, spi: 10 },
    halfling: { dex: 11, wil: 11, str: 9, hea: 9, int: 10, spi: 10 },
    'dawn-elf': { int: 11, spi: 11, str: 9, hea: 9, dex: 10, wil: 10 },
    'dusk-elf': { dex: 11, wil: 11, str: 9, hea: 9, int: 10, spi: 10 },
    'wood-elf': { dex: 11, hea: 11, int: 9, spi: 9, str: 10, wil: 10 },
  };
  for (const [id, stats] of Object.entries(expected)) assert.deepEqual(build(id).stats, stats, id);
  assert.ok(!ANCESTRIES['sea-elf'], 'Sea elves are not playable at the start');
  assert.equal(Object.keys(ANCESTRIES).length, 7);
});

test('point buy: exactly 30 points, whole numbers, 20 at most after ancestry', () => {
  const spend = (s) => buildCharacter({ ancestry: 'dwarf', spend: s });
  assert.throws(() => spend({ ...EVEN, str: 4 }), /exactly 30/, '29 points');
  assert.throws(() => spend({ ...EVEN, str: 6 }), /exactly 30/, '31 points');
  assert.throws(() => spend({ ...EVEN, str: -1, dex: 11 }), /0 or more/);
  assert.throws(() => spend({ ...EVEN, str: 4.5, dex: 5.5 }), /whole number/);
  // Dwarf +1 Health: 15 points makes 5 + 15 + 1 = 21, too high; 14 makes 20.
  assert.throws(() => spend({ str: 0, dex: 15, hea: 15, int: 0, spi: 0, wil: 0 }), /Health would be 21/);
  assert.equal(spend({ str: 1, dex: 15, hea: 14, int: 0, spi: 0, wil: 0 }).stats.hea, 20);
  // Without ancestry help, 15 points makes exactly 20.
  assert.equal(buildCharacter({ ancestry: 'dwarf', spend: { str: 15, dex: 0, hea: 0, int: 15, spi: 0, wil: 0 } }).stats.str, 20);
  assert.throws(() => buildCharacter({ ancestry: 'gnome', spend: EVEN }), /Choose an ancestry/);
});

test('humans: +1 to two stats, -1 to two others, and one extra language', () => {
  const human = (plus, minus, extraLanguage = 'elvish') => build('human', { choices: { plus, minus }, extraLanguage });
  const ok = human(['str', 'dex'], ['int', 'spi']);
  assert.deepEqual(ok.stats, { str: 11, dex: 11, hea: 10, int: 9, spi: 9, wil: 10 });
  assert.deepEqual(ok.languages, ['common', 'elvish']);
  assert.throws(() => human(['str'], ['int', 'spi']), /choose 2/);
  assert.throws(() => human(['str', 'str'], ['int', 'spi']), /same stat/);
  assert.throws(() => human(['str', 'dex'], ['str', 'spi']), /both a \+1 and a -1/);
  assert.throws(() => human(['str', 'dex'], ['int', 'spi'], ''), /extra language/);
  assert.throws(() => human(['str', 'dex'], ['int', 'spi'], 'common'), /extra language/);
  assert.throws(() => build('dwarf', { extraLanguage: 'elvish' }), /Only humans/);
  assert.throws(() => build('dwarf', { choices: { plus: ['str'], minus: ['dex'] } }), /don't choose/);
});

test('half-orcs: +1 Strength, -1 Will, then a free +1 and -1 elsewhere', () => {
  const orc = (plus, minus) => build('half-orc', { choices: { plus, minus } });
  assert.deepEqual(orc(['dex'], ['int']).stats, { str: 11, dex: 11, hea: 10, int: 9, spi: 10, wil: 9 });
  assert.deepEqual(orc(['dex'], ['int']).languages, ['common', 'orcish']);
  assert.throws(() => orc(['str'], ['int']), /Strength or Will/);
  assert.throws(() => orc(['dex'], ['wil']), /Strength or Will/);
  assert.throws(() => orc(['dex'], ['dex']), /both a \+1 and a -1/);
  assert.throws(() => orc([], []), /choose 1/);
});

test('pools: Hits and Stamina before a class; Power for casters', () => {
  const ch = { ...build('dawn-elf'), level: 1 };
  // Dawn elf: Strength 9, Health 9, Intellect 11, Spirit 11.
  assert.deepEqual(pools(ch), { hits: 19, stamina: 19, power: 0 });
  assert.deepEqual(pools({ ...ch, level: 3 }), { hits: 21, stamina: 21, power: 0 }, '+1 per level');
  assert.deepEqual(pools({ ...ch, caster: 'arcane' }), { hits: 19, stamina: 0, power: 11 + 1 + 2 }, 'Dawn elf +2 Power');
  const dwarf = { ...build('dwarf'), level: 1, caster: 'divine' };
  assert.equal(pools(dwarf).power, 10 + 1, 'divine Power uses Spirit');
});

// A running game (no timers) with the real area files and a fresh save folder.
function world({ gm = false } = {}) {
  const dataDir = tempDir();
  const made = createServer({ dataDir, log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  if (gm) { acc.gm = true; made.accounts.save(acc); }
  const join = (name, ancestry = 'dwarf', extra = {}) => {
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry, spend: { ...EVEN }, ...extra });
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(t), () => {});
    seen.length = 0;
    return { player, seen, all: () => seen.join('\n'), last: () => seen[seen.length - 1] || '' };
  };
  return { ...made, dataDir, acc, join };
}

test('set-up: full pools at the start, and only once', () => {
  const w = world();
  const ana = w.join('Ana');
  assert.equal(ana.player.character.hits, 22);
  assert.equal(ana.player.character.stamina, 22);
  assert.equal(ana.player.character.level, 1);
  assert.throws(() => w.accounts.finishCharacter(w.acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } }), GameError);
});

test('regeneration: Stamina every 4 seconds, Hits every 8, three times as fast at an inn', () => {
  const w = world();
  const ch = w.join('Ana').player.character; // dwarf: Strength 10 + Health 11 + level 1 = 22 Hits and Stamina
  ch.hits = 10; ch.stamina = 10;
  w.game.tick(7);
  assert.equal(ch.hits, 10, 'no Hits yet after 7 seconds');
  assert.equal(ch.stamina, 11);
  w.game.tick(1);
  assert.equal(ch.hits, 11, 'one Hit after 8 seconds');
  assert.equal(ch.stamina, 12);
  w.game.tick(200); // far more than enough to fill up
  assert.equal(ch.hits, 22, 'never above the maximum');
  assert.equal(ch.stamina, 22);

  ch.room = 'west-square/pig-and-shield';
  ch.hits = 10; ch.stamina = 10;
  w.game.tick(8);
  assert.equal(ch.hits, 13, 'inn: 3 Hits in 8 seconds');
  assert.equal(ch.stamina, 16, 'inn: 6 Stamina in 8 seconds');
});

test('regeneration is saved to disk', () => {
  const w = world();
  const ch = w.join('Ana').player.character;
  ch.hits = 5;
  w.game.tick(16);
  const onDisk = new Store(w.dataDir).loadAccount('tester').characters.find((c) => c.name === 'Ana');
  assert.equal(onDisk.hits, 7);
});

test('prompt: shown after each reply, and can be turned off', () => {
  const w = world();
  const ana = w.join('Ana');
  w.game.command(ana.player, 'look');
  assert.equal(ana.last(), '[Hits 22/22  Stamina 22/22]');
  w.game.command(ana.player, 'prompt off');
  w.game.command(ana.player, 'look');
  assert.match(ana.last(), /^Exits|^Here/m);
  assert.doesNotMatch(ana.last(), /^\[Hits/);
  w.game.command(ana.player, 'prompt on');
  assert.equal(ana.last(), '[Hits 22/22  Stamina 22/22]');
});

test('score shows ancestry, stats, pools, traits and languages', () => {
  const w = world();
  const ana = w.join('Ana');
  w.game.command(ana.player, 'prompt off');
  w.game.command(ana.player, 'score');
  const s = ana.last();
  assert.match(s, /^Ana, Dwarf, level 1/);
  assert.match(s, /Strength 10, Dexterity 9, Health 11, Intellect 9, Spirit 10, Will 11/);
  assert.match(s, /Hits 22\/22, Stamina 22\/22/);
  assert.match(s, /Darksight/);
  assert.match(s, /Languages: Common, Dwarvish/);
});

test('languages: switch, and listeners without the language hear gibberish', () => {
  const w = world();
  const ana = w.join('Ana', 'dwarf');
  const bor = w.join('Bor', 'dwarf');
  const cyr = w.join('Cyr', 'human', { choices: { plus: ['str', 'dex'], minus: ['int', 'spi'] }, extraLanguage: 'elvish' });
  for (const p of [ana, bor, cyr]) w.game.command(p.player, 'prompt off');

  w.game.command(ana.player, 'language elvish');
  assert.match(ana.last(), /don't know a language called "elvish"/);
  w.game.command(ana.player, 'language Dwarvish');
  assert.equal(ana.last(), 'You are now speaking Dwarvish.');

  bor.seen.length = 0; cyr.seen.length = 0;
  w.game.command(ana.player, 'say The gate is open');
  assert.equal(ana.last(), 'You say in Dwarvish, "The gate is open"');
  assert.equal(bor.last(), 'Ana says in Dwarvish, "The gate is open"', 'a dwarf understands');
  const heard = cyr.last();
  assert.match(heard, /^Ana says something in Dwarvish: "/, 'a human does not');
  assert.ok(!heard.includes('gate'), 'the words are hidden');

  // The same words always come out the same, and differ between languages.
  assert.equal(garble('The gate is open', 'dwarvish'), garble('The gate is open', 'dwarvish'));
  assert.notEqual(garble('The gate is open', 'dwarvish'), garble('The gate is open', 'elvish'));
  assert.equal(garble('Hello, friend!', 'elvish').replace(/[A-Za-z]/g, ''), ', !', 'punctuation kept');

  w.game.command(ana.player, 'language common');
  w.game.command(ana.player, 'say Plain words');
  assert.equal(cyr.last(), 'Ana says, "Plain words"');
});

test('GM cheats: only for GM accounts', () => {
  const plain = world();
  const ana = plain.join('Ana');
  plain.game.command(ana.player, 'prompt off');
  plain.game.command(ana.player, 'gm set hits 3');
  assert.match(ana.last(), /Unknown command "gm"/);
  assert.equal(ana.player.character.hits, 22);

  const gmWorld = world({ gm: true });
  const gm = gmWorld.join('Gma');
  gmWorld.game.command(gm.player, 'prompt off');
  gmWorld.game.command(gm.player, 'gm set hits 3');
  assert.equal(gm.player.character.hits, 3);
  gmWorld.game.command(gm.player, 'gm set stamina 999');
  assert.equal(gm.player.character.stamina, 22, 'never above the maximum');
  gmWorld.game.command(gm.player, 'gm goto west-square/pig-and-shield');
  assert.equal(gm.player.character.room, 'west-square/pig-and-shield');
  assert.match(gm.last(), /^The Pig and Shield/);
  gmWorld.game.command(gm.player, 'gm goto nowhere/at-all');
  assert.match(gm.last(), /no room/);
});

test('one shared copy of each account: two characters never save over each other', () => {
  const dataDir = tempDir();
  const accounts = new Accounts(new Store(dataDir), config.START_ROOM);
  accounts.register('Tester', 'secret1');
  assert.equal(accounts.load('tester'), accounts.login('Tester', 'secret1'), 'the same object every time');

  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  for (const n of ['Ana', 'Bor']) {
    made.accounts.createCharacter(acc, n);
    made.accounts.finishCharacter(acc, n, { ancestry: 'dwarf', spend: { ...EVEN } });
    // New characters start in the grey zone (step 7); this test walks
    // around West Square.
    made.accounts.findCharacter(acc, n).room = 'west-square/west-square';
  }
  // Two tabs: each loads the account the way the web server does.
  const ana = made.game.enter(made.accounts.load('tester'), 'Ana', () => {}, () => {});
  const bor = made.game.enter(made.accounts.load('tester'), 'Bor', () => {}, () => {});
  made.game.command(bor, 'east');
  made.game.command(ana, 'north');
  made.accounts.createCharacter(made.accounts.load('tester'), 'Cyr'); // a third tab makes a character
  made.game.command(ana, 'south');
  made.game.tick(5); // steps are saved within 5 seconds
  const fresh = new Accounts(new Store(made.accounts.store.dir), config.START_ROOM).load('tester');
  const where = Object.fromEntries(fresh.characters.map((c) => [c.name, c.room]));
  assert.equal(where.Bor, 'west-square/harbour-road', 'Bor\'s move was not lost');
  assert.equal(where.Ana, 'west-square/west-square');
  assert.ok(where.Cyr, 'the new character was not lost');
});

test('web: older characters must be set up before playing', async () => {
  const { server } = createServer({ dataDir: tempDir(), log: () => {} });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (p, body) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  try {
    const { token } = await (await post('/api/register', { name: 'Webby', password: 'secret1' })).json();
    const made = await (await post('/api/characters', { token, name: 'Vera' })).json();
    assert.deepEqual(made.needSetup, ['Vera']);
    const refused = await fetch(`${base}/api/stream?token=${token}&character=Vera`);
    assert.equal(refused.status, 400);
    assert.match((await refused.json()).error, /needs setting up/);

    const opts = await (await fetch(`${base}/api/setup-options`)).json();
    assert.equal(opts.points, 30);
    assert.equal(opts.ancestries.length, 7);

    const bad = await post('/api/characters/setup', { token, name: 'Vera', build: { ancestry: 'dwarf', spend: { ...EVEN, str: 6 } } });
    assert.equal(bad.status, 400);
    const good = await (await post('/api/characters/setup', { token, name: 'Vera', build: { ancestry: 'dwarf', spend: { ...EVEN } } })).json();
    assert.deepEqual(good.needSetup, []);
  } finally {
    server.close();
  }
});
