// Boss moves, "dodge" and "brace" (design/archive/boss-moves-draft.md, approved by the
// user on 23 December 2026, "Build it").
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { loadWorld } = require('../server/areas');
const { shortCommand } = require('../server/game');
const { helpText } = require('../server/help');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const AREAS = path.join(__dirname, '..', 'areas');
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const BOSS = {
  krupa: ['sewer/krupa', 'sewer/krupas-den', 15], grell: ['hill-fort/grell', 'hill-fort/grells-hall', 25],
  captain: ['ruin/captain', 'ruin/great-cabin', 50], vigmar: ['keep/vigmar', 'keep/high-room', 75],
};

// Nobody ever hits anybody, so only the moves change Hits.
function world(boss, names = ['Ana'], { className = 'warrior', helper = null } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: { pct: () => false, range: (lo) => lo } });
  const { game } = made;
  const { combat } = game;
  combat.fumbles = { pct: () => false, range: (lo) => lo };
  const [id, room, level] = BOSS[boss];
  const people = names.map((name) => {
    const acc = made.accounts.register(`${name}acct`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room, zone: { started: true, done: true }, level, className });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    const p = { player, ch: player.character, seen, text: () => seen.join('\n'), say: (cmd) => { seen.length = 0; game.command(player, cmd); return seen.join('\n'); } };
    p.say('prompt off');
    p.ch.hits = 5000;
    return p;
  });
  const m = combat.spawn(id, room);
  const mate = helper ? combat.spawn(helper, room) : null;
  const fight = (p) => { combat.engage(p.player, m, 0); if (mate) combat.engage(p.player, mate, 0); p.player.fight.target = m; };
  people.forEach(fight);
  const go = (seconds) => { for (const p of people) p.seen.length = 0; for (let i = 0; i < seconds; i++) game.tick(1); };
  // On to the second the next warning comes.
  const toWarning = () => { for (const p of people) p.seen.length = 0; for (let i = 0; i < 60 && !m.warned; i++) game.tick(1); assert.ok(m.warned, 'a warning came'); };
  return { ...made, combat, m, mate, people, fight, go, toWarning };
}

test('a warning 8 seconds before, every sixth round, alone and in a group', () => {
  for (const [names, cycle] of [[['Ana'], 36], [['Ana', 'Bram'], 24]]) {
    const w = world('grell', names);
    const [a] = w.people;
    const warned = [], landed = [];
    for (let s = 0; s < cycle * 3 + 1; s++) {
      a.seen.length = 0;
      w.game.tick(1);
      if (/shoulder under the end of the long table/.test(a.text())) warned.push(s);
      if (/takes your legs away/.test(a.text())) landed.push(s);
    }
    assert.equal(landed.length, 3);
    assert.deepEqual(landed.map((s, i) => s - warned[i]), [8, 8, 8]);
    assert.deepEqual([landed[1] - landed[0], landed[2] - landed[1]], [cycle, cycle]);
  }
});

test('the right answer always works, and uses your turn; the boss doesn\'t attack that round', () => {
  for (const [boss, word, missed] of [['krupa', 'dodge', /step out of the loop/], ['grell', 'brace', /stop your end of the table/], ['vigmar', 'brace', /ride it out/]]) {
    const w = world(boss);
    const [a] = w.people;
    w.toWarning();
    assert.match(a.say(word), new RegExp(`You get ready to ${word}\\.`));
    const before = a.ch.hits;
    w.go(8);
    assert.match(a.text(), missed);
    assert.ok(a.ch.hits >= before, boss);
    a.seen.length = 0;
    const { rounds } = a.player.fight;
    while (a.player.fight.rounds === rounds) w.game.tick(1);
    assert.doesNotMatch(a.text(), /[Yy]ou (miss|attack)|misses you/, `${boss}: neither of them attacks`);
    w.go(6);
    assert.match(a.text(), /misses you/, `${boss} is back to its usual attack`);
  }
});

test('no answer, or the wrong one: it hurts, and you lose your turn', () => {
  for (const [boss, wrong, lands, dmg] of [['krupa', 'brace', /round your ankle/, 6], ['grell', 'dodge', /takes your legs away/, 4], ['vigmar', 'dodge', /the floor throws you down/, 14]]) {
    for (const answer of [null, wrong]) {
      const w = world(boss);
      const [a] = w.people;
      w.toWarning();
      if (answer) a.say(answer);
      a.ch.hits = 5000;
      w.go(8);
      assert.match(a.text(), lands);
      assert.equal(5000 - a.ch.hits, dmg, `${boss} ${answer}`);
      assert.equal(a.player.fight.lose, 1);
      assert.equal(Boolean(a.player.fight.spent), Boolean(answer));
    }
  }
});

