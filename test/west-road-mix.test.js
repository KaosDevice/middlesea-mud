// Mixed pairs on the western road (approved 27 November 2026,
// design/archive/west-road-mix-draft.md): each refill rolls one that attacks on
// sight, a waiting pair, or one of each; nothing refills while one of the
// pair is alive. The set-up dice are the fumble dice, scripted here.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const GULLY = 'west-road/bandit-gully';
const ROOMS = ['west-road/frost-fields', 'west-road/cliff-path', 'west-road/wolf-hollow', GULLY, 'west-road/spider-scree'];

function scripted(def) {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : def),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : lo),
  });
}

function world(withFumbles = true) {
  const fumbles = scripted(false);
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: scripted(false), ...(withFumbles ? { fumbles } : {}) });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  const combat = made.game.combat;
  const inGully = () => combat.monstersIn(GULLY);
  const slots = () => combat.slots.filter((s) => s.room === GULLY);
  // Empty the gully, then refill it with the given roll.
  const refill = (roll) => {
    for (const m of inGully()) { combat.monsters.delete(m); m.slot.instance = null; }
    fumbles.ranges.push(roll);
    combat.fillSlot(slots()[0]);
  };
  const walkIn = () => {
    seen.length = 0;
    player.character.room = GULLY;
    combat.onEnter(player);
    return seen.join('\n');
  };
  return { ...made, combat, fumbles, player, inGully, slots, refill, walkIn };
}

const attacksOnSight = (m) => m.flags.includes('aggressive');

test('the five western-road pairs are mixed, and nothing else is', () => {
  const w = world();
  const mixed = w.combat.slots.filter((s) => s.group && !s.group.band); // war bands (the beast wastes) are groups too
  assert.deepEqual([...new Set(mixed.map((s) => s.room))].sort(), [...ROOMS].sort());
  assert.equal(mixed.length, 10);
});

test('dice that never come up give today\'s waiting pair', () => {
  const w = world(false);
  for (const room of ROOMS) {
    const here = w.combat.monstersIn(room);
    assert.equal(here.length, 2, room);
    assert.ok(!here.some(attacksOnSight), room);
  }
});

test('roll 1: a waiting pair; walking in, neither attacks', () => {
  const w = world();
  w.refill(1);
  assert.equal(w.inGully().length, 2);
  assert.ok(!w.inGully().some(attacksOnSight));
  assert.doesNotMatch(w.walkIn(), /attacks you!/);
});

test('roll 2: one bandit that attacks on sight', () => {
  const w = world();
  w.refill(2);
  assert.equal(w.inGully().length, 1);
  assert.ok(attacksOnSight(w.inGully()[0]));
  assert.match(w.walkIn(), /A tundra bandit attacks you!/);
});

test('roll 3: one attacks on sight, the other waits and stays out of it', () => {
  const w = world();
  w.refill(3);
  const [a, b] = w.inGully();
  assert.equal(w.inGully().length, 2);
  assert.equal([a, b].filter(attacksOnSight).length, 1);
  const said = w.walkIn();
  assert.equal(said.match(/attacks you!/g).length, 1);
  assert.equal(w.player.fight.foes.size, 1);
  const waiting = [a, b].find((m) => !attacksOnSight(m));
  assert.equal(waiting.target, null);
});

// The user's report, 28 November 2026: "when you attack back you always
// hit the static one". Picked "Fighting you first".
test('roll 3: "kill bandit" hits the one fighting you; the other keeps waiting', () => {
  const w = world();
  w.refill(3);
  const attacker = w.inGully().find(attacksOnSight);
  const waiting = w.inGully().find((m) => !attacksOnSight(m));
  assert.equal(w.combat.find(GULLY, 'bandit'), waiting, 'set-up: the waiting one comes first in the room');
  w.walkIn();
  w.combat.kill(w.player, 'bandit');
  assert.equal(w.player.fight.target, attacker);
  assert.equal(w.player.fight.foes.size, 1);
  assert.equal(waiting.target, null);
});

test('not fighting yet, "kill bandit" picks as before (the first one)', () => {
  const w = world();
  w.refill(1);
  const [first] = w.inGully();
  w.walkIn();
  w.combat.kill(w.player, 'bandit');
  assert.equal(w.player.fight.target, first);
});

test('the template is untouched: an attacker is only that one bandit', () => {
  const w = world();
  w.refill(2);
  assert.ok(!w.combat.templates['west-road/tundra-bandit'].flags.includes('aggressive'));
});

test('nothing refills while one of the pair is alive; once both are gone, it rolls again', () => {
  const w = world();
  w.refill(1);
  const [first] = w.inGully();
  w.combat.monsters.delete(first);
  first.slot.instance = null;
  w.fumbles.ranges.push(2);
  w.game.tick(601);
  assert.equal(w.inGully().length, 1, 'still just the survivor');
  assert.equal(w.fumbles.ranges.length, 1, 'no roll yet');
  const [second] = w.inGully();
  w.combat.monsters.delete(second);
  second.slot.instance = null;
  w.game.tick(601);
  assert.equal(w.inGully().length, 1);
  assert.ok(attacksOnSight(w.inGully()[0]));
});

test('the area checker: "mixed" only on a pair, and not on a monster that already attacks on sight', () => {
  const area = (spawn, flags = '') => ({ 'x.txt': `area: x\nroom: r\nname: R\ndescription:\n  R.\nmonster: m\nname: M\nlevel: 1\n${flags}spawn: ${spawn}\ndescription:\n  M.` });
  const ok = buildWorld(area('r x2 mixed'), null);
  assert.deepEqual(ok.errors, []);
  assert.deepEqual(ok.spawns, [{ monster: 'x/m', room: 'x/r', count: 2, mixed: true }]);
  assert.deepEqual(buildWorld(area('r x2'), null).spawns, [{ monster: 'x/m', room: 'x/r', count: 2 }]);
  assert.match(buildWorld(area('r x3 mixed'), null).errors[0].msg, /"mixed" only works on a pair/);
  assert.match(buildWorld(area('r mixed'), null).errors[0].msg, /"mixed" only works on a pair/);
  assert.match(buildWorld(area('r x2 mixed', 'flags: aggressive\n'), null).errors[0].msg, /already attacks on sight/);
});
