// Shut-Gate Keep, the level 75 dungeon (design/archive/keep-draft.md, approved 22
// December 2026): its rooms, who is in them, the four who bar the way, Asta
// giving up, Halvar, Vigmar and his key. The rules every dungeon shares are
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
const S = (id) => `keep/${id}`;

function world() {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: { pct: () => false, range: (lo) => lo } });
  const { game } = made;
  const join = (name, { level = 75, room = S('inlet-path') } = {}) => {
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

test('twenty rooms inside and one outside, joined to the Stone Landing and nowhere else', () => {
  const { game } = world();
  const inside = game.dungeons.inside(S('inlet-path'));
  assert.equal(inside.size, 20);
  assert.equal(Object.keys(game.rooms).filter((id) => id.startsWith('keep/')).length, 21);
  assert.equal(game.rooms['rampart/stone-landing'].exits.south, S('inlet-path'));
  assert.deepEqual(game.rooms[S('inlet-path')].dungeon, { dir: 'in', level: 73, name: 'Shut-Gate Keep' });
  // Two places to rest, with nothing that attacks on sight beside them.
  const camps = [...inside].filter((id) => game.rooms[id].rest);
  assert.deepEqual(camps.sort(), [S('cook-fire'), S('kitchen')]);
  for (const camp of camps) {
    for (const id of [camp, ...Object.values(game.rooms[camp].exits)]) {
      const { each } = game.rooms[id];
      for (const m of each ? each.monsters : []) assert.ok(!game.combat.templates[m].flags.includes('aggressive'), `${m} in ${id}`);
    }
  }
  assert.ok(!game.combat.slots.some((s) => s.room.startsWith('keep/')), 'nothing lives there between visits');
});

test('level 72 is turned away; 73 goes in', () => {
  const w = world();
  const low = w.join('Ana', { level: 72 });
  assert.match(low.say('enter'), /Shut-Gate Keep is too dangerous for you yet\. Come back at level 73\./);
  assert.equal(low.ch.room, S('inlet-path'));
  const ok = w.join('Bram', { level: 73 });
  ok.say('enter alone');
  assert.equal(ok.ch.room, S('the-cutting'));
});

test('who is where, for one to four', () => {
  const PCT = { mugg: [0.41, 0.95, 1.32, 2.78], drosa: [0.35, 0.77, 1.18, 2.59], radko: [0.28, 0.62, 1.25, 2.57], asta: [0.3, 0.86, 1.12, 2.22], vigmar: [0.44, 1.12, 1.57, 2.96] };
  const FULL = { mugg: 924, drosa: 936, radko: 936, asta: 948, vigmar: 948 };
  for (const n of [1, 2, 3, 4]) {
    const w = world();
    const team = ['Ana', 'Bram', 'Cyra', 'Dov'].slice(0, n).map((x) => w.join(x));
    team[0].say('enter');
    const count = {};
    for (const m of w.game.combat.monsters) {
      if (!m.dungeon) continue;
      const k = `${m.room.split('/')[1]} ${m.template.split('/')[1]}`;
      count[k] = (count[k] || 0) + 1;
    }
    const want = { 'dry-ditch mugg': 1, 'practice-ground drosa': 1, 'helmet-gallery radko': 1, 'valley-room asta': 1, 'high-room vigmar': 1 };
    for (const r of ['the-cutting', 'great-gate', 'tall-stair']) want[`${r} guard`] = n;
    for (const r of ['tent-lines', 'smithy', 'long-yard', 'armory', 'feasting-hall']) want[`${r} hired-blade`] = n;
    for (const r of ['goat-pens', 'roof-walk']) want[`${r} hound`] = n;
    assert.deepEqual(count, want);
    for (const [id, pct] of Object.entries(PCT)) assert.equal(w.one(id).maxHits, Math.round(FULL[id] * pct[n - 1]), `${id} for ${n}`);
  }
});

test('Mugg, Drosa, Radko and Asta bar the way on until they are beaten', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  for (const [room, id, dir, words, next] of [
    ['dry-ditch', 'mugg', 'south', /"No goat, no bridge,"/, 'great-gate'],
    ['practice-ground', 'drosa', 'up', /"Nobody goes up who hasn't been past me\."/, 'tall-stair'],
    ['helmet-gallery', 'radko', 'up', /"He pays me to stop that,"/, 'valley-room'],
    ['valley-room', 'asta', 'south', /"You can talk to me\."/, 'roof-walk'],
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

test('Asta gives up: no corpse, everyone there sees her go, and it pays experience', () => {
  const w = world();
  const [ana, bram] = [w.join('Ana'), w.join('Bram')];
  ana.say('enter');
  for (const p of [ana, bram]) { w.game.combat.disengage(p.player); p.ch.room = S('valley-room'); p.seen.length = 0; }
  const before = ana.ch.xp || 0;
  w.game.combat.gmKill(ana.player, w.one('asta'));
  for (const p of [ana, bram]) {
    const seen = p.seen.join('\n');
    assert.match(seen, /Asta is beaten\.\nAsta lets go of her spear/);
    assert.match(seen, /goes away down the stair\./);
    assert.doesNotMatch(seen, /dies/);
  }
  assert.ok((ana.ch.xp || 0) > before);
  assert.equal((w.game.combat.corpses.get(S('valley-room')) || []).length, 0);
  assert.equal(w.one('asta'), undefined);
});

test('Halvar talks, and has gone with the hay once Vigmar is dead, until the next visit', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  w.game.combat.disengage(ana.player);
  ana.ch.room = S('hay-barn');
  assert.match(ana.say('look'), /Halvar, an old giant, is squaring off a haystack/);
  assert.match(ana.say('talk halvar'), /There was\. I stacked it/);
  ana.ch.room = S('high-room');
  ana.seen.length = 0;
  w.game.combat.gmKill(ana.player, w.one('vigmar'));
  assert.match(ana.seen.join('\n'), /Halvar! Get the bar off that gate/);
  w.game.combat.disengage(ana.player);
  ana.ch.room = S('hay-barn');
  assert.doesNotMatch(ana.say('look'), /Halvar/);
  w.game.dungeons.reset(S('inlet-path'));
  assert.equal(w.game.quests.peopleIn(S('hay-barn'), ana.ch).length, 1);
});

test('Vigmar always leaves something mastercrafted, and half the time his key', () => {
  const { game } = world();
  const t = game.combat.templates[S('vigmar')];
  assert.equal(t.sureMastercrafted, true);
  assert.deepEqual([t.prizes.chance, t.prizes.items[0]], [50, { item: S('vigmars-gate-key'), classes: ['mage'] }]);
  const key = game.inventory.templates[S('vigmars-gate-key')];
  assert.deepEqual([key.slot, key.level, key.quality, key.unique, key.bonus], ['waist', 75, 'rare', true, { int: 7, wil: 3 }]);
});

test('no quest leads there: the keep stands on its own', () => {
  assert.ok(!JSON.stringify(require('../server/quest-script').quests).includes('keep/'));
});
