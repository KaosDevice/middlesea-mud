// Groups and chat (design/archive/groups-draft.md, approved 23 December 2026):
// tell, reply, chat, ignore, groups, "leave", who goes into a dungeon or the
// lighthouse, following, and the Group box's data.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const SQUARE = 'west-square/west-square';
const GRATE = 'sewer/sawn-grate';
const HEAD = 'fallen-coast/lighthouse-headland';

function world({ pct = () => false } = {}) {
  let ms = Date.parse('2026-12-23T12:00:00Z');
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: { pct, range: (lo) => lo }, clock: () => new Date(ms) });
  const { game } = made;
  const enter = (acc, name) => {
    const seen = [];
    const statuses = [];
    const player = game.enter(acc, name, (t) => seen.push(t), () => {}, (s) => statuses.push(s));
    // What they've heard since they were last asked.
    const raw = () => seen.splice(0).join('\n');
    const heard = () => raw().replace(/\{[a-z]+\}|\{\/\}/g, '');
    const say = (cmd) => { seen.length = 0; ms += 3000; game.command(player, cmd); return heard(); };
    heard();
    return { player, acc, ch: player.character, raw, heard, say, statuses, box: () => statuses[statuses.length - 1] };
  };
  const join = (name, { level = 20, room = SQUARE, gm = false, zone = { started: true, done: true }, className = null } = {}) => {
    const acc = made.accounts.register(`${name}acct`, 'secret1');
    if (gm) { acc.gm = true; made.accounts.save(acc); }
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room, zone, level, ...(className ? { className } : {}) });
    return enter(acc, name);
  };
  const pass = (seconds) => { ms += seconds * 1000; game.tick(1); };
  // Everybody after the first joins the first one's group.
  const band = (...people) => {
    const [first, ...others] = people;
    for (const p of others) { first.say(`group ${p.ch.name}`); p.say('group yes'); }
    for (const p of people) p.heard();
  };
  return { ...made, join, enter, pass, band, still: (cmds, p) => cmds.map((c) => { game.command(p.player, c); return p.heard(); }) };
}
const names = (g) => g.members.map((m) => m.name);

test('tell and reply reach one player anywhere, and nobody else', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram', { room: GRATE });
  const cyra = w.join('Cyra');
  ana.heard(); cyra.heard();
  assert.equal(ana.say('tell bram Are you there?'), 'You tell Bram, "Are you there?"');
  assert.equal(bram.raw(), '{tell}Ana tells you, "Are you there?"{/}');
  assert.equal(cyra.heard(), '', 'the room hears nothing');
  assert.equal(bram.say('r Yes.'), 'You tell Ana, "Yes."');
  assert.equal(ana.heard(), 'Bram tells you, "Yes."');
  assert.match(ana.say('t Bram ok'), /You tell Bram/);
  assert.match(cyra.say('reply hi'), /Nobody has sent you a tell yet/);
  assert.match(ana.say('tell Zed hi'), /Nobody called "Zed" is playing just now/);
  assert.match(ana.say('tell'), /Tell whom\?/);
  assert.match(ana.say('tell bram'), /Tell Bram what\?/);
  assert.match(ana.say('tell ana hi'), /mutter to yourself/);
  w.game.leave(ana.player);
  assert.match(bram.say('reply hi'), /Ana isn't playing just now/);
});

test('messages carry no color codes, have a length limit, and so does "say"', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram');
  ana.say('tell bram {red}boo{/}');
  assert.equal(bram.raw(), '{tell}Ana tells you, "redboo/"{/}');
  ana.say(`tell bram ${'x'.repeat(999)}`);
  assert.equal(bram.heard().length, 'Ana tells you, ""'.length + 300);
  ana.say(`say {red}${'x'.repeat(999)}`);
  const said = bram.raw();
  assert.doesNotMatch(said, /\{red\}/);
  assert.ok(said.length < 330);
  assert.equal(ana.say('say {}'), 'Say what?');
});

test('five messages in ten seconds, then wait', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram');
  const out = w.still(['tell bram 1', 'chat 2', 'tell bram 3', 'chat 4', 'tell bram 5', 'tell bram 6'], ana);
  assert.ok(out.slice(0, 5).every((x) => !/too fast/.test(x)));
  assert.match(out[5], /too fast/);
  assert.doesNotMatch(bram.heard(), /"6"/);
  w.pass(10);
  assert.match(ana.say('tell bram 7'), /You tell Bram, "7"/);
});

