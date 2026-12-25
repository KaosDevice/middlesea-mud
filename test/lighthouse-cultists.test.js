// The lighthouse, adventure 2: the cast-outs, and the walk home (approved 23
// December 2026, design/archive/lighthouse-cultists-draft.md): the tower, somebody to
// free once Aslak is down (server/escort.js), how they walk, wait and are
// hurt, the pay at the West Gate, and every way it ends.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { loadWorld } = require('../server/areas');
const { TRADES, HITS, WAIT, PAY, GATE } = require('../server/escort');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const F = (id) => `fallen-coast/${id}`;
const HEAD = F('lighthouse-headland');
const GROUND = F('lighthouse-ground');
const CELLAR = F('lighthouse-cellar');
const NOBODY_HITS = { pct: () => false, range: (lo) => lo };
const HOME = ['up', 'out', 'east', 'east', 'down', 'east', 'up', 'northeast', 'east', 'east', 'east', 'east', 'east']; // from the cellar

// Dice that say what they're told, then the lowest.
function scripted() {
  const s = { pcts: [], ranges: [], all: false };
  return Object.assign(s, {
    pct: () => (s.pcts.length ? s.pcts.shift() : s.all),
    range: (lo) => (s.ranges.length ? s.ranges.shift() : lo),
  });
}

function world() {
  const tower = scripted();
  const captives = scripted();
  const rng = { ...NOBODY_HITS };
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng, tower, captives });
  const { game } = made;
  for (const m of [...game.combat.monsters]) if (/^(fallen-coast|west-road)\//.test(m.room)) game.combat.monsters.delete(m);
  const w = { ...made, tower, captives, rng };
  w.join = (name, { room = HEAD, level = 20, cls = null, god = null, skills = [], ancestry = 'dwarf' } = {}) => {
    const acc = made.accounts.register(name, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry, spend: { ...EVEN } });
    const ch = acc.characters[0];
    Object.assign(ch, { room, level, className: cls, god, skills, zone: { started: true, done: true } });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    Object.assign(ch, { hits: 60, stamina: 60, power: 60 });
    game.command(player, 'prompt off');
    seen.length = 0;
    const say = (cmd) => { seen.length = 0; game.command(player, cmd); return seen.join('\n'); };
    return { acc, player, ch, seen, say, heard: () => seen.join('\n') };
  };
  w.clear = () => {
    for (const p of game.players.values()) game.combat.disengage(p);
    for (const m of [...game.combat.monsters]) if (m.tower) game.combat.monsters.delete(m);
  };
  // In, Aslak and the rest gone, and everybody down in the cellar with Hynek the carter.
  w.freed = (a, ...rest) => {
    tower.ranges = [1];
    a.say('enter');
    w.clear();
    for (const p of [a, ...rest]) p.say('down');
    a.say('free hynek');
    return game.escort.all[0];
  };
  w.foe = (a, id = F('scaled-raider')) => {
    const m = game.combat.spawn(id, a.ch.room);
    a.say(`kill ${m.keywords ? m.keywords[0] : 'raider'}`);
    if (!a.player.fight) game.combat.engage(a.player, m, 0);
    a.player.fight.foes.set(m, 0);
    return m;
  };
  return w;
}

test('the tower: the cast-outs, two bosses that fit the fight, and somebody in the cellar', () => {
  const w = world();
  const a = w.game.rooms[HEAD].door.adventures.find((x) => x.id === 'cast-outs');
  assert.equal(a.captive, CELLAR);
  assert.equal(Object.keys(a.texts).length, 4);
  const t = (id) => w.game.combat.templates[F(id)];
  for (const [id, trophy, prize] of [['hetman-jorunn', 'jorunns-arm-ring', 'jorunns-cloak'], ['aslak', 'aslaks-ladle', 'aslaks-knife']]) {
    assert.deepEqual([t(id).level, t(id).kind, t(id).sureMastercrafted], [17, 'named', true]);
    assert.ok(t(id).fits && t(id).shuts && t(id).dies);
    assert.deepEqual(t(id).loot, [{ item: F(trophy), chance: 100 }, { item: F(prize), chance: 5 }]);
  }
  assert.ok(!w.game.combat.slots.some((s) => /cast-out|sled-dog|jorunn|aslak/.test(s.template)), 'none of them spawns on its own');
});

