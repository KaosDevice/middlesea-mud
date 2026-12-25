// Patrols on the Fallen Coast's cliff top (approved 3 December 2026,
// design/archive/cliff-patrols-draft.md; notes 6.5): the "patrol:" monster line and
// server/patrol.js. Three scaled scouts (a war band, level 8 each) start at
// the Gully Edge going west; a tough level-15 sea roc starts on the
// Lighthouse Headland going east; each moves one room every 15 minutes.
// The clock is the game's own: game.tick(seconds).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const { formatMoney } = require('../server/items');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const F = (id) => `fallen-coast/${id}`;
const STEP = 15 * 60;
const NOBODY_HITS = { pct: () => false, range: (lo) => lo };
const ALWAYS = { pct: () => true, range: (lo, hi) => hi };

function join(made, login, name, room, level = 14) {
  const acc = made.accounts.register(login, 'secret1');
  made.accounts.createCharacter(acc, name);
  made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = room;
  ch.zone = { started: true, done: true };
  ch.level = level;
  const seen = [];
  const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { acc, player, ch, seen, say };
}

// The game starts; one second later each patrol starts its 15 minutes.
function world({ room = F('broken-cliff'), fight = NOBODY_HITS, hidden = false } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: fight });
  const w = { ...made, ...join(made, 'Tester', 'Ana', room) };
  w.player.hidden = hidden;
  made.game.tick(1);
  // On to that time since the start, a second at a time, as the server ticks.
  w.to = (seconds) => { while (made.game.combat.now < seconds) made.game.tick(1); };
  w.where = () => ({
    scouts: [...made.game.combat.monsters].filter((m) => m.template === F('scaled-scout')).map((m) => m.room),
    roc: [...made.game.combat.monsters].filter((m) => m.template === F('sea-roc')).map((m) => m.room),
  });
  return w;
}

test('two patrols: three level-8 scouts, a war band counted as level 14; a tough level-15 sea roc', () => {
  const w = world();
  const t = (id) => w.game.combat.templates[F(id)];
  assert.deepEqual(t('scaled-scout').patrol, { rooms: ['gully-edge', 'wind-top', 'scrub-heath', 'lighthouse-headland'].map(F), every: STEP });
  assert.deepEqual(t('sea-roc').patrol, { rooms: ['lighthouse-headland', 'scrub-heath', 'wind-top', 'gully-edge'].map(F), every: STEP });
  const scouts = w.game.combat.monstersIn(F('gully-edge'));
  assert.equal(scouts.length, 3);
  for (const m of scouts) {
    assert.equal(m.level, 8);
    assert.deepEqual([m.band.level, m.band.size], [14, 3]);
    assert.ok(m.flags.includes('aggressive'));
  }
  const [roc] = w.game.combat.monstersIn(F('lighthouse-headland'));
  assert.deepEqual([roc.name, roc.level, roc.kind], ['a sea roc', 15, 'tough']);
  assert.deepEqual(roc.flags, ['aggressive', 'hunter', 'animal']);
});

test('one step every 15 minutes, back and forth, in opposite directions, whether or not anyone is up there', () => {
  const w = world();
  const SC = ['gully-edge', 'wind-top', 'scrub-heath', 'lighthouse-headland', 'scrub-heath', 'wind-top', 'gully-edge', 'wind-top'].map(F);
  const RC = ['lighthouse-headland', 'scrub-heath', 'wind-top', 'gully-edge', 'wind-top', 'scrub-heath', 'lighthouse-headland', 'scrub-heath'].map(F);
  for (let i = 0; i < SC.length; i++) {
    w.to(1 + i * STEP - 1);
    if (i > 0) assert.deepEqual(w.where(), { scouts: [SC[i - 1], SC[i - 1], SC[i - 1]], roc: [RC[i - 1]] }, `just before step ${i}`);
    w.to(1 + i * STEP);
    assert.deepEqual(w.where(), { scouts: [SC[i], SC[i], SC[i]], roc: [RC[i]] }, `after step ${i}`);
  }
  // A full crossing (east to west) takes 45 minutes.
  assert.equal(3 * STEP, 45 * 60);
});

