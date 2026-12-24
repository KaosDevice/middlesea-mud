// Monsters that attack on sight hold off from someone with a quest task to
// do in that room (the user: "Yes, hold off", 15 December 2026; notes 7.10),
// so all the ways a task offers can be used, not just the fight.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { quests, people } = require('../server/quest-script');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };

// Two players (no class, not hidden) at the door of a quest room.
function world() {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: { pct: () => false, range: (lo) => lo } });
  const join = (name) => {
    const acc = made.accounts.register(`t${name.toLowerCase()}`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room: 'proving-ground/yard', zone: { started: true, done: true }, level: 50 });
    const p = made.game.enter(acc, name, () => {}, () => {});
    p.character.inventory.push({ t: 'common/lantern' });
    return p;
  };
  const combat = made.game.combat;
  return { ...made, combat, join, go: (p, room) => made.game.moveTo(p, null, 'x', room, 'y'), say: (p, c) => made.game.command(p, c), fighting: (p) => Boolean(combat.inFight(p)) };
}

// Every task room with something in it that attacks on sight.
const rooms = (() => {
  const { templates, slots } = world().combat;
  return Object.entries(quests).flatMap(([id, q]) => q.steps.map((s, step) => ({ id, step, s })))
    .filter(({ s }) => s.type === 'task' && slots.some((x) => x.room === s.room && templates[x.template].flags.includes('aggressive')));
})();

test('twenty-one quest rooms have attackers on sight', () => {
  assert.deepEqual(rooms.map(({ s }) => s.room).sort(), [
    'beast-wastes/altar-of-hunger', 'beast-wastes/outer-wreck', 'beast-wastes/tunnel-mouth',
    'below/dig', 'below/hall-of-hands', 'below/teaching-room',
    'border/burnt-village', 'border/pantry-door', 'border/tenth-fire', 'border/twelfth-fire',
    'deep-ice/choir-room', 'deep-ice/engine-hall', 'deep-ice/hall-of-collars',
    'last-door/guest-hall', 'last-door/market',
    'northern-sea/black-chapel', 'northern-sea/empty-camp', 'northern-sea/slave-diggings', 'old-mines/claw-gallery', 'rampart/fold', 'rampart/long-stair']);
});

for (const { id, step, s } of rooms) {
  test(`${s.room}: held off on that step, attacked otherwise`, () => {
    const onStep = (n) => ({ active: { [id]: { step: n, n: 0 } }, done: {} });
    const ways = [s.sneak && 'sneak', s.pray && 'pray', s.study && `read ${s.study.read[0]}`].filter(Boolean);
    // A task that's only somebody to talk to (Hanjo, in The Smith's Hammer).
    const who = Object.values(people).find((p) => p.answers === id && p.room === s.room);
    if (s.talk && who) ways.push(`talk ${who.keywords[0]}`);
    else assert.ok(ways.length >= 2);
    for (const cmd of ways) {
      const w = world();
      const ana = w.join('Ana');
      ana.character.quests = onStep(step);
      w.go(ana, s.room);
      assert.equal(w.fighting(ana), false, 'nothing attacks as she walks in');
      w.say(ana, cmd);
      assert.notEqual((ana.character.quests.active[id] || {}).step, step, `${cmd} works`);
      assert.equal(w.fighting(ana), false);
      // The step is done: next time she walks in, they attack.
      w.go(ana, 'proving-ground/yard');
      w.go(ana, s.room);
      assert.equal(w.fighting(ana), true, 'attacked once the step is done');
    }
    const w = world();
    const ana = w.join('Ana');
    const bor = w.join('Bor');
    ana.character.quests = onStep(step);
    w.go(ana, s.room);
    w.go(bor, s.room);
    assert.equal(w.fighting(bor), true, 'a friend not on the step is attacked as usual');
    assert.equal(w.fighting(ana), false);
    // She can still start the fight herself.
    const w2 = world();
    const cat = w2.join('Cat');
    cat.character.quests = onStep(step);
    w2.go(cat, s.room);
    w2.say(cat, `kill ${w2.combat.monstersIn(s.room)[0].keywords[0]}`);
    assert.equal(w2.fighting(cat), true);
  });
}

test('a monster that turns up while you are there holds off too; not once you are fighting', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.character.quests = { active: { 'the-taken': { step: 0, n: 0 } }, done: {} };
  w.go(ana, 'northern-sea/empty-camp');
  const late = w.combat.spawn('northern-sea/raider', 'northern-sea/empty-camp');
  assert.equal(late.target, null);
  w.say(ana, 'kill raider');
  assert.equal(w.combat.heldOff(ana), false);
});
