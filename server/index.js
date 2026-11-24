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
const world = require('./world');

const PUBLIC_FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/client.js': ['client.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
};
const MAX_BODY = 10 * 1024;

function createServer({ dataDir }) {
  const accounts = new Accounts(new Store(dataDir), world.START_ROOM);
  const game = new Game({ accounts, rooms: world.rooms, startRoom: world.START_ROOM });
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

  async function api(req, res, url) {
    const route = `${req.method} ${url.pathname}`;

    if (route === 'POST /api/register') {
      const { name, password } = await readBody(req);
      const account = accounts.register(name, password);
      return json(res, 200, { token: newSession(account), account: account.name, characters: [] });
    }

    if (route === 'POST /api/login') {
      const { name, password } = await readBody(req);
      const account = accounts.login(name, password);
      if (!account) return json(res, 401, { error: 'Wrong login name or password.' });
      return json(res, 200, { token: newSession(account), account: account.name, characters: characterList(account) });
    }

    if (route === 'POST /api/characters') {
      const { token, name } = await readBody(req);
      const session = sessionFor(token);
      const account = accounts.load(session.accountKey);
      accounts.createCharacter(account, name);
      return json(res, 200, { characters: characterList(account) });
    }

    if (route === 'GET /api/stream') {
      const session = sessionFor(url.searchParams.get('token'));
      const account = accounts.load(session.accountKey);
      if (!accounts.findCharacter(account, url.searchParams.get('character'))) {
        throw new GameError('No character by that name on this account.');
      }
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      const send = (text) => res.write(`data: ${JSON.stringify(text)}\n\n`);
      let closed = false;
      const close = () => { if (!closed) { closed = true; res.end(); } };
      const player = game.enter(account, url.searchParams.get('character'), send, close);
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

    return json(res, 404, { error: 'Not found.' });
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    try {
      if (url.pathname.startsWith('/api/')) return await api(req, res, url);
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

  return { server, game, accounts };
}

if (require.main === module) {
  const port = Number(process.env.PORT || 4000);
  // Save folder: --data=<folder> or MUD_DATA_DIR, else data/ in the project.
  const dataArg = process.argv.find((a) => a.startsWith('--data='));
  const dataDir = path.resolve(
    dataArg ? dataArg.slice('--data='.length) : process.env.MUD_DATA_DIR || path.join(__dirname, '..', 'data'),
  );
  const { server } = createServer({ dataDir });
  // Only this PC can connect for now.
  server.listen(port, '127.0.0.1', () => {
    console.log(`Iron Torvah is running at http://localhost:${port}`);
  });
}

module.exports = { createServer };