test('chat reaches everybody but those with it off, and the choice is saved', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram', { room: GRATE });
  const cyra = w.join('Cyra');
  assert.match(cyra.say('chat off'), /Chat is off/);
  assert.equal(ana.say('chat Anyone for the den?'), '[Chat] Ana: "Anyone for the den?"');
  assert.equal(bram.raw(), '{chat}[Chat] Ana: "Anyone for the den?"{/}');
  assert.doesNotMatch(cyra.heard(), /Chat/);
  assert.match(cyra.say('chat hi'), /Your chat is off/);
  w.game.leave(cyra.player);
  const again = w.enter(cyra.acc, 'Cyra');
  assert.match(again.say('chat'), /Chat is off/);
  assert.match(again.say('chat on'), /Chat is on/);
  ana.say('chat hello');
  assert.match(again.heard(), /"hello"/);
});

test('ignore stops tells, chat and invitations, without telling the sender', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram');
  bram.say('group ana');
  assert.match(ana.say('ignore bram'), /You are ignoring Bram/);
  assert.match(ana.say('group yes'), /Nobody has asked you/, 'an open invitation goes too');
  assert.equal(bram.heard(), '', 'the sender hears nothing');
  assert.equal(bram.say('tell ana hi'), 'You tell Ana, "hi"');
  bram.say('chat hi');
  assert.equal(bram.say('group ana'), 'You ask Ana to join your group.');
  assert.equal(ana.heard(), '');
  assert.equal(w.game.groups.invites.size, 0);
  assert.match(ana.say('ignore'), /You are ignoring: Bram/);
  assert.match(ana.say('ignore bram'), /no longer ignoring Bram/);
  bram.say('tell ana hi');
  assert.match(ana.heard(), /Bram tells you/);
  assert.match(ana.say('ignore zed'), /There's no character called "zed"/);
  assert.match(ana.say('ignore ana'), /can't ignore yourself/);
  w.join('Gemma', { gm: true });
  assert.match(ana.say('ignore gemma'), /can't ignore a GM/);
});

test('an invisible GM: not there to be told or asked, and unnamed when they speak', () => {
  const w = world();
  const gm = w.join('Gemma', { gm: true });
  const ana = w.join('Ana');
  gm.say('gm invis');
  ana.heard();
  assert.match(ana.say('tell gemma hi'), /Nobody called "gemma" is playing/);
  assert.match(ana.say('group gemma'), /Nobody called "gemma" is playing/);
  assert.equal(gm.heard(), '');
  gm.say('tell ana Do you need help?');
  assert.equal(ana.heard(), 'A GM tells you, "Do you need help?"');
  assert.equal(ana.say('reply Yes'), 'You tell the GM, "Yes"');
  assert.match(gm.heard(), /Ana tells you, "Yes"/);
  gm.say('chat hello');
  assert.equal(ana.heard(), '[Chat] A GM: "hello"');
  assert.match(gm.say('group ana'), /can't be in a group while you're invisible/);
});

test('a GM who turns invisible leaves the group', () => {
  const w = world();
  const gm = w.join('Gemma', { gm: true });
  const ana = w.join('Ana');
  w.band(gm, ana);
  gm.say('gm invis');
  assert.equal(w.game.groups.of(ana.player), null);
});

test('talking works while paralyzed, and doesn\'t give a hidden player away', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram');
  w.band(ana, bram);
  ana.player.hidden = true;
  ana.say('tell bram hi'); ana.say('gt hi'); ana.say('chat hi');
  assert.equal(ana.player.hidden, true);
  ana.ch.paralysis = { rounds: 3 };
  for (const cmd of ['tell bram hi', 'reply hi', 'gt hi', 'chat hi', 'group', 'ignore']) assert.doesNotMatch(ana.say(cmd), /paralyzed/, cmd);
  assert.match(ana.say('leave'), /You leave the group/);
});

test('asking somebody in: yes, no, and two minutes', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram', { room: GRATE });
  assert.match(ana.say('group'), /You aren't in a group/);
  assert.equal(ana.say('group bram'), 'You ask Bram to join your group.');
  assert.match(bram.heard(), /Ana asks you to join their group\. Type "group yes" or "group no"/);
  assert.equal(bram.box().groupInvite, 'Ana', 'the page shows Yes and No');
  bram.say('group no');
  assert.match(ana.heard(), /Bram says no/);
  assert.equal(bram.box().groupInvite, undefined);
  ana.say('group bram');
  w.pass(121);
  assert.equal(bram.box().groupInvite, undefined, 'the buttons go away by themselves');
  assert.match(bram.say('group yes'), /too long ago/);
  ana.say('group bram');
  assert.match(bram.say('group yes'), /You join Ana's group/);
  assert.match(ana.heard(), /\[Group\] Bram joins the group/);
  assert.match(ana.say('group ana'), /can't ask yourself/);
  assert.match(ana.say('group bram'), /already in your group/);
  assert.match(ana.say('group hello all'), /group say <words>/);
  const cyra = w.join('Cyra');
  assert.match(cyra.say('group bram'), /already in a group/);
  bram.say('group cyra'); // anyone in the group can ask
  cyra.say('group yes');
  assert.deepEqual(names(w.game.groups.of(ana.player)), ['Ana', 'Bram', 'Cyra']);
});

test('two people asking the same one: the first is answered first', () => {
  const w = world();
  const [ana, bram, cyra] = ['Ana', 'Bram', 'Cyra'].map((n) => w.join(n));
  ana.say('group cyra');
  assert.match(bram.say('group cyra'), /another invitation to answer first/);
  cyra.say('group yes');
  assert.ok(w.game.groups.together(ana.player, cyra.player));
});

test('the list, group talk, and up to ten', () => {
  const w = world();
  const people = 'Ana Bram Cyra Dov Edda Finn Gerd Hilda Ivar Jorun Kari'.split(' ').map((n) => w.join(n));
  const [ana, bram] = people;
  bram.ch.room = GRATE;
  w.band(...people.slice(0, 10));
  assert.equal(names(w.game.groups.of(ana.player)).length, 10);
  assert.match(ana.say('group kari'), /Your group is full/);
  const list = ana.say('group');
  assert.match(list, /^Your group \(10\):/);
  assert.match(list, /You \(leader\) +level 20 +Hits \d+\/\d+ +West Square/);
  assert.match(list, new RegExp(`Bram +level 20 +Hits \\d+/\\d+ +${w.game.rooms[GRATE].name}`));
  for (const p of people) p.heard();
  assert.equal(ana.say('gt Ready?'), '[Group] Ana: "Ready?"');
  assert.equal(bram.raw(), '{group}[Group] Ana: "Ready?"{/}');
  assert.equal(people[10].heard(), '', 'not in the group');
  assert.match(people[10].say('gt hi'), /You aren't in a group/);
  assert.match(bram.say('group say hi'), /\[Group\] Bram: "hi"/);
});

test('"leave" leaves the group and never moves you; with no group it goes outside', () => {
  const w = world();
  const from = GRATE; // "out" goes back to the sewer outlet
  const [ana, bram, cyra] = ['Ana', 'Bram', 'Cyra'].map((n) => w.join(n, { room: from }));
  w.band(ana, bram, cyra);
  assert.match(ana.say('leave'), /You leave the group\. \(To go outside, type "out"\.\)/);
  assert.equal(ana.ch.room, from);
  assert.match(bram.heard(), /Ana leaves the group[\s\S]*Bram leads the group now/, 'whoever joined next leads');
  cyra.heard();
  bram.say('group leave');
  assert.match(cyra.heard(), /Nobody else is left, so the group ends/);
  assert.equal(w.game.groups.groups.size, 0);
  ana.say('leave');
  assert.equal(ana.ch.room, w.game.rooms[from].exits.out);
  bram.say('exit');
  assert.equal(bram.ch.room, w.game.rooms[from].exits.out);
});

test('the leader takes somebody out, or hands it over', () => {
  const w = world();
  const [ana, bram, cyra] = ['Ana', 'Bram', 'Cyra'].map((n) => w.join(n));
  w.band(ana, bram, cyra);
  assert.match(bram.say('group remove cyra'), /Only the leader/);
  assert.match(ana.say('group remove zed'), /Nobody called "zed" is in your group/);
  ana.say('group leader bram');
  assert.match(cyra.heard(), /Bram leads the group now/);
  bram.say('group remove ana');
  assert.match(ana.heard(), /Bram takes you out of the group/);
  assert.deepEqual(names(w.game.groups.of(bram.player)), ['Bram', 'Cyra']);
});

test('a dropped connection keeps its place for ten minutes; quitting gives it up', () => {
  const w = world();
  const [ana, bram, cyra] = ['Ana', 'Bram', 'Cyra'].map((n) => w.join(n));
  w.band(ana, bram, cyra);
  w.game.leave(ana.player);
  assert.match(bram.heard(), /Ana has lost their connection/);
  assert.match(bram.say('group'), /Ana \(leader\) +lost their connection/);
  w.pass(500);
  const back = w.enter(ana.acc, 'Ana');
  assert.match(bram.heard(), /Ana is back/);
  assert.ok(w.game.groups.together(back.player, bram.player));
  w.game.leave(back.player);
  w.pass(599);
  assert.equal(w.game.groups.of(bram.player).members.length, 3);
  bram.heard();
  w.pass(2);
  assert.match(bram.heard(), /Ana is out of the group[\s\S]*Bram leads the group now/);
  cyra.say('quit');
  assert.match(bram.heard(), /Cyra stops playing and leaves the group[\s\S]*the group ends/);
});

test('logging in again over an old connection keeps your place', () => {
  const w = world();
  const [ana, bram] = ['Ana', 'Bram'].map((n) => w.join(n));
  w.band(ana, bram);
  const again = w.enter(ana.acc, 'Ana');
  assert.ok(w.game.groups.together(again.player, bram.player));
  assert.doesNotMatch(bram.heard(), /lost|back/);
});

test('no groups in the grey zone, where "follow" still chooses a mentor', () => {
  const w = world();
  const ana = w.join('Ana');
  const newer = w.join('Bram', { room: 'grey/yard', zone: { started: true, met: [], tasks: {}, items: [], itemIds: [] }, level: 1 });
  assert.match(ana.say('group bram'), /new here/);
  assert.match(newer.say('group ana'), /can't be in a group yet/);
  assert.match(newer.say('follow bora'), /Meet them all first|no one here called/);
  assert.match(newer.say('tell ana hi'), /You tell Ana/);
  assert.match(newer.say('chat hi'), /\[Chat\]/);
});

test('a dungeon: your group there goes in, and nobody else', () => {
  const w = world();
  const [ana, bram, cyra, dov] = ['Ana', 'Bram', 'Cyra', 'Dov'].map((n) => w.join(n, { room: GRATE }));
  w.band(ana, bram, dov);
  dov.ch.room = SQUARE; // in the group, but not there
  assert.match(ana.say('look'), /go in with those of your group who are here/);
  assert.match(ana.say('enter'), /You lead the way into the smugglers' den, with Bram\./);
  assert.notEqual(bram.ch.room, GRATE);
  assert.equal(cyra.ch.room, GRATE);
  assert.equal(dov.ch.room, SQUARE);
  assert.match(cyra.say('enter'), /Others are in/);
  // Leaving the group inside: the visit is still yours.
  const inside = bram.ch.room;
  bram.say('leave');
  assert.equal(bram.ch.room, inside);
  assert.ok(w.game.dungeons.member(bram.player, GRATE));
});

test('a dungeon without a group, or with names, works as before; five of a group must choose', () => {
  const w = world();
  const [ana, bram] = ['Ana', 'Bram'].map((n) => w.join(n, { room: GRATE }));
  ana.say('enter');
  assert.notEqual(bram.ch.room, GRATE, 'no group: everyone there');

  const w2 = world();
  const five = ['Ana', 'Bram', 'Cyra', 'Dov', 'Edda'].map((n) => w2.join(n, { room: GRATE }));
  const finn = w2.join('Finn', { room: GRATE });
  w2.band(...five);
  assert.match(five[0].say('enter'), /There are more than 4 of your group here/);
  five[0].say('enter Finn, Bram'); // named: anybody
  assert.notEqual(finn.ch.room, GRATE);
  assert.equal(five[2].ch.room, GRATE);
});

test('the lighthouse: your group goes in, or everyone there if you have none', () => {
  for (const grouped of [true, false]) {
    const w = world();
    const [ana, bram, cyra] = ['Ana', 'Bram', 'Cyra'].map((n) => w.join(n, { room: HEAD }));
    if (grouped) w.band(ana, bram);
    assert.equal(cyra.ch.room, HEAD);
    ana.say('enter');
    assert.notEqual(bram.ch.room, HEAD);
    assert.equal(cyra.ch.room === HEAD, grouped);
  }
});

test('following: the same step, until you walk off, lose them, or fight', () => {
  const w = world();
  const [ana, bram, cyra] = ['Ana', 'Bram', 'Cyra'].map((n) => w.join(n));
  assert.match(bram.say('follow ana'), /only follow somebody in your group/);
  w.band(ana, bram, cyra);
  assert.match(bram.say('follow zed'), /You don't see "zed" here/);
  assert.match(bram.say('follow ana'), /You start following Ana/);
  cyra.say('follow bram'); // a chain
  assert.match(ana.heard(), /Bram starts following you/);
  const dir = ['north', 'east', 'south', 'west'].find((d) => w.game.rooms[SQUARE].exits[d]);
  const back = { north: 'south', south: 'north', east: 'west', west: 'east' }[dir];
  const to = w.game.rooms[SQUARE].exits[dir];
  ana.say(dir);
  assert.deepEqual([ana, bram, cyra].map((p) => p.ch.room), [to, to, to]);
  assert.match(bram.heard(), new RegExp(`You follow Ana ${dir}`));
  assert.match(bram.say(back), /You stop following Ana/, 'walking off by yourself');
  assert.equal(cyra.ch.room, SQUARE, 'Cyra still follows Bram');
  assert.equal(bram.player.following, null);
  // Gone some other way (travel, death, sneaking): lost sight of.
  bram.ch.room = GRATE;
  w.pass(1);
  assert.match(cyra.heard(), /You've lost sight of Bram\. You stop following\./);
  assert.match(cyra.say('follow'), /You aren't following anybody/);
});

test('following stops at a way that stops you, in a fight, and when the group ends', () => {
  const w = world();
  const ana = w.join('Ana', { room: 'west-square/sewer-outlet' });
  const bram = w.join('Bram', { room: 'west-square/sewer-outlet' });
  w.band(ana, bram);
  bram.say('follow ana');
  bram.ch.paralysis = { rounds: 9 };
  ana.say('enter');
  assert.equal(ana.ch.room, GRATE);
  assert.equal(bram.ch.room, 'west-square/sewer-outlet');
  assert.match(bram.heard(), /You're paralyzed[\s\S]*You can't keep up with Ana/);
  bram.ch.paralysis = null;
  bram.ch.room = GRATE;
  bram.say('follow ana');
  const { inFight } = w.game.combat;
  w.game.combat.inFight = (p) => p === ana.player;
  w.game.groups.tick();
  w.game.combat.inFight = inFight;
  assert.match(bram.heard(), /There's a fight\. You stop following/);
  bram.say('follow ana');
  ana.say('leave');
  assert.equal(bram.player.following, null);
});

test('two people following each other don\'t go round in circles', () => {
  const w = world();
  const [ana, bram] = ['Ana', 'Bram'].map((n) => w.join(n));
  w.band(ana, bram);
  ana.say('follow bram');
  bram.say('follow ana');
  const dir = ['north', 'east', 'south', 'west'].find((d) => w.game.rooms[SQUARE].exits[d]);
  ana.say(dir);
  assert.equal(ana.ch.room, w.game.rooms[SQUARE].exits[dir]);
  assert.equal(bram.ch.room, ana.ch.room);
});

test('the Group box: only in a group, and sent when a friend\'s Hits change', () => {
  const w = world();
  const [ana, bram] = ['Ana', 'Bram'].map((n) => w.join(n));
  ana.say('look');
  assert.equal('group' in ana.box(), false);
  w.band(ana, bram);
  w.pass(1);
  assert.deepEqual(ana.box().group.map((m) => [m.name, m.you, m.leader, m.here]), [['Ana', true, true, true], ['Bram', false, false, true]]);
  ana.statuses.length = 0;
  w.pass(1);
  assert.equal(ana.statuses.length, 0, 'nothing changed, nothing sent');
  bram.ch.hits -= 5;
  w.pass(1);
  assert.equal(ana.box().group[1].hits, bram.ch.hits);
  bram.say('leave');
  assert.equal('group' in ana.box(), false);
});

test('a group doesn\'t earn from a fight it wasn\'t in', () => {
  const w = world();
  const [ana, bram] = ['Ana', 'Bram'].map((n) => w.join(n, { level: 5, room: GRATE }));
  w.band(ana, bram);
  ana.ch.xp = 0; bram.ch.xp = 0;
  w.game.gainExperience(ana.player, 10);
  assert.ok(ana.ch.xp > 0);
  assert.equal(bram.ch.xp, 0);
});
