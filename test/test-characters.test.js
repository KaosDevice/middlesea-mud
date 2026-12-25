// Ready-made test characters (design/archive/test-characters-draft.md, approved by
// the user on 23 December 2026, "Build it").
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { BUILDS, CAMPS, statsAt } = require('../server/test-characters');
const { CLASSES, GODS } = require('../server/class-data');
const { pools } = require('../server/characters');
const { itemView, mayWearWeight } = require('../server/items');
const SIM = require('../sim/rules').CLASSES;

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const ALL = Object.keys(BUILDS).flatMap((c) => (CLASSES[c].god ? Object.keys(GODS).map((g) => [c, g]) : [[c, null]]));

function world() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
  const made = createServer({ dataDir, log: () => {} });
  const gm = made.accounts.register('Warden', 'secret1');
  gm.gm = true;
  const join = (acc, name) => {
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    return { player, ch: player.character, text: () => seen.join('\n'), say: (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); } };
  };
  const real = (acc, name) => {
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    const ch = made.accounts.findCharacter(acc, name);
    Object.assign(ch, { room: 'west-square/west-square', zone: { started: true, done: true }, level: 6 });
    return ch;
  };
  const make = (over = {}) => made.game.testCharacters.make(gm, { name: 'Tess', className: 'warrior', level: 25, ...over });
  return { ...made, dataDir, gm, join, real, make, tc: made.game.testCharacters };
}

test('every class and god, at every fifth level: right skills, raises spent, gear they can use, full pools', () => {
  const w = world();
  w.make();
  const ch = w.accounts.findCharacter(w.gm, 'Tess');
  for (const [className, god] of ALL) {
    for (let level = 5; level <= 100; level += 5) {
      for (const gear of ['found', 'plain']) {
        const at = `${className} ${god} ${level} ${gear}`;
        w.tc.build(ch, w.tc.check({ className, god, level, gear }));
        assert.equal(w.game.raises.waiting(ch), 0, at);
        assert.ok(ch.raises.every((p) => p.length === 2 && p[0] !== p[1]), at);
        assert.ok(Object.values(ch.stats).every((s) => s <= 25), at);
        assert.deepEqual(ch.skills, w.game.classes.skillsFor(className, god).filter((s) => s.level <= level).map((s) => s.id), at);
        for (const item of Object.values(ch.equipment)) {
          const t = w.game.inventory.templates[item.t];
          assert.ok(t, `${at}: ${item.t}`);
          const v = itemView(t, item);
          assert.ok(v.level <= level && !t.unique, `${at}: ${item.t}`);
          assert.ok(v.kind !== 'armour' || mayWearWeight(className, v.weight), `${at}: ${item.t}`);
          assert.ok(w.game.classes.mayWield(ch, t), `${at}: ${item.t}`);
          if (gear === 'plain') assert.ok(!item.q && !item.b, at);
        }
        const max = pools(ch);
        assert.deepEqual([ch.hits, ch.stamina, ch.power], [max.hits, max.stamina, max.power], at);
        assert.ok(w.game.inventory.fits(ch, []), `${at}: the pack holds it all`);
      }
    }
  }
});

test('the stats are the ones the simulator tunes with', () => {
  for (const [cls, b] of Object.entries(BUILDS)) {
    assert.deepEqual(b.stats, SIM[cls].stats);
    assert.deepEqual(b.grow, SIM[cls].grow);
  }
  assert.deepEqual(statsAt('warrior', 10).raises, [['str', 'hea'], ['dex', 'str']]);
});

test('every camp is a real place to rest, and suits the level', () => {
  const w = world();
  for (const [, id] of CAMPS) assert.ok(w.game.rooms[id] && w.game.rooms[id].rest, id);
  assert.equal(w.tc.camp(5), 'west-square/pig-and-shield');
  assert.equal(w.tc.camp(29), 'tribe-lands/crossing-camp');
  assert.equal(w.tc.camp(100), 'last-door/doorway');
});

