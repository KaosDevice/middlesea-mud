// The Short Count, the first quest for friends of the city (approved by the
// user on 23 December 2026, "Build it"; design/archive/short-count-draft.md): who is
// offered it, a shopkeeper who gives work, the steps, and Taras's book.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { ALWAYS } = require('../server/rng');
const SCRIPT = require('../server/quest-script');

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const SHOP = 'west-square/icebreak-powder';
const TUNNEL = 'old-mines/beast-tunnel';
const RUN = 'beast-wastes/clawed-run';
const FRIEND = ['cold-altar', 'docks-crabs', 'drowned-gallery', 'noises-below', 'captains-chest'];

function world({ at = SHOP, done = FRIEND, step = null } = {}) {
  const made = createServer({ dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-')), log: () => {}, luck: ALWAYS });
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } }); // dwarves see in the dark
  const ch = acc.characters[0];
  Object.assign(ch, {
    room: at, zone: { started: true, done: true }, level: 36, standing: { gifts: { city: true } },
    quests: { active: step === null ? {} : { 'short-count': { step, n: 0 } }, done: Object.fromEntries(done.map((id) => [id, '2026-01-01T00:00:00.000Z'])) },
  });
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { ...made, player, ch, say, seen };
}

test('only friends of the city who closed the breach are offered it, after the shop\'s own talk', () => {
  const out = world().say('talk taras');
  assert.match(out, /1\. Ask about the powder[\s\S]*shuts the door[\s\S]*The Short Count: a story quest, suggested level 36, for friends only/);
  assert.match(world().say('talk'), /shuts the door/);
  for (const done of [[], FRIEND.slice(0, 4), [...FRIEND.filter((x) => x !== 'noises-below'), 'red-jaw']]) {
    const w = world({ done });
    const talk = w.say('talk taras');
    assert.match(talk, /1\. Ask about the powder/);
    assert.ok(!talk.includes('shuts the door'), done.join());
    assert.match(w.say('accept'), /Nobody has offered you anything/);
  }
  // The other shopkeepers have no work.
  assert.ok(!world({ at: 'west-square/broznez-smithy' }).say('talk ondra').includes('accept'));
});

test('the shop still works with an offer open: ask, list and accept', () => {
  const w = world();
  w.say('talk taras');
  assert.match(w.say('ask 1'), /Royal powder/);
  assert.match(w.say('list'), /sells:/);
  assert.match(w.say('accept'), /Ask Bogdan, up at the adit/);
  assert.match(w.say('talk taras'), /How goes it\?/);
  // Taras is there once, as a shopkeeper.
  assert.deepEqual(w.game.quests.peopleIn(SHOP, w.ch), []);
  assert.match(w.say('look taras'), /careful dwarf/);
});

test('from Bogdan to the tunnel and back to Taras, by talking and reading', () => {
  const w = world({ at: 'old-mines/adit', step: 0 });
  assert.match(w.say('talk bogdan'), /It's a lot of lamp oil/);
  w.ch.room = TUNNEL;
  assert.match(w.say('look'), /Stevko Icebreak is here[\s\S]*Jasko Mardelve, a young miner[\s\S]*Powder kegs are stacked/);
  assert.match(w.say('talk stevko'), /it's all written down[\s\S]*They've dug through again/);
  assert.match(w.say('talk stevko'), /keep him busy/);
  assert.match(w.say('talk jasko'), /just through there/);
  w.ch.room = RUN;
  assert.match(w.say('look'), /ram-headed digger is widening[\s\S]*ram-headed digger is here/i);
  assert.match(w.say('read card'), /goes home without his basket[\s\S]*Come and look at this/);
  assert.match(w.say('west'), /as high as Jasko can reach/);
  for (const c of ['stack kegs', 'move cart', 'lay fuse']) w.say(c);
  assert.match(w.say('light fuse'), /takes you by the collar[\s\S]*The roof comes down behind you[\s\S]*Go back to Taras Icebreak/);
  assert.equal(w.ch.room, TUNNEL);
  assert.ok(!w.say('look').includes('Stevko'), 'they\'ve gone home');
  w.ch.room = SHOP;
  const before = w.ch.coins || 0;
  const back = w.say('talk taras');
  assert.match(back, /black from head to foot[\s\S]*You receive Taras's blasting whistle[\s\S]*What would you do\?[\s\S]*1\. Write the truth[\s\S]*2\. Let Bogdan sign for it/);
  assert.ok(!back.includes('Ask about the powder'), 'one question at a time');
  assert.equal(w.ch.coins - before, 1800);
});

test('every way through the two scenes works', () => {
  for (const [room, step, ways] of [[TUNNEL, 1, ['sneak', 'pray', 'read list', 'say hello', 'talk jasko']], [RUN, 2, ['sneak', 'pray', 'read card']]]) {
    for (const way of ways) {
      const w = world({ at: room, step });
      w.say(way);
      assert.equal(w.ch.quests.active['short-count'].step, step + 1, way);
    }
  }
  const w = world({ at: RUN, step: 2 });
  w.game.combat.gmKill(w.player, [...w.game.combat.monsters].find((m) => m.template === 'beast-wastes/ram-digger'));
  assert.equal(w.ch.quests.active['short-count'].step, 3);
});

test('Stevko and Jasko are only there for you, and only while you need them', () => {
  const here = (step) => world({ at: TUNNEL, step }).say('look').includes('Stevko');
  assert.deepEqual([null, 0, 1, 2, 4].map(here), [false, false, true, true, false]);
});

test('Taras\'s book: either answer, once, with no points, and the shop remembers', () => {
  for (const [n, room, news] of [[1, /each is stamped "paid"/, /told me about fuses/], [2, /Stevko Icebreak is stacking kegs/, /turn back to that page/]]) {
    const w = world({ done: [...FRIEND, 'short-count'] });
    const points = w.game.standing.points(w.ch, 'city');
    assert.match(w.say('talk taras'), /What would you do\?/);
    const out = w.say(`ask ${n}`);
    assert.ok(!out.includes('better of you'));
    assert.equal(w.game.standing.points(w.ch, 'city'), points);
    assert.match(w.say('look'), room);
    const talk = w.say('talk taras');
    assert.match(talk, news);
    assert.match(talk, /1\. Ask about the powder/);
    assert.ok(!news.test(w.say('talk taras')));
    assert.match(w.say('ask 1'), /Royal powder/);
  }
});

test('the tunnel looks different afterward, and stays open', () => {
  const before = world({ at: TUNNEL }).say('look');
  assert.match(before, /a crawl hole through it from the far side/);
  assert.ok(!before.includes('black with powder'));
  const w = world({ at: TUNNEL, done: [...FRIEND, 'short-count'] });
  assert.match(w.say('look'), /black with powder, and a narrow way has already been scraped/);
  w.say('east');
  assert.equal(w.ch.room, RUN);
});

test('the digger minds his own business', () => {
  const { game } = world();
  const t = game.combat.templates['beast-wastes/ram-digger'];
  assert.equal(t.level, 35);
  assert.ok(!t.flags.includes('aggressive'));
  assert.deepEqual(SCRIPT.quests['short-count'].reward, { coins: 1800, xp: 8300, items: ['west-square/blasting-whistle'] });
});
