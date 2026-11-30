// Build step 7, part 3, half B tests: hiding and sneaking. Only rogues and
// scouts hide; the chance is 40% + 3% per Dexterity point over 10 + level
// (5-95%), +15% with an ancestry bonus where it applies; attacking,
// speaking and walking normally give you away; monsters that attack on
// sight leave a hidden player alone; "sneak <direction>" rolls each step;
// the opening strike starts in melee with a hand weapon, at close with a
// bow or gun.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { CLASSES } = require('../server/class-data');
const { hideChance } = require('../server/stealth');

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

// A world with scripted dice; join() adds a level-5 character of a class.
function world() {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice });
  const acc = made.accounts.register('Tester', 'secret1');
  const join = (name, cls, room, { ancestry = 'dwarf', extra = {} } = {}) => {
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry, spend: { ...EVEN }, ...extra });
    const ch = made.accounts.findCharacter(acc, name);
    ch.room = room;
    ch.zone = { started: true, done: true };
    const seen = [];
    const player = made.game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    made.game.command(player, 'prompt off');
    made.game.setLevel(player, 5);
    if (cls) {
      Object.assign(player.character, {
        className: cls, caster: CLASSES[cls].caster,
        skills: made.game.classes.skillsFor(cls, null).filter((s) => s.level <= 5).map((s) => s.id),
      });
    }
    const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
    return { player, ch: player.character, say, seen, text: () => seen.join('\n') };
  };
  return { ...made, dice, join, combat: made.game.combat };
}

test('the hide chance: Dexterity, level and the ancestry bonuses', () => {
  const ch = (ancestry, dex, level = 5) => ({ ancestry, level, stats: { dex } });
  const room = (light, terrain) => ({ light, terrain });
  assert.equal(hideChance(ch('dwarf', 9), room('normal', 'city')), 40 - 3 + 5);
  assert.equal(hideChance(ch('dwarf', 16), room('normal', 'city')), 40 + 18 + 5);
  assert.equal(hideChance(ch('halfling', 16), room('sunlit', 'city')), 63 + 15, 'halflings anywhere');
  assert.equal(hideChance(ch('dusk-elf', 16), room('dim', 'indoors')), 78, 'dusk elves in dim rooms');
  assert.equal(hideChance(ch('dusk-elf', 16), room('sunlit', 'city')), 63, 'but not in sunlight');
  assert.equal(hideChance(ch('wood-elf', 16), room('normal', 'wild')), 78, 'wood elves in the wilds');
  assert.equal(hideChance(ch('wood-elf', 16), room('normal', 'city')), 63);
  assert.equal(hideChance(ch('dwarf', 30, 40), room('normal', 'city')), 95, 'never above 95');
  assert.equal(hideChance(ch('dwarf', 1, 1), room('normal', 'city')), 14);
});

