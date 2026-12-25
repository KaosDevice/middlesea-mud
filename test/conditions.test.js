// Paralysis and slow (design/archive/conditions-draft.md, half A; the user's
// picks, 29 November 2026). The fight dice and the fumble dice (which roll
// the catch and the Will roll) are both scripted here.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const R = require('../server/combat-rules');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';
const GHOUL = 'proving-ground/grave-ghoul';
const LURKER = 'proving-ground/mud-lurker';

function scripted(def) {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : def),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

function world(room = YARD, { gm = false } = {}) {
  const dice = scripted(true);
  const fumbles = scripted(false);
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice, fumbles });
  const acc = made.accounts.register('Tester', 'secret1');
  if (gm) acc.gm = true;
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].room = room;
  acc.characters[0].zone = { done: true };
  const seen = [];
  const statuses = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(t), () => {}, (s) => statuses.push(s));
  made.game.command(player, 'prompt off');
  seen.length = 0;
  return {
    ...made, acc, dice, fumbles, player, ch: player.character, combat: made.game.combat, statuses,
    text: () => plain(seen.join('\n')), clear: () => { seen.length = 0; },
  };
}

function addPlayer(w, login, name, room = w.ch.room) {
  const acc = w.accounts.register(login, 'secret1');
  w.accounts.createCharacter(acc, name);
  w.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].room = room;
  acc.characters[0].zone = { done: true };
  const seen = [];
  const p = w.game.enter(acc, name, (t) => seen.push(t), () => {});
  seen.length = 0;
  return { p, ch: p.character, text: () => plain(seen.join('\n')) };
}

const freeze = (w, rounds = 2) => { w.ch.paralysis = { rounds, from: 'the grave ghoul' }; };
const slowDown = (w, rounds = 5) => { w.ch.slow = { rounds, from: 'the mud-lurker', acts: false }; };
// A practice dummy far away: it never hits back, so each round you either
// close in (you acted) or don't (you lost the turn).
function dummyFight(w) {
  const id = Object.keys(w.combat.templates).find((t) => w.combat.templates[t].flags.includes('harmless'));
  const m = w.combat.spawn(id, YARD);
  m.speed = 0; // it stays put, so only your moves close the gap
  w.combat.engage(w.player, m, 2);
  return m;
}

test('the numbers are as approved, and the two test monsters are GM spawns only', () => {
  const w = world();
  assert.deepEqual(R.PARALYSIS, { chance: 10, rounds: 2, safe: 3 });
  assert.deepEqual(R.SLOW, { chance: 10, rounds: 5 });
  assert.equal(w.combat.templates[GHOUL].paralyses, true);
  assert.equal(w.combat.templates[LURKER].slows, true);
  for (const id of [GHOUL, LURKER]) assert.ok(!w.combat.slots.some((s) => s.template === id), 'GM spawn only');
  const ts = Object.values(w.combat.templates);
  assert.deepEqual(ts.filter((t) => t.paralyses).map((t) => t.id), [GHOUL]);
  // The lighthouse's ritualist slows too (design/archive/lighthouse-draft.md).
  assert.deepEqual(ts.filter((t) => t.slows).map((t) => t.id), ['fallen-coast/scaled-ritualist', 'fallen-coast/gull-catcher', LURKER]);
});

test('a ghoul blow freezes you on the fumble dice unless Will resists; no new freeze while frozen or safe', () => {
  const w = world();
  const g = w.combat.spawn(GHOUL, YARD);
  w.combat.engage(w.player, g, 0);
  w.ch.hits = 999;
  w.fumbles.pcts.push(false, true, true); // no critical hit; it catches; Will resists
  w.combat.monsterAttacks(g, w.player);
  assert.equal(w.ch.paralysis, undefined);
  assert.match(w.text(), /but you shake it off\./);

  w.fumbles.pcts.push(false, true, false); // it catches; Will fails
  w.combat.monsterAttacks(g, w.player);
  assert.deepEqual(w.ch.paralysis, { rounds: 2, from: 'the grave ghoul' });
  assert.match(w.text(), /The grave ghoul's blow sends a numbing chill through you\. You can't move! \(2 rounds\.\)/);

  w.ch.paralysis.rounds = 1;
  w.fumbles.pcts.push(false, true, false);
  w.combat.monsterAttacks(g, w.player);
  assert.equal(w.ch.paralysis.rounds, 1, 'no new freeze while frozen');
  assert.deepEqual(w.fumbles.pcts, [true, false], 'not even a roll');

  w.fumbles.pcts.length = 0;
  w.ch.paralysis = null;
  w.ch.paralysisSafe = 2;
  w.fumbles.pcts.push(false, true, false);
  w.combat.monsterAttacks(g, w.player);
  assert.equal(w.ch.paralysis, null, 'safe rounds');
});

