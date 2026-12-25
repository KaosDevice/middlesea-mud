// Walking waits a few seconds to be saved, and the tests' quick passwords never
// reach the game (24 December 2026, the user: "Build the two removals").
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { createServer } = require('../server/index');

const ROOT = path.join(__dirname, '..');
const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const BUILD = { ancestry: 'dwarf', spend: { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 } };
const START = 'west-square/west-square';

function world(names = ['Vera']) {
  const dataDir = tempDir();
  const w = createServer({ dataDir, log: () => {} });
  const account = w.accounts.register('Walker', 'secret1');
  const players = names.map((name) => {
    const ch = w.accounts.createCharacter(account, name);
    w.accounts.finishCharacter(account, name, BUILD);
    Object.assign(ch, { room: START, zone: { done: true } });
    const p = w.game.enter(account, name, () => {});
    ch.room = START;
    w.game.save(p);
    return p;
  });
  let writes = 0;
  const { store } = w.accounts;
  const write = store.saveAccount;
  store.saveAccount = function saveAccount(a) { writes += 1; return write.call(this, a); };
  const saved = (name = names[0]) => JSON.parse(fs.readFileSync(path.join(dataDir, 'accounts', 'walker.json'), 'utf8')).characters.find((c) => c.name === name).room;
  // Out by the first way and back again, n rooms in all.
  const walk = (p, n) => {
    for (let i = 0; i < n; i++) {
      const from = p.character.room;
      const dir = i % 2 ? Object.entries(w.game.rooms[from].exits).find(([, to]) => to === START)[0] : 'east';
      w.game.command(p, dir);
      assert.notEqual(p.character.room, from, `walked ${dir}`);
    }
  };
  return { ...w, players, player: players[0], walk, saved, writes: () => writes };
}

test('walking doesn\'t write the save file, and five seconds later it does, once', () => {
  const w = world();
  w.walk(w.player, 21);
  assert.equal(w.writes(), 0);
  assert.equal(w.saved(), START);
  for (let i = 0; i < 4; i++) w.game.tick(1);
  assert.equal(w.writes(), 0);
  w.game.tick(1);
  assert.equal(w.writes(), 1);
  assert.equal(w.saved(), w.player.character.room);
  assert.notEqual(w.saved(), START);
  for (let i = 0; i < 60; i++) w.game.tick(1);
  assert.equal(w.writes(), 1, 'standing still writes nothing more');
});

test('someone who never stops walking is still saved every five seconds', () => {
  const w = world();
  for (let i = 0; i < 20; i++) { w.walk(w.player, 2); w.game.tick(1); }
  assert.equal(w.writes(), 4);
});

test('leaving saves where you are at once', () => {
  const w = world();
  w.walk(w.player, 1);
  w.game.leave(w.player);
  assert.equal(w.saved(), w.player.character.room);
  assert.notEqual(w.saved(), START);
});

test('any other save takes the walk along, and it isn\'t written again', () => {
  const w = world();
  w.walk(w.player, 1);
  w.game.save(w.player);
  assert.equal(w.saved(), w.player.character.room);
  for (let i = 0; i < 10; i++) w.game.tick(1);
  assert.equal(w.writes(), 1);
});

test('a walk into a fight is still saved in five seconds', () => {
  const w = world();
  w.walk(w.player, 1);
  w.game.combat.inFight = () => true; // resting stops in a fight; this mustn't
  w.game.combat.fightTick = () => {};
  for (let i = 0; i < 5; i++) w.game.tick(1);
  assert.equal(w.writes(), 1);
  assert.equal(w.saved(), w.player.character.room);
});

test('being moved any other way still saves at once', () => {
  const w = world();
  w.game.moveTo(w.player, null, null, 'west-square/west-gate');
  assert.equal(w.writes(), 1);
  assert.equal(w.saved(), 'west-square/west-gate');
});

test('the game itself scrambles passwords the slow, safe way', () => {
  // In a program of its own, without what run-tests.js loads.
  const code = `
    const { Accounts } = require('./server/accounts');
    const a = new Accounts({ listAccounts: () => [], loadAccount: () => null, saveAccount() {} }, 'x').register('Someone', 'secret1');
    console.log(JSON.stringify([a.salt, a.hash]));`;
  const env = { ...process.env };
  delete env.NODE_OPTIONS;
  const r = spawnSync(process.execPath, ['-e', code], { cwd: ROOT, env, encoding: 'utf8' });
  const [salt, hash] = JSON.parse(r.stdout);
  // The strong setting, spelled out. scrypt (not scryptSync) is never the quick one.
  return new Promise((resolve, reject) => {
    crypto.scrypt('secret1', salt, 64, { N: 16384, r: 8, p: 1 }, (err, key) => {
      try { assert.ifError(err); assert.equal(hash, key.toString('hex')); resolve(); } catch (e) { reject(e); }
    });
  });
});

test('nothing in the game loads the quick passwords', () => {
  for (const f of fs.readdirSync(path.join(ROOT, 'server'))) {
    assert.ok(!fs.readFileSync(path.join(ROOT, 'server', f), 'utf8').includes('quick-passwords'), f);
  }
  const { scripts } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  for (const s of ['start', 'start-lan', 'restart', 'set-password']) assert.ok(!/quick|run-tests/.test(scripts[s]), s);
});
