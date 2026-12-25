// The fight panel (design/archive/fight-panel-draft.md, approved 23 December 2026):
// foe numbers, "fight", the Foes box's data, and the skill buttons: what
// they type, when they're grey and why, and when they're lit.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');
const { SKILLS, CLASSES } = require('../server/class-data');
const { pools } = require('../server/characters');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const SQUARE = 'west-square/west-square'; // nothing lives here
const RAT = 'old-mines/tunnel-rat';

function world() {
  let ms = Date.parse('2026-12-23T12:00:00Z');
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: { pct: () => false, range: (lo) => lo }, clock: () => new Date(ms) });
  const { game } = made;
  const { combat } = game;
  const rat = Object.keys(combat.templates).find((id) => id === RAT) || Object.keys(combat.templates).find((id) => /rat/.test(id) && !combat.templates[id].flags.includes('aggressive'));
  // A different name of letters each time.
  let made26 = 0;
  const next = () => { made26++; return `Pat${String.fromCharCode(97 + (made26 % 26), 97 + Math.floor(made26 / 26))}`; };
  const join = (name, { skills = [], className = 'warrior', level = 30, room = SQUARE, god = null } = {}) => {
    const acc = made.accounts.register(`${name}acct`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    const ch = acc.characters[0];
    Object.assign(ch, { room, zone: { started: true, done: true }, level, className, skills, god, prompt: false });
    const seen = [];
    const statuses = [];
    const player = game.enter(acc, name, (t) => seen.push(t), () => {}, (s) => statuses.push(s));
    Object.assign(ch, { hits: pools(ch).hits, stamina: 200, power: 200 });
    const raw = () => seen.splice(0).join('\n');
    const heard = () => raw().replace(/\{[a-z]+\}|\{\/\}/g, '');
    const say = (cmd) => { seen.length = 0; ms += 3000; game.command(player, cmd); return heard(); };
    const box = () => game.panel.status(player);
    const button = (id) => box().skills.find((s) => s.effect === SKILLS[id].effect);
    return { player, ch, raw, heard, say, box, button, statuses };
  };
  const rats = (n, room = SQUARE) => Array.from({ length: n }, () => {
    const m = combat.spawn(rat, room);
    m.hits = m.maxHits = 1000;
    return m;
  });
  const band = (a, ...others) => { for (const o of others) { a.say(`group ${o.ch.name}`); o.say('group yes'); } };
  return { ...made, next, combat, join, rats, band, pass: (s) => { ms += s * 1000; } };
}
// Start a fight without its first round.
const fight = (w, p, ms, at = 0) => { for (const m of ms) w.combat.engage(p.player, m, at); [p.player.fight.target] = ms; };

