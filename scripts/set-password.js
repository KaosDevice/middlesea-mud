// Gives an account a new password (the user's yes, 29 November 2026):
//
//   npm run set-password -- <login name>
//
// Asks for the new password twice; nothing shows while you type. Only a
// new salted hash is saved, never the password. The running game keeps
// accounts in memory, so if it's running it is stopped first and started
// again afterwards (as "npm run restart" does; anyone playing is dropped).
//
// --data=<folder>  another save folder (for tests). The game isn't stopped
//                  or started then.

const path = require('path');
const readline = require('readline');
const { Store } = require('../server/store');
const { Accounts } = require('../server/accounts');

const args = process.argv.slice(2);
const dataArg = args.find((a) => a.startsWith('--data='));
const name = args.find((a) => !a.startsWith('--'));
const dataDir = path.resolve(dataArg ? dataArg.slice('--data='.length) : path.join(__dirname, '..', 'data'));
const realGame = !dataArg;

function fail(message) {
  console.log(message);
  process.exit(1);
}

// Typed lines: hidden at a keyboard, plain lines when piped in (tests).
function asker() {
  if (process.stdin.isTTY) {
    return (prompt) => new Promise((resolve) => {
      process.stdout.write(prompt);
      process.stdin.setRawMode(true);
      process.stdin.resume();
      let typed = '';
      const onData = (buf) => {
        for (const c of buf.toString('utf8')) {
          if (c === '\r' || c === '\n') {
            process.stdin.setRawMode(false);
            process.stdin.pause();
            process.stdin.removeListener('data', onData);
            process.stdout.write('\n');
            resolve(typed);
            return;
          }
          if (c === '\u0003') { process.stdout.write('\n'); fail('Stopped. Nothing changed.'); }
          if (c === '\u0008' || c === '\u007f') typed = typed.slice(0, -1);
          else typed += c;
        }
      };
      process.stdin.on('data', onData);
    });
  }
  const lines = [];
  const waiting = [];
  const rl = readline.createInterface({ input: process.stdin });
  rl.on('line', (l) => (waiting.length ? waiting.shift()(l) : lines.push(l)));
  rl.on('close', () => { while (waiting.length) waiting.shift()(''); });
  return (prompt) => {
    process.stdout.write(`${prompt}\n`);
    return new Promise((resolve) => (lines.length ? resolve(lines.shift()) : waiting.push(resolve)));
  };
}

async function main() {
  if (!name) fail('Usage: npm run set-password -- <login name>');
  if (!/^[A-Za-z]{3,16}$/.test(name)) fail('Login names are 3 to 16 letters. Nothing changed.');
  if (!new Store(dataDir).loadAccount(name.toLowerCase())) fail(`There is no account called "${name}". Nothing changed.`);
  const ask = asker();
  const first = await ask(`New password for ${name}: `);
  const second = await ask('Type it again: ');
  if (first !== second) fail('The two didn\'t match. Nothing changed.');
  if (first.length < 6) fail('Passwords need at least 6 characters. Nothing changed.');
  // The running game would save its own copy over the change: stop it first.
  const game = realGame ? require('./game-process') : null;
  const wasRunning = game ? game.stop() : false;
  const accounts = new Accounts(new Store(dataDir), null);
  accounts.setPassword(name, first);
  console.log(`The password for ${name} is changed.`);
  if (wasRunning && !game.start()) process.exit(1);
  process.exit(0);
}

main();