test('dungeon doors: only the ones the level allows', () => {
  const w = world();
  assert.deepEqual(w.tc.doors(48).map((d) => d.level), [15, 23, 35, 48]);
  assert.equal(w.tc.doors().length, 6);
  assert.throws(() => w.make({ level: 25, start: 'keep/inlet-path' }), /too high/);
  assert.throws(() => w.make({ level: 25, start: 'west-square/west-square' }), /too high/);
  const door = w.tc.doors(25)[1].id;
  w.make({ level: 25, start: door });
  assert.equal(w.accounts.findCharacter(w.gm, 'Tess').room, door);
});

test('stories more than ten levels below are finished, and any an open one needs', () => {
  const w = world();
  const { quests } = w.game.quests.script;
  for (const level of [5, 25, 50, 80, 100]) {
    const done = w.tc.storiesDone(level);
    for (const [id, q] of Object.entries(quests)) {
      if (q.daily) assert.ok(!done.includes(id), `${id} is a daily`);
      else if (q.level < level - 10) assert.ok(done.includes(id), `${id} at ${level}`);
      if (!q.daily && q.level <= level && q.after) assert.ok(done.includes(q.after), `${q.after} before ${id} at ${level}`);
    }
  }
  assert.ok(w.tc.storiesDone(50).length > 5);
});

test('made on the GM\'s own account, saved, logged, and it plays straight away', () => {
  const w = world();
  assert.match(w.make({ level: 50, className: 'priest', god: 'praxas' }), /Made the test character Tess: level 50 priest of Praxas, in found gear, at The Windbreak/);
  const saved = JSON.parse(fs.readFileSync(path.join(w.dataDir, 'accounts', 'warden.json'), 'utf8')).characters[0];
  assert.equal(saved.test, true);
  assert.equal(saved.level, 50);
  const t = w.join(w.gm, 'Tess');
  assert.equal(t.ch.room, 'deep-ice/windbreak');
  assert.doesNotMatch(t.text(), /cot|Stat raises waiting/);
  assert.match(t.say('who'), /Tess \(test\)/);
  assert.match(t.say('score'), /level 50 priest/);
  assert.match(w.game.gmScreen.log.at(-1).text, /Made the test character/);
});

test('bad requests make nothing', () => {
  const w = world();
  assert.throws(() => w.make({ level: 4 }), /5 to 100/);
  assert.throws(() => w.make({ level: 101 }), /5 to 100/);
  assert.throws(() => w.make({ className: 'constructor' }), /Pick a class/);
  assert.throws(() => w.make({ className: 'priest' }), /A priest needs a god/);
  assert.throws(() => w.make({ className: 'priest', god: 'toString' }), /needs a god/);
  assert.throws(() => w.make({ gear: 'golden' }), /found gear or plain/);
  assert.throws(() => w.make({ name: 'A1' }), /3 to 16 letters/);
  assert.equal(w.gm.characters.length, 0);
});

