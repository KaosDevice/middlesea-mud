// The lighthouse, piece 1 (approved 4 December 2026, design/lighthouse-
// draft.md; notes 6.5, "The lighthouse adventures"): the door at level 16,
// the claim by everyone 16+ on the Headland, the 30-minute clock with a
// warning at 28 and the reset (fights finish first; players, items and
// corpses put out), and adventure 1, the scaled ones' expedition.
// server/lighthouse.js; the clock is the game's own: game.tick(seconds).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { STAY, WARN } = require('../server/lighthouse');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const F = (id) => `fallen-coast/${id}`;
const HEAD = F('lighthouse-headland');
const GROUND = F('lighthouse-ground');
const INSIDE = ['lighthouse-ground', 'lighthouse-middle', 'lamp-room', 'lighthouse-cellar'].map(F);
const BARRED = 'The door is barricaded from the inside.';
// Nobody hits anybody: fights run on, but nobody dies.
const NOBODY_HITS = { pct: () => false, range: (lo) => lo };

function join(made, login, name, { room = HEAD, level = 16, gm = false } = {}) {
  const acc = made.accounts.register(login, 'secret1');
  if (gm) acc.gm = true;
  made.accounts.createCharacter(acc, name);
  made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = room;
  ch.zone = { started: true, done: true };
  ch.level = level;
  const seen = [];
  const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  seen.length = 0;
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  return { acc, player, ch, seen, say, heard: () => seen.join('\n') };
}

// The Fallen Coast's patrols are taken away, so only the lighthouse's own
// monsters are about. tower: the lighthouse's dice (default: the lowest of
// each, so floors are a crawler and a spear-bearer at level 16).
function world({ tower } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: NOBODY_HITS, ...(tower ? { tower } : {}) });
  for (const m of [...made.game.combat.monsters]) if (m.room.startsWith('fallen-coast/')) made.game.combat.monsters.delete(m);
  const w = { ...made };
  w.join = (login, name, opts) => join(made, login, name, opts);
  w.to = (seconds) => { while (made.game.combat.now < seconds) made.game.tick(1); };
  w.inside = () => [...made.game.combat.monsters].filter((m) => INSIDE.includes(m.room));
  w.clear = () => { for (const m of w.inside()) made.game.combat.monsters.delete(m); for (const p of made.game.players.values()) made.game.combat.disengage(p); };
  return w;
}

test('the area: a shut door on the Headland at level 16, the adventures behind it with four rooms\' texts', () => {
  const w = world();
  const head = w.game.rooms[HEAD];
  assert.match(head.description, /Its iron-bound door is shut\.$/);
  assert.equal(head.door.dir, 'in');
  assert.equal(head.door.level, 16);
  assert.deepEqual(head.door.adventures.map((a) => a.id), ['overrun', 'cast-outs', 'slimes', 'drowned']);
  for (const a of head.door.adventures) assert.deepEqual(Object.keys(a.texts).sort(), [...INSIDE].sort());
  assert.deepEqual([...w.game.lighthouse.behind(HEAD)].sort(), [...INSIDE].sort());
  const t = (id) => w.game.combat.templates[F(id)];
  assert.deepEqual([t('expedition-leader').name, t('expedition-leader').level, t('expedition-leader').kind], ['the scaled expedition leader', 17, 'named']);
  assert.deepEqual([t('scaled-guard').level, t('scaled-guard').kind, t('scaled-guard').flags], [16, 'ordinary', ['aggressive']]);
  assert.deepEqual([t('scaled-ritualist').level, t('scaled-ritualist').kind, t('scaled-ritualist').attacks, t('scaled-ritualist').slows], [16, 'named', 'spirit', true]);
  assert.ok(!w.game.combat.slots.some((s) => s.template.startsWith('fallen-coast/') && /expedition|ritualist|guard/.test(s.template)), 'none of them spawns on its own');
});

