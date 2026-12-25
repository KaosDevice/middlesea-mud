// Sneaking, praying, reading or talking past a quest's foe can fail
// (design/archive/quest-risk-draft.md; the user's picks, 24 December 2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { quests } = require('../server/quest-script');
const R = require('../server/combat-rules');

const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const MIN = 60 * 1000;
const TENT = quests['the-good-tent'].steps[0]; // a great wolverine, level 42

// A level 42 character on a task step, in its room. dice.ok: whether ways work.
function world({ quest = 'the-good-tent', step = 0, className = 'mage', level = 42 } = {}) {
  const dice = { ok: false, asked: [] };
  const time = { now: Date.parse('2026-12-24T12:00:00Z') };
  const made = createServer({
    dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-')), log: () => {}, clock: () => new Date(time.now),
    rng: { pct: () => false, range: (lo) => lo }, luck: { pct: (n) => { dice.asked.push(n); return dice.ok; }, range: (lo) => lo },
  });
  const gm = made.accounts.register('Warden', 'secret1');
  gm.gm = true;
  const join = (name) => {
    made.game.testCharacters.make(gm, { name, className, level });
    const seen = [];
    const player = made.game.enter(gm, name, (t) => seen.push(plain(t)), () => {});
    const ch = player.character;
    ch.inventory.push({ t: 'common/lantern' });
    return { player, ch, say: (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); } };
  };
  const { room } = quests[quest].steps[step];
  const on = (p) => { p.ch.quests = { active: { [quest]: { step, n: 0 } }, done: {} }; made.game.moveTo(p.player, null, 'x', room, 'y'); };
  const ana = join('Ana');
  on(ana);
  const at = (p = ana) => (p.ch.quests.active[quest] || {}).step;
  return { ...made, ...ana, ana, join, on, at, dice, time, room, combat: made.game.combat, fighting: (p = ana) => made.game.combat.inFight(p.player) };
}

test('the chance: 50%, 3 a point of the stat, less for a higher, tough or named foe, 5 to 95', () => {
  const c = R.questWayChance;
  assert.equal(c(10, 20, 20, 'ordinary'), 50);
  assert.equal(c(16, 20, 20, 'ordinary'), 68);
  assert.equal(c(5, 20, 10, 'ordinary'), 35, 'a lower foe is no easier');
  assert.equal(c(16, 20, 23, 'ordinary'), 53);
  assert.equal(c(16, 20, 20, 'tough'), 58);
  assert.equal(c(16, 20, 20, 'named'), 48);
  assert.equal(c(16, 20, 20, 'named', 15), 63);
  assert.equal(c(25, 99, 99, 'ordinary'), 95);
  assert.equal(c(5, 5, 60, 'named'), 5);
});

test('each way uses its own stat, without gear', () => {
  const w = world();
  w.ch.stats = { ...w.ch.stats, dex: 12, spi: 14, int: 20, wil: 11 };
  w.ch.equipment = { finger1: { t: Object.keys(w.game.inventory.templates).find((t) => /t40-ring/.test(t)) || 'common/torch', b: { int: 9, dex: 9 } } };
  const foe = w.combat.monstersIn(w.room)[0];
  assert.deepEqual(['sneak', 'pray', 'study', 'talk'].map((x) => w.game.quests.wayChance(w.player, x, foe)), [56, 62, 80, 53]);
  w.ch.ancestry = 'halfling';
  assert.equal(w.game.quests.wayChance(w.player, 'sneak', foe), 71);
  assert.equal(w.game.quests.wayChance(w.player, 'pray', foe), 62);
});

test('when it works: the same words and experience as before, and no fight', () => {
  for (const [cmd, words] of [['sneak', TENT.sneak], ['pray', TENT.pray], ['read note', TENT.study.text]]) {
    const w = world();
    w.dice.ok = true;
    const text = w.say(cmd);
    assert.ok(text.includes(words), cmd);
    assert.match(text, /You gain \d+ experience/);
    assert.equal(w.at(), 1);
    assert.equal(w.fighting(), false);
    assert.equal(w.dice.asked.length, 1);
  }
});

test('when it fails: a line, the foe attacks, no experience, and the task still waits', () => {
  for (const [cmd, words] of [['sneak', /You're nearly past when the great wolverine looks around\./], ['pray', /You pray\. When you look up, the great wolverine is coming at you\./], ['read note', /You're still reading when the great wolverine sees you\./]]) {
    const w = world();
    const text = w.say(cmd);
    assert.match(text, words);
    assert.match(text, /great wolverine attacks you!/);
    assert.doesNotMatch(text, /You gain/);
    assert.equal(w.fighting(), true);
    assert.equal(w.at(), 0);
    // Winning the fight does the task.
    w.combat.gmKill(w.player, w.combat.monstersIn(w.room)[0]);
    assert.equal(w.at(), 1);
    assert.equal(w.ch.quests.active['the-good-tent'].shut, undefined, 'forgotten with the step');
  }
});

