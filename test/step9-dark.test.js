// Step 9, darkness (approved by the user on 26 November 2026,
// design/archive/old-mines-draft.md, section 1): in a dark room without a light
// you see only the exits, hear monsters, can't read or examine, and fight
// at -20% to hit. A lantern never runs out; a torch burns 30 minutes in
// the dark. One person's light lights the room for everyone; dwarves see
// in the dark. The grey zone's fog is dim.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const R = require('../server/combat-rules');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const HUMAN = { ancestry: 'human', spend: { ...EVEN }, choices: { plus: ['str', 'dex'], minus: ['int', 'spi'] }, extraLanguage: 'dwarvish' };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

function scripted() {
  const s = { pcts: [], ranges: [], chances: [] };
  return Object.assign(s, {
    pct: (c) => { s.chances.push(c); return s.pcts.length ? s.pcts.shift() : false; },
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : lo),
  });
}

// One server; join() adds a character (a human unless told otherwise).
function server() {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  const join = (name, room, { dwarf = false, level = 13 } = {}) => {
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, dwarf ? { ancestry: 'dwarf', spend: { ...EVEN } } : HUMAN);
    const ch = acc.characters.find((c) => c.name === name);
    ch.room = room;
    ch.zone = { started: true, done: true };
    ch.level = level;
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    made.game.command(player, 'prompt off');
    const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
    return { player, ch, say, seen };
  };
  return { ...made, dice, join };
}

const VAULT = 'near-tundra/sunken-hall'; // dark, with a cult priest

test('in the dark without a light: only the exits, monsters heard, no reading or examining', () => {
  const s = server();
  const h = s.join('Ana', VAULT);
  const look = h.say('look');
  assert.match(look, /^It is pitch dark\. You can feel your way: exits up\.\nSomething moves in the dark\.\n\(You need a light to see here: a lantern or a torch\.\)$/);
  assert.doesNotMatch(look, /Sunken Hall|cult priest/);
  assert.match(h.say('read rite'), /It's too dark to read anything\. You need a light\./);
  assert.match(h.say('examine priest'), /It's too dark to see anything\. You need a light\./);
});

test('a lantern, or a dwarf\'s Darksight, lets you see; one light serves everyone in the room', () => {
  const s = server();
  const h = s.join('Ana', VAULT);
  h.ch.inventory.push({ t: 'common/lantern' });
  assert.match(h.say('look'), /The Sunken Hall/);
  const d = s.join('Bor', 'near-tundra/serpent-ruin', { dwarf: true });
  d.ch.room = VAULT;
  assert.match(d.say('look'), /The Sunken Hall/, 'a dwarf sees without a light');
  h.ch.inventory = h.ch.inventory.filter((i) => i.t !== 'common/lantern');
  const c = s.join('Cyr', VAULT);
  assert.match(c.say('look'), /It is pitch dark/);
  c.ch.inventory.push({ t: 'common/torch' });
  assert.match(h.say('look'), /The Sunken Hall/, 'Cyr\'s torch lights the room for Ana too');
});

test('fighting in the dark: -20% to hit; with a light, as usual', () => {
  const s = server();
  const h = s.join('Ana', VAULT);
  const priest = s.game.combat.monstersIn(VAULT)[0];
  s.game.combat.engage(h.player, priest, 0);
  const attack = s.game.combat.attackValue(h.ch);
  s.dice.chances.length = 0;
  s.game.combat.playerAttacks(h.player, priest);
  assert.equal(s.dice.chances[0], R.hitChance(attack, priest.defence, -20));
  h.ch.inventory.push({ t: 'common/lantern' });
  s.dice.chances.length = 0;
  s.game.combat.playerAttacks(h.player, priest);
  assert.equal(s.dice.chances[0], R.hitChance(attack, priest.defence, 0));
});

test('torches burn 30 minutes in the dark, not in the light, and not while you carry a lantern', () => {
  const s = server();
  const h = s.join('Ana', VAULT);
  h.ch.inventory.push({ t: 'common/torch' }, { t: 'common/torch' });
  s.game.tick(29 * 60);
  assert.equal(h.ch.inventory.filter((i) => i.t === 'common/torch').length, 2);
  h.seen.length = 0;
  s.game.tick(60);
  assert.match(h.seen.join('\n'), /Your torch gutters out\./);
  assert.equal(h.ch.inventory.filter((i) => i.t === 'common/torch').length, 1, 'the first torch is gone; the second is fresh');
  assert.match(h.say('look'), /The Sunken Hall/);
  h.ch.inventory.push({ t: 'common/lantern' });
  s.game.tick(60 * 60);
  assert.equal(h.ch.inventory.filter((i) => i.t === 'common/torch').length, 1, 'a lantern spares your torches');
  const l = s.join('Bor', 'west-square/west-square');
  l.ch.inventory.push({ t: 'common/torch' });
  s.game.tick(60 * 60);
  assert.equal(l.ch.inventory.filter((i) => i.t === 'common/torch').length, 1, 'no burning in a lit room');
});

test('Ivas sells lanterns and torches; the fog is dim now; the quest hints mention lights', () => {
  const s = server();
  const h = s.join('Ana', 'west-square/ivas-goods', { level: 3 });
  const list = h.say('list');
  assert.match(list, /a lantern: 1 gold tower/);
  assert.match(list, /a torch: 5 copper bits/);
  assert.equal(s.game.rooms['grey/fog'].light, 'dim');
  const f = s.join('Bor', 'grey/fog', { level: 5 });
  assert.match(f.say('look'), /In the Fog/, 'a new human sees in the fog without a light');
  const S = require('../server/quest-script');
  assert.match(S.quests['cold-altar'].steps[3].hint, /you'll need a light to read down here/);
  assert.match(S.quests['stolen-post'].steps[1].hint, /you'll need a light to read down here/);
});