test('three of the same: each has a number, "kill 2" picks one, and numbers stay put', () => {
  const w = world();
  const ana = w.join('Ana');
  const [a, b, c] = w.rats(3);
  fight(w, ana, [a, b, c]);
  assert.deepEqual([a, b, c].map((m) => m.fightNo), [1, 2, 3]);
  ana.say('kill 2');
  assert.equal(ana.player.fight.target, b);
  w.combat.monsterDies(a, ana.player);
  assert.deepEqual(ana.box().foes.map((x) => x.no), [2, 3]);
  assert.match(ana.say('kill 1'), /You don't see "1" here/, 'a dead one\'s number isn\'t used again');
  const [d] = w.rats(1);
  w.combat.engage(ana.player, d, 0);
  assert.equal(d.fightNo, 4);
  ana.say('kill 3');
  assert.equal(ana.player.fight.target, c);
  // A new fight starts from 1 again.
  w.combat.disengage(ana.player);
  assert.match(ana.say('kill 3'), /You don't see "3" here/);
  w.combat.engage(ana.player, c, 0);
  assert.equal(c.fightNo, 1);
});

test('numbers aim moves and spells, and are the same for everybody in the fight', () => {
  const w = world();
  const ana = w.join('Ana', { skills: ['mark-prey'], className: 'scout' });
  const bram = w.join('Bram', { skills: ['firebolt'], className: 'mage' });
  const [a, b] = w.rats(2);
  fight(w, ana, [a, b]);
  fight(w, bram, [b]);
  assert.deepEqual([a.fightNo, b.fightNo], [1, 2]);
  ana.say('mark 2');
  assert.equal(b.effects.mark.by, ana.player);
  bram.say('cast firebolt 2');
  assert.equal(bram.player.fight.queued.target, b);
  bram.say('kill 1'); // join the friend's fight with the other
  assert.equal(bram.player.fight.target, a);
  assert.equal(a.fightNo, 1);
});

test('the foes: five looks and no Hits, distance, who it\'s on, and what\'s on it', () => {
  const w = world();
  const ana = w.join('Ana');
  const bram = w.join('Bram');
  const [a, b] = w.rats(2);
  fight(w, bram, [b]);
  fight(w, ana, [a, b], 2);
  const foe = (no) => ana.box().foes.find((x) => x.no === no);
  assert.equal(foe(1).on, 'Bram');
  assert.equal(foe(2).on, undefined);
  assert.equal(foe(2).range, 'far');
  assert.equal(foe(2).aimed, true);
  for (const [hits, word] of [[1000, 'unhurt'], [999, 'scratched'], [751, 'scratched'], [750, 'hurt'], [501, 'hurt'], [500, 'badly hurt'], [251, 'badly hurt'], [250, 'nearly dead'], [1, 'nearly dead']]) {
    a.hits = hits;
    assert.equal(foe(2).word, word, `${hits}`);
    assert.equal(/\{red\}/.test(w.combat.name(a)), word === 'nearly dead', 'red as in the messages');
  }
  assert.doesNotMatch(JSON.stringify(ana.box().foes), /"hits"|"maxHits"|"level"/);
  a.stunned = true;
  a.effects = { held: 2, slowed: { acts: false }, venom: { rounds: 2 }, burn: { rounds: 1 }, sunder: 2, frost: 1 };
  assert.deepEqual(foe(2).marks, ['stunned', 'held', 'slowed', 'pinned', 'poisoned', 'burning', 'armor split']);
  const out = ana.say('fight');
  assert.match(out, /^Foes:\n {2}1 .* on Bram +unhurt\n> 2 .* far +nearly dead, stunned, held/);
  w.combat.disengage(ana.player);
  assert.equal('foes' in ana.box(), false);
  assert.match(ana.say('fight'), /You aren't fighting anyone/);
});

test('"fight <monster>" starts a fight, and "fight" works while paralyzed', () => {
  const w = world();
  const ana = w.join('Ana');
  w.rats(1);
  assert.match(ana.say('fight rat'), /You attack/);
  ana.ch.paralysis = { rounds: 5 };
  assert.match(ana.say('fight'), /^Foes:/);
});

test('buttons: one for each skill you can use, in order, with its cost; none without a class', () => {
  const w = world();
  assert.equal('skills' in w.join('Nona', { className: null }).box(), false);
  const ana = w.join('Ana', { skills: ['heavy-blow', 'shield-bash', 'two-weapons', 'cleave', 'second-wind'] });
  assert.deepEqual(ana.box().skills.map((s) => [s.name, s.type, s.cost]), [['Heavy blow', 'heavy', 4], ['Shield bash', 'bash', 3], ['Cleave', 'cleave', 5], ['Second wind', 'wind', 0]]);
  const pia = w.join('Pia', { className: 'priest', skills: ['mend', 'hold-person', 'hold-monster', 'call-back'] });
  assert.deepEqual(pia.box().skills.map((s) => [s.name, s.type]), [['Mend', 'cast mend'], ['Hold', 'cast hold'], ['Call back', 'cast call back']]);
  assert.equal(pia.button('call-back').fill, true);
});

test('every skill that has a word gets a button that types a command the game knows', () => {
  const w = world();
  const all = Object.keys(SKILLS).filter((id) => SKILLS[id].verb && SKILLS[id].timing !== 'passive');
  for (const id of all) {
    const p = w.join(w.next(), { skills: [id], level: 95 });
    const [b] = p.box().skills;
    assert.doesNotMatch(p.say(b.type), /Unknown command|don't know a skill/, id);
    w.game.leave(p.player);
  }
});

// Each grey button's reason is what the command itself answers. Those with
// "turn" are only refused on your turn, so a round is played.
test('a grey button says what the command would say', () => {
  const cases = [];
  const add = (id, set, opts = {}) => cases.push({ id, set, ...opts });
  const never = () => {};
  const peace = { peace: true };
  // Out of a fight.
  for (const id of ['second-wind', 'vanish', 'ward', 'healing-circle', 'sanctuary', 'quicken', 'last-stand', 'heavy-blow', 'firebolt', 'thunderclap', 'evade', 'challenge', 'cleanse', 'use-poison']) add(id, never, peace);
  add('hide', (p) => { p.player.hidden = true; }, peace);
  add('snare', (p) => { p.ch.snareSet = true; }, peace);
  add('mend', (p) => { p.ch.power = 1; }, peace);
  add('haste', (p) => { p.ch.power = 1; }, peace);
  add('snare', (p) => { p.ch.stamina = 1; }, peace);
  add('call-back', (p) => { p.ch.power = 1; p.ch.corpses = [{ room: 'x', name: 'x', items: [] }]; }, peace);
  // In one.
  for (const id of ['hide', 'snare', 'call-back', 'use-poison', 'challenge', 'cleanse', 'second-wind']) add(id, never);
  for (const id of ['heavy-blow', 'iron-stance', 'evade', 'firebolt', 'blessing', 'quicken', 'haste', 'judgment']) add(id, (p) => { p.ch.power = p.ch.stamina = 1; });
  for (const id of ['evade', 'firebolt', 'mend', 'haste', 'slow', 'blink']) {
    add(id, (p) => { p.player.fight.stunned = true; });
    add(id, (p) => { p.player.fight.skipNext = true; });
    add(id, (p) => { p.player.fight.lose = 1; });
  }
  const once = { 'second-wind': 'windUsed', vanish: 'vanishUsed', quicken: 'quickenUsed', sanctuary: 'sanctUsed', 'last-stand': 'lastUsed', heartseeker: 'heartUsed', skyfall: 'skyUsed', judgment: 'judgeUsed', 'quick-shot': 'quickUsed', 'pinning-shot': 'pinUsed' };
  for (const [id, flag] of Object.entries(once)) add(id, (p) => { p.player.fight[flag] = true; });
  add('vanish', (p) => { p.player.fight.opening = true; });
  add('hamstring', (p, [m]) => { p.player.fight.hamTried = new Set([m]); });
  add('shield-wall', never);
  add('mark-prey', (p) => { p.player.fight.target = null; });
  add('verdict', (p) => { p.player.fight.target = null; });
  for (const id of ['mend', 'heavy-blow', 'hide']) add(id, (p) => { p.ch.paralysis = { rounds: 3 }; });
  // On your turn.
  const turn = { turn: true };
  add('shield-bash', never, turn);
  add('dirty-trick', (p, [m]) => { p.player.fight.foes.set(m, 1); }, turn);
  add('volley', never, turn);
  add('smite', (p, [m]) => { p.player.fight.foes.set(m, 2); }, turn);
  add('banish', (p, [m]) => { p.player.fight.foes.set(m, 2); }, turn);
  add('slow', (p, [m]) => { m.effects = { slowed: { acts: false } }; }, turn);
  add('hold-person', (p, [m]) => { p.player.fight.foes.set(m, 1); }, turn);
  add('hold-person', never, turn); // a rat isn't a person
  add('hold-monster', (p) => { p.player.fight.holdUsed = true; }, turn);
  add('hold-monster', (p, [m]) => { m.flags = [...m.flags, 'undead']; }, turn);

  const w = world();
  cases.forEach(({ id, set, peace: calm, turn: later }, i) => {
    const what = `${id} (case ${i})`;
    const name = `P${String.fromCharCode(97 + (i % 26), 97 + Math.floor(i / 26))}`.padEnd(4, 'x');
    const p = w.join(name, { skills: [id], level: 95 });
    let foes = [];
    if (!calm) { foes = w.rats(1); fight(w, p, foes); }
    set(p, foes);
    const { why, type } = p.box().skills[0];
    assert.ok(why, `${what} is grey`);
    let said = p.say(type);
    if (later) { w.combat.round(p.player); said = p.heard(); }
    assert.ok(said.includes(why), `${what}: the button says "${why}", the game "${said}"`);
    w.combat.disengage(p.player);
    w.game.leave(p.player);
    for (const m of foes) w.combat.monsters.delete(m);
  });
});

test('a button that isn\'t grey works: ready, free or cast', () => {
  const w = world();
  const done = /You ready|feel blessed|world seems to slow|patience settles|You prepare|You get ready|Iron stance|Divine|crowd onto|not going down|mark the|judgment on|forge|flame|shield|Snare|cast (Mend|Blessing|Haste)|Renewal|Mage Armour|Endure|shadows|anywhere to hide|You step/;
  const all = Object.keys(SKILLS).filter((id) => SKILLS[id].verb && SKILLS[id].timing !== 'passive');
  let tried = 0;
  for (const calm of [true, false]) {
    for (const id of all) {
      const p = w.join(w.next(), { skills: [id], level: 95 });
      const foes = calm ? [] : w.rats(1);
      if (!calm) fight(w, p, foes);
      p.ch.hits = 5;
      const [b] = p.box().skills;
      if (!b.why && !b.fill) { tried++; assert.match(p.say(b.type), done, `${id}, ${calm ? 'out of' : 'in'} a fight`); }
      w.combat.disengage(p.player);
      w.game.leave(p.player);
      for (const m of foes) w.combat.monsters.delete(m);
    }
  }
  assert.ok(tried > 40, `${tried} tried`);
});

test('lit: ready for your turn, or still working with the rounds left', () => {
  const w = world();
  const ana = w.join('Ana', { skills: ['heavy-blow', 'evade', 'iron-stance', 'mage-armour', 'mark-prey', 'snare'] });
  assert.equal(ana.button('snare').lit, undefined);
  ana.say('snare');
  assert.equal(ana.button('snare').lit, true);
  delete ana.ch.snareSet;
  ana.say('cast armour');
  assert.equal(ana.button('mage-armour').lit, 50);
  const [a, b] = w.rats(2);
  fight(w, ana, [a, b]);
  ana.say('heavy'); ana.say('evade'); ana.say('stance'); ana.say('mark');
  assert.deepEqual(['heavy-blow', 'evade', 'iron-stance', 'mark-prey'].map((id) => ana.button(id).lit), [true, true, 5, 5]);
  ana.say('kill 2');
  assert.equal(ana.button('mark-prey').lit, undefined, 'the mark is on the other one');
});

test('the Help row: your group here, and each spell\'s own reason for each of them', () => {
  const w = world();
  const pia = w.join('Pia', { className: 'priest', skills: ['mend', 'cleanse', 'smite', 'guard'] });
  const bram = w.join('Bram');
  const cyra = w.join('Cyra');
  assert.equal('helping' in pia.box(), false);
  assert.match(pia.button('guard').why, /Pick one of your group in the Help row first/);
  w.band(pia, bram, cyra);
  cyra.ch.room = 'west-square/menhir';
  assert.deepEqual(pia.box().helping, ['Bram']);
  assert.equal('helping' in bram.box(), false, 'nothing Bram knows helps others');
  bram.ch.poison = { type: 'venom', kind: 'venom', rounds: 3 };
  assert.deepEqual(pia.button('mend').friends, ['Bram isn\'t hurt.']);
  assert.deepEqual(pia.button('cleanse').friends, [null]);
  assert.equal(pia.button('smite').friends, undefined);
  assert.equal(pia.say('cast mend Bram'), 'Bram isn\'t hurt.');
  bram.ch.hits = 5;
  assert.deepEqual(pia.button('mend').friends, [null]);
  assert.match(pia.say('cast mend Bram'), /Your Mend heals Bram/);
  assert.deepEqual(pia.button('guard').friends, ['You and Bram aren\'t fighting the same foe.']);
  assert.equal(pia.say('guard Bram'), 'You and Bram aren\'t fighting the same foe.');
  const foes = w.rats(1);
  fight(w, pia, foes); fight(w, bram, foes);
  assert.deepEqual(pia.button('guard').friends, [null]);
  pia.say('guard Bram');
  assert.equal(pia.button('guard').lit, 5);
});

test('Flee and Drink: only in a fight, and grey for the command\'s own reason', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.ch.inventory = [];
  assert.equal('flee' in ana.box(), false);
  fight(w, ana, w.rats(1));
  assert.deepEqual(ana.box().flee, {});
  assert.equal('drink' in ana.box(), false, 'none to drink');
  const id = Object.keys(w.game.inventory.templates).find((k) => /healing-draught/.test(k));
  ana.ch.inventory = [{ t: id }, { t: id }];
  assert.equal(ana.box().drink.count, 2);
  assert.equal(ana.say(ana.box().drink.type), ana.box().drink.why, 'not hurt');
  ana.ch.hits = 5;
  assert.equal(ana.box().drink.why, undefined);
  assert.match(ana.say(ana.box().drink.type), /You drink the healing draught/);
  assert.equal(ana.box().drink.count, 1);
  assert.equal(ana.say(ana.box().drink.type), ana.box().drink.why, 'no time');
  ana.player.fight.skipNext = false;
  ana.say('flee'); // the dice say no
  assert.equal(ana.say('flee'), ana.box().flee.why);
});

test('sent when a friend changes something, and not when nothing has', () => {
  const w = world();
  const ana = w.join('Ana');
  const [a] = w.rats(1);
  fight(w, ana, [a]);
  w.game.sendStatus(ana.player);
  ana.statuses.length = 0;
  w.game.panel.tick();
  assert.equal(ana.statuses.length, 0);
  a.hits = 100;
  w.game.panel.tick();
  assert.equal(ana.statuses.length, 1);
  assert.equal(ana.statuses[0].foes[0].word, 'nearly dead');
});

test('no class has more buttons than the draft counted', () => {
  for (const c of Object.values(CLASSES)) {
    const n = c.skills.filter(([, id]) => !SKILLS[id] || (SKILLS[id].verb && SKILLS[id].timing !== 'passive')).length;
    assert.ok(n <= 14, `${c.name}: ${n}`);
  }
});
