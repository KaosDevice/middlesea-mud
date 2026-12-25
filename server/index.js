// The web server: serves the page, handles logins, and carries game text.
// Text goes to the browser over a "server-sent events" stream; commands come
// back as small POST requests. Uses only what ships with Node.js.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Store } = require('./store');
const { Accounts } = require('./accounts');
const { Game } = require('./game');
const { GameError } = require('./errors');
const { loadWorld, formatError } = require('./areas');
const { guideHtml } = require('./help');
const { STATS, STAT_NAMES, LANGUAGES, ANCESTRIES } = require('./ancestries');
const { isReady, BASE, POINTS, MIN, MAX_AT_CREATION } = require('./characters');
const config = require('./config');
const { NEVER, ALWAYS } = require('./rng');
const { RoomEditor } = require('./room-editor');
const { SaveBackups } = require('./save-backups');
const { LoginLimits, waitWords } = require('./login-limits');

// What the character set-up screens need to know.
const SETUP_OPTIONS = {
  stats: STATS.map((id) => ({ id, name: STAT_NAMES[id] })),
  base: BASE,
  points: POINTS,
  min: MIN,
  max: MAX_AT_CREATION,
  extraLanguages: Object.entries(LANGUAGES).filter(([id]) => id !== 'common').map(([id, name]) => ({ id, name })),
  ancestries: Object.entries(ANCESTRIES).map(([id, a]) => ({
    id, name: a.name, blurb: a.blurb, plus: a.plus, minus: a.minus, choice: a.choice || null,
    language: a.language ? LANGUAGES[a.language] : null, traits: a.traits,
  })),
};

const PUBLIC_FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/client.js': ['client.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  // The GM screen (step 10, design/archive/gm-screen-draft.md). The page itself is
  // harmless; its data and actions are for GM accounts only (gmAccount).
  '/gm': ['gm.html', 'text/html; charset=utf-8'],
  '/gm.js': ['gm.js', 'text/javascript; charset=utf-8'],
};
const MAX_BODY = 32 * 1024; // room descriptions from the GM screen can run long

// The big parts of the status data (the map, the gear list and the skill
// buttons) go to the page only when they've changed: they were 95% of it.
// "same" names the ones left out, and the page keeps what it has. One of
// these for each connection, so a new one always starts with everything.
const BIG_PARTS = ['map', 'gear', 'skills'];
function onlyChanged() {
  const sent = {};
  return (data) => {
    const out = { ...data };
    const same = [];
    for (const part of BIG_PARTS) {
      const now = JSON.stringify(data[part]);
      if (now !== undefined && now === sent[part]) { delete out[part]; same.push(part); }
      sent[part] = now;
    }
    return same.length ? { ...out, same } : out;
  };
}