test('under 16: barricaded, any time; "look door" shows it wedged shut', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana', { level: 15 });
  assert.equal(ana.say('enter'), BARRED);
  assert.equal(ana.ch.room, HEAD);
  assert.match(ana.say('look door'), /someone has wedged it shut from the other side\./);
  assert.match(ana.say('examine door'), /wedged it shut/);
  const bo = w.join('Bora', 'Bora');
  bo.say('enter'); // Bora claims it
  assert.equal(ana.say('enter'), BARRED);
});

test('the claim: everyone 16+ on the Headland goes in together; the rest see the door slam', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  const bo = w.join('Bora', 'Bora', { level: 20 });
  const cy = w.join('Cyril', 'Cyril', { level: 12 });
  ana.seen.length = 0; bo.seen.length = 0; cy.seen.length = 0;
  ana.say('enter');
  assert.match(ana.heard(), /^You put your shoulder to the door and it gives\. The others go in with you\./);
  assert.match(bo.heard(), /Ana forces the door, and you follow them inside\./);
  assert.match(cy.heard(), /^Ana forces the door and goes inside, but it slams shut behind them\.$/);
  assert.equal(ana.ch.room, GROUND);
  assert.equal(bo.ch.room, GROUND);
  assert.equal(cy.ch.room, HEAD);
  assert.deepEqual(w.game.lighthouse.where().map((c) => [c.door, c.adventure, c.names.sort()]), [[HEAD, 'overrun', ['ana', 'bora']]]);
});

test('alone: no "others" in the line', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  assert.match(ana.say('enter'), /^You put your shoulder to the door and it gives\.\n/);
});

test('a late arrival 16+ gets the same barricade line; the claimers go out and back in', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  ana.say('enter');
  w.clear();
  const dee = w.join('Deva', 'Deva', { level: 25 });
  assert.equal(dee.say('enter'), BARRED);
  assert.equal(dee.ch.room, HEAD);
  ana.say('exit');
  assert.equal(ana.ch.room, HEAD);
  ana.say('enter');
  assert.equal(ana.ch.room, GROUND, 'on the claim: in and out as normal');
  assert.match(dee.say('look door'), /claw marks/, 'the door gives a clue to what is inside');
});

test('adventure 1: the ransacked rooms, two scaled ones a floor at 16-18, the leader above, the guard and the ritualist below', () => {
  // Dice that pick adventure 1, then the last of everything: two scaled
  // raiders a floor, level 18.
  let roll = true;
  const w = world({ tower: { pct: () => true, range: (lo, hi) => { if (roll) { roll = false; return lo; } return hi; } } });
  const ana = w.join('Ana', 'Ana');
  ana.say('enter');
  assert.match(ana.heard(), /A round stone room, torn apart\./);
  const at = (id) => w.game.combat.monstersIn(F(id));
  for (const floor of ['lighthouse-ground', 'lighthouse-middle']) {
    const ms = at(floor);
    assert.equal(ms.length, 2, floor);
    for (const m of ms) assert.equal(m.level, 18);
    assert.ok(ms.filter((m) => m.flags.includes('aggressive')).length <= 1, 'at most one that attacks on sight');
  }
  assert.deepEqual(at('lamp-room').map((m) => [m.name, m.level, m.kind]), [['the scaled expedition leader', 17, 'named']]);
  assert.deepEqual(at('lighthouse-cellar').map((m) => [m.name, m.level, m.kind]), [['a scaled guard', 16, 'ordinary'], ['the scaled ritualist', 16, 'named']]);
  w.clear();
  ana.say('up');
  assert.match(ana.heard(), /The stores are scattered across the floor/);
  ana.say('up');
  assert.match(ana.heard(), /a crude standard of driftwood and bone/);
});

