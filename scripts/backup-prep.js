// Makes the three files for a Google Drive backup of the latest commit:
// iron-torvah-files-<commit>.zip, iron-torvah-history-<commit>.bundle and
// README-<commit>.txt (restore steps, older snapshots, checksums).
//
//   npm run backup-prep -- --out <folder> --note "<what's new>" --older "<id>,<id>,..."
//
// --out    a folder outside the project (Claude uses its scratchpad).
// --note   the "New since the last backup" paragraph, plain text.
// --older  commit ids of the backups already in the Drive folder (from a
//          search of the folder for "iron-torvah-files-"). They are listed
//          oldest first, by commit date.
// Refuses if anything isn't committed, or if any check fails.
// Uploading, trashing the old README and checking happen afterwards
// (handoff, backup routine; then npm run backup-verify).

const { execFileSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { checkAll } = require('./check-all.js');

const root = path.join(__dirname, '..');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function wrap(text, width = 72, indent = '') {
  const out = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (line && (indent + line + ' ' + word).length > width) { out.push(indent + line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) out.push(indent + line);
  return out.join('\n');
}

const sha256 = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

async function main() {
  const out = arg('out'), note = arg('note'), olderArg = arg('older');
  if (!out || !note || olderArg === undefined) {
    console.error('Usage: npm run backup-prep -- --out <folder> --note "<what\'s new>" --older "<id>,<id>,..."');
    process.exit(1);
  }
  if (git('status', '--porcelain')) {
    console.error('Not everything is committed; commit first, then back up.');
    process.exit(1);
  }
  const checks = await checkAll(root);
  console.log(checks.lines.join('\n'));
  if (!checks.ok) { console.error('Not backing up while a check fails.'); process.exit(1); }

  const commit = git('rev-parse', '--short=7', 'HEAD');
  const when = s => { try { return Number(git('log', '-1', '--format=%ct', s)); } catch { return Infinity; } };
  const older = [...new Set(olderArg.split(/[\s,]+/).filter(Boolean))]
    .filter(id => id !== commit)
    .map((id, i) => ({ id, t: when(id), i }))
    .sort((a, b) => a.t - b.t || a.i - b.i)
    .map(o => o.id);

  fs.mkdirSync(out, { recursive: true });
  const zip = path.join(out, `iron-torvah-files-${commit}.zip`);
  const bundle = path.join(out, `iron-torvah-history-${commit}.bundle`);
  git('archive', '--format=zip', '-o', zip, 'HEAD');
  execFileSync('git', ['bundle', 'create', bundle, '--all'], { cwd: root, stdio: 'ignore' });

  const date = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  const readme = [
    `Iron Torvah MUD backup - ${date} - commit ${commit} (latest)`,
    '',
    wrap(`${note.trim()} ${checks.tests} tests pass (npm test).`),
    '',
    `iron-torvah-files-${commit}.zip`,
    `  Every project file as of commit ${commit}. Unzip it anywhere to read them.`,
    '',
    `iron-torvah-history-${commit}.bundle`,
    '  The whole git repository, history included, in one file.',
    '  To restore it as a working project folder:',
    `    git clone iron-torvah-history-${commit}.bundle "MiddleSea MUD"`,
    '  Then, in that folder, start the game with: npm start',
    '  and open http://localhost:4000',
    '',
    'Save files (data/) are NOT in these backups: they hold password hashes',
    'and are kept out of git on purpose.',
    '',
    older.length
      ? wrap(`Older zips and bundles in this folder (${older.join(', ')}) are earlier snapshots and restore the same way.`)
      : 'This is the first backup in this folder.',
    '',
    'SHA-256 checksums (to check a download is intact):',
    `  ${sha256(zip)}  iron-torvah-files-${commit}.zip`,
    `  ${sha256(bundle)}  iron-torvah-history-${commit}.bundle`,
    '',
  ].join('\n');
  const readmePath = path.join(out, `README-${commit}.txt`);
  fs.writeFileSync(readmePath, readme);

  console.log(`\nBackup files for ${commit} (${older.length} older snapshots listed):`);
  for (const f of [zip, bundle, readmePath]) {
    console.log(`  sha256:${sha256(f)}:${f.replace(/\\/g, '/')}  (${fs.statSync(f).size} bytes)`);
  }
}

main();
