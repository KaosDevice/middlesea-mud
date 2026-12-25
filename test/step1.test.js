// Build step 1 tests: accounts, characters, rooms, look, say, autosave.
// Each test uses its own empty temporary save folder.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { Store } = require('../server/store');
const { Accounts } = require('../server/accounts');
const { Game } = require('../server/game');
const { GameError } = require('../server/errors');
const world = require('./fixtures/placeholder-world');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));

function setup(dir = tempDir()) {
  const accounts = new Accounts(new Store(dir), world.START_ROOM);
  const game = new Game({ accounts, rooms: world.rooms, startRoom: world.START_ROOM });
  return { dir, accounts, game };
}

// A fake connection that records everything sent to the player.
function connect(game, account, name) {
  const seen = [];
  const player = game.enter(account, name, (t) => seen.push(t), () => {});
  seen.length = 0;
  return { player, seen, last: () => seen[seen.length - 1] || '' };
}

test('accounts: register, log in, refuse a wrong password, refuse duplicates', () => {
  const { accounts } = setup();
  accounts.register('Tester', 'secret1');
  assert.ok(accounts.login('Tester', 'secret1'), 'right password logs in');
  assert.ok(accounts.login('tester', 'secret1'), 'login name is not case sensitive');
  assert.equal(accounts.login('Tester', 'wrong-one'), null, 'wrong password refused');
  assert.equal(accounts.login('Nobody', 'secret1'), null, 'unknown account refused');
  assert.throws(() => accounts.register('TESTER', 'secret2'), GameError, 'name taken');
  assert.throws(() => accounts.register('ab', 'secret1'), GameError, 'name too short');
  assert.throws(() => accounts.register('Valid', '123'), GameError, 'password too short');
});

test('accounts: the password is never saved as typed', () => {
  const { dir, accounts } = setup();
  accounts.register('Tester', 'plaintext-check');
  const saved = fs.readFileSync(path.join(dir, 'accounts', 'tester.json'), 'utf8');
  assert.ok(!saved.includes('plaintext-check'));
});

test('characters: up to 10 per account, names unique across accounts', () => {
  const { accounts } = setup();
  const a = accounts.register('Alpha', 'secret1');
  const b = accounts.register('Bravo', 'secret1');
  const names = ['Ana', 'Bor', 'Cyr', 'Dan', 'Eva', 'Fen', 'Gus', 'Hal', 'Ivo', 'Jan'];
  for (const n of names) accounts.createCharacter(a, n);
  assert.equal(a.characters.length, 10);
  assert.throws(() => accounts.createCharacter(a, 'Kai'), GameError, 'eleventh refused');
  assert.throws(() => accounts.createCharacter(b, 'ana'), GameError, 'name taken on another account');
  assert.equal(accounts.createCharacter(b, 'mira').name, 'Mira', 'names are capitalised');
  assert.equal(accounts.createCharacter(b, 'Olek').room, world.START_ROOM, 'new characters start in East Square');
});

test('moving: walk between rooms, and be stopped where there is no exit', () => {
  const { accounts, game } = setup();
  const acc = accounts.register('Alpha', 'secret1');
  accounts.createCharacter(acc, 'Ana');
  const ana = connect(game, acc, 'Ana');

  game.command(ana.player, 'north');
  assert.equal(ana.player.character.room, 'north-lane');
  assert.match(ana.last(), /^North Lane/);

  game.command(ana.player, 'n');
  assert.equal(ana.player.character.room, 'north-lane', 'no exit north from North Lane');
  assert.equal(ana.last(), 'You can\'t go that way.');

  game.command(ana.player, 's');
  game.command(ana.player, 'e');
  assert.equal(ana.player.character.room, 'east-gate', 'short directions work');
});

test('look: shows the room name, description, exits and who is here', () => {
  const { accounts, game } = setup();
  const acc = accounts.register('Alpha', 'secret1');
  accounts.createCharacter(acc, 'Ana');
  accounts.createCharacter(acc, 'Bor');
  const ana = connect(game, acc, 'Ana');
  connect(game, acc, 'Bor');
  game.command(ana.player, 'look');
  const lines = ana.last().split('\n');
  assert.equal(lines[0], 'East Square');
  assert.equal(lines[1], world.rooms['east-square'].description);
  assert.equal(lines[2], 'Exits: north, east, south, west.');
  assert.equal(lines[3], 'Here: Bor.');
});

test('say: reaches people in the same room and nobody else', () => {
  const { accounts, game } = setup();
  const acc = accounts.register('Alpha', 'secret1');
  for (const n of ['Ana', 'Bor', 'Cyr']) accounts.createCharacter(acc, n);
  const ana = connect(game, acc, 'Ana');
  const bor = connect(game, acc, 'Bor');
  const cyr = connect(game, acc, 'Cyr');
  game.command(cyr.player, 'west');
  cyr.seen.length = 0;
  bor.seen.length = 0;

  game.command(ana.player, 'say Hello there');
  assert.equal(ana.last(), 'You say, "Hello there"');
  assert.equal(bor.last(), 'Ana says, "Hello there"');
  assert.equal(cyr.seen.length, 0, 'someone in another room hears nothing');

  game.command(ana.player, "'Short form");
  assert.equal(bor.last(), 'Ana says, "Short form"');
});

test('autosave: a reloaded game puts the character back where they were', () => {
  const first = setup();
  const acc = first.accounts.register('Alpha', 'secret1');
  first.accounts.createCharacter(acc, 'Ana');
  const ana = connect(first.game, acc, 'Ana');
  first.game.command(ana.player, 'south');
  first.game.tick(5);
  // No explicit save or quit: moving alone must have saved, within 5 seconds.

  const second = setup(first.dir); // a fresh server reading the same save folder
  const reloaded = second.accounts.login('Alpha', 'secret1');
  assert.equal(second.accounts.findCharacter(reloaded, 'Ana').room, 'south-row');
  const again = connect(second.game, reloaded, 'Ana');
  assert.equal(again.player.character.room, 'south-row');
});

test('web server: serves the page and handles register, login and characters', async () => {
  const { server } = createServer({ dataDir: tempDir() });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (p, body) => fetch(base + p, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  try {
    const page = await fetch(`${base}/`);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /Iron Torvah/);
    assert.equal((await fetch(`${base}/../package.json`)).status, 404, 'no other files served');

    const reg = await (await post('/api/register', { name: 'Webby', password: 'secret1' })).json();
    assert.ok(reg.token);
    assert.equal((await post('/api/login', { name: 'Webby', password: 'nope-nope' })).status, 401);
    const login = await (await post('/api/login', { name: 'Webby', password: 'secret1' })).json();
    const made = await (await post('/api/characters', { token: login.token, name: 'Vera' })).json();
    assert.deepEqual(made.characters, ['Vera']);
    assert.equal((await post('/api/characters', { token: 'bad', name: 'Zed' })).status, 400, 'bad token refused');
  } finally {
    server.close();
  }
});
