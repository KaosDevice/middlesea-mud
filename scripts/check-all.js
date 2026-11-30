// Runs every check the project relies on and says plainly whether they pass:
// the area checker, the combat fingerprints and all tests.
//
//   npm run check-all
//
// The fingerprints below are the approved combat numbers. They change only
// when the user chooses to change combat numbers (handoff, rule 11); then
// update them here and in design/handoff.md together.

const { spawnSync } = require('child_process');
const path = require('path');

const FINGERPRINTS = {
  precast: '77a0b5d6b593',        // node sim/run.js --precast
  skills: 'bbc65eda2884',         // node sim/run.js --precast --skills (the class balance, 30 Nov 2026; was f19072e1237b)
  before: 'f19072e1237b',         // node sim/run.js --precast --skills --before (the skills run before the class balance)
};

function node(args, cwd) {
  const r = spawnSync(process.execPath, args, { cwd, encoding: 'utf8' });
  return { ok: r.status === 0, out: (r.stdout || '') + (r.stderr || '') };
}

function fingerprintOf(out) {
  const m = out.match(/Fingerprint: ([0-9a-f]+)/);
  return m ? m[1] : null;
}

// Runs all checks in the project folder `root`. Returns { ok, lines, tests }.
function checkAll(root = path.join(__dirname, '..')) {
  const lines = [];
  let ok = true;
  const report = (passed, text) => { lines.push(`${passed ? 'pass' : 'FAIL'}  ${text}`); if (!passed) ok = false; };

  const areas = node(['scripts/check-areas.js'], root);
  const areaLine = areas.out.trim().split('\n').pop();
  report(areas.ok, `area checker: ${areaLine}`);

  for (const [name, args] of [['precast', ['sim/run.js', '--precast']], ['skills', ['sim/run.js', '--precast', '--skills']], ['before', ['sim/run.js', '--precast', '--skills', '--before']]]) {
    const got = fingerprintOf(node(args, root).out);
    const want = FINGERPRINTS[name];
    report(got === want, `fingerprint ${args.slice(1).join(' ')}: ${got || 'none'}${got === want ? '' : ` (should be ${want})`}`);
  }

  const t = node(['--test', 'test/'], root);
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
  const r = checkAll(root);
  console.log(r.lines.join('\n'));
  process.exit(r.ok ? 0 : 1);
}
