// The lighthouse, adventure 3: the undead (approved 4 December 2026,
// design/archive/lighthouse-undead-draft.md; notes 6.5, "Adventure 3, the undead").
// Half A: the area (the drowned ship's rooms, monsters and items), the
// rotten door ("bash door" / "break door", a Strength roll, one try every 3
// seconds, everyone 16+ goes in when it breaks, the ground floor wakes), and
// the undead rules (no Hold, no venom, Smite and Kindle x1.5).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { ROTTEN, bashChance } = require('../server/lighthouse');
const R = require('../server/combat-rules');
const { effectiveStats } = require('../server/characters');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const F = (id) => `fallen-coast/${id}`;
const HEAD = F('lighthouse-headland');
const GROUND = F('lighthouse-ground');
const INSIDE = ['lighthouse-ground', 'lighthouse-middle', 'lamp-room', 'lighthouse-cellar'].map(F);
const YARD = 'proving-ground/yard';
const BARRED = 'The door is barricaded from the inside.';
const NOBODY_HITS = { pct: () => false, range: (lo) => lo };

function scripted(def, pick = 'hi') {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : def),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : pick === 'hi' ? hi : lo),
  });
}

function join(made, login, name, { room = HEAD, level = 16, gm = false } = {}) {
  const acc = made.accounts.register(login, 'secret1');
  if (gm) acc.gm = true;
  made.accounts.createCharacter(acc, name);
  made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = room;
  ch.zone = { started: true, done: true };
  ch.level = level;
  const seen = [];
  const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  seen.length = 0;
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { acc, player, ch, seen, say, heard: () => seen.join('\n') };
}

// The tower's dice roll the drowned ship (the last adventure): range picks
// the highest unless told; pct (the door's Strength roll) is "door".
function world({ door = true } = {}) {
  const tower = scripted(door, 'hi');
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: NOBODY_HITS, tower });
  for (const m of [...made.game.combat.monsters]) if (m.room.startsWith('fallen-coast/')) made.game.combat.monsters.delete(m);
  const w = { ...made, tower };
  w.join = (login, name, opts) => join(made, login, name, opts);
  w.to = (seconds) => { while (made.game.combat.now < seconds) made.game.tick(1); };
  w.inside = () => [...made.game.combat.monsters].filter((m) => INSIDE.includes(m.room));
  return w;
}

test('the area: the drowned ship behind the door, its rotten door, six undead and their items', () => {
  const w = world();
  const head = w.game.rooms[HEAD];
  const a = head.door.adventures.find((x) => x.id === 'drowned');
  assert.ok(a, 'the second adventure behind the door');
  assert.deepEqual(Object.keys(a.texts).sort(), [...INSIDE].sort());
  assert.match(a.rotten.look, /soft and black with rot/);
  assert.deepEqual(a.rotten.outside, { from: 'Its iron-bound door is shut.', to: 'Its iron-bound door is shut, its planks black with rot.' });
  assert.deepEqual(a.outside, { from: 'Its iron-bound door is shut.', to: 'Its door lies smashed in the doorway.' });
  assert.ok(!head.door.adventures.find((x) => x.id === 'overrun').rotten, 'adventure 1 opens as before');
  const t = (id) => w.game.combat.templates[F(id)];
  for (const id of ['drowned-sailor', 'bloated-corpse', 'drowned-deckhand', 'skeletal-marine', 'dead-keeper', 'drowned-crewman', 'drowned-captain']) {
    assert.ok(t(id).flags.includes('undead'), `${id} is undead`);
  }
  assert.ok(t('drowned-sailor').flags.includes('aggressive') && t('bloated-corpse').flags.includes('aggressive'));
  assert.ok(!t('drowned-deckhand').flags.includes('aggressive') && t('drowned-deckhand').attacks === 'weapon');
  assert.ok(!t('skeletal-marine').flags.includes('aggressive') && t('skeletal-marine').attacks === 'weapon');
  assert.deepEqual([t('dead-keeper').name, t('dead-keeper').level, t('dead-keeper').kind, t('dead-keeper').sureMastercrafted], ['the dead keeper', 16, 'named', true]);
  assert.deepEqual([t('drowned-crewman').level, t('drowned-crewman').kind, t('drowned-crewman').flags.includes('aggressive')], [16, 'ordinary', true]);
  assert.deepEqual([t('drowned-captain').level, t('drowned-captain').kind, t('drowned-captain').attacks, t('drowned-captain').sureMastercrafted], [16, 'named', 'weapon', true]);
  assert.deepEqual(t('dead-keeper').loot.map((l) => [l.item, l.chance]), [[F('keeper-lantern'), 100], [F('brass-lens'), 5]]);
  assert.deepEqual(t('drowned-captain').loot.map((l) => [l.item, l.chance]), [[F('captain-spyglass'), 100], [F('storm-blade'), 5]]);
  const it = (id) => w.game.inventory.templates[F(id)];
  assert.ok(it('drowned-trinket') && it('keeper-lantern') && it('captain-spyglass'));
  assert.deepEqual([it('brass-lens').slot, it('brass-lens').level, it('brass-lens').quality], ['trinket', 20, 'rare']);
  assert.deepEqual([it('storm-blade').weapon, it('storm-blade').effect, it('storm-blade').quality], ['sword', 'lightning', 'rare']);
  assert.ok(!w.game.combat.slots.some((s) => /^fallen-coast\/(drowned|dead-keeper|bloated|skeletal)/.test(s.template)), 'none of them spawns on its own');
});