test('the lowest dice: a clawed one and an armed one a floor, at level 16; the clawed one jumps the first in', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  ana.say('enter');
  const names = (id) => w.game.combat.monstersIn(F(id)).map((m) => `${m.name} ${m.level}`);
  assert.deepEqual(names('lighthouse-ground'), ['a scaled crawler 16', 'a scaled spear-bearer 16']);
  assert.deepEqual(names('lighthouse-middle'), ['a scaled crawler 16', 'a scaled spear-bearer 16']);
  assert.match(ana.heard(), /A scaled crawler attacks you!/);
});

test('the warning at 28 minutes, to those inside only', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  const bo = w.join('Bora', 'Bora');
  ana.say('enter');
  w.clear();
  bo.say('exit');
  const start = w.game.lighthouse.claims.get(HEAD).at;
  w.to(start + WARN - 1);
  ana.seen.length = 0; bo.seen.length = 0;
  w.to(start + WARN);
  assert.match(ana.heard(), /Somewhere below, the stones groan\. The tower won't stand much longer\./);
  assert.doesNotMatch(bo.heard(), /stones groan/);
});

test('the reset at 30 minutes waits for a fight, then puts everyone and everything out, and the tower is as built', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  ana.say('enter'); // the crawler jumps Ana: a fight that never ends (nobody hits)
  const start = w.game.lighthouse.claims.get(HEAD).at;
  // Something dropped, a monster's corpse and a player's corpse, inside.
  w.game.inventory.floor.set(F('lighthouse-middle'), [{ t: 'fallen-coast/scaled-hide' }]);
  w.game.combat.corpses.set(F('lamp-room'), [{ name: 'the corpse of a scaled raider', rotAt: start + 9999, coins: 5, items: [] }]);
  const bo = w.join('Bora', 'Bora', { room: F('lighthouse-cellar') }); // Bora logged in inside: not on the claim, so outside
  assert.equal(bo.ch.room, HEAD);
  bo.ch.corpses = [{ name: 'the corpse of Bora', room: F('lighthouse-cellar'), coins: 3, items: [], diedAt: new Date().toISOString() }];
  w.game.death.owners.set('bora', { account: bo.acc, character: bo.ch });

  w.to(start + STAY + 30);
  assert.ok(w.game.combat.inFight(ana.player), 'still fighting');
  assert.equal(ana.ch.room, GROUND, 'the reset waits for the fight');
  assert.equal(w.game.lighthouse.claims.size, 1);
  for (const p of w.game.players.values()) w.game.combat.disengage(p);
  ana.seen.length = 0;
  w.game.tick(1);
  assert.match(ana.heard(), /^The tower shudders\. Dust pours from the ceiling, and you stumble out onto the headland as the door slams behind you\./);
  assert.equal(ana.ch.room, HEAD);
  assert.equal(w.game.lighthouse.claims.size, 0);
  assert.deepEqual(w.inside(), [], 'the monsters are gone');
  assert.deepEqual(w.game.inventory.floor.get(HEAD).map((i) => i.t), ['fallen-coast/scaled-hide']);
  assert.deepEqual(w.game.combat.corpses.get(HEAD).map((c) => c.name), ['the corpse of a scaled raider']);
  assert.equal(bo.ch.corpses[0].room, HEAD);
  for (const id of INSIDE) {
    assert.ok(!w.game.inventory.floor.has(id) && !w.game.combat.corpses.has(id), `nothing left in ${id}`);
  }
  assert.match(ana.say('look door'), /wedged it shut/);
  // Anyone 16+ can claim it again, and rolls afresh.
  bo.say('enter');
  assert.equal(bo.ch.room, GROUND);
  assert.equal(w.game.lighthouse.claims.get(HEAD).names.has('bora'), true);
});

test('the rooms read as built once it resets', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  ana.say('enter');
  w.clear();
  const start = w.game.lighthouse.claims.get(HEAD).at;
  w.to(start + STAY);
  assert.equal(ana.ch.room, HEAD);
  w.game.lighthouse.start(HEAD, ['Ana'], false); // the door open, nothing inside
  assert.match(ana.say('enter'), /A round stone room with a cold hearth/);
});