test('what the room sees: the scouts and the roc coming and going (a hidden player watching)', () => {
  const w = world({ room: F('wind-top'), hidden: true });
  w.seen.length = 0;
  w.to(1 + STEP);
  assert.match(w.seen.join('\n'), /Three scaled scouts come along the cliff top from the east, keeping low\./);
  assert.equal(w.player.fight, undefined, 'hidden players are not seen');
  w.seen.length = 0;
  w.to(1 + 2 * STEP);
  const two = w.seen.join('\n');
  assert.match(two, /The scaled scouts move on west, keeping low\./);
  assert.match(two, /A huge shadow sweeps over the heath, and a sea roc drops onto a rock, folding its wings\./);
  w.seen.length = 0;
  w.to(1 + 3 * STEP);
  assert.match(w.seen.join('\n'), /The sea roc throws itself into the wind and glides away east\./);
});

test('fewer scouts left: "Two scaled scouts" and "A scaled scout"', () => {
  const w = world({ room: F('gully-edge'), hidden: true });
  w.acc.gm = true;
  const [one, two] = w.game.combat.monstersIn(F('gully-edge'));
  w.game.combat.gmKill(w.player, one);
  w.say('w'); // walking out of hiding... onto the Wind Top, ahead of them
  w.player.hidden = true;
  w.seen.length = 0;
  w.to(1 + STEP);
  assert.match(w.seen.join('\n'), /Two scaled scouts come along the cliff top from the east, keeping low\./);
  w.game.combat.gmKill(w.player, two);
  w.seen.length = 0;
  w.to(1 + 2 * STEP);
  assert.match(w.seen.join('\n'), /The scaled scout moves on west, keeping low\./);
});

test('they attack on sight when they step in, all three together; a fight is finished before the next step', () => {
  const w = world({ room: F('wind-top') });
  w.to(1 + STEP);
  const scouts = w.game.combat.monstersIn(F('wind-top'));
  assert.equal(scouts.length, 3);
  assert.ok(scouts.every((m) => m.target === w.player), 'the whole band fights');
  assert.equal(w.player.fight.foes.size, 3);
  // Nobody hits with these dice, so the fight goes on past the next step.
  w.to(1 + 2 * STEP + 60);
  assert.deepEqual(w.where().scouts, [F('wind-top'), F('wind-top'), F('wind-top')], 'still fighting');
  // Meanwhile the roc came by: the two patrols ignore each other.
  assert.deepEqual(w.where().roc, [F('wind-top')]);
  assert.ok(w.game.combat.monstersIn(F('wind-top')).every((m) => m.target === w.player));
  // The fight ends (Ana gets away); at the next tick the scouts move on.
  w.game.combat.disengage(w.player);
  w.game.tick(1);
  assert.deepEqual(w.where().scouts, [F('scrub-heath'), F('scrub-heath'), F('scrub-heath')]);
  // And the next step is a full 15 minutes after that one.
  const moved = w.game.combat.now;
  w.to(moved + STEP - 1);
  assert.deepEqual(w.where().scouts, [F('scrub-heath'), F('scrub-heath'), F('scrub-heath')]);
  w.to(moved + STEP);
  assert.deepEqual(w.where().scouts, [F('lighthouse-headland'), F('lighthouse-headland'), F('lighthouse-headland')]);
});

test('killed, they come back at the usual 10-minute refill at their starting rooms, and walk again', () => {
  const w = world({ room: F('wind-top'), hidden: true });
  w.acc.gm = true;
  w.to(1 + STEP); // scouts on the Wind Top, the roc on the Scrub Heath
  const [a, b, c] = w.game.combat.monstersIn(F('wind-top'));
  w.game.combat.gmKill(w.player, a);
  w.game.combat.gmKill(w.player, b);
  w.to(1200);
  assert.deepEqual(w.where().scouts, [F('wind-top')], 'a band comes back only once none is left');
  w.game.combat.gmKill(w.player, c);
  // The roc too, on the Scrub Heath.
  w.say('w');
  w.game.combat.gmKill(w.player, w.game.combat.monstersIn(F('scrub-heath'))[0]);
  w.to(1799);
  assert.deepEqual(w.where(), { scouts: [], roc: [] });
  w.to(1800); // the area's refill
  assert.deepEqual(w.where(), { scouts: [F('gully-edge'), F('gully-edge'), F('gully-edge')], roc: [F('lighthouse-headland')] });
  w.to(1800 + STEP);
  assert.deepEqual(w.where(), { scouts: [F('wind-top'), F('wind-top'), F('wind-top')], roc: [F('scrub-heath')] });
});

