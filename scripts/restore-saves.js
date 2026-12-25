// Puts back a daily copy of the saves (design/archive/test-characters-draft.md,
// section 7):
//
//   npm.cmd run restore-saves
//
// Lists the copies and asks which. The saves as they are now are put aside
// first, so a restore can be undone the same way. Refuses while the game is
// running, because it would save its own copy over the top.
//
// --data=<folder>  another save folder (for tests)
// --port=<number>  the port the game would be on (4000)

const net = require('net');
const path = require('path');
const readline = require('readline');
const { SaveBackups } = require('../server/save-backups');

const option = (name) => (process.argv.find((a) => a.startsWith(`--${name}=`)) || '').slice(name.length + 3);
const dataDir = path.resolve(option('data') || path.join(__dirname, '..', 'data'));
const port = Number(option('port') || 4000);

const running = () => new Promise((resolve) => {
  const s = net.connect({ port, host: '127.0.0.1' });
  const done = (yes) => { s.destroy(); resolve(yes); };
  s.setTimeout(2000, () => done(false));
  s.on('connect', () => done(true));
  s.on('error', () => done(false));
});

async function main() {
  if (await running()) {
    console.log('The game is running. Close it first, then try again. Nothing changed.');
    return 1;
  }
  const backups = new SaveBackups(dataDir);
  const names = backups.list();
  if (!names.length) {
    console.log('There are no copies of the saves yet.');
    return 1;
  }
  console.log('Copies of the saves:');
  names.forEach((n, i) => {
    const accounts = backups.files(path.join(backups.dir, n)).filter((f) => f.startsWith('accounts')).length;
    console.log(`  ${i + 1}. ${n.replace(/^before-restore-/, 'before the restore of ')} (${accounts} account${accounts === 1 ? '' : 's'})`);
  });
  console.log('Everybody goes back to that day. The saves as they are now are put aside first.');
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const typed = await new Promise((resolve) => { rl.question('Which number? (Enter for none) ', resolve); rl.on('close', () => resolve('')); });
  rl.close();
  const name = /^\d+$/.test(typed.trim()) ? names[Number(typed) - 1] : null;
  if (!name) {
    console.log('\nNothing changed.');
    return 1;
  }
  const aside = backups.restore(name);
  console.log(`\nThe saves are back to ${name}. What you had is kept as ${aside}, and is in this list next time.`);
  return 0;
}

main().then((code) => process.exit(code)).catch((err) => {
  console.log(`That didn't work: ${err.message}`);
  process.exit(1);
});
