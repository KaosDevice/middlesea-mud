// The hill fort, the level 25 dungeon (design/archive/hill-fort-draft.md, approved
// 22 December 2026): its rooms, who is in them, the two who bar the way,
// Olen, and Grell's ring. The rules every dungeon shares are tested in
// dungeon-rules.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const F = (id) => `hill-fort/${id}`;

function world({ pct = () => false } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: { pct, range: (lo) => lo } });
  const { game } = made;
  const join = (name, { level = 25, room = F('fort-path') } = {}) => {
    const acc = made.accounts.register(`${name}acct`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room, zone: { started: true, done: true }, level });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    const say = (cmd) => { seen.length = 0; game.command(player, cmd); return seen.join('\n'); };
    say('prompt off');
    return { player, ch: player.character, seen, say };
  };
  const one = (id) => [...game.combat.monsters].find((m) => m.template === F(id));
  return { ...made, join, one };
}

test('twelve rooms inside and one outside, joined to the Windward Slope and nowhere else', () => {
  const { game } = world();
  const inside = game.dungeons.inside(F('fort-path'));
  assert.equal(inside.size, 12);
  assert.equal(Object.keys(game.rooms).filter((id) => id.startsWith('hill-fort/')).length, 13);
  assert.equal(game.rooms['tribe-lands/windward-slope'].exits.east, F('fort-path'));
  assert.deepEqual(game.rooms[F('fort-path')].dungeon, { dir: 'in', level: 23, name: 'the hill fort' });
  for (const id of inside) assert.ok(!game.rooms[id].menhir);
  // Somewhere to rest, with nothing that attacks on sight beside it.
  assert.equal(game.rooms[F('cookhouse')].rest, 'campsite');
  for (const id of [F('cookhouse'), ...Object.values(game.rooms[F('cookhouse')].exits)]) {
    const { each } = game.rooms[id];
    for (const m of each ? each.monsters : []) assert.ok(!game.combat.templates[m].flags.includes('aggressive'), `${m} in ${id}`);
  }
  assert.ok(!game.combat.slots.some((s) => s.room.startsWith('hill-fort/')), 'nothing lives there between visits');
});

test('one of the slope\'s visitors goes in: who is where, for one and for four', () => {
  for (const n of [1, 4]) {
    const w = world();
    const team = ['Ana', 'Bram', 'Cyra', 'Dov'].slice(0, n).map((x) => w.join(x));
    team[0].say('enter');
    const count = {};
    for (const m of w.game.combat.monsters) if (m.dungeon) count[`${m.room.split('/')[1]} ${m.name}`] = (count[`${m.room.split('/')[1]} ${m.name}`] || 0) + 1;
    assert.deepEqual(count, {
      'the-gate Tovik': 1, 'bear-yard Yeva': 1, "bear-yard Yeva's bear": 1, 'grells-hall Grell': 1,
      'guardroom a hired guard': n, 'upper-yard a hired guard': n, 'dog-pens a sled dog': n, 'wall-walk a lookout': n,
      'lower-yard a robber': n, 'sledge-shed a robber': n, 'bunk-hall a robber': n,
    });
    assert.deepEqual(['tovik', 'yeva', 'grell'].map((id) => w.one(id).maxHits), n === 1 ? [108, 67, 108] : [685, 511, 759]);
  }
});

test('Tovik and Yeva bar the way until they are dead, unless you are hidden; you can always turn back', () => {
  const w = world();
  const ana = w.join('Ana');
  assert.match(ana.say('enter'), /Tovik looks up from the bar\. "No sledge, no toll/);
  assert.match(ana.say('north'), /Tovik steps across the passage\. "Nobody goes by\. That's the whole job\."/);
  assert.equal(ana.ch.room, F('the-gate'));
  assert.equal(w.game.dungeons.barred(ana.player, 'out'), null);
  ana.player.hidden = true;
  assert.equal(w.game.dungeons.barred(ana.player, 'north'), null);
  ana.player.hidden = false;
  w.game.combat.gmKill(ana.player, w.one('tovik'));
  ana.say('north');
  assert.equal(ana.ch.room, F('guardroom'));
  ana.ch.room = F('bear-yard');
  w.game.combat.disengage(ana.player);
  assert.match(ana.say('north'), /Yeva/);
  assert.equal(ana.ch.room, F('bear-yard'));
});

test('fleeing doesn\'t take you past Tovik', () => {
  const w = world({ pct: () => true }); // every try to flee works
  const ana = w.join('Ana');
  ana.say('enter');
  w.game.combat.engage(ana.player, w.one('tovik'), 2);
  ana.player.fight.rounds = 1;
  ana.say('flee');
  assert.equal(ana.ch.room, F('fort-path'));
});

test('Yeva and her bear fight together', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  ana.ch.room = F('bear-yard');
  assert.match(ana.say('kill yeva'), /Yeva's bear joins the fight/);
  assert.equal(ana.player.fight.foes.size, 2);
});

test('Olen talks, and goes home once Grell is dead, until the next visit', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  ana.ch.room = F('storehouse');
  assert.match(ana.say('look'), /Olen Birk, a sledge driver, sits on the straw bed/);
  assert.match(ana.say('talk olen'), /Tovik has the gate/);
  assert.match(ana.say('look olen'), /round-faced sledge driver/);
  ana.ch.room = F('grells-hall');
  ana.seen.length = 0;
  w.game.combat.gmKill(ana.player, w.one('grell'));
  assert.match(ana.seen.join('\n'), /"Is that Grell finished\? Then I'm off home!"/);
  ana.ch.room = F('storehouse');
  assert.doesNotMatch(ana.say('look'), /Olen/);
  assert.doesNotMatch(ana.say('talk olen'), /Tovik has the gate/);
  w.game.dungeons.reset(F('fort-path'));
  // Until you've told him which load goes first, he's out on the path (standing.js).
  assert.equal(w.game.quests.peopleIn(F('storehouse'), ana.ch).length, 0);
  ana.ch.room = F('fort-path');
  ana.say('talk olen');
  ana.say('ask 1');
  assert.equal(w.game.quests.peopleIn(F('storehouse'), ana.ch).length, 1);
});

test('Grell always leaves something mastercrafted, and half the time the ring', () => {
  const { game } = world();
  const t = game.combat.templates[F('grell')];
  assert.equal(t.sureMastercrafted, true);
  assert.deepEqual([t.prizes.chance, t.prizes.items[1]], [50, { item: F('grells-ring'), classes: null }]);
  const ring = game.inventory.templates[F('grells-ring')];
  assert.deepEqual([ring.slot, ring.level, ring.quality, ring.unique, ring.bonus], ['finger', 25, 'rare', true, { hea: 3, str: 1 }]);
});

test('no quest leads there: the fort stands on its own', () => {
  const quests = require('../server/quest-script').quests;
  assert.ok(!JSON.stringify(quests).includes('hill-fort'));
});
