// Build step 7, part 2, half A tests: trainers, "join" (with a god for
// priests and holy warriors), pools for each class, "skills", "learn"
// and the training prices, and the gods' weapon rules.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { buildWorld } = require('../server/areas');
const { pools } = require('../server/characters');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

// A character who has come out of the fog, offered two classes, standing
// in a room. Dwarf with even points: Str 10, Dex 9, Hea 11, Int 9, Spi 10.
function arrived(room, { offered = ['warrior', 'scout'], level = 5, gm = false, ancestry = 'dwarf', extra = {} } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  if (gm) acc.gm = true;
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry, spend: { ...EVEN }, ...extra });
  const ch = acc.characters[0];
  ch.room = room;
  ch.zone = { started: true, done: true, offered };
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  made.game.setLevel(player, level);
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, player, ch: player.character, say };
}

test('the trainers are on Trainers\' Row and at the temple, and say how to join', () => {
  const s = arrived('west-square/trainers-row');
  assert.match(s.say('east'), /Trainers' Row, East End/);
  const yard = s.say('north');
  assert.match(yard, /Dobran Hammerfall trains warriors here\./);
  assert.match(yard, /Type "join" to become a warrior\./);
  s.say('south');
  assert.match(s.say('east'), /Mirko Dalan trains holy warriors here\./);
  assert.doesNotMatch(s.say('look'), /join/, 'holy warrior isn\'t on offer for this character');
  const rooms = s.game.rooms;
  const trainers = Object.values(rooms).filter((r) => r.trainer).map((r) => r.trainer).sort();
  assert.deepEqual(trainers, ['holy warrior', 'mage', 'priest', 'rogue', 'scout', 'warrior']);
  assert.equal(rooms['west-square/temple'].trainer, 'priest');
});

test('score before a class says what you could become', () => {
  const s = arrived('west-square/west-square');
  const score = s.say('score');
  assert.match(score, /level 5 \(no class yet\)/);
  assert.match(score, /No class yet\. You could become a warrior or a scout\. \(Trainers: Dobran Hammerfall, at Hammerfall's Yard; Urza Two-Rivers, at the Butts Yard\. "talk" to them, then "join"\.\)/);
  assert.match(s.say('skills'), /You have no class yet, so no skills\. You could become a warrior or a scout\./);
});

test('join: at an offered class\'s trainer, at level 5, once and for good', () => {
  const s = arrived('west-square/west-square');
  assert.match(s.say('join'), /There's no trainer here to join\./);
  s.ch.room = 'west-square/sokol-locks';
  assert.match(s.say('join'), /Lida Sokol looks you over\. "Not for you, I think\." You could become a warrior or a scout\. \(Trainers: Dobran Hammerfall/);
  s.ch.room = 'west-square/hammerfall-yard';
  const low = arrived('west-square/hammerfall-yard', { level: 4 });
  assert.match(low.say('join'), /Come back at level 5\./);
  const out = s.say('join');
  assert.match(out, /Dobran Hammerfall claps you on the shoulder/);
  assert.match(out, /You are now a warrior\./);
  assert.match(out, /You learn: Heavy blow and Shield bash\./);
  assert.equal(s.ch.className, 'warrior');
  assert.deepEqual(s.ch.skills, ['heavy-blow', 'shield-bash']);
  assert.match(s.say('score'), /level 5 warrior;/);
  assert.match(s.say('join'), /You are already a warrior\./);
  s.ch.room = 'west-square/two-rivers-yard';
  assert.match(s.say('join'), /You are a warrior, and that's for life\./);
});

test('priests and holy warriors name a god; casters swap Stamina for Power', () => {
  const p = arrived('west-square/temple', { offered: ['priest', 'holy warrior'] });
  assert.match(p.say('join'), /name the god you will serve: "join ilomadar" \(Suffering and Healing\), "join krakatal" \(Fire\) or "join praxas" \(Justice\)\./);
  assert.match(p.say('join grond'), /name the god you will serve/, 'not one of the three yet');
  const out = p.say('join krakatal');
  assert.match(out, /You are now a priest of Krakatal\./);
  assert.match(out, /You learn: Mend, Blessing, Divine Inspiration and Kindle\./);
  assert.deepEqual(p.ch.skills, ['mend', 'blessing', 'divine-inspiration', 'kindle']);
  assert.equal(p.ch.caster, 'divine');
  assert.deepEqual(pools(p.ch), { hits: 28, stamina: 0, power: 15 }, 'Spirit 10 + level 5; Hits +2 for a level 5 priest (the class balance)');
  assert.equal(p.ch.power, 15);
  assert.equal(p.ch.stamina, 0);
  assert.match(p.say('score'), /You serve Krakatal, god of Fire\./);

  const h = arrived('west-square/dalan-chapel', { offered: ['holy warrior', 'warrior'] });
  h.say('join praxas');
  assert.equal(h.ch.className, 'holy warrior');
  assert.deepEqual(h.ch.skills, ['heavy-blow', 'rebuke']);
  assert.deepEqual(pools(h.ch), { hits: 28, stamina: 26, power: 7 }, 'full Stamina; Power half of (10 + 5); Hits +2 for a level 5 holy warrior (the class balance)');

  const m = arrived('west-square/orlov-workshop', { offered: ['mage', 'warrior'] });
  m.say('join');
  assert.deepEqual(m.ch.skills, ['firebolt', 'frost-dart', 'mage-armour']); // Frost Dart: design/archive/burning-draft.md
  assert.deepEqual(pools(m.ch), { hits: 26, stamina: 0, power: 14 }, 'Intellect 9 + level 5');
});

test('the gods\' weapons: put away on joining, refused afterwards; bows always allowed', () => {
  const p = arrived('west-square/temple', { offered: ['priest', 'mage'] });
  assert.equal(p.ch.equipment.main.t, 'common/club-shoddy');
  const out = p.say('join krakatal');
  assert.match(out, /Krakatal's faithful don't fight with a knotted club \(shoddy\), so you put it away\./);
  // The trainer's kit (approved 27 November 2026) then puts a mace in hand.
  assert.equal(p.ch.equipment.main.t, 'gear/t5-mace');
  p.ch.inventory.push({ t: 'common/sword' }, { t: 'common/mace' }, { t: 'common/bow' });
  assert.match(p.say('wield sword'), /Krakatal's faithful fight only with maces, axes, mauls and greataxes \(or bows and guns\)\./);
  assert.match(p.say('wield mace'), /^You put away the sturdy mace and hold the mace\./);
  assert.equal(p.ch.equipment.main.t, 'common/mace');
  p.say('remove buckler'); // the kit's buckler leaves no hand for a bow
  assert.match(p.say('wield bow'), /^You hold the /);
  assert.equal(p.ch.equipment.ranged.t, 'common/bow');
  // Ilomadar allows the club: it isn't put away, it goes in the pack when
  // the kit's mace replaces it.
  const i = arrived('west-square/temple', { offered: ['priest', 'mage'] });
  const joined = i.say('join ilomadar');
  assert.doesNotMatch(joined, /put it away/);
  assert.match(joined, /Your old gear goes in your pack: .*a knotted club/);
  assert.equal(i.ch.equipment.main.t, 'gear/t5-mace');
  // Other classes may hold anything.
  const w = arrived('west-square/hammerfall-yard');
  w.say('join');
  w.ch.inventory.push({ t: 'common/dagger' });
  assert.match(w.say('wield dagger'), /You put away the sturdy sword and hold the dagger\./);
});

test('skills: what you know, and what is still to learn with prices', () => {
  const s = arrived('west-square/hammerfall-yard');
  s.say('join');
  const out = s.say('skills');
  assert.match(out, /Your skills as a warrior:/);
  assert.match(out, /Heavy blow \(4 Stamina\): Your next attack does \+50% damage/);
  assert.match(out, /Still to learn, from Dobran Hammerfall:/);
  assert.match(out, /Level 15: Two weapons, for 2 gold towers\./);
  assert.match(out, /Level 25: Cleave, for 6 gold towers\./);
  assert.match(out, /Level 35: Iron stance, for 12 gold towers\./);
  const r = arrived('west-square/sokol-locks', { offered: ['rogue', 'scout'] });
  r.say('join');
  assert.match(r.say('skills'), /Hide \(none\): .* Type "hide"\./, 'usable since step 7, part 3');
});

test('learn: at your own trainer, at the right level, for the price', () => {
  const s = arrived('west-square/hammerfall-yard', { level: 16 });
  s.say('join');
  s.ch.coins = 150;
  assert.match(s.say('learn'), /Learn what\?/);
  assert.match(s.say('learn fireball'), /A warrior has no skill called "fireball"\./);
  assert.match(s.say('learn heavy'), /You already know Heavy blow\./);
  assert.match(s.say('learn cleave'), /Cleave is taught from level 25\./);
  assert.match(s.say('learn two'), /Two weapons costs 2 gold towers, and you have 1 gold tower, 5 silver moons\./);
  s.ch.coins = 250;
  assert.match(s.say('learn two weapons'), /Dobran Hammerfall teaches you Two weapons, for 2 gold towers\./);
  assert.equal(s.ch.coins, 50);
  assert.ok(s.ch.skills.includes('two-weapons'));
  s.ch.room = 'west-square/two-rivers-yard';
  assert.match(s.say('learn cleave'), /Only Dobran Hammerfall can teach you, at their own place\./);
  const none = arrived('west-square/hammerfall-yard');
  assert.match(none.say('learn heavy'), /You have no class yet/);
});

test('GMs can join any class, for testing', () => {
  const g = arrived('west-square/orlov-workshop', { offered: [], gm: true });
  assert.match(g.say('join'), /You are now a mage\./);
});

test('dawn elves get +2 Power as holy warriors too', () => {
  const choices = { choice: undefined };
  const e = arrived('west-square/dalan-chapel', { offered: ['holy warrior', 'priest'], ancestry: 'dawn-elf', extra: choices });
  e.say('join ilomadar');
  const ch = e.ch;
  assert.equal(pools(ch).power, Math.floor((ch.stats.spi + 5) / 2) + 2);
});

test('area files: "trainer:" must be a class', () => {
  const w = (line) => buildWorld({ 'x.txt': `area: x\nroom: r\nname: R\n${line}\ndescription:\n  R.` }, null);
  assert.equal(w('trainer: holy warrior').rooms['x/r'].trainer, 'holy warrior');
  assert.match(w('trainer: bard').errors[0].msg, /Trainer must be one of: warrior, rogue, scout, mage, priest, holy warrior/);
});