test('a failed way is shut for 10 minutes, saved with the character; the others stay open', () => {
  const w = world();
  w.say('sneak');
  w.combat.disengage(w.player);
  w.dice.ok = true;
  assert.match(w.say('sneak'), /You've just tried that\. Give it 10 minutes, or find another way\./);
  assert.equal(w.at(), 0);
  assert.match(w.say('look'), /\(Sneaking won't work again yet\. Praying looks \w+\. Reading looks \w+\.\)/);
  const saved = JSON.parse(fs.readFileSync(path.join(w.accounts.store.dir, 'accounts', 'warden.json'), 'utf8'));
  assert.ok(saved.characters[0].quests.active['the-good-tent'].shut.sneak);
  w.time.now += 9.5 * MIN;
  assert.match(w.say('sneak'), /Give it a minute/);
  w.time.now += MIN;
  w.say('sneak');
  assert.equal(w.at(), 1);
  const x = world();
  x.say('sneak');
  x.combat.disengage(x.player);
  x.dice.ok = true;
  x.say('pray');
  assert.equal(x.at(), 1, 'another way at once');
});

test('leaving and coming back: still held off, and the way still shut', () => {
  const w = world({ quest: 'the-taken' }); // raiders, who attack on sight
  w.say('sneak');
  assert.equal(w.fighting(), true);
  w.combat.disengage(w.player);
  w.game.moveTo(w.player, null, 'x', 'northern-sea/hunters-camp', 'y');
  w.game.moveTo(w.player, null, 'x', w.room, 'y');
  assert.equal(w.fighting(), false);
  assert.match(w.say('sneak'), /You've just tried that/);
});

test('the odds are shown in words, and match the chance', () => {
  const w = world();
  for (const [int, word] of [[20, 'easy'], [19, 'fair'], [14, 'fair'], [13, 'risky'], [7, 'risky'], [6, 'hard']]) {
    w.ch.stats.int = int;
    assert.match(w.say('look'), new RegExp(`Reading looks ${word}\\.`), `Intellect ${int}`);
  }
});

test('nothing can fail with the foe dead, or busy with somebody else, or for an invisible GM', () => {
  const dead = world();
  dead.combat.monsters.delete(dead.combat.monstersIn(dead.room)[0]);
  assert.doesNotMatch(dead.say('look'), /looks (easy|fair|risky|hard)/);
  dead.say('pray');
  assert.equal(dead.at(), 1);
  const busy = world();
  const bor = busy.join('Bor');
  busy.game.moveTo(bor.player, null, 'x', busy.room, 'y');
  bor.say('kill wolverine');
  busy.say('sneak');
  assert.equal(busy.at(), 1);
  const gm = world();
  gm.ch.gmInvisible = true;
  gm.say('pray');
  assert.equal(gm.at(), 1);
  for (const w of [dead, busy, gm]) assert.equal(w.dice.asked.length, 0);
});

test('two foes to fight: both come; tasks with no foe never roll', () => {
  const w = world({ quest: 'everybody-home', step: 2, level: 99 });
  w.say('pray');
  assert.equal([...w.player.fight.foes.keys()].filter((m) => m.template === 'last-door/cult-warden').length, 2);
  const none = Object.entries(quests).flatMap(([quest, q]) => q.steps.map((s, step) => ({ quest, step, s }))).filter(({ s }) => s.type === 'task' && !s.fight && s.pray);
  assert.equal(none.length, 4);
  for (const { quest, step } of none) {
    const n = world({ quest, step });
    n.say('pray');
    assert.notEqual(n.at(), step, quest);
    assert.equal(n.dice.asked.length, 0);
  }
});

test('every task with a foe can fail and can work, every way it has', () => {
  for (const [quest, q] of Object.entries(quests)) {
    q.steps.forEach((s, step) => {
      if (s.type !== 'task' || !s.fight) return;
      for (const [way, cmd] of [['sneak', 'sneak'], ['pray', 'pray'], ['study', s.study && `read ${s.study.read[0]}`], ['talk', 'say hello']]) {
        if (!s[way]) continue;
        const w = world({ quest, step, level: 99 });
        const at = `${quest} ${step} ${way}`;
        w.say(cmd);
        assert.equal(w.fighting(), true, at);
        assert.equal(w.at(), step, at);
        w.combat.disengage(w.player);
        w.time.now += 11 * MIN;
        w.dice.ok = true;
        w.say(cmd);
        assert.notEqual(w.at(), step, at);
      }
    });
  }
});

test('talking: once it has failed, you can say things without setting it off again', () => {
  const w = world({ quest: 'cold-altar', step: 1, level: 20 });
  assert.match(w.say('say hello'), /has heard enough\./);
  w.combat.disengage(w.player);
  assert.match(w.say('say hello again'), /You say, "hello again"/);
  assert.equal(w.fighting(), false);
  assert.equal(w.at(), 1);
});
