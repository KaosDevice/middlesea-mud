// Build step 8, half A tests: the quest system. Quest givers ("talk"),
// "accept", "journal", "abandon"; steps (kill, bring, go, talk, and tasks
// solved the grey zone's ways); handing in and rewards; daily patrols
// that come back 24 real hours after hand-in; the Temple of Krakatal with
// Fire Master Harg, and Captain Vorta at the West Gate. The real quests
// come in half B, so these tests use practice quests in the GM proving
// ground.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { validate, DAILY_MS } = require('../server/quests');
const realScript = require('../server/quest-script');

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

// Practice people and quests in the proving ground.
const practice = () => ({
  people: {
    sarge: {
      name: 'Sergeant Pell', keywords: ['sarge', 'pell', 'sergeant'], room: 'proving-ground/yard',
      here: 'Sergeant Pell is here.', greet: 'Pell grunts.', nothing: '"Nothing today."',
    },
    clerk: {
      name: 'the clerk', keywords: ['clerk'], room: 'proving-ground/wolf-run',
      here: 'A clerk is here.', greet: 'The clerk nods.', nothing: '"Hm?"',
    },
  },
  quests: {
    rats: {
      giver: 'sarge', title: 'Rat Patrol', daily: true, level: 5,
      offer: '"Two rats in the pit. Kill them."', accept: '"Off you go."',
      steps: [{ type: 'kill', monster: 'proving-ground/rat', count: 2, journal: 'Kill 2 rats in the rat pit.' }],
      handIn: '"Good."', reward: { coins: 30, xp: 15 },
    },
    errand: {
      giver: 'sarge', title: 'The Errand', level: 6,
      offer: '"Take this word to the clerk, then find a draught, then deal with the bandit."', accept: '"Go."',
      steps: [
        { type: 'go', room: 'proving-ground/wolf-run', journal: 'Go to the wolf run.' },
        { type: 'talk', person: 'clerk', journal: 'Talk to the clerk.', done: 'The clerk takes the message.' },
        { type: 'bring', item: 'common/healing-draught', count: 1, journal: 'Find a healing draught.' },
        {
          type: 'task', room: 'proving-ground/bandit-camp', journal: 'Deal with the bandit.',
          hint: 'The bandit looks bored. You could fight, sneak by, talk, pray, or read the wanted poster.',
          fight: { monster: 'proving-ground/bandit' }, sneak: 'You slip past.', talk: 'You talk the bandit round.',
          pray: 'You pray; the bandit wanders off.', study: { read: ['poster'], text: 'You read the poster aloud.' },
        },
      ],
      handIn: '"Well done."', reward: { coins: 100, xp: 50, items: ['common/leather-cap'] },
    },
  },
});

function world({ clock = { t: Date.UTC(2026, 10, 25, 12) } } = {}) {
  const dice = scripted();
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: dice, clock: () => new Date(clock.t) });
  made.game.quests.setScript(practice());
  const acc = made.accounts.register('Tester', 'secret1');
  made.accounts.createCharacter(acc, 'Ana');
  made.accounts.finishCharacter(acc, 'Ana', { ancestry: 'dwarf', spend: { ...EVEN } });
  const ch = acc.characters[0];
  ch.room = 'proving-ground/yard';
  ch.zone = { started: true, done: true };
  ch.level = 6;
  const seen = [];
  const player = made.game.enter(acc, 'Ana', (t) => seen.push(plain(t)), () => {});
  made.game.command(player, 'prompt off');
  const say = (cmd) => { seen.length = 0; made.game.command(player, cmd); return seen.join('\n'); };
  const killOne = (template) => {
    const m = made.game.combat.monstersIn(ch.room).find((x) => x.template === template);
    made.game.combat.engage(player, m, 0);
    m.hits = 1;
    dice.pcts.push(true, false); dice.ranges.push(3);
    seen.length = 0;
    made.game.combat.playerAttacks(player, m);
    return seen.join('\n');
  };
  return { ...made, dice, clock, player, ch, say, seen, killOne };
}

test('the real quest data checks out against the world: Vorta at the West Gate, Harg in the new temple', () => {
  const w = world();
  const errors = validate(realScript, { rooms: w.game.rooms, monsters: w.game.combat.templates, items: w.game.inventory.templates });
  assert.deepEqual(errors, []);
  assert.equal(realScript.people.vorta.room, 'west-square/west-gate');
  assert.equal(realScript.people.harg.room, 'west-square/krakatal-temple');
  assert.equal(w.game.rooms['west-square/gate-lane'].exits.west, 'west-square/krakatal-temple');
  assert.equal(w.game.rooms['west-square/krakatal-temple'].exits.east, 'west-square/gate-lane');
});