test('frozen in a fight you lose 2 turns, then move again with 3 safe rounds', () => {
  const w = world();
  const m = dummyFight(w);
  freeze(w);
  w.combat.round(w.player);
  assert.equal(w.player.fight.foes.get(m), 2, 'no closing in');
  assert.match(w.text(), /You can't move!/);
  assert.equal(w.ch.paralysis.rounds, 1);
  w.combat.round(w.player);
  assert.equal(w.player.fight.foes.get(m), 2);
  assert.equal(w.ch.paralysis, null);
  assert.match(w.text(), /You can move again\./);
  assert.equal(w.ch.paralysisSafe, 2, '3 safe rounds, counting this one');
  w.combat.round(w.player);
  assert.equal(w.player.fight.foes.get(m), 1, 'you act again');
  w.combat.round(w.player);
  assert.equal(w.ch.paralysisSafe, undefined);
});

test('frozen, you can talk and look but not move, flee, drink or cast; it wears off every 6 seconds', () => {
  const w = world();
  freeze(w);
  for (const c of ['north', 'flee', 'drink draught', 'cast cleanse', 'roll', 'get all']) {
    w.clear();
    w.game.command(w.player, c);
    assert.match(w.text(), /You can't move! You're paralyzed\./, c);
  }
  assert.equal(w.ch.room, YARD);
  for (const c of ['say hello', 'look', 'sco', 'inv', 'help conditions']) {
    w.clear();
    w.game.command(w.player, c);
    assert.doesNotMatch(w.text(), /You can't move!/, c);
  }
  w.game.tick(6);
  assert.equal(w.ch.paralysis.rounds, 1);
  w.game.tick(6);
  assert.equal(w.ch.paralysis, null);
  assert.equal(w.ch.paralysisSafe, 3);
  for (let i = 0; i < 3; i++) w.game.tick(6);
  assert.equal(w.ch.paralysisSafe, undefined);
});

test('a mud-lurker blow slows you on the fumble dice; a new one restarts the rounds', () => {
  const w = world();
  const l = w.combat.spawn(LURKER, YARD);
  w.combat.engage(w.player, l, 0);
  w.ch.hits = 999;
  w.fumbles.pcts.push(false, true);
  w.combat.monsterAttacks(l, w.player);
  assert.deepEqual(w.ch.slow, { rounds: 5, from: 'the mud-lurker', acts: false });
  assert.match(w.text(), /leaves your limbs heavy and slow\. You can act only every other round\. \(5 rounds\.\)/);
  w.ch.slow.rounds = 2;
  w.ch.slow.acts = true;
  w.fumbles.pcts.push(false, true);
  w.combat.monsterAttacks(l, w.player);
  assert.deepEqual(w.ch.slow, { rounds: 5, from: 'the mud-lurker', acts: true }, 'the rhythm carries on');
  assert.match(w.text(), /slows you again\. \(5 rounds again\.\)/);
});

test('slowed in a fight you act every other round, the first lost, for 5 rounds', () => {
  const w = world();
  const m = dummyFight(w);
  slowDown(w);
  const bands = [];
  for (let i = 0; i < 5; i++) { w.combat.round(w.player); bands.push(w.player.fight.foes.get(m)); }
  assert.deepEqual(bands, [2, 1, 1, 0, 0], 'lost, acted, lost, acted, lost');
  assert.equal(w.ch.slow, null);
  assert.match(w.text(), /You're too slow to act this round\./);
  assert.match(w.text(), /You feel quick again\./);
});

test('Cleanse ends paralysis and slow, cast by someone else; "cast" is blocked while frozen', () => {
  const w = world();
  const bob = addPlayer(w, 'Bobby', 'Bob');
  Object.assign(bob.ch, { className: 'priest', caster: 'divine', god: 'ilomadar', level: 15, skills: ['mend', 'cleanse'], power: 20 });
  freeze(w);
  slowDown(w);
  w.game.command(bob.p, 'cast cleanse ana');
  assert.equal(w.ch.paralysis, null);
  assert.equal(w.ch.slow, null);
  assert.match(bob.text(), /You cast Cleanse on Ana\. It ends their paralysis and slow\./);
  assert.match(w.text(), /Bob casts Cleanse on you\. You can move again\. You feel quick again\./);
  w.game.command(bob.p, 'cast cleanse ana');
  assert.match(bob.text(), /Ana isn't poisoned, paralyzed or slowed\./);
});

test('the temple ends slow for nothing; "gm heal" and dying end both', () => {
  const w = world('west-square/temple', { gm: true });
  slowDown(w);
  w.ch.coins = 0;
  w.game.command(w.player, 'heal');
  assert.equal(w.ch.slow, null);
  assert.match(w.text(), /You feel quick again\./);
  freeze(w);
  slowDown(w);
  w.game.command(w.player, 'gm heal me');
  assert.equal(w.ch.paralysis, null);
  assert.equal(w.ch.slow, null);
  freeze(w);
  slowDown(w);
  w.game.death.dies(w.player, { name: 'a wolf' });
  assert.equal(w.ch.paralysis, null);
  assert.equal(w.ch.slow, null);
});

test('the status bar, score and save show them; help explains them', () => {
  const w = world();
  freeze(w, 2);
  slowDown(w, 4);
  w.game.command(w.player, 'score');
  assert.match(w.text(), /Paralyzed: by the grave ghoul, 2 rounds left/);
  assert.match(w.text(), /Slowed: by the mud-lurker, 4 rounds left/);
  const s = w.statuses[w.statuses.length - 1];
  assert.equal(s.paralyzed, 2);
  assert.equal(s.slowed, 4);
  w.game.leave(w.player);
  const again = w.game.enter(w.acc, 'Ana', () => {}, () => {});
  assert.deepEqual(again.character.paralysis, { rounds: 2, from: 'the grave ghoul' });
  assert.equal(again.character.slow.rounds, 4);
  again.character.paralysis = null;
  again.character.slow = null;
  assert.equal(w.game.statusData(again).paralyzed, undefined);
  assert.equal(w.game.statusData(again).slowed, undefined);
  const w2 = world();
  w2.game.command(w2.player, 'help paralysis');
  assert.match(w2.text(), /PARALYSIS AND SLOW/);
});

test('a GM can spawn both test monsters', () => {
  const w = world(YARD, { gm: true });
  w.game.command(w.player, 'gm spawn grave-ghoul');
  w.game.command(w.player, 'gm spawn mud-lurker');
  assert.match(w.text(), /a grave ghoul appears/);
  assert.match(w.text(), /a mud-lurker appears/);
});
