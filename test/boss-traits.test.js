// Strengths and weaknesses of the top bosses (design/archive/boss-traits-draft.md,
// approved by the user on 24 December 2026: "All eight", "consider says it too").
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { loadWorld, parseArea } = require('../server/areas');
const R = require('../server/combat-rules');
const traits = require('../server/traits');

const AREAS = path.join(__dirname, '..', 'areas');
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const ROOM = 'proving-ground/yard';

// rolls.hit: whether percentage rolls succeed; every range gives its least.
function world(className = 'warrior', caster = null) {
  const rolls = { hit: true, asked: [] };
  const rng = { pct: (n) => { rolls.asked.push(n); return rolls.hit && n >= 50; }, range: (lo) => lo };
  const made = createServer({ dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-')), log: () => {}, rng });
  const { game } = made;
  const { combat } = game;
  combat.fumbles = { pct: () => false, range: (lo) => lo };
  const acc = made.accounts.register('anaacct', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  Object.assign(acc.characters[0], { room: ROOM, zone: { started: true, done: true }, level: 90, className, caster });
  const seen = [];
  const player = game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  player.character.numbers = true;
  player.character.hits = 5000;
  // A foe like the rat, at level 90, with these traits.
  const foe = (t = {}) => {
    combat.templates['t/foe'] = { ...combat.templates['proving-ground/rat'], id: 't/foe', name: 'a post', level: 90, hits: 1e6, weak: [], resists: [], loot: [], ...t };
    const m = combat.spawn('t/foe', ROOM);
    combat.engage(player, m, 0);
    player.fight.target = m;
    seen.length = 0;
    return m;
  };
  return { game, combat, player, ch: player.character, seen, rolls, foe };
}
const SWORD = { name: 'a sword', min: 100, max: 100, place: 'melee' };
const BOW = { name: 'a bow', min: 100, max: 100, place: 'ranged', dexBonus: true };
const lost = (m, act) => { const h = m.hits; act(); return h - m.hits; };

test('the eight bosses have what was approved, and nobody else has anything', () => {
  const { monsters } = loadWorld(AREAS);
  const got = Object.fromEntries(Object.values(monsters).filter(traits.has).map((m) => [m.id, [m.hurts, m.armour, m.swings, m.quick, m.fits.hits.join(' ')]]));
  assert.deepEqual(got, {
    'rampart/marshal-skarn': [{ shots: 130 }, 'none', null, false, '87 92 194 432'],
    'rampart/ymra': [{ blows: 120 }, 'thick', null, false, '26 46 91 198'],
    'border/ozrek': [null, null, null, true, '41 45 89 203'],
    'border/khorvun': [null, null, 'wild', false, '41 60 117 239'],
    'border/yaghra': [{ shots: 130 }, null, 'sure', false, '30 53 99 204'],
    'last-door/hessik': [{ blows: 120 }, null, null, false, '84 89 182 389'],
    'last-door/sessarine': [{ shots: 150, spells: 70 }, null, null, false, '35 60 121 227'],
    'last-door/song-king': [{ blows: 120, spells: 70 }, null, null, false, '39 70 136 241'],
  });
});

test('blows and shots do their share, and each is said once a fight', () => {
  const w = world();
  const hit = (t, weapon) => { const m = w.foe(t); return lost(m, () => w.combat.playerAttacks(w.player, m, weapon, 0)); };
  const [blow, shot] = [hit({}, SWORD), hit({}, BOW)];
  assert.ok(blow > 0 && shot > 0);
  assert.ok(hit({ hurts: { blows: 120 } }, SWORD) >= blow * 1.19);
  assert.equal(hit({ hurts: { blows: 120 } }, BOW), shot, 'blows only');
  assert.ok(hit({ hurts: { shots: 130 } }, BOW) >= shot * 1.29);
  assert.equal(hit({ hurts: { shots: 130 } }, SWORD), blow, 'shots only');
  w.player.fight = null;
  const m = w.foe({ hurts: { shots: 130 } });
  for (let i = 0; i < 3; i++) w.combat.playerAttacks(w.player, m, BOW, 0);
  assert.equal(w.seen.filter((t) => t === 'Your shot goes in deep.').length, 1);
});

test('spells do their share, on top of an element', () => {
  const w = world('mage', 'arcane');
  const cast = (t) => { const m = w.foe(t); return lost(m, () => w.game.skills.spellDamage(w.player, m, 50, 50, null, 'Firebolt', 1, 'fire')); };
  const all = cast({ armour: 'none' });
  const less = cast({ armour: 'none', hurts: { spells: 70 } });
  assert.match(w.seen.join('\n'), /Your spell thins out before it gets there\./);
  assert.ok(less < all * 0.75 && less > all * 0.65);
  assert.ok(cast({ armour: 'none', hurts: { spells: 70 }, weak: ['fire'] }) > all, 'a weakness is still worth it');
});

test('armor: none takes nothing off, thick half as much again, and Sunder still halves it', () => {
  const w = world();
  const usual = R.monsterStats(90, 'ordinary').armourRed;
  assert.equal(w.foe({}).armourRed, usual);
  assert.equal(w.foe({ armour: 'none' }).armourRed, 0);
  const thick = w.foe({ armour: 'thick' });
  assert.equal(thick.armourRed, Math.floor(usual * 1.5));
  w.combat.playerAttacks(w.player, thick, SWORD, 0);
  assert.match(w.seen.join('\n'), /Your weapon scrapes on thick armor\./);
  thick.effects = { sunder: 3 };
  assert.ok(w.combat.armourOf(thick) < thick.armourRed);
});

test('swings: wild misses more and hits harder, sure the other way round', () => {
  const w = world();
  const plainFoe = w.foe({});
  const chance = (m) => { w.rolls.asked.length = 0; w.combat.monsterAttacks(m, w.player); return w.rolls.asked[0]; };
  // Even odds, so nothing is cut off at 5 or 95%.
  const even = (m) => { m.attack += w.combat.defenceValue(w.ch) - plainFoe.attack - 5; return m; };
  const [wild, sure] = [w.foe({ swings: 'wild' }), w.foe({ swings: 'sure' })];
  const base = chance({ ...plainFoe, attack: w.combat.defenceValue(w.ch) - 5 });
  assert.equal(chance(even(wild)), base - 20);
  assert.equal(chance(even(sure)), base + 20);
  assert.deepEqual(traits.blow({ min: 100, max: 200 }, { swings: 'wild' }), { min: 140, max: 280 });
  assert.deepEqual(traits.blow({ min: 100, max: 200 }, { swings: 'sure' }), { min: 75, max: 150 });
  assert.deepEqual(traits.blow({ min: 100, max: 200 }, {}), { min: 100, max: 200 });
});

test('quick: 15 more Defence, said on the first miss only', () => {
  const w = world();
  const usual = w.foe({}).defence;
  const m = w.foe({ quick: true, called: 'Ozh-Rin' });
  assert.equal(m.defence, usual + 15);
  w.rolls.hit = false;
  w.combat.playerAttacks(w.player, m, SWORD, 0);
  w.combat.playerAttacks(w.player, m, SWORD, 0);
  assert.equal(w.seen.filter((t) => t === 'Ozh-Rin is out of the way before you get there.').length, 1);
});

test('consider names them, and says nothing new about anybody else', () => {
  const w = world();
  const { monsters } = loadWorld(AREAS);
  const says = (id) => traits.words(monsters[id]);
  assert.equal(says('border/yaghra'), 'Shots hurt Yagh-Seo more, and so does fire. The blows seldom miss, but they\'re lighter.');
  assert.equal(says('last-door/song-king'), 'Hand weapons hurt the King more, and so does lightning. Spells hurt the King less.');
  assert.equal(says('rampart/ymra'), 'Hand weapons hurt Ymra more. The armor is thick.');
  assert.equal(says('north-pass/kethis'), '');
  const m = w.combat.spawn('border/yaghra', ROOM);
  assert.ok(w.combat.describe(w.player, m).includes(says('border/yaghra')));
});

test('the area checker catches mistakes', () => {
  const errors = (line) => parseArea(`area: x\nname: X\n\nmonster: imp\nname: an imp\nlevel: 3\n${line}\ndescription:\n  An imp.\n`, 'x.txt').errors.map((e) => JSON.stringify(e)).join('\n');
  assert.match(errors('hurts: arrows 130%'), /hurts/);
  assert.match(errors('hurts: shots lots'), /hurts/);
  assert.match(errors('armour: shiny'), /armour must be one of/);
  assert.match(errors('swings: big'), /swings must be one of/);
  assert.match(errors('quick: very'), /quick: yes/);
  assert.doesNotMatch(errors('hurts: shots 130%, spells 70%'), /hurts/);
});