test('you can change your mind; a move you had ready waits', () => {
  const w = world('grell');
  const [a] = w.people;
  a.ch.skills = ['shield-bash'];
  w.toWarning();
  a.player.fight.queued = { id: 'shield-bash', target: null };
  a.say('dodge');
  assert.match(a.say('dodge'), /You're ready to dodge/);
  assert.match(a.say('brace'), /You change your mind, and get ready to brace/);
  a.player.fight.roundIn = 100; // the landing alone
  a.player.fight.queued = { id: 'shield-bash', target: null };
  w.go(8);
  assert.match(a.text(), /stop your end/);
  w.combat.round(a.player);
  assert.equal(a.player.fight.queued.id, 'shield-bash');
});

test('with nothing coming, the words cost nothing', () => {
  const w = world('grell');
  const [a] = w.people;
  assert.match(a.say('dodge'), /Nothing is coming at you just now/);
  assert.equal(a.player.fight.answer, undefined);
  w.combat.disengage(a.player);
  assert.match(a.say('brace'), /You aren't fighting anyone/);
  assert.deepEqual([shortCommand('dod'), shortCommand('bra')], [['dodge'], ['brace']]);
});

test('one aimed at you is only for you; one for the room is for everybody', () => {
  const k = world('krupa', ['Ana', 'Bram']);
  const [a, b] = k.people;
  k.toWarning();
  assert.match(a.text(), /looks at your feet/);
  assert.match(b.text(), /looks at Ana's feet/);
  assert.match(b.say('dodge'), /Nothing is coming at you/);
  const was = b.ch.hits;
  k.m.target = b.player; // a Challenge doesn't move it
  k.go(8);
  assert.match(a.text(), /round your ankle/);
  assert.match(b.text(), /round Ana's ankle/);
  assert.ok(b.ch.hits >= was);

  const v = world('vigmar', ['Ana', 'Bram', 'Cyra', 'Dov']);
  v.toWarning();
  v.people[1].say('brace');
  v.go(8);
  v.people.forEach((p, i) => assert.match(p.text(), i === 1 ? /ride it out/ : /throws you down/));
});

test('somebody who joins after the warning is safe, and so is somebody who has gone', () => {
  const w = world('vigmar', ['Ana', 'Bram', 'Cyra']);
  const [a, b, c] = w.people;
  w.combat.disengage(c.player);
  w.toWarning();
  w.fight(c);
  w.combat.disengage(b.player);
  w.go(8);
  assert.match(a.text(), /throws you down/);
  assert.doesNotMatch(b.text() + c.text(), /throws you down/);
});

test('when everybody stops fighting, the clock starts again', () => {
  const w = world('vigmar');
  const [a] = w.people;
  w.toWarning();
  w.combat.disengage(a.player);
  w.go(2);
  assert.deepEqual([w.m.warned, w.m.moveAt], [null, null]);
  w.fight(a);
  w.go(27);
  assert.doesNotMatch(a.text(), /lifts it as high/);
  w.go(3);
  assert.match(a.text(), /lifts it as high/);
});

test('a stun or a hold after the warning stops it, and Sanctuary keeps it off you', () => {
  for (const stop of [
    (w) => { w.m.stunned = true; }, // and its next attack is lost before the move is due
    (w) => { w.m.effects = { ...w.m.effects, held: 9 }; },
  ]) {
    const w = world('vigmar');
    const [a] = w.people;
    w.toWarning();
    stop(w);
    w.go(8);
    assert.match(a.text(), /Vigmar Shut-Gate can't go through with it/);
    assert.doesNotMatch(a.text(), /throws you down/);
  }
  const w = world('vigmar', ['Ana', 'Bram']);
  const [a, b] = w.people;
  w.toWarning();
  a.player.fight.sanct = { rounds: 9, waits: true };
  w.go(8);
  assert.match(a.text(), /passes you by/);
  assert.match(b.text(), /throws you down/);
});

test('a stun before the warning doesn\'t stop it', () => {
  const w = world('vigmar');
  const [a] = w.people;
  w.go(20);
  w.m.stunned = true;
  w.go(7); // it loses that attack
  assert.equal(w.m.stunned, false);
  w.toWarning();
  w.go(8);
  assert.match(a.text(), /throws you down/);
});

test('Captain Krazhul needs Dhorg: dead, held or stunned, there\'s no move', () => {
  const w = world('captain', ['Ana'], { helper: 'ruin/mate' });
  const [a] = w.people;
  w.toWarning();
  assert.match(a.text(), /Dhorg looks at you as well/);
  a.ch.hits = 5000;
  w.go(8);
  assert.match(a.text(), /both sides at once/);
  assert.equal(5000 - a.ch.hits, 29);
  assert.ok(!a.player.fight.lose);
  w.toWarning();
  w.mate.effects = { ...w.mate.effects, held: 9 };
  w.go(8);
  assert.match(a.text(), /can't go through with it/);
  w.combat.gmKill(a.player, w.mate);
  a.seen.length = 0;
  for (let i = 0; i < 120; i++) w.game.tick(1);
  assert.equal(a.text().split('nobody comes').length, 2, 'she tries once');
  assert.doesNotMatch(a.text(), /both sides at once|silver call to her lips/);
});

test('it can drop you, and a Last stand holds', () => {
  const w = world('vigmar');
  const [a] = w.people;
  w.toWarning();
  a.ch.hits = 5;
  for (let i = 0; i < 8; i++) { if (a.player.fight) a.ch.hits = 5; w.game.tick(1); }
  assert.equal(a.player.fight, null);
  assert.notEqual(a.ch.room, 'keep/high-room');
  const l = world('vigmar');
  const [b] = l.people;
  l.toWarning();
  b.player.effects = { ...b.player.effects, last: 99 };
  for (let i = 0; i < 8; i++) { b.ch.hits = 5; l.game.tick(1); }
  assert.ok(b.player.fight);
  assert.ok(b.ch.hits >= 1);
});

test('the page: "getting ready", and both buttons, only with a boss that has a move', () => {
  const w = world('grell');
  const [a] = w.people;
  const s = () => w.game.panel.status(a.player);
  assert.deepEqual(s().answers.map((x) => [x.type, x.why]), [['dodge', 'Nothing is coming at you just now.'], ['brace', 'Nothing is coming at you just now.']]);
  w.toWarning();
  assert.deepEqual(s().foes[0].marks, ['getting ready']);
  assert.deepEqual(s().answers, [{ type: 'dodge' }, { type: 'brace' }]);
  a.say('dodge');
  assert.deepEqual(s().answers, [{ type: 'dodge', lit: true }, { type: 'brace' }]);
  w.combat.disengage(a.player);
  w.combat.engage(a.player, w.combat.spawn('proving-ground/rat', a.ch.room), 0);
  assert.equal(s().answers, undefined);
});

test('five bosses have a move (Shu\'s is tested in park.test.js), and "help dodge" explains it', () => {
  const { monsters } = loadWorld(AREAS);
  assert.deepEqual(Object.values(monsters).filter((m) => m.move).map((m) => m.id).sort(), [...Object.values(BOSS).map(([id]) => id), 'park/shu'].sort());
  for (const word of ['dodge', 'brace']) assert.match(String(helpText ? helpText(word) : world('grell').people[0].say(`help ${word}`)), /Boss moves/);
});

test('the area checker catches mistakes in a move', () => {
  const problems = (from, to) => {
    const dir = tempDir();
    for (const f of fs.readdirSync(AREAS)) fs.copyFileSync(path.join(AREAS, f), path.join(dir, f));
    const f = path.join(dir, 'ruin.txt');
    const s = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
    assert.ok(s.includes(from));
    fs.writeFileSync(f, s.replace(from, to));
    return loadWorld(dir).errors.map((e) => e.msg || String(e)).join('\n');
  };
  assert.match(problems('move: dodge | 75%', 'move: jump | 75%'), /Write "move: dodge/);
  assert.match(problems('move: dodge | 75%\n', ''), /needs "move:" too/);
  assert.match(problems('missed: You get out', 'dies: You get out'), /needs "warns:", "lands:" and "missed:"/);
  assert.match(problems('together: mate |', 'together: nobody |'), /isn't a monster/);
});
