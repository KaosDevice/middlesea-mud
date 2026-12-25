// Runs all the tests: npm test. Also used by check-all.js.
//
// The same as "node --test", but the tests' made-up passwords are scrambled
// the quick way (quick-passwords.js). Plain "node --test test/" still works,
// only slower.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// What to give node, to run every test in the project folder `root` except
// the files named in `skip`.
function testArgs(root, skip = []) {
  const files = fs.readdirSync(path.join(root, 'test')).filter((f) => f.endsWith('.test.js') && !skip.includes(f));
  return ['--test', ...files.map((f) => `test/${f}`)];
}

// Loads quick-passwords.js in every test, and in any script a test starts.
// Forward slashes and quotes, because the project folder's name has a space.
function testEnv(env = process.env) {
  const file = path.join(__dirname, 'quick-passwords.js').replace(/\\/g, '/');
  return { ...env, NODE_OPTIONS: `${env.NODE_OPTIONS || ''} --require "${file}"`.trim() };
}

module.exports = { testArgs, testEnv };

if (require.main === module) {
  const root = path.join(__dirname, '..');
  spawn(process.execPath, testArgs(root), { cwd: root, env: testEnv(), stdio: 'inherit' })
    .on('close', (code) => process.exit(code === null ? 1 : code));
}
