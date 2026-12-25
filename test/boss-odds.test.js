// Bosses outside the dungeons fit the fight (design/archive/boss-odds-draft.md; the
// user's picks, 23 December 2026): "fits:" with no "lair:" makes one as strong
// as the number of players in the fight.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { pools } = require('../server/characters');
const { loadWorld } = require('../server/areas');
const R = require('../server/combat-rules');

const AREAS = path.join(__dirname, '..', 'areas');
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const YARD = 'proving-ground/yard';
const MAW = 'northern-sea/grandmother-maw';

// Nothing lands or crits, and ranges roll low.
function world(...names) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
  const rng = { pct: () => false, range: (lo) => lo };
  const made = createServer({ dataDir, log: () => {}, rng });
  const { game } = made;
  const { combat } = game;
  combat.fumbles = rng;
  for (const m of combat.monstersIn(YARD)) combat.monsters.delete(m);
  const people = names.map((name) => {
    const acc = made.accounts.register(`${name}login`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 } });
    Object.assign(acc.characters[0], { room: YARD, level: 50, zone: { started: true, done: true } });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    player.character.hits = pools(player.character).hits;
    return { player, ch: player.character, seen, say: (cmd) => { seen.length = 0; game.command(player, cmd); return seen.join('\n'); } };
  });
  return { ...made, combat, people };
}
const share = (id, w, n) => { // its Hits, lowest and highest blow for n players
  const t = w.combat.templates[id];
  const s = R.monsterStats(t.level, t.kind, t.flags.includes('huge'));
  return [Math.round(((t.hits || s.hits) * t.fits.hits[n - 1]) / 100), Math.floor((s.min * t.fits.damage[n - 1]) / 100), Math.floor((s.max * t.fits.damage[n - 1]) / 100)];
};
const now = (m) => [m.maxHits, m.min, m.max];

test('every named monster outside the dungeons fits the fight, and gets tougher with each player', () => {
  const { monsters, errors } = loadWorld(AREAS);
  assert.deepEqual(errors, []);
  const named = Object.values(monsters).filter((m) => m.kind === 'named' && !m.lair);
  assert.equal(named.length, 26);
  for (const m of named) {
    assert.ok(m.fits, m.id);
    assert.ok(m.shuts, m.id);
    const { hits, damage } = m.fits;
    assert.equal(damage.length, 4, m.id);
    for (let i = 1; i < 4; i++) assert.ok(hits[i] * damage[i] > hits[i - 1] * damage[i - 1], m.id);
    // Three and four each bring more than the one before did.
    assert.ok(hits[3] > hits[2] && hits[2] > hits[1], m.id);
  }
});

test('it grows as players join, keeps its wounds, and never shrinks until the fight is over', () => {
  const w = world('Ana', 'Bram', 'Cora', 'Dace', 'Edda');
  const [a, b, c, d, e] = w.people;
  const m = w.combat.spawn(MAW, YARD);
  assert.deepEqual(now(m), share(MAW, w, 1));
  assert.equal(m.hits, m.maxHits);
  w.combat.engage(a.player, m, 2);
  assert.deepEqual(now(m), share(MAW, w, 1));
  m.hits -= 100;
  b.seen.length = 0;
  w.combat.engage(b.player, m, 2);
  assert.deepEqual(now(m), share(MAW, w, 2));
  assert.equal(m.maxHits - m.hits, 100, 'the wounds stay');
  assert.match(b.seen.join('\n'), /Grandmother Maw fights harder, now that there are two of you\./);
  w.combat.engage(c.player, m, 2);
  w.combat.engage(d.player, m, 2);
  assert.deepEqual(now(m), share(MAW, w, 4));
  // The fifth adds as many Hits as the fourth did.
  const { hits } = w.combat.templates[MAW].fits;
  w.combat.engage(e.player, m, 2);
  assert.equal(m.maxHits, Math.round((1296 * (2 * hits[3] - hits[2])) / 100));
  // Leaving doesn't make it weaker, nor does coming back make it stronger.
  const five = now(m);
  for (const p of [e, d, c, b]) w.combat.disengage(p.player);
  assert.deepEqual(now(m), five);
  w.combat.engage(b.player, m, 2);
  assert.deepEqual(now(m), five);
  // With nobody left it heals, and it's as strong as for one again.
  w.combat.disengage(b.player);
  w.combat.disengage(a.player);
  assert.deepEqual([m.hits, ...now(m)], [m.maxHits, ...share(MAW, w, 1)]);
});

