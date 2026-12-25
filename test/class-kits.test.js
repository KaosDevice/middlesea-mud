// Class kits from trainers (approved 27 November 2026,
// design/archive/class-kits-draft.md): joining puts a level-5 weapon, a full
// level-5 armour set of the class's weight and the class's shield on you;
// old gear goes in your pack or stays with the trainer; characters who
// joined before kits existed collect theirs by talking to their trainer;
// shops won't buy kit items ("Shops won't buy them").
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

const TRAINER_ROOM = {
  warrior: 'west-square/hammerfall-yard', rogue: 'west-square/sokol-locks', scout: 'west-square/two-rivers-yard',
  mage: 'west-square/orlov-workshop', priest: 'west-square/temple', 'holy warrior': 'west-square/dalan-chapel',
};

function arrived(cls, { level = 5 } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = TRAINER_ROOM[cls];
  ch.zone = { started: true, done: true, offered: [cls, 'mage'] };
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  made.game.setLevel(player, level);
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, player, ch: player.character, say, inv: made.game.inventory };
}

const worn = (s, slot) => s.ch.equipment[slot] && s.ch.equipment[slot].t;

test('each class is kitted out on joining, with the armour the tuning assumes', () => {
  const expect = {
    warrior: { main: 'gear/t5-sword', off: 'common/kite-shield', armour: 9, weight: 'heavy' },
    rogue: { main: 'gear/t5-dagger', off: 'gear/t5-dagger', armour: 6, weight: 'light' },
    scout: { ranged: 'gear/t5-bow', armour: 6, weight: 'light' },
    mage: { main: 'gear/t5-staff', armour: 2, weight: 'cloth' },
  };
  for (const [cls, e] of Object.entries(expect)) {
    const s = arrived(cls);
    const out = s.say('join');
    assert.match(out, /You put on: .*\. \(Trainer's issue: shops won't buy it\.\)/, cls);
    for (const slot of ['main', 'off', 'ranged']) if (e[slot]) assert.equal(worn(s, slot), e[slot], `${cls} ${slot}`);
    for (const slot of ['chest', 'legs', 'head', 'hands', 'feet']) assert.equal(worn(s, slot), `gear/t5-${e.weight}-${slot}`, `${cls} ${slot}`);
    assert.equal(s.inv.armourTotal(s.ch), e.armour, `${cls} armour`);
    assert.ok(Object.values(s.ch.equipment).filter((i) => i.t.startsWith('gear/')).every((i) => i.kit), 'kit items are marked');
  }
});

test('priests and holy warriors: the weapon suits their god', () => {
  const p = arrived('priest');
  p.say('join praxas');
  assert.equal(worn(p, 'main'), 'gear/t5-mace');
  assert.equal(worn(p, 'off'), 'common/buckler');
  assert.equal(p.inv.armourTotal(p.ch), 7);
  const praxas = arrived('holy warrior');
  praxas.say('join praxas');
  assert.equal(worn(praxas, 'main'), 'gear/t5-sword');
  assert.equal(worn(praxas, 'off'), 'common/kite-shield');
  const krakatal = arrived('holy warrior');
  krakatal.say('join krakatal');
  assert.equal(worn(krakatal, 'main'), 'gear/t5-mace');
});

test('old gear goes in your pack; what does not fit waits with the trainer', () => {
  const s = arrived('warrior');
  const out = s.say('join');
  assert.match(out, /Your old gear goes in your pack: a knotted club.* and worn clothes\./);
  assert.ok(s.ch.inventory.some((i) => i.t === 'common/club-shoddy'));

  const full = arrived('warrior');
  while (full.inv.fits(full.ch, [{ t: 'common/dagger' }])) full.ch.inventory.push({ t: 'common/dagger' });
  const said = full.say('join');
  assert.match(said, /Your pack is full, so Dobran Hammerfall keeps the rest for you: .*\("talk dobran" to collect it when you have room\.\)/);
  assert.equal(full.ch.trainerHeld.length, 2);
  for (let n = 0; n < 5; n++) full.ch.inventory.splice(full.ch.inventory.findIndex((i) => i.t === 'common/dagger'), 1);
  assert.match(full.say('talk dobran'), /Dobran Hammerfall hands back your old gear: /);
  assert.equal(full.ch.trainerHeld, undefined);
  assert.match(full.say('talk dobran'), /Back for more\?/);
});

test('someone who joined before kits existed collects one by talking to their trainer, once', () => {
  const s = arrived('warrior');
  s.say('join');
  // Make it look like an older character: no kit yet, old gear on.
  delete s.ch.classKit;
  s.ch.equipment = { main: { t: 'common/dagger' }, head: { t: 'common/leather-cap' } };
  const out = s.say('talk dobran');
  assert.match(out, /You won't last a week on the road dressed like that/);
  assert.equal(worn(s, 'main'), 'gear/t5-sword');
  assert.equal(worn(s, 'head'), 'gear/t5-heavy-head');
  assert.match(s.say('talk dobran'), /Back for more\?/, 'only once');
});

test('shops won\'t buy kit items, and examine says why', () => {
  const s = arrived('warrior');
  s.say('join');
  s.say('remove sword');
  assert.match(s.say('examine sword'), /Trainer's issue, from your class kit: shops won't buy it\./);
  s.ch.room = 'west-square/broznez-smithy';
  assert.match(s.say('sell sturdy sword'), /"That's trainer's issue\. I can't buy it," says Ondra Broznez\./);
  assert.match(s.say('value sturdy sword'), /"That's trainer's issue\. I can't buy it," says Ondra Broznez\./);
  assert.ok(s.ch.inventory.some((i) => i.t === 'gear/t5-sword'), 'still yours');
  // A bought sword of the same kind still sells.
  s.ch.inventory.push({ t: 'common/sword' });
  assert.match(s.say('sell short sword'), /You sell a short sword for /);
});

test('help says trainers kit you out', () => {
  const s = arrived('warrior');
  assert.match(s.say('help classes'), /Your trainer also kits you out: a weapon, a full set of armor and a shield if your class uses one/);
});
