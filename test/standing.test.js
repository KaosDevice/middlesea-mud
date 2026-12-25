// Standing with the city, the camps and the free giants (approved by the
// user on 23 December 2026, "Build it"; design/archive/factions-draft.md): points
// that only go up, greetings, prices, one gift each and two choices.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { loadWorld } = require('../server/areas');
const SCRIPT = require('../server/quest-script');
const TALK = require('../server/shop-talk');
const { GROUPS, CHOICES, groupOf, validateStanding } = require('../server/standing');

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const WORLD = loadWorld(path.join(__dirname, '..', 'areas'));
const SMITHY = 'west-square/broznez-smithy';
const CROSSING = 'tribe-lands/crossing-camp';

const stories = (g) => Object.keys(SCRIPT.quests).filter((id) => !SCRIPT.quests[id].daily && groupOf(SCRIPT.quests[id].giver) === g);
const finished = (ids) => Object.fromEntries(ids.map((id) => [id, '2026-01-01T00:00:00.000Z']));

function world({ at = 'west-square/west-gate', level = 80, done = [], standing } = {}) {
  const made = createServer({ dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-')), log: () => {} });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  Object.assign(ch, { room: at, zone: { started: true, done: true }, level, coins: 100000, quests: { active: {}, done: finished(done) } });
  if (standing) ch.standing = standing;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  const kill = (template) => { seen.length = 0; made.game.standing.onKill(player, { template }); return seen.join('\n'); };
  return { ...made, player, ch, say, kill, st: made.game.standing, seen };
}

test('the groups, their stories, and greetings for everyone in them', () => {
  assert.deepEqual(validateStanding(SCRIPT, WORLD), []);
  assert.deepEqual(stories('city').sort(), ['captains-chest', 'cold-altar', 'docks-crabs', 'drowned-gallery', 'noises-below', 'overdue', 'red-jaw', 'short-count', 'the-good-plates', 'the-long-song', 'what-brakka-wont-say']);
  assert.deepEqual(stories('camps').sort(), ['burnt-camp', 'silent-drum', 'stolen-post', 'the-good-tent', 'the-taken', 'the-trial-run', 'the-walkers', 'washed-hands']);
  assert.deepEqual(stories('giants').sort(), ['big-pot', 'half-the-water', 'small-collars', 'the-shepherds-count']);
  // An enemy counted here is never also a step in a story.
  const steps = JSON.stringify(Object.values(SCRIPT.quests).map((q) => q.steps));
  for (const g of Object.values(GROUPS)) for (const f of g.foes) assert.ok(!steps.includes(`"${f}"`), f);
  // The checker catches a missing greeting.
  const people = { ...SCRIPT.people, vorta: { ...SCRIPT.people.vorta, friend: undefined } };
  assert.match(validateStanding({ ...SCRIPT, people }, WORLD)[0], /vorta/);
});

test('points: stories, a patrol, an enemy once; older characters keep their stories but not old patrols', () => {
  const w = world({ done: ['stolen-post', 'silent-drum', 'shanty-watch'] });
  assert.equal(w.st.points(w.ch, 'camps'), 20);
  assert.equal(w.st.points(w.ch, 'city'), 0, 'an old patrol');
  assert.equal(w.kill('hill-fort/grell'), '(The camps think better of you. You are trusted there.)');
  assert.equal(w.kill('hill-fort/grell'), '', 'only the first time');
  assert.equal(w.kill('west-road/grey-wolf'), '');
  assert.equal(w.st.points(w.ch, 'camps'), 25);
  // A patrol handed in.
  w.ch.quests.active['shanty-watch'] = { step: SCRIPT.quests['shanty-watch'].steps.length, n: 0 };
  const out = w.say('talk vorta');
  assert.match(out, /\(Iron Torvah thinks better of you\.\)/);
  assert.equal(w.st.points(w.ch, 'city'), 1);
  assert.match(w.say('standing'), /Iron Torvah: not known yet \(1 of 10\)\.[\s\S]*The camps: trusted \(25 of 50\)\.[\s\S]*The free giants: not known yet\./);
  assert.match(w.say('score'), /Standing: Iron Torvah: not known yet \(1 of 10\)\. The camps: trusted \(25 of 50\)\./);
  assert.match(w.game.gmScreen.detail('Ana').standing, /camps: trusted/);
});

test('handing in a story says so, and a new character\'s score doesn\'t mention standing', () => {
  const w = world({ at: 'west-square/krakatal-temple', level: 8 });
  assert.ok(!w.say('score').includes('Standing'));
  w.ch.quests.active['cold-altar'] = { step: SCRIPT.quests['cold-altar'].steps.length, n: 0 };
  assert.match(w.say('talk harg'), /You are known there\.\)/);
  assert.match(w.say('score'), /Iron Torvah: known \(10 of 25\)/);
});

test('a real kill in the hill fort counts, and Olen is waiting outside', () => {
  const w = world({ at: 'hill-fort/fort-path', level: 25 });
  w.say('enter');
  const grell = [...w.game.combat.monsters].find((m) => m.template === 'hill-fort/grell');
  w.ch.room = 'hill-fort/grells-hall';
  w.seen.length = 0;
  w.game.combat.gmKill(w.player, grell);
  assert.match(w.seen.join('\n'), /Grell dies\.[\s\S]*\(The camps think better of you\.\)/);
  assert.equal(w.st.points(w.ch, 'camps'), 5);
  w.ch.room = 'hill-fort/fort-path';
  assert.match(w.say('look'), /Olen Birk is putting dogs in harness/);
});

test('greetings: stranger, trusted, friend, and after a story that changed theirs', () => {
  const city = stories('city');
  assert.match(world({}).say('talk vorta'), /Another one out of the fog/);
  assert.match(world({ done: city.slice(0, 3) }).say('talk vorta'), /writing your name in the gate book/);
  const friend = world({ done: city, standing: { gifts: { city: true } } }).say('talk vorta');
  assert.match(friend, /If it's the stove, go on in/);
  assert.ok(!friend.includes('out of the fog'));
  // Harg has nothing left to offer, so the greeting comes before "nothing".
  assert.match(world({ at: 'west-square/krakatal-temple', done: city }).say('talk harg'), /pulls a stool up[\s\S]*Not today/);
  // Gritha's own words after her story come first.
  assert.match(world({ at: 'rampart/low-door', done: stories('giants'), standing: { foes: { 'rampart/ymra': true } } }).say('talk gritha'),
    /I counted them last night\. Eleven[\s\S]*It's a bucket/);
  // Shopkeepers.
  const shop = world({ at: SMITHY, done: city }).say('talk ondra');
  assert.match(shop, /I kept the better one back for you/);
  assert.match(shop, /1\. Ask about the forge/);
  assert.match(world({ at: SMITHY }).say('talk ondra'), /The forge doesn't stop for talk/);
});

test('city prices: 5% and 10%, the same in list, buy, value and sell, and never a profit', () => {
  const t = WORLD.items['gear/t20-sword'] || Object.values(WORLD.items).find((i) => i.id.startsWith('gear/t20-') && i.kind === 'weapon' && i.quality === 'good');
  for (const [n, pct] of [[0, 0], [3, 5], [5, 10]]) {
    const w = world({ at: SMITHY, level: 20, done: stories('city').slice(0, n) });
    const { shops } = w.game;
    const { shop } = shops.shopHere(w.player);
    const cost = Math.ceil((t.value * (100 - pct)) / 100);
    assert.equal(shops.cost(w.ch, SMITHY, t), cost);
    assert.equal(/off, for your standing/.test(w.say('list')), pct > 0);
    const before = w.ch.coins;
    const entry = shop.sells.find((e) => e.item === t.id);
    if (entry) {
      assert.match(w.say(`buy ${t.name.replace(/^(a|an|the) /, '')}`), /You buy/);
      const got = w.ch.inventory[w.ch.inventory.length - 1];
      assert.equal(before - w.ch.coins, shops.cost(w.ch, SMITHY, WORLD.items[got.t]));
    }
    // Nothing in any shop can be sold for what it costs.
    for (const [room, r] of Object.entries(WORLD.rooms)) {
      if (!r.shop || r.shop.barter) continue;
      for (const e of r.shop.sells) {
        const it = WORLD.items[e.item];
        for (const r2 of GROUPS.city.shops) {
          const pay = shops.offer(WORLD.rooms[r2].shop, { t: e.item, n: 1 }, w.ch, r2);
          assert.ok(!pay || pay < shops.cost(w.ch, room, it), `${e.item} at ${r2}`);
        }
      }
    }
    // A quarter, 40% or 10% of its value, and the friend's share on top.
    const plainPay = shops.offer(shop, { t: t.id });
    assert.equal(shops.offer(shop, { t: t.id }, w.ch, SMITHY), Math.floor((plainPay * (100 + pct)) / 100));
  }
});

test('"value" and "sell" agree; shot is priced by the ten; Vesna gives nobody a discount', () => {
  const w = world({ at: 'west-square/icebreak-powder', done: stories('city') });
  assert.match(w.say('list'), /shot[^\n]* for 10 shots/);
  const before = w.ch.coins;
  w.say('buy shot 10');
  assert.equal(before - w.ch.coins, 45);
  assert.match(world({ at: 'west-square/icebreak-powder' }).say('list'), /a shot/);
  assert.equal(w.st.discount(w.ch, 'west-square/back-cellar'), 0);
  assert.equal(w.st.discount(w.ch, 'grey/stores'), 0);
  const s = world({ at: SMITHY, done: stories('city') });
  s.game.inventory.setUp(s.ch);
  s.ch.inventory.push({ t: 'common/sword' });
  const value = /would pay (.+) for/.exec(s.say('value sword'));
  const sold = /for (.+?)\. You have/.exec(s.say('sell sword'));
  assert.ok(value && sold);
  assert.equal(value[1], sold[1]);
});

test('Brannoc: a friend pays one good less, never below one', () => {
  const trusted = world({ at: CROSSING, done: stories('camps').slice(0, 3) });
  const friend = world({ at: CROSSING, done: stories('camps') });
  const price = (w, id) => w.game.shops.goodsCost(w.ch, CROSSING, WORLD.items[id]);
  assert.equal(price(trusted, 'gear/t20-axe'), 5);
  assert.equal(price(friend, 'gear/t20-axe'), 4);
  assert.equal(price(friend, 'tribe-lands/healing-remedy'), 1);
  assert.match(friend.say('list'), /one good less each/);
});

test('each group\'s gift: once, from the right person, to a friend', () => {
  for (const [g, at, who, standing] of [['city', 'west-square/west-gate', 'vorta', {}], ['camps', 'near-tundra/winter-camp', 'kesh', {}],
    ['giants', 'rampart/low-door', 'gritha', { foes: { 'rampart/ymra': true }, choices: { 'one-small-collar': 1 }, patrols: { giants: 15 } }]]) {
    const w = world({ at, done: stories(g), standing });
    const { item } = GROUPS[g].gift;
    assert.ok(w.say(`talk ${who}`).includes(`You receive ${WORLD.items[item].name}`), who);
    assert.ok(!w.say(`talk ${who}`).includes('You receive'));
    assert.equal(w.ch.inventory.filter((i) => i.t === item).length, 1);
    assert.ok(WORLD.items[item].unique);
    // No better than what the group's own stories give.
    const total = (id) => Object.values(WORLD.items[id].bonus).reduce((a, b) => a + b, 0);
    assert.ok(total(item) <= Math.max(...stories(g).flatMap((id) => SCRIPT.quests[id].reward.items || []).map(total)));
  }
  assert.ok(!world({ done: stories('city').slice(0, 4) }).say('talk vorta').includes('You receive'));
});

test('Olen\'s two loads: after Grell, once, and somebody mentions it', () => {
  for (const [n, group, shopRoom, says] of [[1, 'camps', CROSSING, /Olen came in with the meal/], [2, 'city', SMITHY, /My iron came/]]) {
    const w = world({ at: 'hill-fort/fort-path' });
    assert.ok(!w.say('look').includes('Olen'));
    w.kill('hill-fort/grell');
    const camps = w.st.points(w.ch, 'camps');
    assert.match(w.say('look'), /Olen Birk is putting dogs in harness/);
    assert.match(w.say('talk olen'), /You say which goes first[\s\S]*1\. The meal, to the camps[\s\S]*2\. The iron, to the city/);
    assert.equal(w.say('ask 3'), 'Type "ask 1" or "ask 2".');
    assert.match(w.say(`ask ${n}`), /You are known there/);
    assert.equal(w.st.points(w.ch, group), 10 + (group === 'camps' ? camps : 0));
    assert.ok(!w.say('look').includes('Olen'));
    w.say('ask 1');
    assert.equal(Object.keys(w.ch.standing.choices).length, 1);
    assert.equal(w.ch.standing.choices['two-loads'], n - 1);
    w.ch.room = shopRoom;
    assert.ok(w.say('look').includes(CHOICES['two-loads'].options[n - 1].room.text));
    assert.match(w.say('talk'), says);
    assert.ok(!says.test(w.say('talk')), 'said once');
  }
});

test('Olen isn\'t in the storehouse and outside at once', () => {
  const w = world({ at: 'hill-fort/storehouse' });
  const here = (room) => w.game.quests.peopleIn(room, w.ch).map(([id]) => id);
  assert.deepEqual(here('hill-fort/storehouse'), ['olen']);
  w.kill('hill-fort/grell');
  assert.deepEqual(here('hill-fort/storehouse'), []);
  assert.deepEqual(here('hill-fort/fort-path'), ['olen-out']);
});

test('Oskel\'s collar: after Small Collars, and it doesn\'t hide the patrol', () => {
  for (const [n, room, who, says] of [[1, 'west-square/east-wall', 'dorn', /came on the Goose, in a sock/], [2, 'rampart/low-door', 'gritha', /It's in the wall/]]) {
    const w = world({ at: 'rampart/culvert', done: ['small-collars'] });
    const out = w.say('talk oskel');
    assert.match(out, /One of them waved[\s\S]*The Brass Voice[\s\S]*one small brass collar[\s\S]*ask 1/);
    assert.match(w.say(`ask ${n}`), /better of you/);
    assert.ok(!w.say('talk oskel').includes('one small brass collar'));
    w.ch.room = room;
    assert.ok(w.say('look').includes(CHOICES['one-small-collar'].options[n - 1].room.text));
    assert.match(w.say(`talk ${who}`), says);
    assert.ok(!says.test(w.say(`talk ${who}`)));
  }
  assert.ok(!world({ at: 'rampart/culvert' }).say('talk oskel').includes('one small brass collar'));
});

test('walking away closes the question, and "ask" goes back to the shops', () => {
  const w = world({ at: 'hill-fort/fort-path' });
  w.kill('hill-fort/grell');
  w.say('talk olen');
  w.ch.room = SMITHY;
  w.say('talk ondra');
  assert.match(w.say('ask 1'), /Shoddy, good, mastercrafted/);
  assert.deepEqual(w.ch.standing.choices, {});
});

test('standing is saved with the character', () => {
  const w = world({ done: ['stolen-post'] });
  w.kill('hill-fort/grell');
  w.game.save(w.player);
  const again = createServer({ dataDir: w.accounts.store.dir, log: () => {} });
  const ch = again.accounts.findCharacter(again.accounts.login('Tester', 'secret1'), 'Ana');
  assert.equal(again.game.standing.points(ch, 'camps'), 15);
});

test('help: a standing topic, and "standing" in the command list', () => {
  const w = world();
  assert.match(w.say('help standing'), /At 10 points you are known/);
  assert.match(w.say('help reputation'), /Three groups of people/);
  assert.match(w.say('help commands'), /standing: what the city/);
});
