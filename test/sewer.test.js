// The smugglers' den, the dungeon for levels 15 to 20 (design/archive/sewer-draft.md,
// approved 23 December 2026): its rooms, monsters that match the group's
// level, Krupa and Button, the scout's things, and the ladder out. The rules
// every dungeon shares are tested in dungeon-rules.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld, readAreaFiles } = require('../server/areas');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const S = (id) => `sewer/${id}`;
const GRATE = S('sawn-grate');
const DEN = S('krupas-den');
const MENHIR = 'west-square/menhir';

function world({ pct = () => false } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: { pct, range: (lo) => lo } });
  const { game } = made;
  const join = (name, { level = 15, room = GRATE } = {}) => {
    const acc = made.accounts.register(`${name}acct`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room, zone: { started: true, done: true }, level });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    const say = (cmd) => { seen.length = 0; game.command(player, cmd); return seen.join('\n'); };
    say('prompt off');
    return { player, acc, ch: player.character, seen, say };
  };
  const one = (id) => [...game.combat.monsters].find((m) => m.template === S(id));
  return { ...made, join, one };
}
const levels = (w) => ({
  krupa: w.one('krupa').level, button: w.one('button').level,
  others: [...new Set([...w.game.combat.monsters].filter((m) => /smuggler|sneak-thief/.test(m.template)).map((m) => m.level))],
});

test('six rooms inside and a quiet one outside, in through the grate', () => {
  const { game } = world();
  const inside = game.dungeons.inside(GRATE);
  assert.deepEqual([...inside].sort(), ['boat-landing', 'dry-ledge', 'dry-store', 'krupas-den', 'long-drain', 'pelt-room'].map(S));
  assert.equal(Object.keys(game.rooms).filter((id) => id.startsWith('sewer/')).length, 7);
  assert.equal(game.rooms['west-square/sewer-outlet'].exits.in, GRATE);
  assert.equal(game.rooms[GRATE].exits.out, 'west-square/sewer-outlet');
  assert.deepEqual(game.rooms[GRATE].dungeon, { dir: 'in', level: 15, name: "the smugglers' den", matches: { min: 15, max: 20 } });
  assert.ok(!game.combat.slots.some((s) => s.room.startsWith('sewer/')), 'nothing lives there between visits');
  // Somewhere to rest, with nothing that attacks on sight beside it.
  assert.equal(game.rooms[S('dry-ledge')].rest, 'campsite');
  for (const id of Object.values(game.rooms[S('dry-ledge')].exits)) {
    for (const m of game.rooms[id].each.monsters) assert.ok(!game.combat.templates[m].flags.includes('aggressive'));
  }
});

test('level 15 to go in, and "look" says the den matches you', () => {
  const w = world();
  const low = w.join('Lod', { level: 14 });
  assert.match(low.say('enter'), /too dangerous for you yet\. Come back at level 15/);
  const ana = w.join('Ana');
  assert.match(ana.say('look'), /for 1 to 4 players of level 15 or more\. What's inside matches your group's level, from 15 to 20\./);
});

test('who is where, for one and for four', () => {
  for (const n of [1, 4]) {
    const w = world();
    const team = ['Ana', 'Bram', 'Cyra', 'Dov'].slice(0, n).map((x) => w.join(x));
    team[0].say('enter');
    const count = {};
    for (const m of w.game.combat.monsters) if (m.dungeon) { const k = `${m.room.split('/')[1]} ${m.name}`; count[k] = (count[k] || 0) + 1; }
    assert.deepEqual(count, {
      'long-drain a smuggler': n, 'boat-landing a smuggler': n, 'dry-store a sneak thief': n, 'pelt-room a sneak thief': n,
      'krupas-den Havel Krupa': 1, 'krupas-den Button': 1,
    });
    assert.equal(w.one('krupa').maxHits, n === 1 ? 65 : 372);
  }
});

test('the monsters go up with the group\'s average level, from 15 to 20', () => {
  const at = (...lv) => {
    const w = world();
    const team = lv.map((level, i) => w.join(['Ana', 'Bram', 'Cyra', 'Dov'][i], { level }));
    team[0].say('enter');
    return levels(w);
  };
  assert.deepEqual(at(15), { krupa: 16, button: 10, others: [13] });
  assert.deepEqual(at(18), { krupa: 19, button: 13, others: [16] });
  assert.deepEqual(at(20), { krupa: 21, button: 15, others: [18] });
  assert.deepEqual(at(60), { krupa: 21, button: 15, others: [18] }, 'no higher than 20');
  assert.deepEqual(at(15, 18), { krupa: 18, button: 16, others: [15] }, 'an average of 16.5 counts as 17');
});

test('dungeons that don\'t match a level keep their own', () => {
  const w = world();
  const ana = w.join('Ana', { level: 60, room: 'hill-fort/fort-path' });
  ana.say('enter');
  assert.equal([...w.game.combat.monsters].find((m) => m.template === 'hill-fort/grell').level, 25);
});

