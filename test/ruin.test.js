// The Ruin, the level 50 dungeon (design/archive/ruin-draft.md, approved 22 December
// 2026): its rooms, who is in them, the three who bar the way, the captain
// and her brother, Eyla, and the captain's call. The rules every dungeon shares are
// tested in dungeon-rules.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const S = (id) => `ruin/${id}`;

function world() {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: { pct: () => false, range: (lo) => lo } });
  const { game } = made;
  const join = (name, { level = 50, room = S('ice-track') } = {}) => {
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
  const one = (id) => [...game.combat.monsters].find((m) => m.template === S(id));
  return { ...made, join, one };
}

test('eighteen rooms inside and one outside, joined to the Pressure Ridge and nowhere else', () => {
  const { game } = world();
  const inside = game.dungeons.inside(S('ice-track'));
  assert.equal(inside.size, 18);
  assert.equal(Object.keys(game.rooms).filter((id) => id.startsWith('ruin/')).length, 19);
  assert.equal(game.rooms['northern-sea/pressure-ridge'].exits.east, S('ice-track'));
  assert.deepEqual(game.rooms[S('ice-track')].dungeon, { dir: 'in', level: 48, name: 'the Ruin' });
  // Two places to rest, with nothing that attacks on sight beside them.
  const camps = [...inside].filter((id) => game.rooms[id].rest);
  assert.deepEqual(camps.sort(), [S('cook-house'), S('galley')]);
  for (const camp of camps) {
    for (const id of [camp, ...Object.values(game.rooms[camp].exits)]) {
      const { each } = game.rooms[id];
      for (const m of each ? each.monsters : []) assert.ok(!game.combat.templates[m].flags.includes('aggressive'), `${m} in ${id}`);
    }
  }
  assert.ok(!game.combat.slots.some((s) => s.room.startsWith('ruin/')), 'nothing lives there between visits');
});

test('level 47 is turned away; 48 goes in', () => {
  const w = world();
  const low = w.join('Ana', { level: 47 });
  low.say('enter');
  assert.equal(low.ch.room, S('ice-track'));
  const ok = w.join('Bram', { level: 48 });
  ok.say('enter alone');
  assert.equal(ok.ch.room, S('the-slip'));
});

test('who is where, for one and for four', () => {
  for (const n of [1, 4]) {
    const w = world();
    const team = ['Ana', 'Bram', 'Cyra', 'Dov'].slice(0, n).map((x) => w.join(x));
    team[0].say('enter');
    const count = {};
    for (const m of w.game.combat.monsters) {
      if (!m.dungeon) continue;
      const k = `${m.room.split('/')[1]} ${m.template.split('/')[1]}`;
      count[k] = (count[k] || 0) + 1;
    }
    const want = { 'holding-pens slave-master': 1, 'hauling-hole walrus': 1, 'gun-deck gunner': 1, 'great-cabin captain': 1, 'great-cabin mate': 1 };
    for (const r of ['the-slip', 'loading-port', 'chart-room']) want[`${r} sentry`] = n;
    for (const r of ['trodden-yard', 'snow-bunks', 'boat-shed', 'cable-tier', 'crews-berth', 'main-deck', 'forecastle']) want[`${r} sailor`] = n;
    assert.deepEqual(count, want);
    const pct = n === 1 ? [0.3, 0.41, 0.26, 0.24] : [2.2, 2.47, 1.8, 1.46];
    assert.deepEqual(['slave-master', 'walrus', 'gunner', 'captain'].map((id) => w.one(id).maxHits), [624, 624, 636, 648].map((h, i) => Math.round(h * pct[i])));
    assert.deepEqual([w.one('mate').level, w.one('mate').kind], n === 1 ? [38, 'ordinary'] : [44, 'tough']);
  }
});

test('the slave-master, the walrus and the gunner bar the way on until they are dead', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  for (const [room, id, dir, words, next] of [
    ['holding-pens', 'slave-master', 'north', /"Hurgh! Crew only\."/, 'hauling-hole'],
    ['hauling-hole', 'walrus', 'up', /rolls across the foot of the ramp/, 'loading-port'],
    ['gun-deck', 'gunner', 'up', /You're not going up as well/, 'main-deck'],
  ]) {
    w.game.combat.disengage(ana.player);
    ana.ch.room = S(room);
    assert.match(ana.say(dir), words);
    assert.equal(ana.ch.room, S(room));
    w.game.combat.gmKill(ana.player, w.one(id));
    ana.say(dir);
    assert.equal(ana.ch.room, S(next));
  }
});

test('the captain and her brother fight together', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  w.game.combat.disengage(ana.player);
  ana.ch.room = S('great-cabin');
  assert.match(ana.say('kill captain'), /Dhorg Krazhul joins the fight/);
  assert.equal(ana.player.fight.foes.size, 2);
});

test('Eyla talks, and has gone home once the captain is dead, until the next visit', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  w.game.combat.disengage(ana.player);
  ana.ch.room = S('the-hold');
  assert.match(ana.say('look'), /Eyla, who keeps reindeer, sits on the lowest shelf/);
  assert.match(ana.say('talk eyla'), /Skorvug Dhazh/);
  ana.ch.room = S('great-cabin');
  ana.seen.length = 0;
  w.game.combat.gmKill(ana.player, w.one('captain'));
  assert.match(ana.seen.join('\n'), /We're going home\./);
  w.game.combat.disengage(ana.player);
  ana.ch.room = S('the-hold');
  assert.doesNotMatch(ana.say('look'), /Eyla/);
  w.game.dungeons.reset(S('ice-track'));
  assert.equal(w.game.quests.peopleIn(S('the-hold'), ana.ch).length, 1);
});

test('the captain always leaves something mastercrafted, and half the time her call', () => {
  const { game } = world();
  const t = game.combat.templates[S('captain')];
  assert.equal(t.sureMastercrafted, true);
  assert.deepEqual([t.prizes.chance, t.prizes.items[1].item], [50, S('captains-call')]);
  const call = game.inventory.templates[S('captains-call')];
  assert.deepEqual([call.slot, call.level, call.quality, call.unique, call.bonus], ['neck', 50, 'rare', true, { str: 4, dex: 2 }]);
});

test('the two dungeons don\'t get in each other\'s way: separate groups, separate hours', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram', { room: 'hill-fort/fort-path' });
  ana.say('enter');
  bram.say('enter');
  assert.equal(ana.ch.room, S('the-slip'));
  assert.equal(bram.ch.room, 'hill-fort/the-gate');
  // Straight from the ship to the fort, once it's free.
  w.game.dungeons.reset('hill-fort/fort-path');
  w.game.combat.disengage(ana.player);
  ana.ch.room = 'hill-fort/fort-path';
  ana.say('enter alone');
  assert.equal(ana.ch.room, 'hill-fort/the-gate');
});

test('no quest leads there: the ship stands on its own', () => {
  assert.ok(!JSON.stringify(require('../server/quest-script').quests).includes('ruin/'));
});