test('if you fall while others fight on, you can\'t walk back in until it\'s over', () => {
  const w = world('Ana', 'Bram');
  const [a, b] = w.people;
  const at = 'northern-sea/breaking-place';
  const m = [...w.combat.monsters].find((x) => x.template === MAW);
  for (const p of [a, b]) { p.ch.room = at; w.combat.engage(p.player, m, 2); }
  w.combat.falls(b.player, m);
  assert.notEqual(b.ch.room, at);
  b.ch.room = 'northern-sea/far-shore';
  assert.match(b.say('west'), /open water between you and the others\. \(You can't go back in until this fight is over\.\)/);
  assert.equal(b.ch.room, 'northern-sea/far-shore');
  w.combat.disengage(a.player);
  b.say('west');
  assert.equal(b.ch.room, at);
});

test('healing someone in the fight counts as joining it', () => {
  const w = world('Ana', 'Bram');
  const [a, b] = w.people;
  const m = w.combat.spawn(MAW, YARD);
  w.combat.engage(a.player, m, 2);
  w.combat.sharing.healed(b.player, a.player, 0);
  assert.deepEqual(now(m), share(MAW, w, 1), 'nothing healed');
  w.combat.sharing.healed(b.player, a.player, 5);
  assert.deepEqual(now(m), share(MAW, w, 2));
});

test('it pays the same however many fight it', () => {
  const w = world('Ana', 'Bram');
  const [a, b] = w.people;
  const m = w.combat.spawn(MAW, YARD);
  const alone = w.combat.experienceFor(a.player, m);
  assert.equal(alone, R.experienceFor(50, m) * R.HUGE);
  w.combat.engage(a.player, m, 2);
  w.combat.engage(b.player, m, 2);
  assert.equal(w.combat.experienceFor(a.player, m), alone);
  assert.equal(m.pays, undefined);
});

test('a warlord whose rival is dead keeps a quarter fewer Hits as players join', () => {
  const w = world('Ana', 'Bram');
  const [a, b] = w.people;
  const get = (id) => [...w.combat.monsters].find((x) => x.template === `border/${id}`);
  const m = get('khorvun');
  w.combat.monsterDies(get('yaghra'), a.player);
  a.player.fight = null;
  w.combat.engage(a.player, m, 2);
  assert.equal(m.maxHits, Math.floor(share('border/khorvun', w, 1)[0] * 0.75));
  w.combat.engage(b.player, m, 2);
  assert.equal(m.maxHits, Math.floor(share('border/khorvun', w, 2)[0] * 0.75));
  w.combat.disengage(b.player);
  w.combat.disengage(a.player);
  assert.deepEqual([m.hits, m.maxHits], Array(2).fill(Math.floor(share('border/khorvun', w, 1)[0] * 0.75)));
});

test('"look" says what to expect, and other monsters are left alone', () => {
  const w = world('Ana', 'Bram');
  const [a, b] = w.people;
  w.combat.spawn(MAW, YARD);
  assert.match(a.say('look maw'), /would be a hard fight alone, and gets stronger with everyone who joins in\./);
  a.ch.level = 60;
  assert.match(a.say('look maw'), /is not worth your time/);
  const rat = w.combat.spawn('proving-ground/rat', YARD);
  const before = now(rat);
  w.combat.engage(a.player, rat, 2);
  w.combat.engage(b.player, rat, 2);
  assert.deepEqual(now(rat), before);
});