test('the practice quests check out, and mistakes are caught', () => {
  const w = world();
  const wd = { rooms: w.game.rooms, monsters: w.game.combat.templates, items: w.game.inventory.templates };
  assert.deepEqual(validate(practice(), wd), []);
  const bad = practice();
  bad.quests.rats.steps[0].monster = 'proving-ground/dragon';
  bad.quests.errand.steps.push({ type: 'dance', journal: 'Dance.' });
  bad.people.clerk.room = 'nowhere/at-all';
  const errors = validate(bad, wd).join('\n');
  assert.match(errors, /no monster "proving-ground\/dragon"/);
  assert.match(errors, /unknown step type "dance"/);
  assert.match(errors, /stands in "nowhere\/at-all", which isn't a room/);
});

test('Vorta and Harg in the real game: seen with "look", and only answer where they stand', () => {
  // (Until half B they had nothing to offer; their quests are tested in step8b.)
  const w = world();
  w.game.quests.setScript(realScript);
  w.ch.room = 'west-square/west-gate';
  assert.match(w.say('look'), /Captain Tyrus Vorta of the militia stands in the gateway/);
  assert.match(w.say('talk vorta'), /Captain Vorta looks you over/);
  w.ch.room = 'west-square/krakatal-temple';
  assert.match(w.say('look'), /The Forge-Shrine of Krakatal[\s\S]*Fire Master Harg, high priest of Krakatal/);
  assert.match(w.say('talk harg'), /Krakatal's fire burns for anyone willing to work/);
  assert.match(w.say('talk vorta'), /no one here called "vorta"/, 'givers only answer where they stand');
});

test('talk offers a list, accept takes one, journal shows it', () => {
  const w = world();
  assert.match(w.say('look'), /Sergeant Pell is here\./);
  const offer = w.say('talk pell');
  assert.match(offer, /Pell grunts\.\nThere is work on offer:\n {2}1\. Rat Patrol \(a daily patrol, suggested level 5\)\n {2}2\. The Errand \(a story quest, suggested level 6\)/);
  assert.match(w.say('accept'), /Accept which\? Type "accept 1" to "accept 2"\./);
  assert.match(w.say('accept 1'), /"Off you go\."\n\(Added to your journal: Rat Patrol/);
  assert.match(w.say('journal'), /Your journal:\n {2}Rat Patrol \(patrol\): Kill 2 rats in the rat pit\. \(0 of 2\)/);
  assert.match(w.say('accept 1'), /Nobody has offered you anything/, 'an offer is used up');
  const again = w.say('talk sarge');
  assert.match(again, /"Take this word to the clerk/, 'only the errand is left, offered on its own');
  assert.match(again, /a story quest, suggested level 6\. Type "accept" to take it\./);
  w.say('north');
  assert.match(w.say('accept'), /Nobody has offered you anything/, 'you must still be with the giver');
});

test('a daily patrol: kills count, hand in for coins and experience, back in 24 hours', () => {
  const w = world();
  w.say('talk pell');
  w.say('accept 1');
  w.say('north');
  assert.match(w.killOne('proving-ground/rat'), /\(Rat Patrol: 1 of 2\.\)/);
  assert.match(w.killOne('proving-ground/rat'), /\(Rat Patrol: done\. Go back to Sergeant Pell\.\)/);
  assert.match(w.say('j'), /Rat Patrol \(patrol\): Go back to Sergeant Pell\./);
  w.say('south');
  const coins = w.ch.coins;
  const out = w.say('talk pell');
  assert.match(out, /"Good\."\nYou are paid 3 silver moons\.[\s\S]*You gain 15 experience\.[\s\S]*You can take this patrol again in a day\./);
  assert.equal(w.ch.coins, coins + 30);
  assert.match(w.say('journal'), /Rat Patrol: done; ready again in 24 hours\./);
  assert.doesNotMatch(w.say('talk pell'), /Rat Patrol/, 'not offered while resting');
  w.clock.t += DAILY_MS - 60 * 1000;
  assert.match(w.say('journal'), /ready again in 1 hour\./);
  w.clock.t += 60 * 1000;
  assert.match(w.say('talk pell'), /Rat Patrol/, 'back a day after hand-in');
});

test('a story quest: go, talk, bring, then a task solved by talking; the reward; done for good', () => {
  const w = world();
  w.say('talk pell');
  w.say('accept 2');
  assert.match(w.say('east'), /\(The Errand: Talk to the clerk\.\)/, 'arriving finishes the go step');
  assert.match(w.say('talk clerk'), /The clerk takes the message\.\n\(The Errand: Find a healing draught\.\)/);
  w.game.inventory.putOnFloor('proving-ground/wolf-run', { t: 'common/healing-draught' });
  assert.match(w.say('get draught'), /\(The Errand: Deal with the bandit\.\)/, 'picking it up finishes the bring step');
  assert.match(w.say('journal'), /The Errand \(story\): Deal with the bandit\./);
  w.say('west');
  w.ch.room = 'proving-ground/bandit-camp'; // the bandit attacks on sight; step in quietly
  assert.match(w.say('look'), /The bandit looks bored\./, 'the task hint shows in the room');
  const talked = w.say('say Hello there.');
  assert.match(talked, /You talk the bandit round\.[\s\S]*You gain \d+ experience\.[\s\S]*\(The Errand: done\. Go back to Sergeant Pell\.\)/);
  w.ch.room = 'proving-ground/yard';
  const out = w.say('talk pell');
  assert.match(out, /"Well done\."\nYou are paid 1 gold tower\.\nYou receive a leather cap\./);
  assert.equal(w.ch.inventory.filter((i) => i.t === 'common/healing-draught').length, 0, 'the draught was handed over');
  assert.match(w.say('journal'), /Your journal is empty\.[\s\S]*Finished: The Errand\./);
  assert.doesNotMatch(w.say('talk pell'), /The Errand/, 'a story quest is done once');
});

test('task steps: read and pray work, and a fight solves it when the monster dies there', () => {
  for (const [cmd, text] of [['read poster', /You read the poster aloud\./], ['pray', /You pray; the bandit wanders off\./]]) {
    const w = world();
    w.ch.quests = { active: { errand: { step: 3, n: 0 } }, done: {} };
    w.ch.room = 'proving-ground/bandit-camp';
    assert.match(w.say(cmd), text);
    assert.equal(w.ch.quests.active.errand.step, 4);
  }
  const w = world();
  w.ch.quests = { active: { errand: { step: 3, n: 0 } }, done: {} };
  w.ch.room = 'proving-ground/bandit-camp';
  const out = w.killOne('proving-ground/bandit');
  assert.match(out, /\(The Errand: done\. Go back to Sergeant Pell\.\)/);
  assert.equal((out.match(/You gain/g) || []).length, 1, 'experience from the kill only');
  const z = world();
  z.ch.room = 'proving-ground/bandit-camp';
  assert.match(z.say('read poster'), /There is nothing here to read\./, 'without the quest, nothing happens');
});

test('abandon: a story starts again from the beginning; a patrol can be taken straight away', () => {
  const w = world();
  w.say('talk pell');
  w.say('accept 2');
  w.say('east');
  assert.equal(w.ch.quests.active.errand.step, 1);
  assert.match(w.say('abandon errand'), /You abandon The Errand\. Sergeant Pell will offer it again, from the start\./);
  w.say('west');
  w.say('talk pell');
  w.say('accept 2');
  assert.equal(w.ch.quests.active.errand.step, 0, 'from the start');
  w.say('talk pell');
  w.say('accept');
  assert.match(w.say('abandon rat'), /You abandon Rat Patrol\. You can take the patrol again whenever you like\./);
  assert.match(w.say('talk pell'), /Rat Patrol/, 'no wait after abandoning a patrol');
  assert.match(w.say('abandon dragons'), /You have no quest called "dragons"/);
  assert.match(w.say('abandon'), /Abandon which quest\?/);
});

test('talking to a giver mid-quest reminds you; quests are saved with the character', () => {
  const w = world();
  w.say('talk pell');
  w.say('accept 1');
  w.say('talk pell');
  w.say('accept');
  assert.match(w.say('talk pell'), /Sergeant Pell says, "How goes it\?" \(Rat Patrol: Kill 2 rats in the rat pit\.\)/, 'nothing left to offer, so a reminder');
  const saved = JSON.parse(fs.readFileSync(path.join(w.accounts.store.dir, 'accounts', 'tester.json'), 'utf8'));
  assert.deepEqual(Object.keys(saved.characters[0].quests.active).sort(), ['errand', 'rats']);
});

test('the grey zone still works: mentors answer "talk" in the Yard', () => {
  const w = world();
  w.ch.room = 'grey/yard';
  assert.match(w.say('talk bora'), /Fists up\. Higher\./);
});

// ---------- Changes after a new-player playthrough (9 December 2026) ----------

test('accept also takes a word from the quest title, so it does not depend on the number', () => {
  const w = world();
  w.say('talk pell');
  assert.match(w.say('accept nonsense'), /Accept which\? Type "accept 1" to "accept 2"\. You can also use a word from its title\./);
  assert.match(w.say('accept errand'), /\(Added to your journal: The Errand/);
});

test('rest, sit and sleep say how resting works instead of "Unknown command"', () => {
  const w = world();
  for (const word of ['rest', 'sit', 'sleep']) {
    const out = w.say(word);
    assert.doesNotMatch(out, /Unknown command/);
    assert.match(out, /nothing to type: just wait[\s\S]*a Hit about every 8 seconds/);
  }
});

test('the hollow and the cliff path warn of what waits beyond them', () => {
  const w = world();
  w.ch.room = 'west-road/wolf-hollow';
  assert.match(w.say('look'), /growl that comes down it is deeper than anything in the hollow/);
  w.ch.room = 'west-road/cliff-path';
  assert.match(w.say('look'), /something much bigger than a burrower, digging/);
  w.ch.room = 'west-road/shanties';
  assert.match(w.say('look'), /bigger hut stands hidden behind the others/);
});

test('consider warns when you are badly hurt, but not when you are rested', () => {
  const { pools } = require('../server/characters');
  const w = world();
  w.ch.level = 1;
  w.say('north');
  w.ch.hits = pools(w.ch).hits;
  assert.doesNotMatch(w.say('consider rat'), /You are hurt/);
  w.ch.hits = 1;
  assert.match(w.say('consider rat'), /You are hurt: rest before you fight it\./);
});
