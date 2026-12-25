// Checks a Google Drive backup after it has been downloaded back:
// the zip and bundle must match the README's checksums, and a fresh clone
// of the bundle must pass every check (npm run check-all) on its own.
//
//   npm run backup-verify -- --readme <README.txt> --zip <downloaded zip> --bundle <downloaded bundle>
//
// The clone goes in a temporary folder and is deleted afterwards.

const { execFileSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { checkAll } = require('./check-all.js');

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const sha256 = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

async function main() {
  const readme = arg('readme'), zip = arg('zip'), bundle = arg('bundle');
  if (!readme || !zip || !bundle) {
    console.error('Usage: npm run backup-verify -- --readme <README.txt> --zip <zip> --bundle <bundle>');
    process.exit(1);
  }
  const text = fs.readFileSync(readme, 'utf8');
  const want = kind => (text.match(new RegExp(`([0-9a-f]{64})  iron-torvah-${kind}-`)) || [])[1];
  let ok = true;
  for (const [kind, file] of [['files', zip], ['history', bundle]]) {
    const got = sha256(file);
    const match = got === want(kind);
    if (!match) ok = false;
    console.log(`${match ? 'pass' : 'FAIL'}  ${kind === 'files' ? 'zip' : 'bundle'} checksum ${match ? 'matches the README' : `is ${got}, README says ${want(kind)}`}`);
  }
  if (!ok) { console.log('Backup NOT verified: a download does not match.'); process.exit(1); }

  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-verify-'));
  try {
    execFileSync('git', ['clone', '-q', path.resolve(bundle), clone], { stdio: 'ignore' });
    const head = execFileSync('git', ['log', '--oneline', '-1'], { cwd: clone, encoding: 'utf8' }).trim();
    console.log(`pass  the bundle clones (${head})`);
    const r = await checkAll(clone);
    console.log(r.lines.join('\n'));
    ok = r.ok;
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
  console.log(ok ? 'Backup verified.' : 'Backup NOT verified.');
  process.exit(ok ? 0 : 1);
}

main();