// fumbles: the dice for critical misses and misfires (their own stream, so
// a test's scripted fight dice don't shift). A test that passes rng gets
// none unless it passes fumbles too.
// wanders: the dice for wandering monsters (server/wander.js); a test that
// passes rng gets none turning up unless it passes wanders too.
// tower: the dice for the lighthouse (server/lighthouse.js): the roll, which
// monsters and their levels; a test that passes rng gets the lowest of each
// unless it passes tower too. captives: the same, for somebody to take home
// (server/escort.js). luck: whether sneaking, praying, reading or talking gets
// past a quest's foe (server/quests.js); a test that passes rng always does.
function createServer({ dataDir, areasDir = config.AREAS_DIR, startRoom = config.START_ROOM, log = console.log, rng, fumbles, wanders, tower, captives, luck, clock }) {
  const first = loadWorld(areasDir, startRoom);
  if (first.errors.length) {
    throw new Error(`The area files have problems, so the game can't start:\n${first.errors.map((e) => `  ${formatError(e)}`).join('\n')}`);
  }
  // The starting kit must exist in a world that has items. A world with no
  // items at all (some test worlds) gives just the kit's coins.
  let kit = config.KIT;
  if (!Object.keys(first.items).length) kit = { wear: [], carry: [], coins: config.KIT.coins };
  const missingKit = [...kit.wear, ...kit.carry].filter((id) => !first.items[id]);
  if (missingKit.length) throw new Error(`The starting kit names items that don't exist: ${missingKit.join(', ')}.`);
  const accounts = new Accounts(new Store(dataDir), startRoom);
  const game = new Game({
    accounts, rooms: first.rooms, startRoom, monsters: first.monsters, spawns: first.spawns, items: first.items, kit, ...(rng ? { rng, fumbles: fumbles || NEVER } : {}), ...(fumbles ? { fumbles } : {}), ...(rng ? { wanders: wanders || NEVER } : {}), ...(wanders ? { wanders } : {}), ...(rng ? { tower: tower || NEVER } : {}), ...(tower ? { tower } : {}), ...(rng ? { captives: captives || NEVER } : {}), ...(captives ? { captives } : {}), ...(rng ? { luck: luck || ALWAYS } : {}), ...(luck ? { luck } : {}), ...(clock ? { clock } : {}),
  });

  // Live reload: re-read every area file. If anything is wrong, keep the
  // last good world and say what's wrong and where.
  function reloadAreas() {
    const next = loadWorld(areasDir, startRoom);
    if (next.errors.length) {
      log(`Area files NOT reloaded; keeping the last good version. Problems:\n${next.errors.map((e) => `  ${formatError(e)}`).join('\n')}`);
      return { ok: false, errors: next.errors };
    }
    game.replaceRooms(next.rooms, next);
    log(`Area files reloaded: ${Object.keys(next.rooms).length} rooms.`);
    return { ok: true, errors: [] };
  }

  // Rooms and areas: editing rooms from the GM screen (design/archive/rooms-areas-draft.md).
  const editor = new RoomEditor({ areasDir, backupsDir: path.join(dataDir, 'area-backups'), reload: reloadAreas, game, ...(clock ? { clock } : {}) });

  // Watch the areas folder; editors often save in several bursts, so wait
  // a moment for things to settle before reloading.
  let watcher = null;
  let timer = null;
  function watchAreas() {
    watcher = fs.watch(areasDir, () => {
      // The GM screen's own saves reload at once; don't reload twice.
      if (Date.now() - editor.lastWrite < 1500) return;
      clearTimeout(timer);
      timer = setTimeout(reloadAreas, 300);
    });
  }
  function stopWatching() {
    clearTimeout(timer);
    if (watcher) watcher.close();
    clearInterval(ticker);
  }

  // Things that run on a timer have nobody to hand an error back to, so an
  // error there would stop the whole server. Instead: write it to the log
  // and carry on. The same error every second is written once, then once a
  // minute with a count, so the log stays readable. Each part of the game
  // keeps its own count, so two faults at once don't fill the log.
  const lastErrors = new Map(); // what -> { text, repeats }
  function safely(what, run) {
    try {
      run();
    } catch (err) {
      const text = `${what}: ${err && err.stack ? err.stack : err}`;
      const lastError = lastErrors.get(what) || { text: null, repeats: 0 };
      lastErrors.set(what, lastError);
      if (text === lastError.text) {
        lastError.repeats += 1;
        if (lastError.repeats % 60 === 0) log(`The same error again (${lastError.repeats} times now) in ${what}.`);
        return;
      }
      lastError.text = text;
      lastError.repeats = 0;
      log(`ERROR in ${text}\nThe game carries on.`);
    }
  }

  // Once a second: regeneration and anything else that runs on time.
  let ticker = null;
  const tickOnce = () => safely('the game tick', () => game.tick(1, safely));
  function startTicking() {
    ticker = setInterval(tickOnce, 1000);
  }
  const limits = new LoginLimits(clock ? () => clock().getTime() : undefined);
  const sessions = new Map(); // token -> { accountKey, player }

  const json = (res, status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
  };

  const readBody = (req) => new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new GameError('Request too large.')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch { reject(new GameError('Bad request.')); }
    });
    req.on('error', reject);
  });

  const newSession = (account) => {
    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, { accountKey: account.key, player: null });
    return token;
  };

  const sessionFor = (token) => {
    const s = typeof token === 'string' ? sessions.get(token) : null;
    if (!s) throw new GameError('Please log in again.');
    return s;
  };

  const characterList = (account) => account.characters.map((c) => c.name);
  // Characters made before step 3 (or just named) still need setting up.
  const needSetup = (account) => account.characters.filter((c) => !isReady(c)).map((c) => c.name);

  async function api(req, res, url) {
    const route = `${req.method} ${url.pathname}`;

    if (route === 'POST /api/register') {
      const { name, password } = await readBody(req);
      const account = accounts.register(name, password);
      return json(res, 200, { token: newSession(account), account: account.name, characters: [] });
    }

    if (route === 'POST /api/login') {
      const { name, password } = await readBody(req);
      const from = req.socket.remoteAddress;
      const wait = limits.wait(from, name);
      if (wait) return json(res, 429, { error: `Too many wrong passwords. Try again in ${waitWords(wait)}.` });
      const account = accounts.login(name, password);
      if (!account) {
        limits.wrong(from, name);
        return json(res, 401, { error: 'Wrong login name or password.' });
      }
      limits.right(from, name);
      return json(res, 200, {
        token: newSession(account), account: account.name, characters: characterList(account), needSetup: needSetup(account), gm: Boolean(account.gm),
      });
    }

    if (route === 'POST /api/characters') {
      const { token, name } = await readBody(req);
      const session = sessionFor(token);
      const account = accounts.load(session.accountKey);
      accounts.createCharacter(account, name);
      return json(res, 200, { characters: characterList(account), needSetup: needSetup(account) });
    }

    if (route === 'GET /api/setup-options') return json(res, 200, SETUP_OPTIONS);

    if (route === 'POST /api/login-state') {
      const { token } = await readBody(req);
      const account = accounts.load(sessionFor(token).accountKey);
      return json(res, 200, { account: account.name, characters: characterList(account), needSetup: needSetup(account), gm: Boolean(account.gm) });
    }

    if (route === 'POST /api/characters/setup') {
      const { token, name, build } = await readBody(req);
      const session = sessionFor(token);
      const account = accounts.load(session.accountKey);
      accounts.finishCharacter(account, name, build);
      return json(res, 200, { characters: characterList(account), needSetup: needSetup(account) });
    }

    if (route === 'GET /api/stream') {
      const session = sessionFor(url.searchParams.get('token'));
      const account = accounts.load(session.accountKey);
      const wanted = accounts.findCharacter(account, url.searchParams.get('character'));
      if (!wanted) throw new GameError('No character by that name on this account.');
      if (!isReady(wanted)) throw new GameError(`${wanted.name} needs setting up before playing.`);
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      // If the connection drops, the browser tries again after 3 seconds.
      res.write('retry: 3000\n\n');
      const send = (text) => res.write(`data: ${JSON.stringify(text)}\n\n`);
      let closed = false;
      // Closing on purpose (quit, or logged in from somewhere else) says
      // "bye" first, so the page knows not to reconnect.
      const close = () => { if (!closed) { closed = true; res.end('event: bye\ndata: {}\n\n'); } };
      // The status bar's data goes as its own event type, so it never shows as text.
      const changed = onlyChanged();
      const status = (data) => { if (!closed) res.write(`event: status\ndata: ${JSON.stringify(changed(data))}\n\n`); };
      const player = game.enter(account, url.searchParams.get('character'), send, close, status);
      session.player = player;
      const ping = setInterval(() => res.write(': ping\n\n'), 25000);
      req.on('close', () => {
        clearInterval(ping);
        closed = true;
        game.leave(player);
        if (session.player === player) session.player = null;
      });
      return undefined;
    }

    if (route === 'POST /api/command') {
      const { token, text } = await readBody(req);
      const session = sessionFor(token);
      if (!session.player) throw new GameError('You are not in the world.');
      game.command(session.player, text);
      return json(res, 200, { ok: true });
    }

    if (url.pathname.startsWith('/api/gm/')) return gmApi(req, res, url, route);

    return json(res, 404, { error: 'Not found.' });
  }

  // ---------- The GM screen (step 10) ----------
  // Every GM request checks the account is a GM, not just the page.
  const gmAccount = (token) => {
    const account = accounts.load(sessionFor(token).accountKey);
    if (!account || !account.gm) throw new GameError('This page is for GMs.');
    return account;
  };

  async function gmApi(req, res, url, route) {
    if (route === 'GET /api/gm/stream') {
      gmAccount(url.searchParams.get('token'));
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.write('retry: 3000\n\n'); // after a drop, the browser tries again in 3 seconds
      const push = () => safely('the GM screen update', () => res.write(`data: ${JSON.stringify(game.gmScreen.snapshot())}\n\n`));
      push();
      const every = setInterval(push, 1000);
      req.on('close', () => clearInterval(every));
      return undefined;
    }
    if (req.method !== 'POST') return json(res, 404, { error: 'Not found.' });
    const body = await readBody(req);
    const gm = gmAccount(body.token);
    const done = (text) => json(res, 200, { ok: true, text });
    switch (url.pathname) {
      case '/api/gm/check': return json(res, 200, { ok: true, account: gm.name });
      case '/api/gm/lists': return json(res, 200, game.gmScreen.lists());
      case '/api/gm/player': return json(res, 200, game.gmScreen.detail(body.name));
      case '/api/gm/broadcast': return done(game.gmScreen.broadcast(gm.name, body.text));
      case '/api/gm/spawn': return done(game.gmScreen.spawn(gm.name, body.monster, { room: body.room, player: body.player }));
      case '/api/gm/give': return done(game.gmScreen.give(gm.name, body.player, body.item, body.count));
      case '/api/gm/move': return done(game.gmScreen.move(gm.name, body.player, body.room));
      case '/api/gm/answer': return done(game.gmScreen.answer(gm.name, body.id, body.text));
      case '/api/gm/close': return done(game.gmScreen.close(gm.name, body.id));
      // Ready-made test characters, on the GM's own account
      case '/api/gm/test-options': return json(res, 200, game.testCharacters.options(gm));
      case '/api/gm/test-make': return done(game.testCharacters.make(gm, body));
      case '/api/gm/test-delete': return done(game.testCharacters.delete(gm, body.name));
      // Rooms and areas
      case '/api/gm/rooms': return json(res, 200, editor.lists());
      case '/api/gm/room': return json(res, 200, editor.room(body.id));
      case '/api/gm/room-save': return done(editor.save(gm.name, body.id, body.changes || {}));
      case '/api/gm/room-new': { const made = editor.newRoom(gm.name, body); return json(res, 200, { ok: true, text: made.text, id: made.id }); }
      default: return json(res, 404, { error: 'Not found.' });
    }
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    try {
      if (url.pathname.startsWith('/api/')) return await api(req, res, url);
      // The player guide, built from the same text as "help <topic>".
      if (req.method === 'GET' && (url.pathname === '/guide' || url.pathname === '/guide/')) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end(guideHtml());
      }
      const file = PUBLIC_FILES[url.pathname];
      if (req.method !== 'GET' || !file) return json(res, 404, { error: 'Not found.' });
      const body = fs.readFileSync(path.join(__dirname, '..', 'public', file[0]));
      res.writeHead(200, { 'Content-Type': file[1], 'Cache-Control': 'no-store' });
      return res.end(body);
    } catch (err) {
      if (res.headersSent) return res.end();
      if (err instanceof GameError) return json(res, 400, { error: err.message });
      console.error(err);
      return json(res, 500, { error: 'Something went wrong on the server.' });
    }
  });

  server.on('close', stopWatching);
  return { server, game, accounts, reloadAreas, watchAreas, startTicking, tickOnce, stopWatching, editor };
}

