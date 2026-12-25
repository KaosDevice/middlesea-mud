// The GM screen (build step 10; design/archive/gm-screen-draft.md, approved 28
// November 2026): its own page at /gm, for GM accounts only; watching
// who's online, broadcasting, spawning, giving and moving (players see the
// world, never a GM's name), and players' appeals.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

// A world with a GM account (Warden) and players; join() puts a character
// in the world. clock: a fake clock, moved on with later().
function world({ dataDir = tempDir() } = {}) {
  let now = Date.parse('2026-11-28T12:00:00Z');
  const made = createServer({ dataDir, log: () => {}, clock: () => new Date(now) });
  const gmAcc = made.accounts.load('warden') || made.accounts.register('Warden', 'secret1');
  gmAcc.gm = true;
  made.accounts.save(gmAcc);
  const join = (name, room = 'west-square/west-square') => {
    const key = `${name}acct`.toLowerCase();
    const acc = made.accounts.load(key) || made.accounts.register(`${name}acct`, 'secret1');
    if (!made.accounts.findCharacter(acc, name)) {
      made.accounts.createCharacter(acc, name);
      made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
      Object.assign(made.accounts.findCharacter(acc, name), { room, zone: { started: true, done: true }, level: 6 });
    }
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    made.game.command(player, 'prompt off');
    seen.length = 0;
    const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
    return { player, ch: player.character, seen, say, text: () => seen.join('\n'), clear: () => { seen.length = 0; } };
  };
  const later = (ms) => { now += ms; };
  return { ...made, gm: made.game.gmScreen, join, later, dataDir };
}