test('the area checker: a captive has to be in a room behind the door', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-areas-'));
  const areas = path.join(__dirname, '..', 'areas');
  for (const f of fs.readdirSync(areas)) fs.copyFileSync(path.join(areas, f), path.join(dir, f));
  const file = path.join(dir, 'fallen-coast.txt');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('captive: lighthouse-cellar', 'captive: wind-top'));
  assert.ok(loadWorld(dir).errors.some((e) => /the captive in "wind-top" isn't a room behind the door/.test(e.msg)));
});

test('claiming it: the door and rooms change, Aslak is alone, and he stands in the way', () => {
  const w = world();
  const ana = w.join('Ana');
  w.tower.ranges = [1];
  ana.say('enter');
  assert.equal(w.game.lighthouse.where()[0].adventure, 'cast-outs');
  assert.match(w.game.lighthouse.text(HEAD), /Its iron-bound door is ajar, and smoke leaks/);
  const cellar = w.game.combat.monstersIn(CELLAR);
  assert.deepEqual(cellar.map((m) => m.name), ['Aslak']);
  for (const m of [...w.game.combat.monsters]) if (m.room === GROUND) w.game.combat.monsters.delete(m);
  w.game.combat.disengage(ana.player);
  const seen = ana.say('down');
  assert.match(seen, /"Mind the buckets," says Aslak\./);
  assert.match(seen, /Hynek, a carter, is strapped to the flat stone\.$/m);
  assert.equal(ana.say('talk hynek'), '"Him first," Hynek whispers. "Then the buckles."');
  assert.equal(ana.say('free hynek'), 'Aslak is between you and the stone.');
  w.clear();
  assert.match(ana.say('look'), /strapped to the flat stone\. \(Type "free hynek"\.\)/);
  assert.match(ana.say('untie carter'), /^You undo the straps\. "They were very good about the wheel,"/);
  assert.match(ana.say('look'), /Hynek, a carter, is with you\./);
  assert.match(ana.say('look hynek'), /axle grease on both hands.*\(60 of 60 Hits\)/s);
  assert.match(ana.say('journal'), /^Your journal:\n {2}Taking Hynek home \(a carter, 60 of 60 Hits, with you\)/);
  assert.equal(ana.say('free hynek'), 'Hynek is free already.');
});

test('the buckles need a light, and one of the four trades is rolled, with a name nobody here has', () => {
  const w = world();
  const ana = w.join('Ana', { ancestry: 'halfling' });
  w.tower.ranges = [1];
  ana.say('enter');
  w.clear();
  assert.match(ana.say('down'), /You hear someone breathing nearby\./);
  assert.match(ana.say('free hynek'), /too dark to see the buckles/);
  for (const [i, t] of TRADES.entries()) {
    w.captives.ranges = [i, 0];
    const c = w.game.escort.start(HEAD, CELLAR, new Set());
    assert.equal(c.trade.id, t.id);
    assert.ok(t.names.includes(c.name));
  }
  assert.equal(new Set(w.game.escort.all.map((c) => c.name)).size, 5, 'all different');
});

test('home: they walk when you walk, all the way, and everybody there from the claim is paid', () => {
  const w = world();
  const ana = w.join('Ana');
  const bo = w.join('Bora');
  const cy = w.join('Cyril', { room: GATE });
  const c = w.freed(ana, bo);
  bo.ch.xp = 0; ana.ch.xp = 0; cy.ch.xp = 0;
  const coins = [ana, bo, cy].map((p) => p.ch.coins || 0);
  for (const dir of HOME) { ana.say(dir); bo.say(dir); assert.equal(c.room, ana.ch.room, dir); }
  assert.equal(ana.ch.room, GATE);
  for (const p of [ana, bo, cy]) p.seen.length = 0;
  w.game.tick(1);
  assert.match(ana.heard(), /The horse came back on its own/);
  assert.match(cy.heard(), /"It's eaten everything\."$/);
  assert.deepEqual([ana, bo, cy].map((p, i) => (p.ch.coins || 0) - coins[i]), [PAY.coins, PAY.coins, 0]);
  assert.deepEqual([ana, bo, cy].map((p) => p.ch.xp), [PAY.xp, PAY.xp, 0]);
  assert.equal(w.game.escort.all.length, 0);
});

