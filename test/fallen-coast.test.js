// The Fallen Coast (the user, 3 December 2026; design/archive/fallen-coast-draft.md,
// "Yes, build it"): southwest from the Serpent Stones to the Broken Cliff,
// down to a shore of four rooms, up from the Boulder Strand to a cliff top
// of four rooms, and a broken lighthouse ("enter" from the headland; ground,
// middle and lamp room, a trap door down to the cellar). Also the new "in"
// and "out" exits ("enter", "exit", "leave"). Its monsters are tested in
// test/scaled-ones.test.js and test/cliff-patrols.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { OPPOSITE_DIRECTION } = require('../server/areas');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const F = (id) => `fallen-coast/${id}`;

function join(made, login, name, room) {
  const acc = made.accounts.register(login, 'secret1');
  made.accounts.createCharacter(acc, name);
  made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = room;
  ch.zone = { started: true, done: true };
  ch.level = 12;
  const seen = [];
  const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { player, ch, seen, say };
}

// The rooms' own tests: the cliff top's patrols (test/cliff-patrols.test.js)
// are taken away so they don't stop the walk. The shore's wanderers never
// turn up here (a test that passes rng gets no wanderer dice). The
// lighthouse's door (test/lighthouse.test.js) is opened for Ana and Bora
// with nothing inside, so these test only the rooms.
function world(room = 'west-road/serpent-stones', { patrols = false } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: { pct: () => true, range: (lo, hi) => hi } });
  if (!patrols) {
    for (const m of [...made.game.combat.monsters]) if (m.room.startsWith('fallen-coast/')) made.game.combat.monsters.delete(m);
  }
  made.game.lighthouse.start(F('lighthouse-headland'), ['Ana', 'Bora'], false);
  return { ...made, ...join(made, 'Tester', 'Ana', room) };
}

test('13 rooms, every exit leads back the way it came, no menhir or campsite', () => {
  const w = world();
  const ids = Object.keys(w.game.rooms).filter((id) => id.startsWith('fallen-coast/'));
  assert.equal(ids.length, 13);
  for (const id of ids) {
    const r = w.game.rooms[id];
    assert.ok(!r.menhir && !r.rest, `${id} has no menhir or campsite`);
    for (const [dir, to] of Object.entries(r.exits)) {
      assert.equal(w.game.rooms[to].exits[OPPOSITE_DIRECTION[dir]], id, `${id} ${dir} leads back`);
    }
  }
  assert.equal(w.game.rooms['west-road/serpent-stones'].exits.southwest, F('broken-cliff'));
});

test('at the start only the two patrols are out: scouts at the Gully Edge, the roc on the headland', () => {
  const w = world('west-road/serpent-stones', { patrols: true });
  const ids = Object.keys(w.game.rooms).filter((id) => id.startsWith('fallen-coast/'));
  for (const id of ids) {
    const names = w.game.combat.monstersIn(id).map((m) => m.name);
    if (id === F('gully-edge')) assert.deepEqual(names, ['a scaled scout', 'a scaled scout', 'a scaled scout']);
    else if (id === F('lighthouse-headland')) assert.deepEqual(names, ['a sea roc']);
    else assert.deepEqual(names, [], id);
  }
});

test('the walk: cliff, shore, the climb, cliff top, lighthouse and back', () => {
  const w = world();
  const route = [
    ['sw', 'broken-cliff'], ['d', 'cliff-foot'], ['w', 'boulder-strand'], ['w', 'scree-run'],
    ['w', 'wreck-rocks'], ['e', 'scree-run'], ['e', 'boulder-strand'], ['u', 'wind-top'],
    ['e', 'gully-edge'], ['w', 'wind-top'], ['w', 'scrub-heath'], ['w', 'lighthouse-headland'],
    ['enter', 'lighthouse-ground'], ['up', 'lighthouse-middle'], ['up', 'lamp-room'],
    ['down', 'lighthouse-middle'], ['down', 'lighthouse-ground'], ['down', 'lighthouse-cellar'],
    ['up', 'lighthouse-ground'], ['exit', 'lighthouse-headland'],
  ];
  for (const [cmd, to] of route) {
    w.say(cmd);
    assert.equal(w.ch.room, F(to), `"${cmd}" goes to ${to}`);
  }
});

test('"enter" and "in" go in; "exit", "out" and "leave" come out; look says enter and exit', () => {
  const w = world(F('lighthouse-headland'));
  assert.match(w.say('look'), /Exits: east, enter\./);
  for (const into of ['enter', 'in']) {
    for (const back of ['exit', 'out', 'leave']) {
      w.say(into);
      assert.equal(w.ch.room, F('lighthouse-ground'), into);
      w.say(back);
      assert.equal(w.ch.room, F('lighthouse-headland'), back);
    }
  }
  w.say('enter');
  assert.match(w.say('look'), /Exits: up, down, exit\./);
  assert.deepEqual(w.game.statusData(w.player).exits, ['up', 'down', 'out']);
});

test('others see you go inside and arrive from outside', () => {
  const w = world(F('lighthouse-headland'));
  const bo = join(w, 'Other', 'Bora', F('lighthouse-headland'));
  bo.seen.length = 0;
  w.say('enter');
  assert.match(bo.seen.join('\n'), /Ana goes inside\./);
  bo.say('enter');
  w.seen.length = 0;
  bo.say('exit');
  assert.match(w.seen.join('\n'), /Bora goes outside\./);
  w.say('exit');
  assert.match(bo.seen.join('\n'), /Ana arrives from inside\./);
});

test('sneaking works through the door, for those on the claim', () => {
  const w = world(F('lighthouse-headland'));
  w.ch.skills = ['hide'];
  w.player.hidden = true;
  const out = w.say('sneak in');
  assert.equal(w.ch.room, F('lighthouse-ground'));
  assert.match(out, /You (sneak inside|stumble on the way inside)/);
  assert.match(w.say('sneak sideways'), /up, down, in or out/);
});

test('the map: the lighthouse is a map of its own, with a door mark outside', () => {
  const w = world(F('lighthouse-headland'));
  w.say('look');
  const outside = w.game.map.text(w.player);
  assert.match(outside, /^Map: The Fallen Coast\n/);
  assert.match(outside, /\[@\]/);
  w.say('e');
  assert.match(w.game.map.text(w.player), /\[#\]/, 'the headland shows a door');
  w.say('w'); w.say('enter');
  assert.match(w.game.map.text(w.player), /^Map: The Fallen Coast, inside\n/);
  w.say('up');
  assert.match(w.game.map.text(w.player), /^Map: The Fallen Coast, inside, upstairs\n/);
  w.say('down'); w.say('down');
  assert.match(w.game.map.text(w.player), /^Map: The Fallen Coast, inside, one level down\n/);
});

test('help mentions enter and exit', () => {
  const w = world();
  assert.match(w.say('help commands'), /enter \(or in\), exit \(or out, leave\)/);
  assert.match(w.say('help moving'), /"enter" \(or "in"\) goes inside/);
});
