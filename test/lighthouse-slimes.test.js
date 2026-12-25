// The lighthouse, adventure 4: the slimes (approved 23 December 2026,
// design/archive/lighthouse-slimes-draft.md): the tower, splitting and how fire
// stops it, one kill for all the pieces, and acid that marks armour until
// Ondra Broznez cleans it (server/slimes.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { loadWorld } = require('../server/areas');
const { ACID, FEE, SMITHY } = require('../server/slimes');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const F = (id) => `fallen-coast/${id}`;
const HEAD = F('lighthouse-headland');
const YARD = 'proving-ground/yard';

function world() {
  const tower = { ranges: [], pct: () => false, range: (lo) => (tower.ranges.length ? tower.ranges.shift() : lo) };
  const fumbles = { on: false, pct: (n) => fumbles.on && n === ACID, range: (lo) => lo };
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: { pct: (n) => n >= 100, range: (lo) => lo }, tower, fumbles });
  const { game } = made;
  for (const m of [...game.combat.monsters]) if (/^(fallen-coast|proving-ground)\//.test(m.room)) game.combat.monsters.delete(m);
  const w = { ...made, tower, fumbles };
  w.join = (name, { room = YARD, level = 18, cls = null, skills = [] } = {}) => {
    const acc = made.accounts.register(name, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    const ch = acc.characters[0];
    Object.assign(ch, { room, level, className: cls, skills, zone: { started: true, done: true } });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    Object.assign(ch, { hits: 90, stamina: 60, power: 60 });
    const say = (cmd) => { seen.length = 0; game.command(player, cmd); return seen.join('\n'); };
    return { acc, player, ch, seen, say, heard: () => seen.join('\n') };
  };
  // A slime here, with these players fighting it.
  w.slime = (id, ...who) => {
    const m = game.combat.spawn(F(id), who[0].ch.room);
    for (const p of who) { game.combat.engage(p.player, m, 0); p.player.fight.roundIn = 1e9; p.seen.length = 0; }
    return m;
  };
  w.pieces = () => game.combat.monstersIn(YARD);
  return w;
}

test('the tower: four kinds and two bosses, all acid; two kinds split once and the Glut twice', () => {
  const w = world();
  const a = w.game.rooms[HEAD].door.adventures.find((x) => x.id === 'slimes');
  assert.equal(Object.keys(a.texts).length, 4);
  const t = (id) => w.game.combat.templates[F(id)];
  const all = ['creeping-slime', 'hanging-slime', 'bloated-slime', 'crusted-slime', 'gull-catcher', 'glut'];
  assert.deepEqual(all.map((id) => t(id).splits), [0, 0, 1, 1, 0, 2]);
  assert.ok(all.every((id) => t(id).acid));
  // The user's pick: fire doubles against the four kinds, and not the bosses.
  assert.deepEqual(all.map((id) => t(id).weak.includes('fire')), [true, true, true, true, false, false]);
  for (const id of ['gull-catcher', 'glut']) {
    assert.deepEqual([t(id).level, t(id).kind, t(id).sureMastercrafted], [17, 'named', true]);
    assert.deepEqual(t(id).loot.map((l) => l.chance), [100, 5]);
  }
  assert.ok(!w.game.combat.slots.some((s) => /slime|glut|gull-/.test(s.template)), 'none of them spawns on its own');
});

test('claiming it: the door, the rooms, and who is where', () => {
  const w = world();
  const ana = w.join('Ana', { room: HEAD });
  w.tower.ranges = [2];
  assert.match(ana.say('enter'), /The floor shines\./);
  assert.match(w.game.lighthouse.text(HEAD), /hangs half open, stringy with something wet/);
  assert.deepEqual(w.game.combat.monstersIn(F('lamp-room')).map((m) => m.name), ['the Gull-Catcher']);
  assert.deepEqual(w.game.combat.monstersIn(F('lighthouse-cellar')).map((m) => m.name), ['the Glut']);
});

test('the area checker: "splits:" and "acid:" say what they can be', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-areas-'));
  const areas = path.join(__dirname, '..', 'areas');
  for (const f of fs.readdirSync(areas)) fs.copyFileSync(path.join(areas, f), path.join(dir, f));
  const file = path.join(dir, 'fallen-coast.txt');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('splits: twice', 'splits: often').replace('acid: yes', 'acid: some'));
  const said = loadWorld(dir).errors.map((e) => e.msg).join('\n');
  assert.match(said, /Splits must be "once" or "twice"/);
  assert.match(said, /Acid must be "yes" or "no"/);
});

