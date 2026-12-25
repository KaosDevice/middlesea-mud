// The journal says who has work near your level, and where
// (design/archive/journal-draft.md, approved 24 December 2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { REGIONS } = require('../server/work');

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const HOME = 'west-square/west-square';

function world(level = 7) {
  const clock = { t: Date.UTC(2026, 11, 24, 12) };
  const { game, accounts } = createServer({ dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-')), log: () => {}, clock: () => new Date(clock.t) });
  const acc = accounts.register('Tester', 'secret1');
  accounts.createCharacter(acc, 'Ana');
  accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  Object.assign(ch, { room: HOME, level, zone: { started: true, done: true } });
  const seen = [];
  const player = game.enter(acc, 'Ana', (t) => seen.push(t.replace(/\{[a-z]+\}|\{\/\}/g, '')), () => {});
  game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; game.command(player, cmd); return seen.join('\n'); };
  const { quests, people } = game.quests.script;
  const now = () => new Date(clock.t).toISOString();
  // Finished every story (and patrol, if asked) that passes the test.
  const finish = (pick) => { ch.quests = { active: {}, done: Object.fromEntries(Object.entries(quests).filter(([, q]) => pick(q)).map(([id]) => [id, now()])) }; };
  const beenTo = (...areas) => { ch.mapped = areas.map((a) => Object.keys(game.rooms).find((id) => game.rooms[id].area === a)); };
  const everywhere = () => beenTo(...new Set(Object.values(people).map((p) => game.rooms[p.room].area)));
  return { game, ch, say, clock, quests, people, finish, beenTo, everywhere };
}

test('an empty journal names who has work near your level, stories first', () => {
  const w = world(7);
  assert.equal(w.say('journal').split('\n').slice(0, 4).join('\n'), [
    'Your journal is empty. These people have work near your level:',
    "  Fire Master Harg, the Forge-Shrine of Krakatal, in the city: a story, level 8",
    "  Brakka Ironfin, the Ice Devil's Horn, in the city: a story, level 9",
    '  Captain Tyrus Vorta, the West Gate, in the city: patrols, levels 5 to 7',
  ].join('\n'));
});

test('with a quest taken it shows only when asked for: "journal work"', () => {
  const w = world(7);
  w.ch.quests = { active: { 'shanty-watch': { step: 0, n: 0 } }, done: {} };
  assert.doesNotMatch(w.say('journal'), /near your level/);
  assert.match(w.say('journal'), /The Shanty Watch/);
  for (const cmd of ['journal work', 'j work', 'quests WORK']) assert.match(w.say(cmd), /^These people have work near your level:\n {2}Fire Master Harg/);
  assert.match(w.say('journal work'), /Vorta.*patrols, levels 6 to 7/, 'not the patrol already taken');
});

test('with no story near your level it says where the next one is', () => {
  const w = world(15);
  w.everywhere();
  w.finish((q) => !q.daily && q.level < 15);
  assert.match(w.say('journal'), /\n {2}Later on: Engineer Radka Icebreak, the Old Adit, in the old mines: a story, level \d+/);
  w.ch.level = 7;
  w.finish(() => false);
  assert.doesNotMatch(w.say('journal'), /Later on/);
});

test('a patrol that is resting is left out until it is ready', () => {
  const w = world(7);
  w.finish((q) => q.giver === 'vorta');
  assert.doesNotMatch(w.say('journal work'), /Vorta/);
  w.clock.t += 24 * 60 * 60 * 1000;
  assert.match(w.say('journal work'), /Vorta.*patrols/);
});

test('a region you have not been to is named without the person', () => {
  const w = world(13);
  w.beenTo('west-square');
  assert.match(w.say('journal work'), /Someone on the near tundra: /);
  assert.doesNotMatch(w.say('journal work'), /Kesh/);
  w.beenTo('west-square', 'near-tundra');
  assert.match(w.say('journal work'), /Kesh, the Winter Camp, on the near tundra: /);
  assert.doesNotMatch(w.say('journal work'), /Someone on the near tundra/);
});

test('behind the Last Door is never named until you have been there', () => {
  const w = world(1);
  const door = Object.values(w.people).filter((p) => w.game.rooms[p.room].area === 'last-door').map((p) => p.name);
  assert.ok(door.length);
  w.beenTo(...new Set(Object.values(w.people).map((p) => w.game.rooms[p.room].area).filter((a) => a !== 'last-door')));
  for (let level = 80; level <= 100; level++) {
    w.ch.level = level;
    const text = w.say('journal work');
    assert.doesNotMatch(text, /Last Door/, `level ${level}`);
    for (const name of door) assert.ok(!text.includes(name), `${name}, level ${level}`);
  }
  w.everywhere();
  w.ch.level = 93;
  assert.match(w.say('journal work'), /behind the Last Door: a story/);
});

test('stories you passed by are counted, and "journal work" says who has them', () => {
  const w = world(50);
  w.everywhere();
  w.finish(() => false);
  const n = Number(w.say('journal').match(/You also passed by (\d+) older stories\. \(Type "journal work"/)[1]);
  const { older } = w.game.quests.work.find(w.ch);
  assert.equal(n, older.length);
  assert.ok(older.every(({ q }) => q.level < 45 && !q.daily));
  assert.match(w.say('journal work'), /Older stories you passed by:\n[\s\S]*Fire Master Harg.*level 8/);
  assert.doesNotMatch(w.say('journal work'), /You also passed by/);
});

test('the grey zone keeps its plain journal', () => {
  const w = world(1);
  w.ch.room = Object.keys(w.game.rooms).find((id) => w.game.rooms[id].area === 'grey');
  for (const cmd of ['journal', 'journal work']) assert.equal(w.say(cmd), 'Your journal is empty. Quest givers will have work for you.');
});

test('at every level: something to show, 4 lines at most, and all of it really on offer', () => {
  const w = world(1);
  w.everywhere();
  for (const kept of [true, false]) {
    for (let level = 1; level <= 100; level++) {
      w.ch.level = level;
      w.finish((q) => kept && !q.daily && q.level < level);
      const { near, later } = w.game.quests.work.find(w.ch);
      assert.ok(near.length || later, `nothing at level ${level}`);
      assert.ok(near.length <= 3);
      for (const { q, pid, room } of [...near.flat(), ...(later ? [later] : [])]) {
        assert.ok(w.game.quests.available(w.ch, pid).some((id) => w.quests[id] === q));
        assert.ok(near.flat().every((x) => x.q.level >= level - 5 && x.q.level <= level + 3));
        if (!w.people[pid].keeper) assert.ok(w.game.quests.peopleIn(room.id, w.ch).some(([id]) => id === pid));
        // A favor for friends only shows once they are one.
        if (q.friends) assert.equal(w.game.standing.rank(w.ch, q.friends).id, 'friend', `${q.title} at level ${level}`);
      }
    }
  }
});

test('the region names belong to real areas', () => {
  const w = world();
  const areas = new Set(Object.values(w.game.rooms).map((r) => r.area));
  for (const id of Object.keys(REGIONS)) assert.ok(areas.has(id), id);
});
