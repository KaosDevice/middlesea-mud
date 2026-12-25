// The newer kinds of story step: working something out in order, following
// a trail, and talking somebody round (design/archive/story-tasks-draft.md and
// story-tasks-2-draft.md, 24 December 2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { validate } = require('../server/quests');
const S = require('../server/quest-script');

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const VAULT = 'west-road/serpent-vault';
const PUMP = 'old-mines/pump-room';
const HOUSE = 'last-door/little-house';
const CAMP = 'northern-sea/jorns-camp';
const DI = (id) => `deep-ice/${id}`;

// Nobody attacks and nothing misses: luck is kept out of these tests.
function world(quest, step, { className = 'warrior', skills = [], empty = true, level = 50, human = false, fizzle = false } = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
  const always = { pct: () => true, range: (lo) => lo };
  const made = createServer({ dataDir, log: () => {}, rng: always, fumbles: { pct: () => fizzle, range: (lo) => lo } });
  const { game, accounts } = made;
  if (empty) game.combat.setWorld(game.combat.templates, []);
  const acc = accounts.register('Tester', 'secret1');
  const join = (name) => {
    accounts.createCharacter(acc, name);
    accounts.finishCharacter(acc, name, human
      ? { ancestry: 'human', spend: { ...EVEN }, choices: { plus: ['str', 'dex'], minus: ['int', 'wil'] }, extraLanguage: 'dwarvish' }
      : { ancestry: 'dwarf', spend: { ...EVEN } });
    const ch = acc.characters.find((c) => c.name === name);
    Object.assign(ch, { room: S.quests[quest].steps[step].room, zone: { started: true, done: true }, level, className, skills, power: 30 });
    ch.quests = { active: { [quest]: { step, n: 0 } }, done: {} };
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(t.replace(/\{[a-z]+\}|\{\/\}/g, '')), () => {});
    game.command(player, 'prompt off');
    const say = (cmd) => { seen.length = 0; game.command(player, cmd); return seen.join('\n'); };
    return { ch, player, say, seen };
  };
  const a = join('Ana');
  return { ...made, ...a, join, dataDir, acc, at: () => (a.ch.quests.active[quest] || {}).step, saved: () => a.ch.quests.active[quest] };
}

const steps = (id) => S.quests[id].steps;

test('the checker catches mistakes in the new kinds', () => {
  const w = world('cold-altar', 4);
  const wd = { rooms: w.game.rooms, monsters: w.game.combat.templates, items: w.game.inventory.templates };
  assert.deepEqual(validate(S, wd), []);
  const bad = structuredClone(S);
  bad.quests['cold-altar'].steps[4].hints.pop();
  delete bad.quests['drowned-gallery'].steps[1].parts[2].early;
  bad.quests['the-walkers'].steps[1].lost.push('nowhere/at-all');
  bad.quests['the-good-tent'].steps[1].people.jorn.says[2].right = false;
  const errors = validate(bad, wd).join('\n');
  for (const want of [/a hint for each part/, /part 3 needs/, /no room "nowhere\/at-all"/, /"jorn" needs/]) assert.match(errors, want);
});

// ---------- Work it ----------

test('the altar: Dusa and the pictures say how, and it is done in order', () => {
  const w = world('cold-altar', 4);
  assert.match(w.say('look'), /You could blow on the coal, clear the bowl, or lay the coal in it/);
  assert.match(w.say('talk dusa'), /Clear the bowl, lay the coal, and blow till it takes/);
  assert.match(w.say('read runes'), /two hands emptying a bowl, a coal, and a face/);
  assert.match(w.say('blow on the coal'), /on the floor/);
  assert.match(w.say('lay coal'), /You fish it out again/);
  assert.equal(w.saved().n, 0, 'mistakes change nothing');
  assert.match(w.say('clear the bowl'), /black and clean/);
  assert.match(w.say('look'), /clean and black\. One red coal/);
  assert.match(w.say('clear bowl'), /already done that/);
  assert.match(w.say('blow coal'), /on the floor/);
  assert.match(w.say('put the coal in the bowl'), /You tip the coal/);
  assert.match(w.say('light altar'), /the whole bowl catches\.[\s\S]*The altar burns with a steady red fire[\s\S]*The Cold Altar: done/);
});