test('nothing from inside follows anyone out, and nobody flees in through the door without the claim', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  ana.say('enter');
  const crawler = w.game.combat.monstersIn(GROUND).find((m) => m.flags.includes('hunter'));
  assert.ok(w.game.combat.inFight(ana.player));
  // Fleeing always works and every hunter would follow: these dice.
  w.game.combat.rng = { pct: () => true, range: (lo) => lo };
  for (const m of w.game.combat.monstersIn(GROUND)) if (m !== crawler) w.game.combat.monsters.delete(m);
  ana.say('flee'); // ground floor ways: out, up, down; the first is "out"
  assert.equal(ana.ch.room, HEAD);
  assert.equal(crawler.room, GROUND, 'it stays inside');
  assert.ok(!w.game.combat.inFight(ana.player));

  const cy = w.join('Cyril', 'Cyril', { level: 20 });
  const raider = w.game.combat.spawn(F('scaled-raider'), HEAD);
  w.game.combat.engage(cy.player, raider, 0);
  cy.say('flee'); // the Headland's ways: east and in; in is barred to Cyril
  assert.equal(cy.ch.room, F('scrub-heath'), 'not through the door: not on the claim');
});

test('sneaking: only the claim slips through; forcing the door takes "enter"', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  ana.ch.skills = ['hide'];
  ana.player.hidden = true;
  assert.equal(ana.say('sneak in'), 'The door is wedged shut. Force it open: type "enter".');
  const low = w.join('Lorn', 'Lorn', { level: 10 });
  low.ch.skills = ['hide'];
  low.player.hidden = true;
  assert.equal(low.say('sneak in'), BARRED);
});

test('GMs always get in; an invisible GM claims nothing', () => {
  const w = world();
  const gm = w.join('Gamma', 'Gamma', { level: 5, gm: true });
  gm.say('gm invis');
  gm.say('enter');
  assert.equal(gm.ch.room, GROUND);
  assert.equal(w.game.lighthouse.claims.size, 0, 'invisible: no claim');
  assert.deepEqual(w.inside(), []);
  gm.say('exit');
  const ana = w.join('Ana', 'Ana');
  ana.say('enter');
  w.clear();
  gm.say('gm invis'); // visible again, level 5, not on the claim
  gm.say('enter');
  assert.equal(gm.ch.room, GROUND, 'GMs always get in');
  assert.ok(!w.game.lighthouse.claims.get(HEAD).names.has('gamma'));
});

test('a restart ends any claim: someone saved inside wakes on the Headland', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana', { room: F('lamp-room') });
  assert.equal(ana.ch.room, HEAD);
  assert.equal(w.game.lighthouse.claims.size, 0);
});

// ---------- Half B: the cellar's order, the bosses' lines and loot, the help ----------

// Put Ana straight into a room of the claimed tower, with nothing else about.
function inside(w, room) {
  const ana = w.join('Ana', 'Ana');
  ana.say('enter');
  for (const m of w.inside()) if (m.room === GROUND) w.game.combat.monsters.delete(m);
  for (const p of w.game.players.values()) w.game.combat.disengage(p);
  ana.ch.room = F(room);
  ana.seen.length = 0;
  return ana;
}

