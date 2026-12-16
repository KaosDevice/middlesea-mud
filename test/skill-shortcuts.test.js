// Short forms for skills and spells, and the help topic on using them (the
// user's request and yes, 27 November 2026): "hea rat", "cas" for cast,
// "cas mag self", and "help skills".
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

// A level-5 dwarf who has joined a class, at that trainer's, with a rat.
// Fixed dice: chances under 100% fail and ranges roll low, so no spell misfires.
function joined(cls, god = '') {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: { pct: (n) => n >= 100, range: (lo) => lo } });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.zone = { started: true, done: true, offered: [cls] };
  ch.level = 5;
  ch.room = Object.values(made.game.rooms).find((r) => r.trainer === cls).id;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  made.game.command(player, `join ${god}`.trim());
  made.game.combat.spawn('proving-ground/rat', ch.room);
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, player, ch: player.character, say };
}

test('moves by their first three letters or more; not "sta" or "qui"', () => {
  const w = joined('warrior');
  assert.match(w.say('hea rat'), /You attack the mine rat!/, '"hea rat" starts a fight with a heavy blow ready');
  assert.ok(w.player.fight && w.player.fight.next && w.player.fight.next['heavy-blow'], 'a heavy blow is readied');
  assert.match(w.say('bas'), /You get ready to shield bash\./);
  assert.match(w.say('heav'), /You ready a heavy blow\./);
  assert.match(w.say('he'), /Unknown command "he"/, 'two letters are not enough');
  for (const word of ['sta', 'qui']) assert.match(w.say(word), new RegExp(`Unknown command "${word}"`), `"${word}" could be stand, start or quit`);
  // Since any command works by 3+ letters (27 November 2026), "stan" is stand.
  assert.match(w.say('stan'), /You're already standing\./);
  assert.match(w.say('heal'), /^(?!.*heavy)/i, '"heal" is still the heal command');
  // Without a class, short forms are unknown.
  const made = createServer({ dataDir: tempDir(), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Bob');
  made.accounts.finishCharacter(acc, 'Bob', { ancestry: 'dwarf', spend: { ...EVEN } });
  acc.characters[0].zone = { started: true, done: true };
  acc.characters[0].room = 'west-square/west-square';
  const seen = [];
  const p = made.game.enter(acc, 'Bob', (t) => seen.push(t), () => {});
  seen.length = 0;
  made.game.command(p, 'hea');
  // Without Heavy blow, "hea" is the heal command (any command by 3+ letters).
  assert.match(seen.join('\n'), /There is no one here to heal you\./);
});

test('"cas" is "cast"; "self", "me" and "myself" mean on you', () => {
  const m = joined('mage');
  assert.match(m.say('cas mag self'), /A shimmer of force settles around you\./);
  assert.match(m.say('cas mag me'), /A shimmer of force settles around you\./);
  assert.equal(m.say('cas fir self'), 'Firebolt can\'t be aimed at yourself.');
  assert.match(m.say('cas fir rat'), /You begin to cast Firebolt/);
  const p = joined('priest', 'ilomadar');
  assert.match(p.say('cas men self'), /You cast Mend\./);
  assert.match(p.say('cas ble myself'), /You feel blessed\./);
});

test('"help skills" explains using skills and spells, and so does the guide', () => {
  const w = joined('warrior');
  const topic = w.say('help skills');
  assert.match(topic, /^USING SKILLS AND SPELLS/);
  assert.match(topic, /Short forms work: the first three letters of a move \("hea rat"\), "cas" for "cast"/);
  for (const word of ['spells', 'cast', 'moves', 'learn']) assert.equal(w.say(`help ${word}`), topic, `help ${word}`);
  assert.match(w.say('help classes'), /How to use your skills and spells: see Using skills and spells/);
  assert.match(require('../server/help').guideHtml(), /Using skills and spells/);
});

// The user's yes, 28 November 2026: a move aimed by name in a fight picks
// a monster already fighting you first, as "kill" does.
test('mid-fight, "heavy rat" aims at the rat fighting you, not one waiting', () => {
  const w = joined('warrior');
  const [waiting] = w.game.combat.monstersIn(w.ch.room);
  const attacker = w.game.combat.spawn('proving-ground/rat', w.ch.room);
  w.game.combat.ambush(w.player, attacker);
  assert.equal(w.game.combat.find(w.ch.room, 'rat'), waiting, 'set-up: the waiting rat comes first');
  assert.doesNotMatch(w.say('heavy rat'), /You aren't fighting/);
  assert.equal(w.player.fight.target, attacker);
  assert.equal(w.player.fight.foes.size, 1);
  assert.equal(waiting.target, null);
});