test('at half its Hits it splits, once: half of what was left each, at 80% of the damage', () => {
  const w = world();
  const ana = w.join('Ana');
  const m = w.slime('bloated-slime', ana);
  const { min, max } = m;
  m.hits = Math.floor(m.maxHits / 2) + 1;
  w.game.tick(1);
  assert.equal(w.pieces().length, 1, 'over half');
  m.hits = 20;
  w.game.tick(1);
  assert.match(ana.heard(), /The bloated slime pulls itself in two!/);
  const two = w.pieces();
  assert.deepEqual(two.map((o) => [o.hits, o.maxHits, o.min, o.max]), Array(2).fill([10, 10, Math.round(min * 0.8), Math.round(max * 0.8)]));
  assert.deepEqual(two.map((o) => o.name), Array(2).fill('a piece of the bloated slime'));
  assert.equal(ana.player.fight.foes.size, 2);
  assert.equal(ana.player.fight.target, m, 'you go on with the one you were hitting');
  assert.notEqual(two[0].fightNo, two[1].fightNo);
  for (const o of two) o.hits = 4;
  w.game.tick(1);
  assert.equal(w.pieces().length, 2, 'pieces of these don\'t split again');
});

test('the Glut splits twice, into four', () => {
  const w = world();
  const ana = w.join('Ana');
  const m = w.slime('glut', ana);
  m.hits = 24;
  w.game.tick(1);
  assert.equal(w.pieces().length, 2);
  for (const o of w.pieces()) o.hits = 6;
  w.game.tick(1);
  assert.deepEqual(w.pieces().map((o) => o.hits), [3, 3, 3, 3]);
  for (const o of w.pieces()) o.hits = 1;
  w.game.tick(1);
  assert.equal(w.pieces().length, 4);
});

