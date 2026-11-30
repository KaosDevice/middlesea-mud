// npm run check-all compares the combat fingerprints against the approved
// values it keeps; this makes sure those values are the current ones.
const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('child_process');
const path = require('path');
const { FINGERPRINTS, fingerprintOf } = require('../scripts/check-all.js');

const root = path.join(__dirname, '..');
const run = args => fingerprintOf(spawnSync(process.execPath, ['sim/run.js', ...args], { cwd: root, encoding: 'utf8' }).stdout);

test('check-all knows the current combat fingerprints', () => {
  assert.strictEqual(run(['--precast']), FINGERPRINTS.precast);
  assert.strictEqual(run(['--precast', '--skills']), FINGERPRINTS.skills);
  assert.strictEqual(run(['--precast', '--skills', '--before']), FINGERPRINTS.before);
});
