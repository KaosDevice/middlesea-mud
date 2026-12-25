// Runs every check the project relies on and says plainly whether they pass:
// the area checker, the combat fingerprints and all tests, side by side.
//
//   npm run check-all
//
// The fingerprints below are the approved combat numbers. They change only
// when the user chooses to change combat numbers (handoff, rule 11); then
// update them here and in design/handoff.md together.

const { spawn } = require('child_process');
const path = require('path');
const { testArgs, testEnv } = require('./run-tests.js');

const FINGERPRINTS = {
  precast: '77a0b5d6b593',        // node sim/run.js --precast
  skills: 'fa3e1aec4762',         // node sim/run.js --precast --skills (priests' Defence, 24 Dec 2026; was bbc65eda2884)
  before: 'f19072e1237b',         // node sim/run.js --precast --skills --before (the skills run before the class balance)
};

function node(args, cwd, env = process.env) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, args, { cwd, env });
    let out = '';
    for (const s of [p.stdout, p.stderr]) { s.setEncoding('utf8'); s.on('data', (d) => { out += d; }); }
    p.on('error', (err) => resolve({ ok: false, out: out + err }));
    p.on('close', (code) => resolve({ ok: code === 0, out }));
  });
}

function fingerprintOf(out) {
  const m = out.match(/Fingerprint: ([0-9a-f]+)/);
  return m ? m[1] : null;
}

// Runs all checks in the project folder `root`. Resolves to { ok, lines, tests }.
async function checkAll(root = path.join(__dirname, '..')) {
  const lines = [];
  let ok = true;
  const report = (passed, text) => { lines.push(`${passed ? 'pass' : 'FAIL'}  ${text}`); if (!passed) ok = false; };

  const PRINTS = [['precast', ['sim/run.js', '--precast']], ['skills', ['sim/run.js', '--precast', '--skills']], ['before', ['sim/run.js', '--precast', '--skills', '--before']]];
  // test/check-all.test.js works out the same three fingerprints again, for
  // "npm test" on its own; here they're compared below, so it's left out.
  const [areas, t, ...prints] = await Promise.all([
    node(['scripts/check-areas.js'], root),
    node(testArgs(root, ['check-all.test.js']), root, testEnv()),
    ...PRINTS.map(([, args]) => node(args, root)),
  ]);

  const areaLine = areas.out.trim().split('\n').pop();
  report(areas.ok, `area checker: ${areaLine}`);

  for (const [i, [name, args]] of PRINTS.entries()) {
    const got = fingerprintOf(prints[i].out);
    const want = FINGERPRINTS[name];
    report(got === want, `fingerprint ${args.slice(1).join(' ')}: ${got || 'none'}${got === want ? '' : ` (should be ${want})`}`);
  }

  const count = k => { const m = t.out.match(new RegExp(`^ℹ ${k} (\\d+)`, 'm')); return m ? Number(m[1]) : null; };
  const tests = count('tests'), failed = count('fail');
  report(t.ok && failed === 0, `tests: ${count('pass')} of ${tests} pass`);
  if (!t.ok) lines.push(t.out.split('\n').filter(l => /^not ok|^\s+(error|expected|actual):/.test(l)).slice(0, 20).join('\n'));

  lines.push(ok ? 'All checks pass.' : 'Some checks FAILED (see above).');
  return { ok, lines, tests };
}

module.exports = { checkAll, FINGERPRINTS, fingerprintOf };

if (require.main === module) {
  const root = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '..');
  checkAll(root).then((r) => {
    console.log(r.lines.join('\n'));
    process.exit(r.ok ? 0 : 1);
  });
}