test('one kill: only the last piece pays and leaves something', () => {
  const w = world();
  const ana = w.join('Ana');
  const m = w.slime('glut', ana);
  w.game.combat.sharing.hurt(m, ana.player, 5);
  m.hits = 24;
  w.game.tick(1);
  const [a, b] = w.pieces();
  const xp = ana.ch.xp || 0;
  ana.seen.length = 0;
  w.game.combat.monsterDies(a, ana.player);
  assert.equal(ana.heard(), 'The piece of the Glut goes flat. There\'s one left.');
  assert.equal(ana.ch.xp || 0, xp);
  assert.equal((w.game.combat.corpses.get(YARD) || []).length, 0);
  assert.ok(ana.player.fight, 'the fight goes on');
  w.game.combat.monsterDies(b, ana.player);
  assert.match(ana.heard(), /The Glut dies\.\nThe Glut goes flat\. What it couldn't eat/);
  assert.equal((ana.ch.xp || 0) - xp, w.game.combat.experienceFor(ana.player, { ...b, brood: null }));
  const corpse = w.game.combat.corpses.get(YARD);
  assert.equal(corpse.length, 1);
  assert.equal(corpse[0].name, 'the corpse of the Glut');
  assert.ok(corpse[0].items.some((i) => i.t === F('oil-tap')));
});

test('in a group the new piece goes for somebody else, and joining late means all of them', () => {
  const w = world();
  const ana = w.join('Ana');
  const bo = w.join('Bora');
  const cy = w.join('Cyril');
  const m = w.slime('glut', ana, bo);
  const strong = m.maxHits;
  m.hits = 20;
  w.game.tick(1);
  assert.deepEqual(w.pieces().map((o) => o.target), [ana.player, bo.player]);
  w.game.combat.engage(cy.player, m, 0);
  assert.equal(cy.player.fight.foes.size, 2);
  assert.deepEqual(w.pieces().map((o) => o.maxHits), [10, 10], 'the pieces grow no more');
  // One goes: hers turns on another. The last goes: it's whole, and as for one.
  w.game.combat.disengage(ana.player);
  assert.ok(w.pieces().every((o) => o.target && o.target !== ana.player));
  assert.equal(w.pieces().length, 2);
  w.game.combat.disengage(cy.player);
  bo.seen.length = 0;
  w.game.combat.disengage(bo.player);
  assert.match(bo.heard(), /The pieces of the Glut run back together\./);
  const [whole] = w.pieces();
  assert.equal(w.pieces().length, 1);
  assert.equal(whole.name, 'the Glut');
  assert.equal(whole.hits, whole.maxHits);
  assert.ok(whole.maxHits < strong, 'as strong as for one again');
  // And it can split afresh.
  w.game.combat.engage(ana.player, whole, 0);
  whole.hits = 10;
  w.game.tick(1);
  assert.equal(w.pieces().length, 2);
});

test('fire stops it: hurt by fire within a round, or burning; when that\'s over, it splits', () => {
  const w = world();
  const ana = w.join('Ana', { cls: 'mage', skills: ['firebolt'] });
  const m = w.slime('bloated-slime', ana);
  m.hits = 20;
  w.game.skills.spellDamage(ana.player, m, 3, 8, 'int', 'Firebolt', 0.1, 'fire');
  w.game.tick(1);
  w.game.tick(1);
  assert.equal(w.pieces().length, 1);
  assert.equal(ana.seen.filter((t) => /tries to pull itself in two, but the fire won't let it/.test(t)).length, 1, 'said once');
  w.game.tick(3);
  assert.equal(w.pieces().length, 1);
  w.game.tick(3);
  assert.equal(w.pieces().length, 2);
  // Burning, and frost doesn't count.
  const n = w.slime('crusted-slime', ana);
  n.hits = 20;
  n.effects = { burn: { rounds: 3, w: { itemLevel: 20 }, by: ana.player } };
  w.game.tick(10);
  assert.ok(!n.brood);
  n.effects = {};
  w.game.skills.spellDamage(ana.player, n, 3, 8, 'int', 'Frost dart', 0.1, 'frost');
  w.game.tick(1);
  assert.ok(n.brood);
});

test('acid: marks armour or a shield, only the look, and never weapons or jewellery', () => {
  const w = world();
  const ana = w.join('Ana', { cls: 'warrior' });
  const inv = w.game.inventory;
  ana.ch.equipment = { chest: { t: 'gear/t15-heavy-chest' }, off: { t: 'common/kite-shield' }, main: { t: 'gear/t15-sword' }, finger1: { t: F('lamp-glass-ring') } };
  const m = w.slime('creeping-slime', ana);
  const before = [inv.armourTotal(ana.ch), inv.shieldBonus(ana.ch)];
  const hit = () => w.game.slimes.hit(ana.player, m);
  hit();
  assert.ok(!w.game.slimes.wearsPitted(ana.ch), 'only now and then');
  w.fumbles.on = true;
  hit();
  assert.match(ana.heard(), /The creeping slime's acid eats into the dwarf-made breastplate\./);
  hit(); hit(); hit();
  assert.deepEqual(Object.entries(ana.ch.equipment).filter(([, i]) => i.pit).map(([s]) => s), ['chest', 'off']);
  assert.deepEqual([inv.armourTotal(ana.ch), inv.shieldBonus(ana.ch)], before);
  assert.match(ana.say('equipment'), /a dwarf-made breastplate \(slime-pitted\)/);
  assert.match(ana.say('look ana'), /Slime has pitted some of the armor\./);
  // A scaled one has no acid.
  delete ana.ch.equipment.chest.pit;
  w.game.slimes.hit(ana.player, w.game.combat.spawn(F('scaled-raider'), YARD));
  assert.ok(!ana.ch.equipment.chest.pit);
  assert.ok(JSON.parse(JSON.stringify(ana.ch)).equipment.off.pit, 'saved with it');
});

test('a real blow that lands can mark you', () => {
  const w = world();
  const ana = w.join('Ana', { cls: 'warrior' });
  ana.ch.equipment = { chest: { t: 'gear/t15-heavy-chest' } };
  const m = w.slime('creeping-slime', ana);
  w.fumbles.on = true;
  w.game.combat.rng.pct = () => true;
  w.game.combat.monsterAttacks(m, ana.player);
  assert.ok(ana.ch.equipment.chest.pit);
});

test('Ondra cleans it for 2 moons a piece, and has something to say the first time', () => {
  const w = world();
  const ana = w.join('Ana', { cls: 'priest', skills: ['cleanse'] });
  ana.ch.equipment = { chest: { t: 'gear/t15-medium-chest', pit: true }, off: { t: 'common/buckler', pit: true } };
  ana.ch.inventory = [{ t: 'gear/t15-medium-head', pit: true }];
  assert.match(ana.say('clean all'), /Ondra Broznez can do it, at the smithy on Harbour Road/);
  ana.ch.room = SMITHY;
  assert.match(ana.say('talk ondra'), /"Don't put that on my counter," says Ondra\. "Hold it up\. No, higher\."/);
  assert.doesNotMatch(ana.say('talk ondra'), /counter/);
  assert.match(ana.heard(), /Ondra cleans off slime for 2 silver moons a piece/);
  ana.ch.coins = FEE * 2;
  assert.match(ana.say('clean'), /"2 silver moons a piece," says Ondra Broznez\./);
  assert.match(ana.say('clean all'), /comes to 6 silver moons, and you have 4 silver moons/);
  assert.match(ana.say('clean buckler'), /until the slime is gone\. You pay 2 silver moons\./);
  assert.equal(ana.ch.coins, FEE);
  assert.ok(!ana.ch.equipment.off.pit && ana.ch.equipment.chest.pit);
  assert.match(ana.say('clean boots'), /nothing called "boots" with slime on it/);
  ana.ch.coins = 500;
  ana.say('clean all');
  assert.equal(ana.ch.coins, 500 - 2 * FEE);
  assert.match(ana.say('clean all'), /^"There's nothing on that," says Ondra Broznez\./);
  assert.doesNotMatch(ana.say('talk ondra'), /slime/);
});