test('Krupa and Button fight together, and he always leaves something', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  ana.ch.room = DEN;
  assert.match(ana.say('kill krupa'), /Button joins the fight/);
  assert.equal(ana.player.fight.foes.size, 2);
  const t = w.game.combat.templates[S('krupa')];
  assert.equal(t.sureMastercrafted, true);
  assert.ok(t.shuts);
  assert.deepEqual(t.loot, [{ item: S('powder-bow'), chance: 30 }, { item: S('drain-boots'), chance: 35 }, { item: S('marten-hood'), chance: 35 }]);
});

test('the scout\'s things: rare, one each, and a scout of 15 can use all three at once', () => {
  const w = world();
  const items = w.game.inventory.templates;
  for (const id of ['powder-bow', 'drain-boots', 'marten-hood']) assert.deepEqual([items[S(id)].level, items[S(id)].quality, items[S(id)].unique], [15, 'rare', true]);
  assert.equal(items[S('powder-bow')].effect, 'fire');
  assert.deepEqual([items[S('drain-boots')].weight, items[S('drain-boots')].bonus], ['light', { dex: 2 }]);
  assert.deepEqual([items[S('marten-hood')].weight, items[S('marten-hood')].bonus], ['light', { hea: 2 }]);
  const ana = w.join('Ana');
  ana.ch.className = 'scout';
  ana.ch.equipment = {};
  ana.ch.inventory = ['powder-bow', 'drain-boots', 'marten-hood'].map((id) => ({ t: S(id) }));
  ana.say('wield bow'); ana.say('wear boots'); ana.say('wear hood');
  assert.deepEqual(['ranged', 'feet', 'head'].map((s) => (ana.ch.equipment[s] || {}).t), [S('powder-bow'), S('drain-boots'), S('marten-hood')]);
});

test('the ladder: shut while Krupa lives, then a way out to the menhir, and never a way in', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram');
  const eve = w.join('Eve', { room: MENHIR });
  ana.say('enter');
  ana.ch.room = DEN; bram.ch.room = DEN;
  assert.doesNotMatch(ana.say('look'), /Exits:.*up/);
  assert.match(ana.say('up'), /Krupa is between you and it/);
  assert.equal(ana.ch.room, DEN);
  w.game.combat.gmKill(ana.player, w.one('krupa'));
  const seen = ana.say('look');
  assert.match(seen, /Exits: .*up/);
  assert.match(seen, /A ladder behind the bed goes up.*Type "up" to leave that way\. You can't come back in by it/);
  // Button is still there: no climbing out of a fight.
  ana.say('kill button');
  assert.match(ana.say('up'), /You're fighting/);
  w.game.combat.gmKill(ana.player, w.one('button'));
  eve.seen.length = 0;
  ana.say('up');
  assert.equal(ana.ch.room, MENHIR);
  assert.match(eve.seen.join('\n'), /Ana arrives from below/);
  assert.match(ana.say('down'), /You can't go that way/);
  // Sneaking works too, and someone who left can still go back round by the grate.
  Object.assign(bram.ch, { className: 'rogue', skills: ['hide'] });
  bram.player.hidden = true;
  bram.say('sneak up');
  assert.equal(bram.ch.room, MENHIR);
  ana.ch.room = GRATE;
  ana.say('enter');
  assert.equal(ana.ch.room, S('long-drain'));
});

test('a new visit shuts the ladder again', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  w.game.combat.gmKill(ana.player, w.one('krupa'));
  w.game.dungeons.reset(GRATE);
  w.game.dungeons.visits.clear();
  ana.say('enter');
  ana.ch.room = DEN;
  assert.match(ana.say('up'), /Krupa is between you and it/);
});

test('mistakes in "wayout:" and "matches" are reported', () => {
  const files = readAreaFiles(path.join(__dirname, '..', 'areas'));
  const errors = (from, to) => {
    assert.ok(files['sewer.txt'].includes(from), from);
    return buildWorld({ ...files, 'sewer.txt': files['sewer.txt'].replace(from, to) }, null).errors.map((e) => e.msg).join('\n');
  };
  assert.equal(buildWorld(files, null).errors.length, 0);
  assert.match(errors('wayout: up | west-square/menhir', 'wayout: up | pelt-room'), /must lead to a room outside the dungeon/);
  assert.match(errors('wayout: up |', 'wayout: south |'), /an ordinary exit south already/);
  assert.match(errors('menhir | krupa |', 'menhir | nobody |'), /isn't a monster/);
  assert.match(errors('wayout: up | west-square/menhir', 'wayout: up'), /Write a way out like/);
  assert.match(errors('matches 15-20', 'matches 20-15'), /must run upward/);
});

test('no quest leads there: the den stands on its own', () => {
  const quests = require('../server/quest-script').quests;
  assert.ok(!JSON.stringify(quests).includes('sewer/'));
});
