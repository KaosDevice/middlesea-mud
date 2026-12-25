// Side stories past level 40 (approved by the user on 23 December 2026;
// design/archive/side-stories-draft.md). The first pair: The Good Tent (42) and The
// Trial Run (52), with Aila's tent and Osku's whistle. The second: The Good
// Plates (62) and Half the Water (72), with Tessik's glass and Signe's mitten.
// The third: The Smith's Hammer (82) and What the Carter Said (92), with
// Sumi's arm guard and the mare's bell.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const S = require('../server/quest-script');
const { TENT, WHISTLE, GLASS } = require('../server/travel-gear');
const { GUARD, BELL } = require('../server/fight-gear');
const { pools } = require('../server/characters');

const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const NS = (id) => `northern-sea/${id}`;
const DI = (id) => `deep-ice/${id}`;
const B = (id) => `below/${id}`;
const P = (id) => `rampart/${id}`;
const E = (id) => `border/${id}`;
const D = (id) => `last-door/${id}`;
const MITTEN = P('signes-mitten');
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
  return { ...made, ...a, combat, dice, join, kill, pass };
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
  assert.match(w.say('talk jorn'), /She didn't come, then/);
  assert.match(w.say('ask 3'), /I'll bring it[\s\S]*Go back to Aila Wide-Water/);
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

test('all six monsters: read, sneak, pray or fight, and they never start it', () => {
  for (const [quest, step, room, read] of [['the-good-tent', 0, NS('drying-racks'), 'read note'], ['the-trial-run', 1, DI('flagged-way'), 'read flag'],
    ['the-good-plates', 0, B('scullery'), 'read marks'], ['half-the-water', 0, P('new-pond'), 'read board'],
    ['the-smiths-hammer', 0, E('forge-yard'), 'read board'], ['what-the-carter-said', 1, D('turning-place'), 'read order']]) {
    const s = S.quests[quest].steps[step];
    const at = (empty) => {
      const w = world({ level: 92, at: room, empty });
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

test('The Good Plates, played through', () => {
  const w = world({ level: 62, at: B('wardens-post') });
  assert.match(w.say('look'), /Dorotka Silvercoin is here, on a stool/);
  assert.match(w.say('talk dorotka'), /silly price for a Serpent plate[\s\S]*The Good Plates: a story quest, suggested level 62/);
  assert.match(w.say('accept'), /There is a toad/);
  for (const d of ['east', 'north', 'east', 'east']) w.say(d);
  assert.equal(w.ch.room, B('scullery'));
  assert.match(w.say('look'), /stacked to the ceiling[\s\S]*A brass scullion with four arms is washing a plate/);
  assert.match(w.say('read marks'), /a hammer, an icicle, a pick[\s\S]*armful of plates/);
  for (const d of ['west', 'west', 'south', 'west']) w.say(d);
  assert.match(w.say('talk tessik'), /That's us[\s\S]*Go back to Dorotka Silvercoin/);
  assert.match(w.say('talk dorotka'), /pay the man until spring[\s\S]*You are paid 14 gold towers\.\nYou receive Tessik's glass \(rare\)\.[\s\S]*You gain 7900 experience\./);
  // Afterward: Dorotka has gone home, and Tessik says one thing once.
  assert.doesNotMatch(w.say('look'), /Dorotka/);
  assert.match(w.say('talk tessik'), /a plate with a ship on it/);
  assert.doesNotMatch(w.say('talk tessik'), /a plate with a ship on it/);
  w.ch.room = B('scullery');
  assert.match(w.say('look'), /with gaps in the rows/);
  assert.equal(w.game.standing.points(w.ch, 'city'), 5, 'half, with the city');
});

test('Half the Water, played through', () => {
  const w = world({ level: 72, at: P('high-terraces') });
  assert.match(w.say('look'), /The grass is yellow[\s\S]*pulling weeds with two fingers/);
  assert.match(w.say('talk signe'), /Orvar has stopped the stream[\s\S]*Half the Water: a story quest, suggested level 72/);
  assert.match(w.say('accept'), /I knew whose it was/);
  assert.match(w.say('west'), /The New Pond[\s\S]*Orvar is here, sitting on his doorstep[\s\S]*A mountain beaver as big as an ox is sitting on top/);
  assert.match(w.say('read board'), /MY WATER\. ORVAR\.[\s\S]*Orvar has seen you/);
  assert.match(w.say('talk orvar'), /She's sent you about the water/);
  assert.match(w.say('ask 3'), /That's half[\s\S]*Go back to Signe Stone-Weeder/);
  w.say('east');
  assert.match(w.say('talk signe'), /It was a very good goat[\s\S]*You are paid 16 gold towers\.\nYou receive Signe's mitten \(rare\)\.[\s\S]*You gain 9200 experience\./);
  assert.match(w.say('look'), /coming up green[\s\S]*weeding along the edge of the water/);
  assert.match(w.say('talk signe'), /he said he should think so/);
  assert.match(w.say('talk signe'), /That's a flower/);
  assert.match(w.say('west'), /two kids are tied up[\s\S]*getting a kid out of his woodpile/);
  assert.match(w.say('talk orvar'), /This one's a terror/);
  assert.equal(w.game.standing.points(w.ch, 'giants'), 5, 'half, with the giants');
});

test('the glass: what\'s next door, how hard it is, and what attacks on sight', () => {
  const w = world({ level: 62, at: B('scratched-door'), items: [GLASS] });
  assert.match(w.say('listen'), /Listen which way\?/);
  assert.match(w.say('listen west'), /There's no way "west"/);
  assert.match(w.say('listen east'), /listen east\.\nYou don't hear any monsters/);
  w.combat.spawn(B('larder-toad'), B('cold-kitchens'));
  w.combat.spawn(B('drain-crawler'), B('cold-kitchens'));
  w.player.hidden = true;
  const out = w.say('listen to the east');
  // The same words as "consider".
  w.ch.room = B('cold-kitchens');
  const toad = w.say('consider toad').split('\n')[1].split(' You are hurt')[0];
  w.ch.room = B('scratched-door');
  assert.ok(out.includes(toad), out);
  assert.doesNotMatch(out.split('\n').find((l) => /toad/i.test(l)), /on sight/);
  assert.match(out, /drain crawler would be a fair fight\. It attacks on sight\./);
  assert.equal(w.player.hidden, true, 'it doesn\'t give you away');
  assert.match(w.say('listen e'), /toad/, 'as often as you like');
  // The commands it shares letters with.
  assert.match(w.say('lis'), /./);
  assert.doesNotMatch(w.say('lis'), /Listen which way/);
  assert.match(w.say('liste east'), /toad/);
  w.combat.spawn(B('white-crab'), B('scratched-door'));
  w.combat.engage(w.player, w.combat.monstersIn(B('scratched-door'))[0], 0);
  assert.match(w.say('listen east'), /middle of a fight/);
  w.ch.inventory = [];
  w.combat.disengage(w.player);
  assert.match(w.say('listen east'), /You'd need something to listen with/);
});

test('the glass says a war band once', () => {
  const w = world({ level: 65, at: B('lost-camp'), empty: false, items: [GLASS] });
  assert.match(w.say('listen north'), /stair-guard[^\n]*One of a war band of three\. It attacks on sight\. \(You hear 3 of them\.\)/i);
});

test('the glass and shut ways: a dungeon you aren\'t in, the lighthouse and the north pass', () => {
  const w = world({ level: 62, items: [GLASS] });
  const { rooms } = w.game;
  const shut = Object.values(rooms).filter((r) => r.dungeon || r.door || r.pass);
  assert.ok(shut.length >= 5);
  for (const r of shut) {
    const { dir } = r.dungeon || r.door || r.pass;
    w.ch.room = r.id;
    assert.match(w.say(`listen ${dir}`), /That way is shut to you/, r.id);
  }
  // Inside a dungeon it works.
  const door = shut.find((r) => r.dungeon && r.dungeon.level <= 62);
  w.ch.room = door.id;
  w.say('enter alone');
  assert.equal(w.game.dungeons.doorFor(w.ch.room), door.id, 'inside');
  const inside = (id) => w.game.dungeons.doorFor(id) === door.id;
  const ways = Object.values(rooms).filter((r) => inside(r.id))
    .flatMap((r) => Object.entries(r.exits).filter(([, to]) => inside(to)).map(([d]) => [r.id, d]));
  const answers = ways.map(([id, d]) => { w.ch.room = id; return w.say(`listen ${d}`); });
  assert.ok(answers.some((a) => /You put your ear to the glass[\s\S]*(would be|is not worth)/.test(a)), answers.join('\n'));
  // A foe that bars the way keeps the sound out too.
  assert.ok(answers.some((a) => /shut to you/.test(a)));
});

test('the mitten: a unique bag for 20 things, and only the four biggest bags count', () => {
  const w = world({ level: 72 });
  const { inventory } = w.game;
  w.ch.inventory = Array.from({ length: 4 }, () => ({ t: 'common/big-pack' }));
  assert.equal(inventory.capacity(w.ch), 58);
  w.ch.inventory.push({ t: MITTEN });
  assert.equal(inventory.capacity(w.ch), 66, '8 more');
  assert.match(w.say('inventory'), /Signe's mitten[^\n]*\(\+20 slots\)/);
  assert.match(w.say('examine mitten'), /Lets you carry 20 more items/);
  assert.match(w.say('drop mitten'), /yours alone/);
  // A pack that's full can still take it in.
  w.ch.inventory = Array.from({ length: 10 }, () => ({ t: 'common/dagger' }));
  assert.equal(inventory.fits(w.ch, [{ t: MITTEN }]), true);
});

test('The Smith\'s Hammer, played through, with the village\'s beastmen about', () => {
  const w = world({ level: 82, at: E('way-house'), empty: false });
  assert.match(w.say('look'), /Sumi Rell is here, with a stack of Benka's pots/);
  assert.match(w.say('talk sumi'), /sweeps the steps[\s\S]*The beastmen got them\. Hanjo saw[\s\S]*The Smith's Hammer: a story quest, suggested level 82/);
  assert.match(w.say('accept'), /East of the shrine trees/);
  for (const d of ['east', 'east', 'east']) w.say(d);
  assert.equal(w.ch.room, E('forge-yard'));
  assert.match(w.say('look'), /Bent nails[\s\S]*hitting the nail with a rock/);
  assert.match(w.say('read board'), /Beastmen don't fold[\s\S]*he wouldn't be using a rock[\s\S]*sweeping steps in the Burnt Village/);
  w.say('west');
  assert.ok(w.combat.monstersIn(E('burnt-village')).some((m) => m.flags.includes('aggressive')), 'reavers in the village');
  assert.match(w.say('south'), /Hanjo is here, sweeping somebody's front step/);
  assert.equal(w.combat.inFight(w.player), false, 'they hold off');
  assert.match(w.say('talk hanjo'), /Any luck\?/);
  assert.match(w.say('ask 3'), /They're down the well[\s\S]*done\. Go back to Sumi Rell/);
  assert.equal(w.combat.inFight(w.player), false);
  assert.doesNotMatch(w.say('look'), /Hanjo/);
  for (const d of ['north', 'west', 'west']) w.say(d);
  assert.match(w.say('look'), /Hanjo is here, standing by the door/);
  assert.match(w.say('talk hanjo'), /You'd better talk to her/);
  assert.match(w.say('talk sumi'), /You let me wash pots[\s\S]*You are paid 18 gold towers\.\nYou receive Sumi's arm guard \(rare\)\.[\s\S]*You gain 10450 experience\./);
  assert.doesNotMatch(w.say('look'), /Sumi|Hanjo/);
  for (const d of ['east', 'east']) w.say(d);
  assert.match(w.say('east'), /Somebody has swept the ground/);
  w.say('west');
  assert.match(w.say('up'), /Sumi Rell is here, mending a helmet[\s\S]*Hanjo is here, working a pair of bellows/);
  assert.match(w.say('talk sumi'), /He's no good at the bellows/);
  assert.match(w.say('talk sumi'), /If it's bent, leave it on the pile/);
  assert.match(w.say('talk hanjo'), /I still go down and do the steps/);
});

test('What the Carter Said, played through', () => {
  const w = world({ level: 92, at: D('doorway') });
  assert.match(w.say('talk vilem'), /sell up and keep bees[\s\S]*What the Carter Said: a story quest, suggested level 92/);
  assert.match(w.say('accept'), /It must turn somewhere/);
  assert.match(w.say('east'), /You can hear a cart on it[\s\S]*scratched a message/);
  assert.match(w.say('follow the sound'), /the blue teapot[\s\S]*Stop the cart at the Turning Place/);
  for (const d of ['west', 'north']) w.say(d);
  assert.match(w.say('north'), /The Turning Place[\s\S]*wheels bumping along[\s\S]*A copied horse is walking round it/);
  assert.match(w.say('read order'), /"Stand," you say\. It stands[\s\S]*Go back to Vilem Hrubec/);
  assert.match(w.say('south'), /by the sound of it/);
  w.say('south');
  assert.match(w.say('talk vilem'), /I can't stand him either[\s\S]*You are paid 20 gold towers\.\nYou receive the mare's bell \(rare\)\.[\s\S]*You gain 11750 experience\./);
  assert.match(w.say('look'), /Vilem Hrubec is here, unloading bread[\s\S]*Dana Hrubec is here/);
  assert.match(w.say('talk dana'), /I put the teapot out on the shelf/);
  assert.match(w.say('talk dana'), /He's stacking it wrong/);
  assert.match(w.say('talk vilem'), /over the tannery/);
  assert.match(w.say('east'), /Nothing goes along it/);
  for (const d of ['west', 'north']) w.say(d);
  assert.match(w.say('look'), /quieter to the north/);
  assert.match(w.say('north'), /You can't hear any wheels/);
});

test('"follow" does what "sneak" does on the West Road, and nothing new anywhere else', () => {
  for (const cmd of ['follow', 'follow cart', 'sneak']) {
    const w = world({ level: 92, at: D('doorway') });
    w.say('talk vilem'); w.say('accept'); w.say('east');
    assert.match(w.say(cmd), /the blue teapot/, cmd);
  }
  const w = world({ level: 92, at: D('doorway') });
  w.say('talk vilem'); w.say('accept');
  w.ch.room = D('west-road');
  assert.doesNotMatch(w.say('follow Bea'), /teapot/);
  w.ch.room = D('doorway');
  assert.doesNotMatch(w.say('follow sound'), /teapot/);
});

// A foe beside the player, and one ordinary blow from it that gets dmg through.
function fighting(w, equipment, band = 0) {
  Object.assign(w.ch, { className: 'warrior', equipment, inventory: [] });
  Object.assign(w.ch, pools(w.ch));
  w.combat.spawn(E('shield-maker'), w.ch.room);
  const m = w.combat.monstersIn(w.ch.room).slice(-1)[0];
  w.combat.engage(w.player, m, band);
  const blow = (left) => { // a blow that would leave them at so many Hits
    const armour = Math.floor(w.game.inventory.armourTotal(w.ch) / 4);
    w.dice.pcts.push(true); w.dice.ranges.push(w.ch.hits - left + armour);
    w.seen.length = 0;
    w.combat.monsterAttacks(m, w.player);
    w.dice.pcts.length = 0; w.dice.ranges.length = 0;
    return w.seen.join('\n');
  };
  return { m, blow };
}
const HEAVY = { t: 'gear/t80-heavy-chest' };

test('the arm guard: one bad blow a fight, with a heavy chest piece', () => {
  const w = world({ level: 82, at: E('forge-yard') });
  const { m, blow } = fighting(w, { chest: HEAVY, wrists: { t: GUARD } });
  const max = pools(w.ch).hits;
  const third = Math.ceil(max / 3);
  assert.doesNotMatch(blow(third), /arm guard/, 'a third left is not under a third');
  assert.equal(w.ch.hits, third);
  w.ch.hits = max;
  assert.match(blow(third - 1), /shield-maker's blow lands on Sumi's arm guard and bends it\. It does nothing to you/);
  assert.equal(w.ch.hits, max);
  assert.doesNotMatch(blow(third - 1), /arm guard/, 'once');
  assert.equal(w.ch.hits, third - 1);
  assert.doesNotMatch(w.pass(0), /straight again/, 'not while you fight');
  w.combat.disengage(w.player);
  assert.match(w.pass(0), /You hammer Sumi's arm guard straight again/);
  assert.doesNotMatch(w.pass(0), /straight again/);
  // The next fight, it's good for another, even a killing blow.
  w.ch.hits = max;
  w.combat.engage(w.player, m, 0);
  assert.match(blow(-50), /bends it/);
  assert.equal(w.ch.hits, max);
});

test('the arm guard does nothing without a heavy chest piece, or off the arm, or against a boss\'s move', () => {
  for (const equipment of [{ wrists: { t: GUARD } }, { chest: { t: 'gear/t80-medium-chest' }, wrists: { t: GUARD } }, { chest: HEAVY }]) {
    const w = world({ level: 82, at: E('forge-yard') });
    const { blow } = fighting(w, equipment);
    assert.doesNotMatch(blow(5), /arm guard/);
    assert.equal(w.ch.hits, 5);
  }
  const w = world({ level: 82, at: E('forge-yard') });
  const { m } = fighting(w, { chest: HEAVY, wrists: { t: GUARD } });
  w.ch.hits = Math.floor(pools(w.ch).hits / 3); // anything more is under a third
  const before = w.ch.hits;
  w.combat.fumbles = { range: () => 5, pct: () => false };
  w.game.bossMoves.hit(w.player, m, { pct: 100, lands: 'It lands on {you}.', answer: 'brace' }, null);
  assert.equal(w.ch.hits, before - 5);
  assert.ok(!w.player.fight.guardBent);
});

test('the bell: the first foe to reach you is set back one step, with something to shoot', () => {
  const arrive = (equipment, inventory = []) => {
    const w = world({ level: 92, at: E('forge-yard') });
    const { m } = fighting(w, equipment, 1);
    w.ch.inventory = inventory;
    w.seen.length = 0;
    w.combat.round(w.player);
    return { w, m, out: w.seen.join('\n') };
  };
  const BOW = { t: 'gear/t90-bow' };
  const { w, m, out } = arrive({ ranged: BOW, trinket2: { t: BELL } });
  assert.match(out, /The mare's bell rings, somewhere behind the boar-headed shield-maker\. It turns round to look, and has to come at you again/);
  assert.doesNotMatch(out, /closes to melee/);
  assert.equal(w.player.fight.foes.get(m), 1);
  w.seen.length = 0;
  w.combat.round(w.player);
  assert.match(w.seen.join('\n'), /closes to melee/, 'once a fight');
  // A bow or a loaded gun has to be equipped, not just carried.
  const POUCH = Object.values(w.game.inventory.templates).find((t) => t.kind === 'ammo').id;
  assert.match(arrive({ ranged: { t: 'gear/t90-pistol' }, trinket1: { t: BELL } }, [{ t: POUCH, n: 20 }]).out, /bell rings/);
  assert.doesNotMatch(arrive({ main: { t: 'gear/t90-sword' }, trinket1: { t: BELL } }, [BOW]).out, /bell rings/);
  assert.doesNotMatch(arrive({ ranged: BOW }, [{ t: BELL }]).out, /bell rings/, 'the bell too');
  // Nothing to shoot with, or no bell.
  for (const eq of [{ main: { t: 'gear/t90-sword' }, trinket1: { t: BELL } }, { ranged: BOW }, { ranged: { t: 'gear/t90-pistol' }, trinket1: { t: BELL } }]) {
    assert.doesNotMatch(arrive(eq).out, /bell rings/);
  }
});

test('both can be worn by any class, and say what they do', () => {
  const w = world({ level: 92, at: D('doorway'), items: [GUARD, BELL] });
  w.ch.className = 'mage';
  w.say('wear arm guard'); w.say('wear bell');
  assert.equal(w.ch.equipment.wrists.t, GUARD);
  assert.equal(w.ch.equipment.trinket1.t, BELL);
  const T = w.game.inventory.templates;
  assert.deepEqual([T[GUARD].bonus, T[GUARD].level, T[GUARD].unique], [{ hea: 7 }, 80, true]);
  assert.deepEqual([T[BELL].bonus, T[BELL].level, T[BELL].unique], [{ hea: 8 }, 90, true]);
  assert.match(w.say('examine bell'), /turns one foe round/);
  assert.match(w.say('examine arm guard'), /one bad\s+blow/);
  assert.match(w.say('help fighting'), /works once a fight, all by itself/);
});