test('the rotten door: "enter" rolls the drowned ship, but nobody goes in; it says to bash it', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  const bo = w.join('Bora', 'Bora', { level: 20 });
  const cy = w.join('Cyril', 'Cyril', { level: 12 });
  bo.seen.length = 0;
  assert.equal(ana.say('enter'), ROTTEN);
  assert.match(bo.heard(), /Ana puts a shoulder to the door, but it won't give\./);
  assert.deepEqual([ana.ch.room, bo.ch.room], [HEAD, HEAD]);
  assert.deepEqual(w.game.lighthouse.where().map((c) => [c.adventure, c.names]), [['drowned', []]]);
  assert.equal(w.inside().length, 0, 'nothing inside until the door breaks');
  assert.equal(bo.say('enter'), ROTTEN, 'everyone 16+ is told the same');
  assert.equal(cy.say('enter'), BARRED, 'under 16: barricaded');
  assert.match(ana.say('look door'), /soft and black with rot/);
  assert.match(ana.say('look'), /Its iron-bound door is shut, its planks black with rot\./);
});

test('"bash door": a failed try groans; one try every 3 seconds; "break door" is the same', () => {
  const w = world({ door: false });
  const ana = w.join('Ana', 'Ana');
  const bo = w.join('Bora', 'Bora');
  ana.say('enter');
  bo.seen.length = 0;
  assert.equal(ana.say('bash door'), 'You throw your weight against the door. The planks groan but hold.');
  assert.match(bo.heard(), /Ana throws their weight against the door\. It groans but holds\./);
  assert.equal(ana.say('bash door'), 'You\'re still catching your breath.');
  w.to(w.game.combat.now + 3);
  assert.match(ana.say('break the door'), /The planks groan but hold\./);
  assert.equal(ana.ch.room, HEAD);
});

test('the Strength roll: 40% + 5% a point of Strength bonus, never under 20% or over 90%', () => {
  assert.deepEqual([8, 10, 11, 14, 18, 30, 1].map(bashChance), [35, 40, 40, 50, 60, 90, 20]);
});

test('the door breaks: everyone 16+ goes in, the claim is theirs, the ground floor wakes and one attacks at once', () => {
  // The highest of everything: two skeletal marines a floor (both armed), level 18.
  const w = world();
  const ana = w.join('Ana', 'Ana');
  const bo = w.join('Bora', 'Bora', { level: 20 });
  const cy = w.join('Cyril', 'Cyril', { level: 12 });
  ana.say('enter');
  bo.seen.length = 0; cy.seen.length = 0;
  ana.say('bash door');
  assert.match(ana.heard(), /^With a crack of rotten wood the door bursts inward\. Something shuffles in the dark beyond\./);
  assert.match(bo.heard(), /Ana smashes the door in, and you follow them inside\./);
  assert.match(cy.heard(), /^Ana smashes the door in and goes inside, but something heaves the broken boards back across the doorway behind them\.$/);
  assert.deepEqual([ana.ch.room, bo.ch.room, cy.ch.room], [GROUND, GROUND, HEAD]);
  assert.deepEqual(w.game.lighthouse.where().map((c) => c.names.sort()), [['ana', 'bora']]);
  assert.match(ana.heard(), /The round room is cold as a cellar\./);
  const ground = w.game.combat.monstersIn(GROUND);
  assert.deepEqual(ground.map((m) => [m.template, m.level]), [[F('skeletal-marine'), 18], [F('skeletal-marine'), 18]]);
  assert.equal(ground.filter((m) => m.flags.includes('aggressive')).length, 1, 'one of the armed pair is woken');
  assert.match(ana.heard(), /A skeletal marine attacks you!/);
  assert.equal(w.game.combat.monstersIn(F('lamp-room'))[0].template, F('dead-keeper'));
  assert.deepEqual(w.game.combat.monstersIn(F('lighthouse-cellar')).map((m) => m.template), [F('drowned-crewman'), F('drowned-captain')]);
  assert.match(cy.say('look door'), /lies in splinters across the threshold/);
  assert.match(cy.say('look'), /Its door lies smashed in the doorway\./);
  assert.equal(cy.say('enter'), BARRED, 'under 16 still barred');
  assert.match(cy.say('bash door'), /^The door is barricaded/);
  const dee = w.join('Deva', 'Deva', { level: 25 });
  assert.equal(dee.say('enter'), BARRED, 'a late arrival 16+ is barred once it is broken');
  assert.equal(dee.say('bash door'), BARRED);
});

