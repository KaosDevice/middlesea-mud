// Build step 8, half B tests: the western road (11 rooms beyond the
// menhir), its 7 monsters, Captain Vorta's three daily patrols and Fire
// Master Harg's story, The Cold Altar, played through with the real quest
// data, as approved by the user (design/archive/quests-draft.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const S = require('../server/quest-script');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');

function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : true),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : hi),
  });
}

function world({ level = 8, at = 'west-square/west-gate' } = {}) {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = at;
  ch.zone = { started: true, done: true };
  ch.level = level;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  const go = (...dirs) => { for (const d of dirs) say(d); return ch.room; };
  const killOne = (template) => {
    const m = made.game.combat.monstersIn(ch.room).find((x) => x.template === template);
    assert.ok(m, `a ${template} in ${ch.room}`);
    made.game.combat.engage(player, m, 0);
    m.hits = 1;
    dice.pcts.push(true, false); dice.ranges.push(3);
    seen.length = 0;
    made.game.combat.playerAttacks(player, m);
    return seen.join('\n');
  };
  return { ...made, dice, player, ch, say, go, seen, killOne };
}

test('the map: west from the menhir, 14 rooms, every way back', () => {
  const w = world({ at: 'west-square/menhir' });
  const rooms = Object.keys(w.game.rooms).filter((id) => id.startsWith('west-road/'));
  assert.equal(rooms.length, 14, '11, plus three added 29 November 2026 (design/archive/west-road-additions-draft.md)');
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up', northeast: 'southwest', southwest: 'northeast' };
  for (const id of rooms) {
    for (const [dir, to] of Object.entries(w.game.rooms[id].exits)) {
      assert.equal(w.game.rooms[to].exits[OPP[dir]], id, `${id} ${dir} -> ${to} leads back`);
    }
  }
  assert.match(w.say('west'), /The Tundra Road/);
  assert.equal(w.go('west', 'west', 'west', 'down'), 'west-road/serpent-vault');
});

test('the monsters: where the draft puts them, at the draft levels, none attacking on sight', () => {
  const w = world();
  const T = w.game.combat.templates;
  const want = { footpad: 4, burrower: 5, 'grey-wolf': 6, 'tundra-bandit': 7, 'tundra-spider': 8, 'web-mother': 8, 'cinder-wight': 9 };
  for (const [id, level] of Object.entries(want)) {
    const t = T[`west-road/${id}`];
    assert.equal(t.level, level, id);
    assert.equal(t.kind || 'ordinary', 'ordinary', `${id} is ordinary`);
    assert.ok(!(t.flags || []).includes('aggressive'), `${id} waits to be attacked`);
  }
  const count = (room, tpl) => w.game.combat.monstersIn(`west-road/${room}`).filter((m) => m.template === `west-road/${tpl}`).length;
  assert.equal(count('shanties', 'footpad'), 3);
  assert.equal(count('frost-fields', 'burrower'), 2);
  assert.equal(count('cliff-path', 'burrower'), 2);
  assert.equal(count('wolf-hollow', 'grey-wolf'), 2);
  assert.equal(count('bandit-gully', 'tundra-bandit'), 2);
  assert.equal(count('spider-scree', 'tundra-spider'), 2);
  assert.equal(count('serpent-stones', 'web-mother'), 1);
  assert.equal(count('serpent-vault', 'cinder-wight'), 1);
  // Walking in among them starts no fight.
  w.ch.room = 'west-road/watchtower';
  w.say('north');
  assert.equal(w.ch.room, 'west-road/bandit-gully');
  assert.equal(w.player.fight, undefined);
});

test('the rewards are the approved numbers', () => {
  const r = (id) => S.quests[id].reward;
  assert.deepEqual(r('shanty-watch'), { coins: 50, xp: 100 });
  assert.deepEqual(r('frost-fields'), { coins: 60, xp: 100 });
  assert.deepEqual(r('western-round'), { coins: 70, xp: 100 });
  assert.deepEqual(r('cold-altar'), { coins: 300, xp: 500, items: ['common/mail-shirt'] });
  assert.deepEqual(['shanty-watch', 'frost-fields', 'western-round'].map((id) => S.quests[id].daily), [true, true, true]);
  assert.equal(S.quests['cold-altar'].daily, undefined);
});