test('the reset: somebody still tied up goes with the tower; somebody freed is put outside with you', () => {
  const w = world();
  const ana = w.join('Ana');
  w.tower.ranges = [1];
  ana.say('enter');
  w.clear();
  w.game.lighthouse.reset(HEAD);
  assert.equal(w.game.escort.all.length, 0);
  const c = w.freed(ana);
  w.game.lighthouse.reset(HEAD);
  assert.equal(ana.ch.room, HEAD);
  assert.deepEqual([c.room, c.with], [HEAD, 'ana']);
  // And one told to wait inside.
  ana.say('stay');
  w.tower.ranges = [1];
  c.room = CELLAR; // as if left down there
  w.game.lighthouse.claims.set(HEAD, { adventure: null, names: new Set(['ana']), at: 0 });
  w.game.lighthouse.reset(HEAD);
  assert.equal(c.room, HEAD);
});

test('stay and come: ten minutes, nothing touches them, and then they go alone', () => {
  const w = world();
  const ana = w.join('Ana');
  const zed = w.join('Zed', { room: HEAD, level: 10 });
  const c = w.freed(ana);
  ana.say('up'); ana.say('out');
  assert.match(ana.say('stay'), /^Hynek finds a place out of sight and sits down\./);
  assert.match(zed.say('come hynek'), /doesn't know you/);
  ana.say('east');
  assert.equal(c.room, HEAD);
  assert.match(ana.say('journal'), /waiting at The Lighthouse Headland/);
  w.captives.all = true;
  w.foe(ana);
  assert.equal(w.game.escort.beside(ana.player), null);
  w.clear(); w.captives.all = false;
  for (const m of [...w.game.combat.monsters]) if (m.room === ana.ch.room) w.game.combat.monsters.delete(m);
  ana.say('west');
  assert.match(ana.say('look'), /is waiting here\. \(Type "come hynek"\.\)/);
  assert.equal(ana.say('come'), 'Hynek gets up and comes with you.');
  ana.say('stay hynek');
  w.game.tick(WAIT - 1);
  assert.equal(w.game.escort.all.length, 1);
  ana.seen.length = 0;
  w.game.tick(1);
  assert.match(ana.heard(), /Hynek has got tired of waiting, and has set off for the city alone\./);
  assert.equal(w.game.escort.all.length, 0);
});

test('where they won\'t go: past the gate\'s road, on a journey, or sneaking', () => {
  const w = world();
  const ana = w.join('Ana', { cls: 'rogue', skills: ['hide'] });
  const c = w.freed(ana);
  assert.ok(['west-road/wolf-hollow', 'west-road/watchtower', F('scree-run'), GROUND, GATE].every((r) => w.game.escort.goes(r)));
  assert.ok(['west-road/serpent-vault', 'west-square/west-square', 'near-tundra/tundra-edge', 'proving-ground/yard'].every((r) => !w.game.escort.goes(r)));
  c.room = ana.ch.room = 'west-road/watchtower';
  assert.match(ana.say('travel tundra'), /Hynek won't go that way, and stays behind\./);
  assert.deepEqual([c.room, c.with], ['west-road/watchtower', null]);
  c.room = ana.ch.room = 'west-road/waystation';
  ana.say('come');
  ana.player.hidden = true;
  w.rng.pct = () => true;
  assert.match(ana.say('sneak east'), /Hynek can't creep like that, and stays behind\./);
  assert.equal(c.room, 'west-road/waystation');
});

test('a fight: some blows go at them, they run when you run, and they heal afterwards', () => {
  const w = world();
  const ana = w.join('Ana');
  const c = w.freed(ana);
  ana.say('up'); ana.say('out'); ana.say('east');
  const m = w.foe(ana);
  const hits = ana.ch.hits;
  w.captives.pcts = [true, true]; w.captives.ranges = [10];
  ana.seen.length = 0;
  w.game.combat.monsterAttacks(m, ana.player);
  assert.match(ana.heard(), /hits Hynek! \(50 of 60 Hits left\.\)/);
  assert.deepEqual([c.hits, ana.ch.hits], [50, hits]);
  w.captives.pcts = [true, false];
  w.game.combat.monsterAttacks(m, ana.player);
  assert.match(ana.heard(), /goes for Hynek, and misses\./);
  w.captives.pcts = [false];
  w.game.combat.monsterAttacks(m, ana.player);
  assert.match(ana.heard(), /misses you\./);
  w.game.escort.tick(80);
  assert.equal(c.hits, 50, 'no healing in a fight');
  w.rng.pct = () => true;
  ana.say('flee');
  assert.equal(c.room, ana.ch.room);
  assert.equal(c.with, 'ana');
  w.game.combat.disengage(ana.player);
  w.game.escort.tick(80);
  assert.equal(c.hits, 60);
});

test('killed: no pay, and Vorta has heard about it, once', () => {
  const w = world();
  const ana = w.join('Ana');
  const c = w.freed(ana);
  ana.say('up'); ana.say('out');
  const m = w.foe(ana);
  c.hits = 5;
  w.captives.pcts = [true, true]; w.captives.ranges = [10];
  ana.seen.length = 0;
  w.game.combat.monsterAttacks(m, ana.player);
  assert.match(ana.heard(), /Hynek is dead\./);
  assert.equal(w.game.escort.all.length, 0);
  w.game.combat.disengage(ana.player);
  ana.ch.room = GATE;
  assert.match(ana.say('talk vorta'), /^Captain Vorta has heard about Hynek\. "I'll tell the family,"/);
  assert.doesNotMatch(ana.say('talk vorta'), /has heard/);
});

test('you die: somebody else on the claim takes over, and with nobody there it\'s over', () => {
  const w = world();
  const ana = w.join('Ana');
  const bo = w.join('Bora');
  const c = w.freed(ana, bo);
  ana.say('up'); bo.say('up');
  bo.seen.length = 0;
  w.game.death.dies(ana.player, { name: 'a scaled raider' });
  assert.match(bo.heard(), /Ana is down\. Hynek is with you now\./);
  assert.equal(c.with, 'bora');
  // Told to wait somewhere else first: it's still over (the user's pick, "You die").
  bo.say('out');
  bo.say('stay');
  bo.say('east');
  bo.seen.length = 0;
  w.game.death.dies(bo.player, { name: 'a scaled raider' });
  assert.match(bo.heard(), /Hynek hears you fall, runs for the road, and gets home without you\./);
  assert.equal(w.game.escort.all.length, 0);
});

test('you log out: they wait ten minutes where they are, and you can carry on', () => {
  const w = world();
  const ana = w.join('Ana');
  const c = w.freed(ana);
  ana.say('up'); ana.say('out');
  ana.say('quit');
  assert.deepEqual([c.room, c.with], [HEAD, null]);
  w.game.tick(WAIT - 5);
  const seen = [];
  const back = w.game.enter(ana.acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  w.game.command(back, 'come hynek');
  assert.equal(c.with, 'ana');
  w.game.tick(WAIT * 2);
  assert.equal(w.game.escort.all.length, 1, 'no time limit on the walk');
});

test('Mend heals them, at once out of a fight and on your turn in one', () => {
  const w = world();
  const ana = w.join('Ana', { cls: 'priest', god: 'ilomadar', skills: ['mend'] });
  const c = w.freed(ana);
  assert.equal(ana.say('cast mend hynek'), 'Hynek isn\'t hurt.');
  c.hits = 30;
  assert.match(ana.say('cast mend hynek'), /Your Mend heals Hynek for \d+ Hits?\./);
  assert.ok(c.hits > 30);
  const before = c.hits;
  ana.say('up'); ana.say('out');
  w.foe(ana);
  assert.match(ana.say('cast mend hynek'), /You prepare to cast Mend on Hynek\./);
  for (let i = 0; i < 12; i++) w.game.tick(1);
  assert.ok(c.hits > before);
});

test('Guard takes half of each blow, and Challenge keeps your foes off them', () => {
  const w = world();
  const ana = w.join('Ana', { level: 50, cls: 'warrior', skills: ['guard', 'challenge'] });
  const c = w.freed(ana);
  ana.say('up'); ana.say('out');
  const m = w.foe(ana);
  assert.match(ana.say('guard hynek'), /^You step in front of Hynek\./);
  const hits = ana.ch.hits;
  w.captives.pcts = [true, true]; w.captives.ranges = [10];
  w.game.combat.monsterAttacks(m, ana.player);
  assert.deepEqual([c.hits, ana.ch.hits], [55, hits - 5]);
  assert.match(ana.say('challenge'), /leaves Hynek alone, and comes for you\./);
  w.captives.all = true;
  w.game.combat.monsterAttacks(m, ana.player);
  assert.equal(c.hits, 55);
  assert.ok(HITS === 60);
});