// Where the server listens. Normally this PC only; "--lan" (the user's yes,
// 26 November 2026, notes 7.1) lets other PCs on the home network in too.
function listenOptions(argv = [], env = {}) {
  return { port: Number(env.PORT || 4000), host: argv.includes('--lan') ? '0.0.0.0' : '127.0.0.1' };
}

// This PC's addresses on the home network, for the startup message.
function lanAddresses(interfaces = require('os').networkInterfaces()) {
  const found = [];
  for (const list of Object.values(interfaces)) {
    for (const a of list || []) {
      if ((a.family === 'IPv4' || a.family === 4) && !a.internal) found.push(a.address);
    }
  }
  return found;
}

if (require.main === module) {
  const { port, host } = listenOptions(process.argv.slice(2), process.env);
  // Save folder: --data=<folder> or MUD_DATA_DIR, else data/ in the project.
  const dataArg = process.argv.find((a) => a.startsWith('--data='));
  const dataDir = path.resolve(
    dataArg ? dataArg.slice('--data='.length) : process.env.MUD_DATA_DIR || path.join(__dirname, '..', 'data'),
  );
  // Area files: --areas=<folder>, else areas/ in the project. (Lets a test
  // copy of the game edit a copy of the areas from the GM screen.)
  const areasArg = process.argv.find((a) => a.startsWith('--areas='));
  const areasDir = areasArg ? path.resolve(areasArg.slice('--areas='.length)) : config.AREAS_DIR;
  let made;
  try {
    made = createServer({ dataDir, areasDir });
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
  const { server, watchAreas, startTicking } = made;
  watchAreas();
  startTicking();
  new SaveBackups(dataDir).start(); // a copy of the saves each day (design/archive/test-characters-draft.md, section 7)
  server.listen(port, host, () => {
    console.log(`Iron Torvah is running at http://localhost:${port}`);
    if (host === '127.0.0.1') return;
    const addresses = lanAddresses();
    console.log('Other PCs on your home network can connect too, at:');
    for (const a of addresses) console.log(`  http://${a}:${port}`);
    if (!addresses.length) console.log('  (no network address found: is this PC on a network?)');
    console.log('If Windows asks, allow it on private networks only. Passwords are not encrypted on the network.');
  });
}

module.exports = { createServer, onlyChanged, listenOptions, lanAddresses };
