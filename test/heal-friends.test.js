// Mend and Blessing on another player (the user's pick, 15 December 2026,
// "Yes, from level 5"; design/archive/classes-to-100-draft.md, section 8).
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

const gained = (p) => Number((/You gain (\d+) experience/.exec(p.text()) || [])[1] || 0);
// Bor alone hurts it and kills it.
const borKills = (w, m) => {
  w.combat.sharing.hurt(m, w.bor.player, 5);
  w.pia.seen.length = 0; w.bor.seen.length = 0;
  w.combat.monsterDies(m, w.bor.player);
  return [gained(w.bor), gained(w.pia)];
};
const bigFoe = (w) => Object.assign(w.foe(), { level: 10, kind: 'ordinary' });

test('a healer shares the kill, from outside the fight or in it: 75% each, coins and items too', () => {
  for (const inside of [false, true]) {
    const w = world();
    const m = bigFoe(w);
    m.flags = []; // no animal: it carries coins
    w.fight(m, w.bor, ...(inside ? [w.pia] : []));
    w.say(w.pia, 'cast mend bor');
    if (inside) w.combat.round(w.pia.player);
    assert.deepEqual(borKills(w, m), [75, 75]);
    const c = w.combat.corpses.get(YARD).at(-1);
    assert.deepEqual([...c.shares.coins], [['bor', 5], ['pia', 5]]);
  }
});

test('it counts for every monster the friend is fighting then, and not for later ones', () => {
  const w = world();
  const [a, b, later] = [bigFoe(w), bigFoe(w), bigFoe(w)];
  w.fight(a, w.bor); w.fight(b, w.bor);
  w.say(w.pia, 'cast mend bor');
  w.fight(later, w.bor);
  assert.deepEqual([borKills(w, a), borKills(w, b), borKills(w, later)], [[75, 75], [75, 75], [100, 0]]);
});

test('no share for Blessing, for healing before the fight, or for healing yourself', () => {
  for (const cmd of ['cast blessing bor', 'cast mend']) {
    const w = world();
    const m = bigFoe(w);
    w.fight(m, w.bor);
    w.say(w.pia, cmd);
    assert.deepEqual(borKills(w, m), [100, 0], cmd);
  }
  const w = world();
  w.say(w.pia, 'cast mend bor');
  const m = bigFoe(w);
  w.fight(m, w.bor);
  assert.deepEqual(borKills(w, m), [100, 0]);
});

test('no share for a Mend that heals nothing', () => {
  const w = world();
  const m = bigFoe(w);
  w.fight(m, w.bor, w.pia);
  w.bor.ch.hits = pools(w.bor.ch).hits;
  w.game.skills.friendLands(w.pia.player, w.bor.player, 'mend');
  assert.deepEqual(borKills(w, m), [100, 0]);
});

test('a healer who left gets nothing; one who also fought counts once', () => {
  const w = world();
  const m = bigFoe(w);
  w.fight(m, w.bor);
  w.say(w.pia, 'cast mend bor');
  w.pia.ch.room = 'proving-ground/rat-pit';
  assert.deepEqual(borKills(w, m), [100, 0]);
  const v = world();
  const n = bigFoe(v);
  v.fight(n, v.bor);
  v.say(v.pia, 'cast mend bor');
  v.combat.sharing.hurt(n, v.pia.player, 5);
  assert.deepEqual(borKills(v, n), [75, 75]);
});

test('a monster that finishes itself off: the fighter is paid as well as the healer', () => {
  const w = world();
  const m = bigFoe(w);
  w.fight(m, w.bor);
  w.say(w.pia, 'cast mend bor');
  w.bor.seen.length = 0; w.pia.seen.length = 0;
  w.combat.monsterDies(m, w.bor.player);
  assert.deepEqual([gained(w.bor), gained(w.pia)], [75, 75]);
});

test('if the monster gets its Hits back, the healing is forgotten too', () => {
  const w = world();
  const m = bigFoe(w);
  w.fight(m, w.bor);
  w.say(w.pia, 'cast mend bor');
  w.combat.disengage(w.bor.player);
  w.fight(m, w.bor);
  assert.deepEqual(borKills(w, m), [100, 0]);
});

test('a high-level healer brings the rate down, as a fighter does', () => {
  const w = world();
  w.pia.ch.level = 15;
  const m = bigFoe(w);
  w.fight(m, w.bor);
  w.say(w.pia, 'cast mend bor');
  assert.deepEqual(borKills(w, m), [4, 4]);
});

test('both characters are saved', () => {
  const w = world();
  const saved = [];
  w.game.save = (p) => saved.push(p.character.name);
  w.say(w.pia, 'cast mend bor');
  assert.deepEqual([...new Set(saved)].sort(), ['Bor', 'Pia']);
});