test('the wight: every way leaves the coal, and prayed to ash it is gone until it comes back', () => {
  for (const cmd of ['pray', 'read runes', 'say How does it go?']) {
    const w = world('cold-altar', 3, { empty: false });
    const xp = w.ch.xp || 0;
    const out = w.say(cmd);
    assert.match(out, /ash|the wight is gone/, cmd);
    assert.match(out, /You gain \d+ experience/, cmd);
    assert.match(out, /one red coal in it/, `${cmd} goes straight on to the altar`);
    assert.doesNotMatch(out, /altar burns/);
    assert.ok((w.ch.xp || 0) > xp);
    assert.equal(w.game.combat.monstersIn(VAULT).length, 0);
    assert.doesNotMatch(w.say('look'), /cinder-wight/);
    w.ch.room = 'west-road/watchtower';
    for (let i = 0; i < 1300; i++) w.game.combat.tick(1);
    assert.equal(w.game.combat.monstersIn(VAULT).length, 1, 'back again');
  }
});

test('the pump: every order but the right one is refused, and costs nothing', () => {
  const right = ['prime pump', 'light firebox', 'open valve', 'kick pump'];
  const sorry = { 'light firebox': /rake the fire out/, 'open valve': /cold drip/, 'kick pump': /It hurts/ };
  for (let n = 0; n < 4; n++) {
    const w = world('drowned-gallery', 1);
    for (const c of right.slice(0, n)) w.say(c);
    const { hits } = w.ch;
    for (const c of right.slice(n + 1)) assert.match(w.say(c), sorry[c], `${c} after ${n}`);
    for (const c of right.slice(0, n)) assert.match(w.say(c), /already done that/);
    assert.equal(w.saved().n, n);
    assert.equal(w.ch.hits, hits);
    for (const c of right.slice(n)) w.say(c);
    assert.equal(w.at(), 2, 'finished');
  }
  const w = world('drowned-gallery', 1);
  assert.match(w.say('read notes'), /LEAVE THE VALVE ALONE/);
  w.say('prime pump');
  assert.match(w.say('pray'), /starts to knock/, 'praying lights it');
});