test('gm remake: another level and class, nothing left over, at the new camp', () => {
  const w = world();
  w.make();
  const t = w.join(w.gm, 'Tess');
  Object.assign(t.ch, { poison: { kind: 'venom', rounds: 3 }, corpses: [{ room: 'west-square/west-square', name: 'the corpse of Tess', items: [] }] });
  w.game.death.owners.set('tess', { account: w.gm, character: t.ch });
  t.player.effects = { haste: 3 };
  assert.match(t.say('gm remake 60 priest praxas'), /you are now a level 60 priest of Praxas, in found gear, at The Wardens' Post/);
  assert.equal(t.ch.room, 'below/wardens-post');
  assert.equal(t.ch.name, 'Tess');
  assert.equal(t.ch.poison, undefined);
  assert.equal(t.ch.corpses, undefined);
  assert.equal(w.game.death.owners.has('tess'), false);
  assert.deepEqual(t.player.effects, {});
  t.say('gm remake 70');
  assert.deepEqual([t.ch.level, t.ch.className, t.ch.god], [70, 'priest', 'praxas'], 'class and god kept');
  t.say('gm remake 30 holy warrior krakatal plain');
  assert.deepEqual([t.ch.level, t.ch.className, t.ch.god], [30, 'holy warrior', 'krakatal']);
  assert.ok(Object.values(t.ch.equipment).every((i) => !i.q));
  t.say('gm remake 30 mage');
  assert.equal(t.ch.god, null);
  assert.match(t.say('gm remake'), /Give a level from 5 to 100/);
  assert.match(t.say('gm remake 30 wizard'), /Pick a class/);
  assert.equal(t.ch.className, 'mage');
});

test('gm remake refuses in a fight, and never changes a real character', () => {
  const w = world();
  w.make();
  const t = w.join(w.gm, 'Tess');
  w.game.combat.spawn('proving-ground/rat', t.ch.room);
  t.say('gm spawn rat');
  t.say('kill rat');
  assert.ok(w.game.combat.inFight(t.player));
  assert.match(t.say('gm remake 60'), /finish the fight/);
  assert.equal(t.ch.level, 25);
  w.real(w.gm, 'Realone');
  const r = w.join(w.gm, 'Realone');
  const before = JSON.stringify(r.ch.stats);
  assert.match(r.say('gm remake 60'), /isn't a test character/);
  assert.equal(r.ch.level, 6);
  assert.equal(JSON.stringify(r.ch.stats), before);
  // Somebody who isn't a GM doesn't have the command at all.
  const acc = w.accounts.register('Plainacct', 'secret1');
  w.real(acc, 'Nobody').test = true;
  assert.match(w.join(acc, 'Nobody').say('gm remake 60'), /Unknown command/);
});

test('deleting: only your own test characters, and not while they\'re playing', () => {
  const w = world();
  w.make();
  w.real(w.gm, 'Realone');
  const acc = w.accounts.register('Plainacct', 'secret1');
  w.real(acc, 'Other').test = true;
  assert.throws(() => w.tc.delete(w.gm, 'Realone'), /isn't a test character/);
  assert.throws(() => w.tc.delete(w.gm, 'Other'), /no character by that name/);
  assert.throws(() => w.tc.delete(acc, 'Other'), /for GMs/);
  const t = w.join(w.gm, 'Tess');
  assert.throws(() => w.tc.delete(w.gm, 'Tess'), /in the world/);
  w.game.leave(t.player);
  assert.match(w.tc.delete(w.gm, 'Tess'), /Deleted the test character Tess/);
  assert.deepEqual(w.gm.characters.map((c) => c.name), ['Realone']);
  w.make(); // and the name is free again
});

test('a level 100 one isn\'t announced as a new Warden, made or earned', () => {
  const w = world();
  const acc = w.accounts.register('Plainacct', 'secret1');
  w.real(acc, 'Watcher');
  const other = w.join(acc, 'Watcher');
  w.make({ level: 100 });
  const t = w.join(w.gm, 'Tess');
  w.game.madeWarden(t.player);
  assert.doesNotMatch(other.text(), /new Warden/);
});

test('the page\'s requests are for GMs only', async () => {
  const w = world();
  w.accounts.register('Plainacct', 'secret1');
  await new Promise((r) => w.server.listen(0, '127.0.0.1', r));
  const post = async (url, body) => {
    const res = await fetch(`http://127.0.0.1:${w.server.address().port}${url}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { status: res.status, body: await res.json() };
  };
  try {
    const { token } = (await post('/api/login', { name: 'Plainacct', password: 'secret1' })).body;
    for (const url of ['test-options', 'test-make', 'test-delete']) {
      assert.equal((await post(`/api/gm/${url}`, { token, name: 'Tess', className: 'mage', level: 20 })).status, 400, url);
    }
    const gm = (await post('/api/login', { name: 'Warden', password: 'secret1' })).body.token;
    assert.equal((await post('/api/gm/test-make', { token: gm, name: 'Tess', className: 'mage', level: 20 })).status, 200);
    const o = (await post('/api/gm/test-options', { token: gm })).body;
    assert.deepEqual(o.mine, [{ name: 'Tess', label: 'Tess, level 20 mage' }]);
    assert.equal(o.classes.length, 6);
    assert.equal((await post('/api/gm/test-delete', { token: gm, name: 'Tess' })).status, 200);
  } finally {
    w.server.closeAllConnections();
    await new Promise((r) => w.server.close(r));
  }
});
