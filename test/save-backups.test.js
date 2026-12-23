// The daily copy of the saves, and putting one back (design/test-characters-
// draft.md, section 7). Every test uses its own save folder.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { SaveBackups } = require('../server/save-backups');

const SCRIPT = path.join(__dirname, '..', 'scripts', 'restore-saves.js');

function saves() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
  fs.mkdirSync(path.join(dataDir, 'accounts'));
  const put = (f, value) => fs.writeFileSync(path.join(dataDir, f), JSON.stringify(value));
  const get = (f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8'));
  put('accounts/anna.json', { level: 1 });
  put('shops.json', { a: 1 });
  let now = new Date(2026, 11, 1, 12);
  const said = [];
  const b = new SaveBackups(dataDir, { clock: () => now, log: (t) => said.push(t) });
  const day = (n) => { now = new Date(2026, 11, n, 12); };
  return { dataDir, put, get, b, day, said, has: (f) => fs.existsSync(path.join(dataDir, f)) };
}

// Not spawnSync: the "running" test's stand-in for the game is in this process.
const run = (args, typed) => new Promise((resolve) => {
  const p = spawn(process.execPath, [SCRIPT, ...args]);
  let out = '';
  p.stdout.on('data', (d) => { out += d; });
  p.stderr.on('data', (d) => { out += d; });
  p.on('close', (status) => resolve({ status, out }));
  p.stdin.end(typed);
});

// A port with nothing on it, so a real game on 4000 doesn't matter.
const freePort = () => new Promise((resolve) => {
  const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
});

test('one copy a day, of accounts and the rest, and only the last 14 are kept', () => {
  const s = saves();
  assert.equal(s.b.daily(), true);
  assert.equal(s.b.daily(), false, 'once a day');
  assert.ok(s.has('save-backups/2026-12-01/accounts/anna.json'));
  assert.ok(s.has('save-backups/2026-12-01/shops.json'));
  for (let d = 2; d <= 20; d++) { s.day(d); s.b.daily(); }
  assert.equal(s.b.list().length, 14);
  assert.deepEqual([s.b.list()[0], s.b.list()[13]], ['2026-12-20', '2026-12-07']);
});

test('no accounts: no copy, and old ones stay', () => {
  const s = saves();
  s.b.daily();
  fs.unlinkSync(path.join(s.dataDir, 'accounts/anna.json'));
  s.day(2);
  assert.equal(s.b.daily(), false);
  assert.deepEqual(s.b.list(), ['2026-12-01']);
});

test('a copy that fails is said once in the log, and doesn\'t stop anything', () => {
  const s = saves();
  fs.writeFileSync(path.join(s.dataDir, 'save-backups'), 'in the way');
  assert.equal(s.b.daily(), false);
  assert.equal(s.b.daily(), false);
  assert.equal(s.said.length, 1);
  assert.match(s.said[0], /FAILED/);
});

test('restoring: everybody goes back, and it can be undone', () => {
  const s = saves();
  s.b.daily();
  s.put('accounts/anna.json', { level: 9 });
  s.put('accounts/bram.json', { level: 2 });
  const aside = s.b.restore('2026-12-01');
  assert.equal(s.get('accounts/anna.json').level, 1);
  assert.ok(!s.has('accounts/bram.json'), 'made since');
  s.b.restore(aside);
  assert.equal(s.get('accounts/anna.json').level, 9);
  assert.equal(s.get('accounts/bram.json').level, 2);
  assert.throws(() => s.b.restore('../accounts'), /no copy called/);
});

test('a damaged copy changes nothing', () => {
  const s = saves();
  s.b.daily();
  fs.writeFileSync(path.join(s.dataDir, 'save-backups/2026-12-01/accounts/anna.json'), '{"lev');
  s.put('accounts/anna.json', { level: 9 });
  assert.throws(() => s.b.restore('2026-12-01'));
  assert.equal(s.get('accounts/anna.json').level, 9);
});

test('the script: lists, asks, restores; Enter changes nothing', async () => {
  const s = saves();
  const args = [`--data=${s.dataDir}`, `--port=${await freePort()}`];
  assert.match((await run(args, '\n')).out, /no copies of the saves yet/);
  s.b.daily();
  s.put('accounts/anna.json', { level: 9 });
  const none = await run(args, '\n');
  assert.match(none.out, /1\. 2026-12-01 \(1 account\)/);
  assert.match(none.out, /Nothing changed/);
  assert.equal(s.get('accounts/anna.json').level, 9);
  const done = await run(args, '1\n');
  assert.equal(done.status, 0, done.out);
  assert.match(done.out, /back to 2026-12-01/);
  assert.equal(s.get('accounts/anna.json').level, 1);
});

test('the script refuses while the game is running', async () => {
  const s = saves();
  s.b.daily();
  s.put('accounts/anna.json', { level: 9 });
  const game = net.createServer((c) => c.destroy());
  await new Promise((r) => game.listen(0, '127.0.0.1', r));
  try {
    const r = await run([`--data=${s.dataDir}`, `--port=${game.address().port}`], '1\n');
    assert.match(r.out, /The game is running/);
    assert.equal(s.get('accounts/anna.json').level, 9);
  } finally { await new Promise((r) => game.close(r)); }
});
