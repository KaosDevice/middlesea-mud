// Side stories past level 40, the first pair: The Good Tent (42) and The
// Trial Run (52), with Aila's tent and Osku's whistle (approved by the user
// on 23 December 2026, "Build them"; design/side-stories-draft.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const S = require('../server/quest-script');
const { TENT, WHISTLE } = require('../server/travel-gear');

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const NS = (id) => `northern-sea/${id}`;
const DI = (id) => `deep-ice/${id}`;
const MIN = 60 * 1000;

function scripted() {
  const s = { pcts: [], ranges: [] };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : false),
    range: (lo, hi) => (s.ranges.length ? s.ranges.shift() : lo),
  });
}

// at: the first player's room. empty: no monsters anywhere.
function world({ level = 45, at = NS('hunters-camp'), empty = true, items = [] } = {}) {
  const dice = scripted();
  const time = { now: new Date('2026-12-23T12:00:00Z').getTime() };
  const made = createServer({ dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-')), log: () => {}, rng: dice, clock: () => new Date(time.now) });
  const { combat } = made.game;
  if (empty) combat.setWorld(combat.templates, []);
  const join = (name, room = at) => {
    const acc = made.accounts.register(`${name}s`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    const ch = acc.characters[0];
    Object.assign(ch, { room, zone: { started: true, done: true }, level });
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    made.game.command(player, 'prompt off');
    const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
    return { player, ch, seen, say };
  };
  const a = join('Ana');
  for (const t of items) a.ch.inventory.push({ t });
  const kill = (template) => {
    const m = combat.monstersIn(a.ch.room).find((x) => x.template === template);
    assert.ok(m, `a ${template} in ${a.ch.room}`);
    combat.engage(a.player, m, 0);
    m.hits = 1;
    dice.pcts.push(true, false, false); dice.ranges.push(40);
    a.seen.length = 0;
    combat.playerAttacks(a.player, m);
    return a.seen.join('\n');
  };
  const pass = (ms) => { time.now += ms; a.seen.length = 0; made.game.tick(1); return a.seen.join('\n'); };
  return { ...made, ...a, combat, join, kill, pass };
}

test('The Good Tent, played through', () => {
  const w = world({ level: 42 });
  assert.match(w.say('look'), /Aila Wide-Water is here, frowning at a half-sewn tent\./);
  assert.match(w.say('talk aila'), /The Good Tent: a story quest, suggested level 42/);
  assert.match(w.say('accept'), /Don't take the fish/);
  for (const d of ['north', 'west', 'west']) w.say(d);
  assert.equal(w.ch.room, NS('drying-racks'));
  assert.match(w.say('look'), /A note is tied to one of the racks/);
  assert.match(w.say('read note'), /It likes the bottom rack[\s\S]*way to Jorn's camp is clear/);
  assert.match(w.say('west'), /Jorn's Camp[\s\S]*pegged down not quite square[\s\S]*Jorn Wide-Water is here, sitting on a stool/);
  assert.match(w.say('talk jorn'), /She didn't come, then[\s\S]*Go back to Aila Wide-Water/);
  assert.match(w.say('talk jorn'), /Have a fish/);
  for (const d of ['east', 'east', 'east', 'south']) w.say(d);
  const end = w.say('talk aila');
  assert.match(end, /Now I can work[\s\S]*You are paid 10 gold towers\.\nYou receive Aila's small tent \(rare\)\.[\s\S]*You gain 5350 experience\.[\s\S]*The camps think better of you/);
  // Afterward: Jorn has moved, his camp is bare, and Aila says one thing once.
  assert.match(w.say('look'), /Aila Wide-Water is here, sewing a tent\.[\s\S]*Jorn Wide-Water is here, mending somebody's sledge\./);
  assert.match(w.say('talk aila'), /I said he could hold things/);
  assert.match(w.say('talk aila'), /If your tent leaks/);
  assert.match(w.say('talk jorn'), /I sleep in with the dogs/);
  w.ch.room = NS('jorns-camp');
  const camp = w.say('look');
  assert.match(camp, /where a tent used to be/);
  assert.doesNotMatch(camp, /Jorn Wide-Water is here/);
});

test('The Trial Run, played through', () => {
  const w = world({ level: 52, at: NS('sled-landing') });
  assert.match(w.say('look'), /Osku Short-Rein is here beside the third team/);
  assert.match(w.say('talk osku'), /The Trial Run: a story quest, suggested level 52/);
  assert.match(w.say('accept'), /Don't let her die/);
  assert.match(w.say('travel ice'), /The driver shakes his head[\s\S]*A line of red flags|The driver shakes his head[\s\S]*red flags/);
  assert.match(w.say('look'), /Inka Short-Rein is here with a team of dogs/);
  assert.match(w.say('talk inka'), /I'd call that watching/);
  assert.doesNotMatch(w.say('look'), /Inka Short-Rein is here/);
  assert.match(w.say('east'), /A bull musk ox stands across the trail/);
  assert.match(w.say('read flag'), /OX\. SING\.[\s\S]*goes by you at a run/);
  assert.match(w.say('east'), /The Oil Store[\s\S]*kneeling in the snow/);
  assert.match(w.say('talk inka'), /I can't carry her and all of it/);
  assert.doesNotMatch(w.say('look'), /Inka Short-Rein is here/);
  for (const d of ['west', 'west', 'west']) w.say(d);
  assert.equal(w.ch.room, DI('windbreak'));
  assert.match(w.say('talk runa'), /Just the one\?[\s\S]*Go back to Osku Short-Rein/);
  w.say('east');
  assert.match(w.say('travel sea'), /a dog with a sock on/);
  assert.match(w.say('talk inka'), /tell him the rest/);
  const end = w.say('talk osku');
  assert.match(end, /a dog called Button[\s\S]*You are paid 12 gold towers\.\nYou receive Osku's whistle \(rare\)\.[\s\S]*You gain 6650 experience\./);
  // Afterward: Inka drives, and Osku is by the fire at the Sledge Camp.
  const landing = w.say('look');
  assert.match(landing, /its driver is going over the dogs' feet[\s\S]*Inka Short-Rein is here with the third team/);
  assert.doesNotMatch(landing, /Osku Short-Rein is here|a dog with a sock on/);
  assert.match(w.say('talk inka'), /He only did two of them again/);
  assert.match(w.say('talk inka'), /I go out most days/);
  const ride = w.say('travel ice');
  assert.match(ride, /Inka says it's a good day for it[\s\S]*gives the dogs a fish each/);
  assert.doesNotMatch(ride, /The driver shakes his head|He won't stop/);
  w.ch.room = 'tribe-lands/sledge-camp';
  assert.match(w.say('look'), /telling Halka what she's doing wrong/);
});

test('both monsters: read, sneak, pray or fight, and they never start it', () => {
  for (const [quest, step, room, read] of [['the-good-tent', 0, NS('drying-racks'), 'read note'], ['the-trial-run', 1, DI('flagged-way'), 'read flag']]) {
    const s = S.quests[quest].steps[step];
    const at = (empty) => {
      const w = world({ level: 52, at: room, empty });
      w.ch.quests = { active: { [quest]: { step, n: 0 } }, done: {} };
      return w;
    };
    for (const [cmd, text] of [[read, s.study.text], ['sneak', s.sneak], ['pray', s.pray]]) {
      const out = at(true).say(cmd);
      assert.ok(out.includes(text) && out.includes(s.done), `${cmd}: ${out}`);
    }
    const f = at(false);
    assert.equal(f.player.fight || null, null, 'it waits');
    assert.ok(f.kill(s.fight.monster).includes(s.done), 'the fight finishes it too');
  }
});

test('a side story counts for half with the camps', () => {
  const w = world();
  const done = (...ids) => { w.ch.quests = { active: {}, done: Object.fromEntries(ids.map((id) => [id, '2026-12-23T00:00:00Z'])) }; return w.game.standing.points(w.ch, 'camps'); };
  assert.equal(done('the-good-tent'), 5);
  assert.equal(done('the-good-tent', 'the-taken'), 15);
  // Every story but the one for friends: a friend at 52, and just short of it at 48.
  assert.equal(done('stolen-post', 'silent-drum', 'burnt-camp', 'the-good-tent', 'the-taken'), 45);
  assert.equal(done('stolen-post', 'silent-drum', 'burnt-camp', 'the-good-tent', 'the-taken', 'the-trial-run'), 50);
  assert.equal(w.game.standing.rank(w.ch, 'camps').id, 'friend');
  w.say('talk aila'); // what she only says once
  assert.match(w.say('talk aila'), /sewn up your sleeve/);
});

test('the tent: a campsite for ten minutes, for everybody there, once an hour', () => {
  const w = world({ at: NS('whale-road'), items: [TENT] });
  const bea = w.join('Bea');
  const heal = (p, secs) => { p.ch.hits = 1; p.player.regen.hits = 0; w.game.tick(secs); return p.ch.hits - 1; };
  const slow = heal(w, 80);
  assert.match(w.say('rest'), /An inn or a campsite/);
  assert.match(w.say('pitch tent'), /You pitch the tent/);
  assert.match(bea.say('look'), /A small sealskin tent is pitched here/);
  assert.match(w.say('rest'), /This is a place for resting/);
  // Three times as fast, give or take the part of a Hit left over.
  assert.ok(Math.abs(heal(w, 80) - slow * 3) <= 2, `${slow} before`);
  assert.ok(Math.abs(heal(bea, 80) - slow * 3) <= 2, 'her friend too');
  assert.match(bea.say('pitch tent'), /You don't have a tent/);
  assert.match(w.say('pitch tent'), /already a good place to rest/);
  assert.match(w.pass(11 * MIN), /You take the tent down/);
  assert.doesNotMatch(w.say('look'), /sealskin tent is pitched/);
  assert.match(w.say('pitch tent'), /still wet from last time\. It'll be dry in 49 minutes/);
  w.pass(49 * MIN);
  assert.match(w.say('pit'), /You pitch the tent/, 'and by its first letters');
  // It goes where its owner goes.
  w.say('south');
  assert.doesNotMatch(bea.say('look'), /sealskin tent is pitched/);
  assert.match(w.pass(0), /taken your tent down and brought it with you/);
});

test('where a tent can\'t go', () => {
  const w = world({ at: NS('hunters-camp'), items: [TENT] });
  const refuses = (room, why) => { w.ch.room = room; assert.match(w.say('pitch tent'), why, room); };
  refuses(NS('hunters-camp'), /already a good place/);
  refuses(NS('black-skerry'), /beside the old stone/);
  refuses(NS('blue-mouth'), /outdoors/);
  refuses('west-square/west-square', /outdoors/);
  const wild = Object.values(w.game.rooms).find((r) => r.terrain === 'wild' && r.light !== 'dark' && !r.rest && !r.menhir && w.game.dungeons.doorFor(r.id));
  assert.ok(wild, 'an outdoor room in a dungeon');
  refuses(wild.id, /Nobody would let you sleep/);
  w.combat.spawn(NS('orca'), NS('whale-road'));
  refuses(NS('whale-road'), /Not with the hunting orca here/);
  w.combat.engage(w.player, w.combat.monstersIn(NS('whale-road'))[0], 0);
  assert.match(w.say('pitch tent'), /middle of a fight/);
  assert.equal(w.ch.usedGear, undefined, 'a refusal doesn\'t use it up');
});

test('the whistle: to either camp, from outdoors on the ice, once an hour', () => {
  const w = world({ level: 52, at: NS('far-shore'), items: [WHISTLE] });
  assert.match(w.say('blow whistle'), /Where to\? Type "blow whistle camp"/);
  assert.match(w.say('blow whistle west square'), /Inka doesn't go there/);
  assert.match(w.say('blow whistle windbreak'), /Mind the one with the sock[\s\S]*The Windbreak/);
  assert.equal(w.ch.room, DI('windbreak'));
  assert.match(w.say('blow whistle camp'), /Inka's dogs are resting\. They'll be ready in 60 minutes/);
  w.pass(60 * MIN);
  assert.match(w.say('blow whistle windbreak'), /You're there already/);
  assert.match(w.say('blow whistle to camp'), /The Hunters' Camp/);
  assert.equal(w.ch.room, NS('hunters-camp'));
  w.pass(60 * MIN);
  for (const room of [NS('blue-mouth'), NS('sorrow-deck'), NS('frozen-cog'), DI('basalt-street'), 'ruin/the-slip', 'west-road/watchtower']) {
    w.ch.room = room;
    assert.match(w.say('blow whistle camp'), /No sled could get to you here/, room);
  }
  w.ch.room = NS('far-shore');
  w.ch.inventory = [{ t: 'west-square/blasting-whistle' }]; // not the right sort
  assert.match(w.say('blow whistle camp'), /You don't have a whistle that a sled dog would come to/);
});

test('the whistle fetches your group too, but not strangers or anyone fighting', () => {
  const w = world({ level: 52, at: NS('far-shore'), items: [WHISTLE] });
  const bea = w.join('Bea');
  const cal = w.join('Cal');
  const dan = w.join('Dan');
  for (const p of [bea, dan]) { w.say(`group ${p.ch.name}`); p.say('group yes'); }
  w.combat.spawn(NS('orca'), NS('far-shore'));
  w.combat.engage(dan.player, w.combat.monstersIn(NS('far-shore'))[0], 0);
  w.say('blow whistle camp');
  assert.equal(w.ch.room, NS('hunters-camp'));
  assert.equal(bea.ch.room, NS('hunters-camp'), 'in the group');
  assert.equal(cal.ch.room, NS('far-shore'), 'a stranger');
  assert.equal(dan.ch.room, NS('far-shore'), 'fighting');
  assert.match(cal.seen.join('\n'), /Ana gets on a dog sled and is gone/);
});

test('neither can be sold, dropped or given away, and the help pages say what they do', () => {
  const w = world({ items: [TENT, WHISTLE] });
  for (const id of [TENT, WHISTLE]) assert.equal(w.game.inventory.templates[id].unique, true);
  assert.match(w.say('examine tent'), /"pitch tent"/);
  assert.match(w.say('examine whistle'), /"blow whistle"/);
  assert.match(w.say('help commands'), /pitch tent:[\s\S]*blow whistle/);
  assert.match(w.say('help healing'), /"pitch tent"/);
});