test('only rogues and scouts hide; a failed try can be tried again', () => {
  const w = world();
  const war = w.join('Bor', 'warrior', 'west-square/west-square');
  assert.match(war.say('hide'), /You don't know how to hide\. \(Rogues and scouts learn it\.\)/);
  const r = w.join('Ana', 'rogue', 'west-square/west-square');
  w.dice.pcts.push(false);
  assert.match(r.say('hide'), /You can't find anywhere to hide\. \(You can try again\.\)/);
  assert.equal(r.player.hidden, undefined);
  w.dice.pcts.push(true);
  assert.match(r.say('hide'), /You slip into the shadows\. You are hidden\./);
  assert.equal(r.player.hidden, true);
  assert.match(r.say('hide'), /You are already hidden\./);
  assert.match(r.say('look'), /You are hidden\./);
  assert.doesNotMatch(war.say('look'), /Ana/, 'other players don\'t see you');
  const s = w.join('Cyr', 'scout', 'west-square/west-square');
  w.dice.pcts.push(true);
  assert.match(s.say('use hide'), /You are hidden\./, '"use hide" works too');
});

test('speaking and walking normally give you away', () => {
  const w = world();
  const r = w.join('Ana', 'rogue', 'west-square/west-square');
  r.player.hidden = true;
  assert.match(r.say('say psst'), /Speaking gives you away\. You are no longer hidden\./);
  assert.equal(r.player.hidden, false);
  r.player.hidden = true;
  assert.match(r.say('north'), /You step out of hiding\.[\s\S]*Trainers' Row/);
  assert.equal(r.player.hidden, false);
});

test('nobody sees what a hidden player does (except attacking)', () => {
  const w = world();
  const r = w.join('Ana', 'rogue', 'west-square/west-square');
  const here = w.join('Bor', null, 'west-square/west-square');
  r.ch.inventory = [{ t: 'common/dagger' }];
  r.player.hidden = true;
  here.seen.length = 0;
  assert.match(r.say('drop dagger'), /You drop/);
  assert.match(r.say('get dagger'), /You (pick up|get|take)/);
  assert.equal(here.text(), '', 'nobody saw the drop or the pick-up');
  assert.equal(r.player.hidden, true, 'still hidden');
  r.player.hidden = false;
  r.say('drop dagger');
  assert.match(here.text(), /Ana drops/, 'seen once out of hiding');
});

test('sneak: a roll each step; nobody sees you go or come, unless you stumble', () => {
  const w = world();
  const r = w.join('Ana', 'rogue', 'west-square/west-square');
  const here = w.join('Bor', null, 'west-square/west-square');
  const there = w.join('Cyr', null, 'west-square/trainers-row');
  assert.match(r.say('sneak north'), /You need to hide first\./);
  r.player.hidden = true;
  here.seen.length = 0; there.seen.length = 0;
  w.dice.pcts.push(true);
  const out = r.say('sneak north');
  assert.match(out, /You sneak north\.[\s\S]*Trainers' Row/);
  assert.equal(r.ch.room, 'west-square/trainers-row');
  assert.equal(r.player.hidden, true);
  assert.equal(here.text(), '', 'nobody saw you leave');
  assert.equal(there.text(), '', 'nobody saw you arrive');
  w.dice.pcts.push(false);
  assert.match(r.say('sneak south'), /You stumble on the way south and are seen\./);
  assert.equal(r.player.hidden, false);
  assert.match(here.text(), /Ana arrives from the north\./);
  assert.match(r.say('sneak sideways'), /"sideways" isn't a direction/);
});

test('monsters that attack on sight leave a hidden player alone', () => {
  const w = world();
  const r = w.join('Ana', 'rogue', 'proving-ground/yard');
  r.player.hidden = true;
  w.dice.pcts.push(true);
  r.say('sneak south');
  assert.equal(r.ch.room, 'proving-ground/bandit-camp');
  assert.equal(r.player.fight, undefined, 'the bandit didn\'t see you');
  w.combat.spawn('proving-ground/beastman', 'proving-ground/bandit-camp');
  assert.equal(r.player.fight, undefined, 'nor did a beastman appearing next to you');
  const s = w.join('Bor', 'rogue', 'proving-ground/yard');
  assert.match(s.say('south'), /attacks you!/, 'walking in seen: attacked');
});

test('the opening strike: in melee with a hand weapon, at close with a bow', () => {
  const w = world();
  const r = w.join('Ana', 'rogue', 'proving-ground/yard');
  const rat = w.combat.spawn('proving-ground/rat', 'proving-ground/yard');
  r.player.hidden = true;
  w.dice.pcts.push(true, false, false); w.dice.ranges.push(5);
  const out = r.say('kill rat');
  assert.match(out, /You strike at the mine rat from hiding!/);
  assert.equal(r.player.hidden, false);
  assert.equal(rat.hits, 0, 'club 5 doubled: the rat (10 Hits) dies');

  const s = w.join('Bor', 'scout', 'proving-ground/yard');
  s.ch.inventory.push({ t: 'common/bow' });
  s.say('wield bow');
  const rat2 = w.combat.spawn('proving-ground/rat', 'proving-ground/yard');
  s.player.hidden = true;
  w.dice.pcts.length = 0; w.dice.ranges.length = 0; // the rogue's rat died before its own roll
  w.dice.pcts.push(true, false); w.dice.ranges.push(3);
  const shot = s.say('kill rat');
  assert.match(shot, /You strike at the mine rat from hiding!/);
  assert.equal(rat2.hits, 10 - (3 - 1) * 2, 'bow 3, Dexterity 9 bonus -1, doubled');
  assert.match(shot, /The mine rat closes to melee with you\./, 'the fight started at close, not in melee');
});

test('in the grey zone, a plain "sneak" still solves tasks for everyone', () => {
  const w = world();
  const a = w.join('Ana', null, 'grey/yard-gate');
  assert.match(a.say('sneak'), /slip along the wall behind him/);
  assert.equal(a.ch.zone.tasks.sparring, 'sneak');
});