test('a clawed one on the ground floor is the one that attacks; the other waits as on the shore', () => {
  const w = world();
  // Roll the drowned ship, then a drowned sailor (clawed) and a deckhand.
  w.tower.ranges.push(3, 0, 0, 16, 16);
  const ana = w.join('Ana', 'Ana');
  ana.say('enter');
  ana.say('bash door');
  const ground = w.game.combat.monstersIn(GROUND);
  assert.deepEqual(ground.map((m) => m.template), [F('drowned-sailor'), F('drowned-deckhand')]);
  assert.deepEqual(ground.map((m) => m.flags.includes('aggressive')), [true, false]);
});

test('"bash door" elsewhere and before a claim; "break" with anything else; Shield bash keeps its word', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  assert.equal(ana.say('bash door'), 'The door is wedged shut from the other side. Force it open: type "enter".');
  assert.equal(ana.say('break rock'), 'You can\'t break "rock".');
  assert.equal(ana.say('break'), 'Break what?');
  const low = w.join('Lev', 'Lev', { level: 10 });
  assert.equal(low.say('bash door'), BARRED);
  const yard = w.join('Yuri', 'Yuri', { room: YARD });
  assert.doesNotMatch(yard.say('bash door'), /door/i, 'no door here: "bash" is Shield bash');
});

test('the reset after a rotten door that was never broken: the door is as built again', () => {
  const w = world({ door: false });
  const ana = w.join('Ana', 'Ana');
  ana.say('enter');
  w.to(30 * 60 + 1);
  assert.deepEqual(w.game.lighthouse.where(), []);
  assert.match(ana.say('look door'), /someone has wedged it shut from the other side\./);
});

// ---------- The undead rules ----------

function yardWorld() {
  const dice = scripted(true);
  const fumbles = scripted(false);
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice, fumbles });
  const ana = join(made, 'Tester', 'Ana', { room: YARD, level: 25 });
  return { ...made, dice, fumbles, ana, player: ana.player, ch: ana.ch, combat: made.game.combat };
}
function foe(w, id, level = 16) {
  const m = w.combat.spawn(id, YARD, null, { level });
  m.hits = m.maxHits = 999;
  w.combat.engage(w.player, m, 0);
  m.target = w.player;
  w.ch.hits = 999;
  return m;
}