test('the cellar: the guard attacks, the ritualist can\'t be reached past it, then joins once it is down', () => {
  const w = world();
  const ana = inside(w, 'lighthouse-ground');
  ana.say('down');
  assert.match(ana.heard(), /A scaled guard attacks you!/);
  const [guard, ritualist] = w.game.combat.monstersIn(F('lighthouse-cellar'));
  assert.ok(!ritualist.target, 'the ritualist keeps to its chant');
  assert.equal(ana.say('kill ritualist'), 'The scaled guard stands between you and the scaled ritualist.');
  assert.ok(!w.game.combat.inFight(ana.player) || !ana.player.fight.foes.has(ritualist));
  ana.seen.length = 0;
  w.game.combat.gmKill(ana.player, guard);
  assert.match(ana.heard(), /The ritualist's chant breaks off\. It turns from the stone, dripping, and comes for you\./);
  assert.match(ana.heard(), /The scaled ritualist attacks you!/);
  assert.equal(ritualist.target, ana.player);
  assert.ok(ritualist.flags.includes('aggressive'));
});

test('the leader looks up from its charts when you come in, and waits', () => {
  const w = world();
  const ana = inside(w, 'lighthouse-middle');
  for (const m of w.inside()) if (m.room === F('lighthouse-middle')) w.game.combat.monsters.delete(m);
  ana.say('up');
  assert.match(ana.heard(), /The expedition leader turns from its charts and lifts its trident\./);
  assert.ok(!w.game.combat.inFight(ana.player));
});

test('the bosses always drop a mastercrafted item of their tier and their trophy; 5% a rare item', () => {
  const drops = (pct) => {
    const w = world();
    const ana = inside(w, 'lamp-room');
    w.game.combat.rng = { pct, range: (lo) => lo };
    const [leader] = w.game.combat.monstersIn(F('lamp-room'));
    w.game.combat.gmKill(ana.player, leader);
    const [corpse] = w.game.combat.corpses.get(F('lamp-room'));
    return corpse.items;
  };
  // Dice that pass only sure things: the hide and the mastercrafted item.
  const sure = drops((c) => c >= 100);
  assert.equal(sure.length, 2);
  assert.equal(sure[0].t, 'fallen-coast/scaled-hide');
  assert.equal(sure[1].q, 'mastercrafted');
  assert.match(sure[1].t, /^gear\/t15-/);
  // Dice that pass 5%: the trident as well.
  assert.ok(drops((c) => c >= 5).some((i) => i.t === 'fallen-coast/coral-trident'));
  const t = (id) => {
    const w = world();
    return w.game.inventory.templates[`fallen-coast/${id}`];
  };
  const trident = t('coral-trident');
  assert.deepEqual([trident.name, trident.weapon, trident.level, trident.quality, trident.effect], ['the black coral trident', 'spear', 20, 'rare', 'frost']);
  const necklace = t('tooth-necklace');
  assert.deepEqual([necklace.name, necklace.slot, necklace.level, necklace.quality, necklace.bonus], ['the ritualist\'s tooth necklace', 'neck', 20, 'rare', { wil: 2 }]);
  const tm = (id) => world().game.combat.templates[`fallen-coast/${id}`];
  assert.deepEqual(tm('scaled-ritualist').loot.map((l) => [l.item, l.chance]), [['fallen-coast/bone-fetish', 100], ['fallen-coast/tooth-necklace', 5]]);
  assert.deepEqual(tm('scaled-guard').loot.map((l) => [l.item, l.chance]), [['fallen-coast/bone-fetish', 50]]);
  assert.ok(tm('scaled-ritualist').sureMastercrafted && !tm('scaled-guard').sureMastercrafted);
});

test('the Headland: its door hangs crooked while the expedition is inside, and is shut again after the reset', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  const cy = w.join('Cyril', 'Cyril', { level: 12 });
  assert.match(cy.say('look'), /Its iron-bound door is shut\./);
  ana.say('enter');
  w.clear();
  assert.match(cy.say('look'), /Its iron-bound door hangs crooked on one hinge\./);
  w.to(w.game.lighthouse.claims.get(HEAD).at + STAY);
  assert.match(cy.say('look'), /Its iron-bound door is shut\./);
});

test('"help travel" says the lighthouse is barred under level 16 and changes every time', () => {
  const w = world();
  const ana = w.join('Ana', 'Ana');
  assert.match(ana.say('help travel'), /The lighthouse on its headland is barred to anyone under level 16, and what's inside changes every time\./);
});