test('a mage can light the firebox with a firebolt, for its usual Power', () => {
  const w = world('drowned-gallery', 1, { className: 'mage', skills: ['firebolt', 'frost-dart'] });
  assert.match(w.say('look'), /As a mage, you could also "cast firebolt firebox"/);
  w.ch.power = 20;
  assert.match(w.say('cast firebolt firebox'), /rake the fire out/, 'too soon');
  assert.equal(w.ch.power, 16);
  w.say('prime pump');
  assert.match(w.say('cast frost firebox'), /You don't see "firebox" here/, 'frost lights nothing');
  assert.match(w.say('cast fir firebox'), /The coal catches all at once[\s\S]*starts to knock/);
  assert.equal(w.ch.power, 12);
  assert.match(w.say('cast firebolt firebox'), /already done that/);
  assert.equal(w.ch.power, 12, 'nothing paid for a job already done');
  assert.doesNotMatch(w.say('look'), /As a mage/);
  assert.match(w.say('bash pump'), /You don't know|Unknown|no class|You aren't/i);
  const poor = world('drowned-gallery', 1, { className: 'mage', skills: ['firebolt'] });
  poor.say('prime pump');
  poor.ch.power = 1;
  assert.doesNotMatch(poor.say('cast firebolt firebox'), /catches/);
  assert.equal(poor.saved().n, 1);
  const unlucky = world('drowned-gallery', 1, { className: 'mage', skills: ['firebolt'], fizzle: true });
  unlucky.say('prime pump');
  assert.match(unlucky.say('cast firebolt firebox'), /fizzles out/);
  assert.equal(unlucky.saved().n, 1);
});

test('a warrior can bash the pump, with no shield; the others kick it', () => {
  const w = world('drowned-gallery', 1);
  assert.match(w.say('look'), /As a warrior, you could also "bash pump"/);
  assert.match(w.say('bash pump'), /It hurts/);
  for (const c of ['prime pump', 'light firebox', 'open valve']) w.say(c);
  const { stamina } = w.ch;
  assert.match(w.say('bash pump'), /put your shoulder into it[\s\S]*The Drowned Gallery: done/);
  assert.equal(w.ch.stamina, stamina);
  const r = world('drowned-gallery', 1, { className: 'rogue' });
  assert.doesNotMatch(r.say('look'), /bash/);
  for (const c of ['prime pump', 'light firebox', 'open valve', 'bash pump']) r.say(c);
  assert.equal(r.saved().n, 3);
  r.say('kick pump');
  assert.equal(r.at(), 2);
});

test('the words only work at the task, and the job is kept if you leave', () => {
  const w = world('drowned-gallery', 1);
  w.say('prime pump');
  w.say('west');
  assert.match(w.say('kick pump'), /Unknown command/);
  assert.match(w.say('open valve'), /./);
  assert.equal(w.saved().n, 1);
  const file = fs.readdirSync(path.join(w.dataDir, 'accounts')).find((f) => f.endsWith('.json'));
  assert.equal(JSON.parse(fs.readFileSync(path.join(w.dataDir, 'accounts', file), 'utf8')).characters[0].quests.active['drowned-gallery'].n, 1);
  w.say('east');
  assert.match(w.say('look'), /full of water, and cold/);
});

test('a human needs a light to read the notes', () => {
  const w = world('drowned-gallery', 1, { human: true });
  assert.match(w.say('read notes'), /too dark to read/);
  w.ch.inventory.push({ t: 'common/lantern' });
  assert.match(w.say('read notes'), /Prime her first/);
});

// ---------- Follow a trail ----------

test('the trail: a sign in each room, none down the wrong ways, and the journal keeps the last', () => {
  const w = world('the-walkers', 0);
  assert.match(w.say('read footprints'), /\(The Walkers: Follow the walkers' footprints north/);
  assert.match(w.say('north'), /The prints turn about here, all ten/);
  assert.match(w.say('journal'), /Look for them wherever you stop\. The last sign you found was at the Black Tooth: The prints turn about/);
  assert.match(w.say('east'), /The Sledge Park[\s\S]*no footprints here but yours/);
  assert.match(w.say('journal'), /at the Black Tooth/);
  w.say('west');
  assert.match(w.say('north'), /knocked off the broken blocks/);
  assert.match(w.say('down'), /by the steps on the east side/);
  assert.match(w.say('north'), /The Statue Walk[\s\S]*no footprints here but yours/);
  w.say('south');
  assert.match(w.say('east'), /to the hall at the north end/);
  assert.match(w.say('east'), /The House of Scales[\s\S]*no footprints here but yours/);
  w.say('west');
  assert.match(w.say('north'), /Hall of Collars[\s\S]*\(The Walkers: Find the ten walkers/);
  assert.equal(w.at(), 2);
  assert.equal(w.saved().sign, undefined, 'forgotten with the step');
});

test('reaching the hall by any road ends the trail, and nobody else sees the signs', () => {
  const w = world('the-walkers', 1);
  w.ch.room = DI('statue-walk');
  w.say('east');
  assert.equal(w.at(), 2);
  assert.doesNotMatch((w.ch.room = DI('black-tooth'), w.say('look')), /all ten of them/);
});

// ---------- Talk them round ----------

test('Jorn: only the corners move him, and the fish costs nothing', () => {
  const w = world('the-good-tent', 1);
  assert.match(w.say('ask 3'), /./);
  assert.equal(w.at(), 1, 'nothing to answer before you talk to him');
  assert.match(w.say('talk jorn'), /Have a fish\."\n {2}1\. "The tent's hers[\s\S]*4\. Take the fish\.\n\(Type "ask 1" to "ask 4"/);
  assert.match(w.say('ask 1'), /moves the second stool/);
  assert.match(w.say('ask 2'), /It didn't sound like her/);
  assert.match(w.say('ask 4'), /the one before/);
  assert.match(w.say('ask 9'), /Type "ask 1" to "ask 4"/);
  assert.equal(w.at(), 1);
  assert.match(w.say('ask 3'), /Her mother's corners[\s\S]*I'll bring it\."\n\(The Good Tent: done\. Go back to Aila/);
  assert.equal(w.ch.room, CAMP);
});

test('the family: each needs the right thing, in any order', () => {
  const RIGHT = { radek: 1, lenka: 3, ana: 2 };
  for (const order of [['radek', 'lenka', 'ana'], ['ana', 'lenka', 'radek'], ['lenka', 'ana', 'radek']]) {
    const w = world('a-place-at-the-table', 3, { level: 97 });
    assert.match(w.say('look'), /You could talk to Radek, Lenka or Ana/);
    order.forEach((who, i) => {
      w.say(`talk ${who}`);
      for (const n of [1, 2, 3].filter((x) => x !== RIGHT[who])) w.say(`ask ${n}`);
      assert.equal((w.saved().won || []).length, i, 'the wrong things only get an answer');
      const out = w.say(`ask ${RIGHT[who]}`);
      if (i < 2) {
        assert.match(w.say(`talk ${who}`), /already talked .* round/);
        assert.equal(w.at(), 3);
      } else assert.match(out, /"Get your coats," says Radek\.\n\(They know it was a lie\. They're coming home\.\)[\s\S]*Go back to Zofka/);
    });
  }
});

test('the housekeeper first: the family won\'t talk while she is there to be dealt with', () => {
  const w = world('a-place-at-the-table', 2, { level: 97 });
  w.say('talk radek');
  assert.equal(w.player.saying, undefined);
  assert.match(w.say('sneak'), /in by the window[\s\S]*not one of them gets up/);
  assert.match(w.say('talk radek'), /What do you bring up with Radek\?/);
  w.ch.room = 'last-door/market';
  w.say('ask 1');
  assert.equal(w.saved().won, undefined, 'not from the next room');
});

test('the room\'s line fits whether the housekeeper or a new wight is there or not', () => {
  const line = (quest, step, empty) => world(quest, step, { empty, level: 97 }).say('look');
  assert.match(line('a-place-at-the-table', 3, true), /The housekeeper's out of the way, and not one of them gets up/);
  const with_ = line('a-place-at-the-table', 3, false);
  assert.match(with_, /\nNot one of them gets up[\s\S]*A cult housekeeper is here/);
  assert.doesNotMatch(with_, /out of the way/);
  assert.match(line('cold-altar', 4, true), /\nThe wight is a heap/);
  assert.match(line('cold-altar', 4, false), /\nThe last wight is a heap/);
});

test('not in the middle of a fight', () => {
  const w = world('a-place-at-the-table', 3, { level: 97, empty: false });
  w.say('talk radek');
  w.game.combat.engage(w.player, w.game.combat.monstersIn(HOUSE)[0], 0);
  assert.match(w.say('ask 1'), /Not in the middle of a fight/);
  assert.match(w.say('talk ana'), /Not in the middle of a fight/);
  assert.equal(w.saved().won, undefined);
  const p = world('drowned-gallery', 1);
  p.player.fight = { foes: new Map([[{}, {}]]) };
  p.ch.room = PUMP;
  assert.equal(p.game.combat.inFight(p.player), true);
  p.game.quests.tasks.command(p.player, 'prime', 'pump');
  assert.equal(p.saved().n, 0);
  p.player.fight = null;
});

// ---------- The second six (design/archive/story-tasks-2-draft.md) ----------

test('the kegs: in order, with the card and the boys to help, and a mage may light it', () => {
  const right = ['stack kegs', 'move cart', 'lay fuse', 'light fuse'];
  const sorry = { 'move cart': /I'm using that/, 'lay fuse': /The cart's in the way/, 'light fuse': /behind his back/ };
  for (let n = 0; n < 4; n++) {
    const w = world('short-count', 3);
    for (const c of right.slice(0, n)) w.say(c);
    for (const c of right.slice(n + 1)) assert.match(w.say(c), sorry[c], `${c} after ${n}`);
    for (const c of right.slice(0, n)) assert.match(w.say(c), /already done that/);
    assert.equal(w.saved().n, n);
    const out = right.slice(n).map((c) => w.say(c)).join('\n');
    assert.match(out, /takes you by the collar[\s\S]*Go back to Taras/);
    assert.equal(w.at(), 4);
  }
  const w = world('short-count', 3, { className: 'mage', skills: ['firebolt'] });
  for (const c of ['talk stevko', 'talk jasko']) assert.match(w.say(c), /There's a card that goes with them/);
  assert.match(w.say('read card'), /Stack low[\s\S]*Clear the floor/);
  assert.match(w.say('look'), /cast firebolt fuse/);
  assert.match(w.say('cast firebolt fuse'), /behind his back/);
  for (const c of right.slice(0, 3)) w.say(c);
  assert.match(w.say('cast firebolt fuse'), /a very small firebolt[\s\S]*The roof comes down/);
  const h = world('short-count', 3, { human: true });
  assert.match(h.say('read card'), /too dark to read/);
});

test('the great wheel: each plate has its answer, then the pin', () => {
  const w = world('the-long-song', 3);
  assert.match(w.say('look'), /GRUZH is at the top/);
  for (const [c, want] of [['turn wheel', /which plate/], ['turn', /which plate/], ['turn vashk', /lifts their head/], ['turn wheel to zhargh', /keep walking/],
    ['turn dhulm', /So do you/], ['turn gruzh', /there already/], ['pull pin', /all that turning/], ['drop pin', /still in the wheel/]]) {
    assert.match(w.say(c), want, c);
    assert.equal(w.saved().n, 0, c);
  }
  assert.match(w.say('turn the wheel to ghom'), /comes round to the last plate/);
  assert.match(w.say('turn vashk'), /already done that/);
  assert.match(w.say('drop pin'), /still in the wheel/);
  assert.match(w.say('pull pin'), /Grusha's charge/);
  assert.match(w.say('drop pin'), /stop waiting[\s\S]*The song drops to a hum[\s\S]*Go back to Grusha/);
  assert.match(world('the-long-song', 3).say('turn wheel to sleep'), /last plate/);
  assert.match(world('the-long-song', 3).say('drop'), /still in the wheel/);
});

test('everybody learns the word for sleep in the choir room', () => {
  for (const c of ['sneak', 'pray', 'read music']) assert.match(world('the-long-song', 0).say(c), /One of them is GHOM, "sleep"/);
});

test('Issa\'s tracks: round the Root, or through it', () => {
  const B = (id) => `below/${id}`;
  const w = world('the-shut-door', 0);
  assert.match(w.say('read scratches'), /\(The Shut Door: Follow Issa's tracks north/);
  assert.match(w.say('east'), /The Cold Kitchens[\s\S]*no clawed footprints here/);
  w.say('west');
  assert.match(w.say('north'), /well away from the west door/);
  assert.match(w.say('east'), /The Lost Camp[\s\S]*no clawed footprints here/);
  w.say('west');
  assert.match(w.say('north'), /turn west between the shelves/);
  assert.match(w.say('east'), /no clawed footprints here/);
  w.say('west');
  assert.match(w.say('west'), /four long scratches/);
  assert.match(w.say('down'), /slid a long way north/);
  assert.match(w.say('journal'), /at the Drain's Foot/);
  assert.match(w.say('east'), /no clawed footprints here/);
  w.say('west');
  assert.match(w.say('north'), /Hall of Hands[\s\S]*Find Issa/);
  assert.equal(w.at(), 2);
  const r = world('the-shut-door', 1);
  r.ch.room = B('shed-gallery');
  assert.match(r.say('west'), /The Root[\s\S]*no clawed footprints here/);
  assert.match(r.say('north'), /four long scratches/, 'the Root meets the tracks again');
  r.ch.room = B('quiet-street');
  r.say('west');
  assert.equal(r.at(), 2);
});

test('Arvo, Orvar and Hanjo: only the right thing moves them, and "talk" alone will do', () => {
  for (const [quest, step, right, greet, end] of [
    ['washed-hands', 2, 4, /You can say you didn't find me/, /He can't think that/],
    ['half-the-water', 1, 3, /sent you about the water/, /Me\?"[\s\S]*That's half[\s\S]*Go back to Signe/],
    ['the-smiths-hammer', 1, 3, /Any luck\?/, /down the well[\s\S]*Go back to Sumi/],
  ]) {
    const w = world(quest, step, { level: 90 });
    const name = Object.keys(S.quests[quest].steps[step].people)[0];
    for (const c of ['talk', `talk ${name}`, `talk ${name.slice(0, 3)}`]) assert.match(w.say(c), greet, c);
    for (const n of [1, 2, 3, 4].filter((x) => x !== right)) {
      assert.match(w.say(`ask ${n}`), /says (Arvo|Orvar|Hanjo)/);
      assert.equal(w.at(), step);
    }
    assert.match(w.say(`ask ${right}`), end);
    assert.equal(w.at(), step + 1);
  }
});

test('finding Arvo leads straight to talking, with no empty line', () => {
  const w = world('washed-hands', 1);
  w.say('pray');
  assert.ok(!w.seen.includes(''), 'nothing blank is sent');
  assert.match(w.seen.join('\n'), /They were looking for me\."\n\(Washed Hands: Talk Arvo into going home/);
});

test('nothing that attacks on sight does so while you work at the kegs, the wheel or Hanjo', () => {
  for (const [quest, step] of [['short-count', 3], ['the-long-song', 3], ['the-smiths-hammer', 1], ['half-the-water', 1], ['washed-hands', 2]]) {
    const w = world(quest, step, { empty: false, level: 40 });
    const { room } = w.ch;
    w.ch.room = 'west-square/west-square';
    w.game.moveTo(w.player, null, 'x', room, 'y');
    for (let i = 0; i < 5; i++) w.game.combat.tick(1);
    assert.equal(Boolean(w.game.combat.inFight(w.player)), false, quest);
  }
});

test('the rewards of the second six have not changed', () => {
  const r = (id) => [S.quests[id].reward.coins, S.quests[id].reward.xp];
  assert.deepEqual(['short-count', 'washed-hands', 'the-long-song', 'the-shut-door', 'half-the-water', 'the-smiths-hammer'].map(r),
    [[1800, 8300], [2200, 12200], [2600, 15000], [2900, 16800], [1600, 9200], [1800, 10450]]);
});

test('the rewards of the five stories have not changed', () => {
  const r = (id) => [S.quests[id].reward.coins, S.quests[id].reward.xp];
  assert.deepEqual(['cold-altar', 'drowned-gallery', 'the-good-tent', 'the-walkers', 'a-place-at-the-table'].map(r), [[300, 500], [900, 2700], [1000, 5350], [2400, 14300], [4300, 24700]]);
  assert.equal(steps('the-walkers').length, 3);
});