test('Hold doesn\'t work on the undead, and costs nothing', () => {
  const w = yardWorld();
  Object.assign(w.ch, { className: 'priest', caster: 'divine', god: 'praxas', power: 40, skills: ['hold-person', 'hold-monster'] });
  foe(w, F('drowned-deckhand'));
  w.ana.say('cast hold person');
  w.combat.round(w.player);
  assert.match(w.ana.heard(), /The drowned deckhand is dead already\. There's nothing to hold\./);
  assert.equal(w.ch.power, 40);
  assert.equal(w.player.fight.holdUsed, undefined, 'the hold is still there to use on something else');
});

test('venom does nothing to the undead, and goes back on the blade', () => {
  const w = yardWorld();
  Object.assign(w.ch, { className: 'rogue', skills: ['use-poison'] });
  const m = foe(w, F('drowned-deckhand'));
  w.player.fight.venomCoat = { kind: 'venom' };
  w.fumbles.pcts.push(true, false); // it would catch, with no save
  w.combat.playerAttacks(w.player, m);
  assert.equal((m.effects || {}).venom, undefined);
  assert.match(w.ana.heard(), /Your venom does nothing to dead flesh\. It stays on the blade for your next fight\./);
  assert.equal(w.player.fight.venomCoat, null);
  assert.deepEqual(w.ch.weaponPoison, { kind: 'venom' });
});

test('Smite does x1.5 to the undead', () => {
  const w = yardWorld();
  Object.assign(w.ch, { className: 'priest', caster: 'divine', god: 'praxas', power: 40, skills: ['smite'] });
  const loss = (id) => {
    const m = foe(w, id);
    w.game.skills.landCast(w.player, w.player.fight, { id: 'smite', target: m });
    return { lost: 999 - m.hits, armour: m.armourRed };
  };
  const plainHit = loss(F('scaled-raider'));
  const undead = loss(F('drowned-deckhand'));
  assert.equal(plainHit.armour, undead.armour);
  const roll = plainHit.lost + plainHit.armour;
  assert.equal(undead.lost, Math.floor(roll * R.UNDEAD_HOLY) - undead.armour);
  assert.equal(R.UNDEAD_HOLY, 1.5);
});

test('Kindle\'s fire does x1.5 to the undead', () => {
  const w = yardWorld();
  Object.assign(w.ch, { className: 'priest', caster: 'divine', god: 'krakatal' });
  const loss = (id) => {
    const m = foe(w, id);
    w.game.skills.effects(w.player).kindle = 5;
    w.combat.playerAttacks(w.player, m);
    return 999 - m.hits;
  };
  // The highest dice: Kindle's 1-3 is 3, so 4 against the undead.
  assert.equal(loss(F('drowned-deckhand')) - loss(F('scaled-raider')), 1);
});

// ---------- Half B: the wail, the crew, the logbook, help ----------

function keeperFight() {
  const w = yardWorld();
  const m = foe(w, F('dead-keeper'));
  w.ana.seen.length = 0;
  return { w, m };
}

test('the keeper wails every 3rd round: a failed Will roll and you cower, losing that turn', () => {
  const { w, m } = keeperFight();
  w.combat.round(w.player);
  w.combat.round(w.player);
  assert.doesNotMatch(w.ana.heard(), /wails/);
  const before = m.hits;
  w.ana.seen.length = 0;
  w.combat.round(w.player); // the fumble dice say no: the Will roll fails
  assert.match(w.ana.heard(), /The dead keeper wails, a long, hollow sound like wind through a broken wall\./);
  assert.match(w.ana.heard(), /Terror grips you, and you cower!/);
  assert.equal(m.hits, before, 'no blow from you this round');
  w.ana.seen.length = 0;
  w.combat.round(w.player);
  assert.ok(m.hits < before, 'the next round you fight again');
  assert.doesNotMatch(w.ana.heard(), /wails/);
});

test('standing firm against the wail: you fight on that round', () => {
  const { w, m } = keeperFight();
  w.combat.round(w.player);
  w.combat.round(w.player);
  const before = m.hits;
  w.ana.seen.length = 0;
  w.fumbles.pcts.push(true);
  w.combat.round(w.player);
  assert.match(w.ana.heard(), /You set your teeth and stand firm\./);
  assert.ok(m.hits < before);
});

test('the wail\'s Will roll: the game\'s, with elves +10%', () => {
  for (const [ancestry, plus] of [['dwarf', 0], ['wood-elf', 10]]) {
    const { w } = keeperFight();
    w.ch.ancestry = ancestry;
    w.combat.round(w.player); w.combat.round(w.player);
    const chances = [];
    w.combat.fumbles = { pct: (c) => { chances.push(c); return true; }, range: (lo) => lo };
    w.combat.round(w.player);
    assert.equal(chances[0], R.willChance(effectiveStats(w.ch).wil, plus), ancestry);
  }
});

test('when the captain falls, the drowned crew fold into the water', () => {
  const w = yardWorld();
  const m = foe(w, F('drowned-captain'));
  w.ana.seen.length = 0;
  w.combat.monsterDies(m, w.player);
  assert.match(w.ana.heard(), /The drowned captain dies\.\nThe captain sinks into the black water\. One by one, the drowned crew fold and slide down after him, until only the water is left\./);
});

test('"look logbook" in the lamp room while the drowned ship runs, and not otherwise', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  ana.ch.room = F('lamp-room');
  assert.doesNotMatch(ana.say('look logbook'), /They are on the stair/, 'not in the tower as built');
  ana.ch.room = HEAD;
  ana.say('enter');
  ana.say('bash door');
  w.game.combat.disengage(ana.player);
  ana.ch.room = F('lamp-room');
  assert.match(ana.say('look logbook'), /Lit the low light\. A two-master, the Grey Heron, coming in fast\..*They are on the stair\./s);
  assert.match(ana.say('examine book'), /They are on the stair/);
  ana.ch.room = F('lighthouse-middle');
  assert.doesNotMatch(ana.say('look logbook'), /They are on the stair/, 'only in the lamp room');
});

test('help: the undead and the wail', () => {
  const w = yardWorld();
  const text = plain(w.game.help(w.player, 'undead')).replace(/\*\*/g, '');
  assert.match(text, /undead: Hold and venom don't work on them/);
  assert.match(text, /wail: every few rounds you make a Will roll \(elves get \+10%\)/);
});