test('the roc chases a fleeing player down to the shore, then flies back to the cliff top at its next step', () => {
  // Ana hides on the Wind Top; the scouts pass by, then the roc lands.
  const w = world({ room: F('wind-top'), hidden: true, fight: ALWAYS });
  w.to(1 + 2 * STEP);
  const [roc] = w.game.combat.monstersIn(F('wind-top')).filter((m) => m.template === F('sea-roc'));
  assert.ok(roc && !roc.target, 'it doesn\'t see her');
  w.say('kill roc');
  w.say('flee'); // these dice always pick the last way, down, and the roc always follows
  assert.equal(w.ch.room, F('boulder-strand'));
  assert.equal(roc.room, F('boulder-strand'));
  w.game.combat.disengage(w.player);
  w.seen.length = 0;
  w.to(1 + 3 * STEP);
  assert.equal(roc.room, F('wind-top'), 'back where it left the cliff top');
  assert.match(w.seen.join('\n'), /The sea roc heads back the way it came\./);
  w.to(1 + 4 * STEP);
  assert.equal(roc.room, F('gully-edge'), 'then on along its way');
});

test('the roc doesn\'t follow anyone into the lighthouse', () => {
  const w = world({ room: F('lighthouse-headland'), hidden: true, fight: ALWAYS });
  w.game.lighthouse.start(F('lighthouse-headland'), ['Ana'], false); // the door open for Ana, nothing inside (test/lighthouse.test.js)
  const [roc] = w.game.combat.monstersIn(F('lighthouse-headland'));
  w.say('kill roc');
  w.say('flee'); // the last way from the headland is in
  assert.equal(w.ch.room, F('lighthouse-ground'));
  assert.equal(roc.room, F('lighthouse-headland'));
  assert.ok(!w.game.combat.inFight(w.player));
});

test('the GM screen shows where each patrol is and which way it goes next', () => {
  const w = world();
  const shown = () => w.game.gmScreen.snapshot().patrols.map((p) => [p.name, p.where, p.heading]);
  assert.deepEqual(shown(), [
    ['3 scaled scouts', 'The Gully Edge, The Fallen Coast', 'west'],
    ['a sea roc', 'The Lighthouse Headland, The Fallen Coast', 'east'],
  ]);
  w.to(1 + 3 * STEP);
  assert.deepEqual(shown(), [
    ['3 scaled scouts', 'The Lighthouse Headland, The Fallen Coast', 'east'],
    ['a sea roc', 'The Gully Edge, The Fallen Coast', 'west'],
  ]);
  assert.equal(w.game.gmScreen.snapshot().patrols[0].nextStep, STEP);
});

test('trophies: a bone fetish from the scouts, a sea roc feather from the roc; the roc carries no coins', () => {
  const w = world();
  const t = (id) => w.game.combat.templates[F(id)];
  assert.deepEqual(t('scaled-scout').loot, [{ item: F('bone-fetish'), chance: 30 }]);
  assert.deepEqual(t('sea-roc').loot, [{ item: F('sea-roc-feather'), chance: 50 }]);
  assert.equal(formatMoney(w.game.inventory.templates[F('sea-roc-feather')].value), '4 silver moons');
  const k = world({ room: F('lighthouse-headland'), hidden: true, fight: ALWAYS });
  k.acc.gm = true;
  k.say('gm kill roc');
  const [corpse] = k.game.combat.corpses.get(F('lighthouse-headland'));
  assert.equal(corpse.coins, 0);
  assert.ok(corpse.items.some((i) => i.t === F('sea-roc-feather')));
});

test('help travel says the cliff top is patrolled', () => {
  const w = world();
  assert.match(w.say('help travel'), /the cliff top is patrolled, so watch the sky and the heath/);
});

test('the area reader checks a patrol line', () => {
  const area = (patrol, spawn = 'a') => ({
    'x.txt': `area: x\nname: X\n\nroom: a\nname: A\nexits: east=b\ndescription:\n  A.\n\nroom: b\nname: B\nexits: west=a\ndescription:\n  B.\n\nroom: c\nname: C\ndescription:\n  C.\n\n`
      + `monster: m\nname: a m\nlevel: 3\nspawn: ${spawn}\npatrol: ${patrol}\ndescription:\n  A m.\n`,
  });
  assert.deepEqual(buildWorld(area('a, b | every 5 minutes')).monsters['x/m'].patrol, { rooms: ['x/a', 'x/b'], every: 300 });
  assert.match(buildWorld(area('a, c | every 5 minutes')).errors[0].msg, /no exit joins them/);
  assert.match(buildWorld(area('a, b | every 5 minutes', 'b')).errors[0].msg, /needs one spawn line there/);
  assert.match(buildWorld(area('a, nowhere | every 5 minutes')).errors[0].msg, /"nowhere", which doesn't exist/);
  assert.match(buildWorld(area('a')).errors[0].msg, /Patrol must be two rooms or more/);
});