test('Vorta offers the three patrols; the Shanty Watch played through', () => {
  const w = world({ level: 5 });
  const offer = w.say('talk vorta');
  assert.match(offer, /1\. The Shanty Watch \(a daily patrol, suggested level 5\)\n {2}2\. Burrowers in the Frost Fields \(a daily patrol, suggested level 6\)\n {2}3\. The Western Round \(a daily patrol, suggested level 7\)/);
  assert.match(w.say('accept 1'), /Footpads are working the shanties[\s\S]*Mind your purse/);
  w.go('west', 'west', 'north');
  assert.equal(w.ch.room, 'west-road/shanties');
  w.killOne('west-road/footpad');
  w.killOne('west-road/footpad');
  assert.match(w.killOne('west-road/footpad'), /The Shanty Watch: done\. Go back to Captain Tyrus Vorta\./);
  w.go('south', 'east', 'east');
  const coins = w.ch.coins;
  assert.match(w.say('talk vorta'), /That'll keep them quiet for a day or two\. Here\."\nYou are paid 5 silver moons\.[\s\S]*You gain 100 experience\./);
  assert.equal(w.ch.coins, coins + 50);
});

test('Burrowers in the Frost Fields: four kills across the fields and the cliff path', () => {
  const w = world({ level: 6 });
  w.say('talk vorta');
  w.say('accept 2');
  w.go('west', 'west', 'south');
  w.killOne('west-road/burrower');
  w.killOne('west-road/burrower');
  w.go('west');
  assert.equal(w.ch.room, 'west-road/cliff-path');
  assert.match(w.killOne('west-road/burrower'), /Burrowers in the Frost Fields: 3 of 4\./);
  assert.match(w.killOne('west-road/burrower'), /done\. Go back to Captain Tyrus Vorta/);
});

test('The Western Round: Danek, then the wolves; and Danek answers both quests at once', () => {
  const w = world({ level: 8 });
  w.say('talk vorta');
  w.say('accept 3');
  w.ch.room = 'west-square/krakatal-temple';
  w.say('talk harg');
  w.say('accept');
  w.ch.room = 'west-road/watchtower';
  assert.match(w.say('look'), /Corporal Ilka Danek of the militia warms both hands at the brazier/);
  const both = w.say('talk danek');
  assert.match(both, /You'll want the hollow, north of the waystation\./);
  assert.match(both, /Went west to the Stones, two days back\./);
  assert.match(both, /\(The Western Round: Kill 2 grey wolves in Wolf Hollow/);
  assert.match(both, /\(The Cold Altar: Get down the stairway at the Serpent Stones/);
  w.ch.room = 'west-road/wolf-hollow';
  w.killOne('west-road/grey-wolf');
  assert.match(w.killOne('west-road/grey-wolf'), /The Western Round: done/);
  w.ch.room = 'west-square/west-gate';
  assert.match(w.say('talk vorta'), /The round's walked\. Same again tomorrow\."\nYou are paid 7 silver moons\./);
});

test('The Cold Altar, the quiet way: sneak past the web-mother, Dusa, then read the runes', () => {
  const w = world({ level: 8, at: 'west-road/serpent-vault' });
  assert.doesNotMatch(w.say('look'), /Dusa/, 'Dusa is only there for those on the quest');
  w.ch.room = 'west-square/krakatal-temple';
  assert.match(w.say('talk harg'), /Dusa Broznez, took a coal from this forge/);
  w.say('accept');
  w.ch.room = 'west-road/watchtower';
  w.say('talk danek');
  w.say('west');
  assert.match(w.say('look'), /choked with web, and the web-mother/);
  assert.match(w.say('down'), /You'll have to find a way past\./, 'the web blocks the stairway');
  assert.equal(w.ch.room, 'west-road/serpent-stones');
  assert.match(w.say('sneak'), /slip down the side of the stair[\s\S]*You gain \d+ experience[\s\S]*\(The way down is open\.\)\n\(The Cold Altar: Find Dusa below the Serpent Stones\.\)/);
  const vault = w.say('down');
  assert.match(vault, /Dusa Broznez, a young dwarf acolyte, sits against the wall/);
  assert.match(w.say('talk dusa'), /It ate my fire\."\n\(The Cold Altar: Light the altar below the Serpent Stones\.\)/);
  assert.match(w.say('look'), /A cinder-wight, a shape of grey ash and frost, crouches on the altar/);
  assert.match(w.say('read runes'), /falls apart into cold ash[\s\S]*one red coal in it/);
  for (const c of ['clear bowl', 'lay coal']) w.say(c);
  assert.match(w.say('blow coal'), /The altar burns with a steady red fire[\s\S]*The Cold Altar: done\. Go back to Fire Master Harg\./);
  w.ch.room = 'west-square/krakatal-temple';
  const coins = w.ch.coins;
  const out = w.say('talk harg');
  assert.match(out, /the road west is warded again[\s\S]*You are paid 3 gold towers\.\nYou receive a mail shirt\.[\s\S]*You gain 500 experience\./);
  assert.equal(w.ch.coins, coins + 300);
  assert.ok(w.ch.inventory.some((i) => i.t === 'common/mail-shirt'));
  assert.doesNotMatch(w.say('talk harg'), /The Cold Altar/, 'done once');
  w.ch.room = 'west-road/serpent-vault';
  assert.doesNotMatch(w.say('look'), /Dusa/, 'Dusa has gone home');
});

test('The Cold Altar, other ways: call down, read the carvings, pray, ask Dusa; or fight both', () => {
  const at = (step) => {
    const w = world({ level: 8 });
    w.ch.quests = { active: { 'cold-altar': { step, n: 0 } }, done: {} };
    return w;
  };
  let w = at(1);
  w.ch.room = 'west-road/serpent-stones';
  assert.match(w.say('say Is anyone down there?'), /Third pillar!/);
  w = at(1);
  w.ch.room = 'west-road/serpent-stones';
  assert.match(w.say('read carvings'), /a second, narrow way under the third pillar/);
  w = at(1);
  w.ch.room = 'west-road/serpent-stones';
  assert.match(w.say('pray'), /The webs shrivel from the flame/);
  w = at(1);
  w.ch.room = 'west-road/serpent-stones';
  assert.match(w.killOne('west-road/web-mother'), /\(The Cold Altar: Find Dusa/);
  w = at(3);
  w.ch.room = 'west-road/serpent-vault';
  assert.match(w.say('say How does the rite go?'), /Dusa gives you the words of the rite/);
  w = at(3);
  w.ch.room = 'west-road/serpent-vault';
  assert.match(w.say('pray'), /The wight hisses, and falls into ash/);
  w = at(3);
  w.ch.room = 'west-road/serpent-vault';
  assert.match(w.killOne('west-road/cinder-wight'), /one red coal in it/);
  w = at(3);
  w.ch.room = 'west-road/serpent-vault';
  assert.match(w.say('sneak'), /nothing here to sneak past/i, 'no sneaking at the altar');
});
