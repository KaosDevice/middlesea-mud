// A new password for an account (the user, 29 November 2026: "add a
// reset", then "build it"). Every test uses its own save folder with
// --data=, so the real game is never stopped or touched.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const SCRIPT = path.join(__dirname, '..', 'scripts', 'set-password.js');

function made() {
  const dataDir = tempDir();
  const s = createServer({ dataDir, log: () => {} });
  s.accounts.register('Gmtester', 'oldsecret1');
  return { dataDir, fresh: () => createServer({ dataDir, log: () => {} }).accounts };
}

const run = (dataDir, name, typed) => spawnSync(process.execPath, [SCRIPT, `--data=${dataDir}`, ...(name ? [name] : [])], { input: typed, encoding: 'utf8' });

test('setPassword: the new password works, the old one doesn\'t, and the salt is new', () => {
  const { fresh } = made();
  const accounts = fresh();
  const before = accounts.load('gmtester').salt;
  accounts.setPassword('Gmtester', 'newsecret2');
  const again = fresh();
  assert.ok(again.login('Gmtester', 'newsecret2'));
  assert.equal(again.login('Gmtester', 'oldsecret1'), null);
  assert.notEqual(again.load('gmtester').salt, before);
  assert.throws(() => again.setPassword('Nobody', 'whatever1'), /There is no account called "Nobody"/);
  assert.throws(() => again.setPassword('Gmtester', 'short'), /at least 6 characters/);
});

test('the script: typed twice, saved as a hash only', () => {
  const { dataDir, fresh } = made();
  const r = run(dataDir, 'gmtester', 'brandnew9\nbrandnew9\n');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /The password for gmtester is changed\./);
  assert.ok(fresh().login('Gmtester', 'brandnew9'));
  const file = fs.readFileSync(path.join(dataDir, 'accounts', 'gmtester.json'), 'utf8');
  assert.ok(!file.includes('brandnew9'), 'the password itself is never saved');
  assert.ok(!r.stdout.includes('brandnew9'), 'nor printed');
});

test('the script changes nothing when the two don\'t match, it\'s too short, or there\'s no such account', () => {
  const { dataDir, fresh } = made();
  let r = run(dataDir, 'gmtester', 'brandnew9\nbrandnew8\n');
  assert.equal(r.status, 1);
  assert.match(r.stdout, /The two didn't match\. Nothing changed\./);
  r = run(dataDir, 'gmtester', 'short\nshort\n');
  assert.match(r.stdout, /at least 6 characters\. Nothing changed\./);
  r = run(dataDir, 'nobody', 'brandnew9\nbrandnew9\n');
  assert.match(r.stdout, /There is no account called "nobody"\. Nothing changed\./);
  r = run(dataDir, '../accounts/gmtester', 'brandnew9\nbrandnew9\n');
  assert.match(r.stdout, /Login names are 3 to 16 letters/);
  r = run(dataDir, null, '');
  assert.match(r.stdout, /Usage: npm run set-password -- <login name>/);
  assert.ok(fresh().login('Gmtester', 'oldsecret1'), 'the old password still works');
});