async function listening(w) {
  await new Promise((r) => w.server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${w.server.address().port}`;
  const post = async (url, body) => {
    const res = await fetch(base + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { status: res.status, body: await res.json() };
  };
  return { base, post };
}

test('only GM accounts get the GM screen\'s data and actions; the login says who is a GM', async () => {
  const w = world();
  w.accounts.register('Plainacct', 'secret1');
  const { base, post } = await listening(w);
  try {
    const gmLogin = await post('/api/login', { name: 'Warden', password: 'secret1' });
    assert.equal(gmLogin.body.gm, true);
    const plainLogin = await post('/api/login', { name: 'Plainacct', password: 'secret1' });
    assert.equal(plainLogin.body.gm, false);
    for (const url of ['/api/gm/check', '/api/gm/lists', '/api/gm/broadcast', '/api/gm/spawn', '/api/gm/give', '/api/gm/move', '/api/gm/answer', '/api/gm/close', '/api/gm/player']) {
      const r = await post(url, { token: plainLogin.body.token, text: 'hi' });
      assert.equal(r.status, 400, url);
      assert.equal(r.body.error, 'This page is for GMs.', url);
    }
    const stream = await fetch(`${base}/api/gm/stream?token=${plainLogin.body.token}`);
    assert.equal(stream.status, 400);
    assert.equal((await post('/api/gm/lists', { token: 'nonsense' })).body.error, 'Please log in again.');
    const lists = await post('/api/gm/lists', { token: gmLogin.body.token });
    assert.equal(lists.status, 200);
    assert.ok(lists.body.monsters.some((m) => m.id === 'near-tundra/white-wolf' && /^a white wolf \(level \d+, The near tundra\)$/.test(m.label)));
    assert.ok(lists.body.items.length > 300);
    assert.ok(lists.body.rooms.some((r) => r.id === 'west-square/west-square' && r.label === 'West Square, West Square and the west gate'));
    // The pages: /gm, and the game page's pop-out button (hidden until a GM logs in).
    const page = await (await fetch(`${base}/gm`)).text();
    assert.match(page, /<title>Iron Torvah: GM screen<\/title>/);
    assert.match(await (await fetch(`${base}/gm.js`)).text(), /\/api\/gm\/stream/);
    assert.match(await (await fetch(`${base}/`)).text(), /<button type="button" id="game-gm-button" hidden>GM screen<\/button>/);
  } finally {
    w.server.close();
  }
});

test('the stream sends a snapshot of the world to GMs', async () => {
  const w = world();
  w.join('Ana');
  const { base, post } = await listening(w);
  const token = (await post('/api/login', { name: 'Warden', password: 'secret1' })).body.token;
  const ctrl = new AbortController();
  try {
    const res = await fetch(`${base}/api/gm/stream?token=${token}`, { signal: ctrl.signal });
    assert.match(res.headers.get('content-type'), /text\/event-stream/);
    // The stream starts with "retry:" (how soon to reconnect), then the
    // first snapshot.
    const reader = res.body.getReader();
    let got = '';
    while (!/^data: .*\n\n/m.test(got)) got += Buffer.from((await reader.read()).value).toString('utf8');
    const first = JSON.parse(/^data: (.*)$/m.exec(got)[1]);
    assert.equal(first.players[0].name, 'Ana');
  } finally {
    ctrl.abort();
    w.server.close();
  }
});

test('watching: who is online, where, Hits, what they are doing, and idle time', () => {
  const w = world();
  const ana = w.join('Ana');
  w.join('Borek', 'proving-ground/yard');
  w.later(65 * 1000);
  ana.say('look');
  w.later(5 * 1000);
  const s = w.gm.snapshot();
  assert.deepEqual(s.players.map((p) => p.name), ['Ana', 'Borek']);
  const a = s.players[0];
  assert.equal(a.account, 'Anaacct');
  assert.equal(a.where, 'West Square, West Square and the west gate');
  assert.equal(a.level, 6);
  assert.ok(a.maxHits > 0 && a.hits > 0 && a.hits <= a.maxHits);
  assert.equal(a.idle, 5);
  assert.equal(s.players[1].idle, 70);
  assert.equal(s.uptime, 70);
  // Fighting shows in "Doing".
  w.gm.spawn('Warden', 'proving-ground/rat', { player: 'Borek' });
  const bo = w.game.players.get('borek');
  w.game.command(bo, 'kill rat');
  assert.match(w.gm.snapshot().players[1].doing, /^fighting a mine rat/);
  // More about one player.
  const d = w.gm.detail('Ana');
  assert.equal(d.name, 'Ana');
  assert.match(d.money, /copper|silver|gold|nothing|no money|0/);
  assert.ok(Array.isArray(d.carrying) && Array.isArray(d.wearing) && Array.isArray(d.quests));
  assert.throws(() => w.gm.detail('Nobody'), /Nobody isn't in the world\./);
});

test('broadcast: everyone sees a voice of the world, in yellow, with no GM name', () => {
  const w = world();
  const ana = w.join('Ana');
  const bo = w.join('Borek', 'proving-ground/yard');
  const sent = [];
  w.game.players.get('ana').send = (t) => sent.push(t);
  const line = w.gm.broadcast('Warden', '  The game restarts {red}in five minutes.  ');
  assert.equal(sent[0], '{yellow}A voice carries across Iron Torvah: "The game restarts redin five minutes."{/}', 'no color codes from the GM text');
  assert.match(bo.text(), /^A voice carries across Iron Torvah: "The game restarts redin five minutes\."$/);
  assert.doesNotMatch(bo.text(), /Warden/);
  assert.equal(line, 'Broadcast: "The game restarts redin five minutes."');
  assert.throws(() => w.gm.broadcast('Warden', '   '), /Type a message first\./);
  assert.ok(ana);
});

test('spawn: in a room or where a player is; the room sees it arrive; it stays until killed', () => {
  const w = world();
  const bo = w.join('Borek', 'proving-ground/rat-pit');
  const before = w.game.combat.monstersIn('proving-ground/rat-pit').length;
  const line = w.gm.spawn('Warden', 'near-tundra/white-wolf', { player: 'Borek' });
  assert.equal(line, 'Spawned a white wolf in The Rat Pit, The proving ground (GM test area).');
  assert.equal(w.game.combat.monstersIn('proving-ground/rat-pit').length, before + 1);
  assert.match(bo.text(), /^A white wolf arrives\./);
  assert.doesNotMatch(bo.text(), /Warden|GM/);
  w.gm.spawn('Warden', 'proving-ground/rat', { room: 'proving-ground/yard' });
  assert.ok(w.game.combat.monstersIn('proving-ground/yard').some((m) => m.template === 'proving-ground/rat'));
  assert.throws(() => w.gm.spawn('Warden', 'nothing/here', { room: 'proving-ground/yard' }), /Pick a monster\./);
  assert.throws(() => w.gm.spawn('Warden', 'proving-ground/rat', { room: 'nowhere/at-all' }), /Pick a room\./);
});

test('give: the player finds it in their pack; nobody else sees anything', () => {
  const w = world();
  const ana = w.join('Ana');
  const bo = w.join('Borek');
  ana.clear();
  const line = w.gm.give('Warden', 'Ana', 'common/torch');
  assert.equal(line, 'Gave a torch to Ana.');
  assert.match(ana.text(), /^You find a torch in your pack\./);
  assert.ok(ana.ch.inventory.some((i) => i.t === 'common/torch'));
  assert.equal(bo.text(), '');
  w.gm.give('Warden', 'Ana', 'common/shot', 25);
  assert.equal(ana.ch.inventory.find((i) => i.t === 'common/shot').n, 25);
  assert.throws(() => w.gm.give('Warden', 'Ana', 'common/nothing'), /Pick an item\./);
});

test('move: the world blurs; the rooms see them vanish and appear; a fight ends', () => {
  const w = world();
  const ana = w.join('Ana', 'proving-ground/yard');
  const watcher = w.join('Cyr', 'proving-ground/yard');
  const there = w.join('Borek', 'west-square/pig-and-shield');
  w.gm.spawn('Warden', 'proving-ground/rat', { player: 'Ana' });
  w.game.command(ana.player, 'kill rat');
  assert.ok(w.game.combat.inFight(ana.player));
  ana.clear(); watcher.clear(); there.clear();
  const line = w.gm.move('Warden', 'Ana', 'west-square/pig-and-shield');
  assert.equal(line, 'Moved Ana to The Pig and Shield, West Square and the west gate.');
  assert.equal(ana.ch.room, 'west-square/pig-and-shield');
  assert.equal(w.game.combat.inFight(ana.player), false);
  assert.match(ana.text(), /^The world blurs around you, and you find yourself somewhere else\.\nThe Pig and Shield/);
  assert.match(watcher.text(), /Ana vanishes\./);
  assert.match(there.text(), /Ana appears\./);
  for (const t of [ana.text(), watcher.text(), there.text()]) assert.doesNotMatch(t, /Warden|GM/);
  assert.throws(() => w.gm.move('Warden', 'Ana', 'nowhere/at-all'), /Pick a room\./);
});

test('appeals: sent and listed, at most 3 open, answered online in yellow, closed', () => {
  const w = world();
  const ana = w.join('Ana');
  assert.match(ana.say('appeal'), /You have no open appeals\./);
  assert.equal(ana.say('appeal my corpse is stuck in a {red}wall'), 'Your appeal is sent. A GM will answer when they can.');
  const open = w.gm.snapshot().appeals;
  assert.equal(open.length, 1);
  assert.equal(open[0].character, 'Ana');
  assert.equal(open[0].text, 'my corpse is stuck in a redwall');
  assert.equal(open[0].where, 'West Square, West Square and the west gate');
  ana.say('appeal two');
  ana.say('appeal three');
  assert.match(ana.say('appeal four'), /You already have 3 open appeals\./);
  assert.match(ana.say('app'), /^Your open appeals:\n {2}1\. "my corpse is stuck in a redwall" \(waiting for an answer\)/, 'short form too');
  const sent = [];
  const real = ana.player.send;
  ana.player.send = (t) => { sent.push(t); real(t); };
  w.gm.answer('Warden', 1, 'Fixed: it is in West Square now.');
  assert.equal(sent[0], '{yellow}An answer to your appeal: "Fixed: it is in West Square now."{/}');
  assert.doesNotMatch(sent[0], /Warden/);
  assert.match(ana.say('appeal'), /1\. "my corpse is stuck in a redwall" Answer: "Fixed: it is in West Square now\."/);
  w.gm.close('Warden', 1);
  assert.equal(w.gm.snapshot().appeals.length, 2);
  assert.throws(() => w.gm.close('Warden', 1), /No open appeal with that number\./);
  assert.throws(() => w.gm.answer('Warden', 2, '  '), /Type an answer first\./);
});

test('appeals and the GM log are saved; an answer reaches a player who was away when they come back', () => {
  const dataDir = tempDir();
  const w = world({ dataDir });
  const ana = w.join('Ana');
  ana.say('appeal I fell through the ice');
  w.game.leave(ana.player);
  w.gm.answer('Warden', 1, 'Pulled you out.');
  const saved = JSON.parse(fs.readFileSync(path.join(dataDir, 'appeals.json'), 'utf8'));
  assert.equal(saved.open[0].answer, 'Pulled you out.');
  assert.equal(saved.open[0].delivered, false);
  const log = JSON.parse(fs.readFileSync(path.join(dataDir, 'gm-log.json'), 'utf8'));
  assert.equal(log[0].gm, 'Warden');
  assert.equal(log[0].text, 'Answered appeal 1 from Ana: "Pulled you out."');
  // A restart later, Ana comes back.
  const again = world({ dataDir });
  assert.equal(again.gm.snapshot().appeals.length, 1, 'the appeal came through the restart');
  assert.equal(again.gm.snapshot().log.length, 1, 'so did the GM log');
  const acc = again.accounts.load('anaacct');
  const first = [];
  const p = again.game.enter(acc, 'Ana', (t) => first.push(plain(t)), () => {});
  assert.ok(first.includes('An answer to your appeal: "Pulled you out."'));
  again.game.leave(p);
  const second = [];
  again.game.enter(acc, 'Ana', (t) => second.push(plain(t)), () => {});
  assert.ok(!second.includes('An answer to your appeal: "Pulled you out."'), 'delivered only once');
});

test('an answer waiting for an offline player shows when they next come in', () => {
  const dataDir = tempDir();
  const w = world({ dataDir });
  const ana = w.join('Ana');
  ana.say('appeal help');
  w.game.leave(ana.player);
  w.gm.answer('Warden', 1, 'On my way.');
  const acc = w.accounts.load('anaacct');
  const seen = [];
  w.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  assert.ok(seen.includes('An answer to your appeal: "On my way."'));
  assert.equal(w.gm.snapshot().appeals[0].delivered, true);
});

test('appeal is in "help commands" and "help stuck"', () => {
  const w = world();
  const ana = w.join('Ana');
  assert.match(ana.say('help commands'), /^appeal <what's wrong>: ask the GMs for help/m);
  assert.match(ana.say('help stuck'), /^DEATH AND MENHIRS/);
  assert.match(ana.say('help appeal'), /type "appeal" and say what's wrong/);
});
