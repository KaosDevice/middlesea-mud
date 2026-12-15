// Mend and Blessing on another player (the user's pick, 15 December 2026,
// "Yes, from level 5"; design/classes-to-100-draft.md, section 8).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { pools } = require('../server/characters');

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';

// Pia is a priest; Bor a hurt warrior in the same room. Chances all fail
// and ranges roll low unless a test says otherwise.
function world() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
  const rng = { pct: (n) => n >= 100, range: (lo) => lo };
  const made = createServer({ dataDir, log: () => {}, rng });
  const { game } = made;
  for (const m of game.combat.monstersIn(YARD)) game.combat.monsters.delete(m);
  const join = (name, over) => {
    const acc = made.accounts.register(`${name}login`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room: YARD, level: 10, zone: { started: true, done: true } });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    game.command(player, 'prompt off');
    Object.assign(player.character, { hits: 5 }, over);
    return { player, ch: player.character, seen, text: () => seen.join('\n') };
  };
  const pia = join('Pia', { className: 'priest', caster: 'divine', god: 'ilomadar', skills: ['mend', 'blessing'], power: 20 });
  const bor = join('Bor', { className: 'warrior', skills: [] });
  const say = (who, cmd) => { pia.seen.length = 0; bor.seen.length = 0; game.command(who.player, cmd); return who.text(); };
  const foe = () => {
    const m = game.combat.spawn('proving-ground/rat', YARD);
    Object.assign(m, { hits: 500, maxHits: 500 });
    return m;
  };
  const fight = (m, ...ps) => { for (const p of ps) game.combat.engage(p.player, m, 0); };
  return { ...made, game, combat: game.combat, rng, pia, bor, say, foe, fight };
}

test('out of a fight: Mend heals the friend at once, by the caster\'s level', () => {
  const w = world();
  w.bor.ch.level = 1;
  const self = world();
  self.say(self.pia, 'cast mend');
  const want = self.pia.ch.hits - 5;
  assert.ok(want > 0);
  assert.match(w.say(w.pia, 'cast mend bor'), new RegExp(`Your Mend heals Bor for ${want} Hits`));
  assert.match(w.bor.text(), new RegExp(`Pia casts Mend on you\\. It heals ${want} Hits`));
  assert.deepEqual([w.bor.ch.hits, w.pia.ch.hits, w.pia.ch.power], [5 + want, 5, 16]);
});

test('"cast mend", "cast mend me" and your own name still heal you', () => {
  for (const cmd of ['cast mend', 'cast mend me', 'cast mend pia']) {
    const w = world();
    assert.match(w.say(w.pia, cmd), /You cast Mend\. It heals/, cmd);
    assert.ok(w.pia.ch.hits > 5, cmd);
    assert.equal(w.bor.ch.hits, 5, cmd);
  }
});

test('nothing is spent when it can\'t help: unhurt, not here, no Power', () => {
  const w = world();
  w.bor.ch.hits = pools(w.bor.ch).hits;
  assert.match(w.say(w.pia, 'cast mend bor'), /Bor isn't hurt/);
  assert.match(w.say(w.pia, 'cast mend nobody'), /don't see "nobody"/);
  w.bor.ch.room = 'proving-ground/rat-pit';
  assert.match(w.say(w.pia, 'cast mend bor'), /don't see "bor"/);
  assert.equal(w.pia.ch.power, 20);
  w.bor.ch.room = YARD; w.bor.ch.hits = 5; w.pia.ch.power = 3;
  assert.match(w.say(w.pia, 'cast mend bor'), /haven't the Power/);
  assert.equal(w.bor.ch.hits, 5);
});

test('never above the friend\'s full Hits', () => {
  const w = world();
  const max = pools(w.bor.ch).hits;
  w.bor.ch.hits = max - 1;
  assert.match(w.say(w.pia, 'cast mend bor'), /for 1 Hit\./);
  assert.equal(w.bor.ch.hits, max);
});

test('Blessing on a friend: +10% for them, not for you', () => {
  const w = world();
  w.say(w.pia, 'cast blessing bor');
  assert.match(w.bor.text(), /Pia casts Blessing on you\.\nYou feel blessed/);
  assert.equal(w.bor.player.effects.bless, 5);
  assert.ok(!(w.pia.player.effects && w.pia.player.effects.bless));
  assert.equal(w.pia.ch.power, 17);
});

test('in a fight: Mend takes your round and lands at its end; Blessing takes your attack', () => {
  const w = world();
  const m = w.foe();
  w.fight(m, w.pia, w.bor);
  m.target = w.bor.player;
  assert.match(w.say(w.pia, 'cast mend bor'), /You prepare to cast Mend on Bor/);
  assert.equal(w.pia.ch.power, 20, 'not paid until your turn');
  w.combat.round(w.pia.player);
  assert.match(w.pia.text(), /You begin to cast Mend on Bor\.\.\.[\s\S]*Your Mend heals Bor/);
  assert.ok(w.bor.ch.hits > 5);
  assert.equal(m.hits, 500, 'no attack that round');
  w.say(w.pia, 'cast blessing bor');
  w.combat.round(w.pia.player);
  assert.ok(w.bor.player.effects.bless > 0);
});

test('a friend who leaves: before your turn you attack instead; while you cast, it comes to nothing', () => {
  const w = world();
  const m = w.foe();
  w.fight(m, w.pia);
  w.say(w.pia, 'cast mend bor');
  w.bor.ch.room = 'proving-ground/rat-pit';
  w.combat.round(w.pia.player);
  assert.match(w.pia.text(), /Bor isn't here any more/);
  assert.equal(w.pia.ch.power, 20);
  w.pia.seen.length = 0;
  w.game.skills.landCast(w.pia.player, w.pia.player.fight, { id: 'mend', target: null, player: w.bor.player });
  assert.match(w.pia.text(), /comes to nothing/);
  assert.equal(w.bor.ch.hits, 5);
});

test('from outside the fight: one Mend a round on someone who is fighting', () => {
  const w = world();
  w.fight(w.foe(), w.bor);
  w.say(w.pia, 'cast mend bor');
  const { hits } = w.bor.ch;
  assert.ok(hits > 5);
  assert.match(w.say(w.pia, 'cast mend bor'), /still gathering yourself/);
  assert.deepEqual([w.bor.ch.hits, w.pia.ch.power], [hits, 16]);
  w.combat.now += 6;
  assert.match(w.say(w.pia, 'cast mend bor'), /Your Mend heals Bor/);
});

test('haste casts a friend\'s Mend twice', () => {
  const w = world();
  const m = w.foe();
  w.fight(m, w.pia, w.bor);
  m.target = w.bor.player;
  w.pia.player.effects = { haste: 3 };
  w.say(w.pia, 'cast mend bor');
  w.combat.round(w.pia.player);
  assert.equal((w.pia.text().match(/Your Mend heals Bor/g) || []).length, 2);
});

test('both characters are saved', () => {
  const w = world();
  const saved = [];
  w.game.save = (p) => saved.push(p.character.name);
  w.say(w.pia, 'cast mend bor');
  assert.deepEqual([...new Set(saved)].sort(), ['Bor', 'Pia']);
});
