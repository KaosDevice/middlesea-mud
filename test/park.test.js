// The Prefect's Park, the dungeon for levels 35 to 40 (design/archive/park-draft.md,
// approved 23 December 2026): its rooms, who is in them, the calf and its
// mother, Prefect Shu giving up and what he leaves, Tuuli and Jarmo. The
// rules every dungeon shares are tested in dungeon-rules.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server/index');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'iron-torvah-test-'));
const EVEN = { str: 5, dex: 5, hea: 5, int: 5, spi: 5, wil: 5 };
const plain = (t) => t.replace(/\{[a-z]+\}|\{\/\}/g, '');
const S = (id) => `park/${id}`;

function world({ pct = () => false, fumbles } = {}) {
  const made = createServer({ dataDir: tempDir(), log: () => {}, rng: { pct, range: (lo) => lo }, ...(fumbles ? { fumbles } : {}) });
  const { game } = made;
  const join = (name, { level = 35, room = S('park-notice'), cls } = {}) => {
    const acc = made.accounts.register(`${name}acct`, 'secret1');
    made.accounts.createCharacter(acc, name);
    made.accounts.finishCharacter(acc, name, { ancestry: 'dwarf', spend: { ...EVEN } });
    Object.assign(acc.characters[0], { room, zone: { started: true, done: true }, level, ...(cls ? { className: cls } : {}) });
    const seen = [];
    const player = game.enter(acc, name, (t) => seen.push(plain(t)), () => {});
    const say = (cmd) => { seen.length = 0; game.command(player, cmd); return seen.join('\n'); };
    say('prompt off');
    const go = (id) => { game.combat.disengage(player); player.character.room = S(id); seen.length = 0; };
    return { player, ch: player.character, seen, say, go };
  };
  const one = (id) => [...game.combat.monsters].find((m) => m.template === S(id));
  const kill = (p, id) => game.combat.gmKill(p.player, one(id));
  return { ...made, join, one, kill };
}

test('fifteen rooms inside and one outside, north of the Mastodon Ground', () => {
  const { game } = world();
  const inside = game.dungeons.inside(S('park-notice'));
  assert.equal(inside.size, 15);
  assert.equal(Object.keys(game.rooms).filter((id) => id.startsWith('park/')).length, 16);
  assert.equal(game.rooms['beast-wastes/mastodon-ground'].exits.north, S('park-notice'));
  assert.deepEqual(game.rooms[S('park-notice')].dungeon, { dir: 'in', level: 35, name: 'the Prefect\'s Park', matches: { min: 35, max: 40, eases: 3 } });
  const camps = [...inside].filter((id) => game.rooms[id].rest);
  assert.deepEqual(camps.sort(), [S('cook-tent'), S('guest-house')]);
  for (const camp of camps) {
    for (const id of [camp, ...Object.values(game.rooms[camp].exits)]) {
      const { each } = game.rooms[id];
      for (const m of each ? each.monsters : []) assert.ok(!game.combat.templates[m].flags.includes('aggressive'), `${m} in ${id}`);
    }
  }
  assert.ok(!game.combat.slots.some((s) => s.room.startsWith('park/')), 'nothing lives there between visits');
});

test('who is where, for one to four', () => {
  for (const n of [1, 2, 3, 4]) {
    const w = world();
    const team = ['Ana', 'Bram', 'Cyra', 'Dov'].slice(0, n).map((x) => w.join(x));
    team[0].say('enter');
    const count = {};
    for (const m of w.game.combat.monsters) {
      if (!m.dungeon) continue;
      const k = `${m.room.split('/')[1]} ${m.template.split('/')[1]}`;
      count[k] = (count[k] || 0) + 1;
    }
    const want = { 'cat-run renzu': 1, 'cat-run cheetah': 1, 'cat-run second-cheetah': 1, 'records-office mingo': 1, 'powder-court hesh': 1, 'calf-yard tiger': 1, 'hunting-pavilion shu': 1, 'hunting-pavilion mastodon': 1, 'falcon-mews falconer': n };
    for (const r of ['gatehouse', 'raked-walk', 'map-room', 'lantern-steps']) want[`${r} park-guard`] = n;
    for (const r of ['beaters-camp', 'animal-pens']) want[`${r} beater`] = n;
    assert.deepEqual(count, want);
  }
});

test('level 34 is turned away, and everything goes up with the group, to 40', () => {
  const low = world().join('Ana', { level: 34 });
  assert.match(low.say('enter'), /too dangerous for you yet\. Come back at level 35\./);
  for (const [level, up] of [[35, 0], [38, 3], [40, 5], [60, 5]]) {
    const w = world();
    w.join('Ana', { level }).say('enter');
    assert.equal(w.one('hesh').level, 35 + up);
    assert.equal(w.one('mastodon').level, 28 + up);
  }
});

test('bosses ease between new tiers of gear: 3% fewer Hits a level past 35, and none off at 40', () => {
  const { monsterStats } = require('../server/combat-rules');
  for (const [level, ease] of [[35, 1], [36, 0.97], [39, 0.88], [40, 1]]) {
    const w = world();
    w.join('Ana', { level }).say('enter');
    assert.equal(w.one('hesh').maxHits, Math.round(monsterStats(level, 'named').hits * 25 * ease / 100), `level ${level}`);
  }
});

test('Renzu, Mingo and Hesh bar the way north; the tiger bars nothing', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  for (const [room, id, words, next] of [
    ['cat-run', 'renzu', /"They like you to stay on this side,"/, 'raked-walk'],
    ['records-office', 'mingo', /"I issue the passes\."/, 'powder-court'],
    ['powder-court', 'hesh', /"That's far enough,"/, 'lantern-steps'],
  ]) {
    ana.go(room);
    assert.match(ana.say('north'), words);
    assert.equal(ana.ch.room, S(room));
    w.kill(ana, id);
    w.game.combat.disengage(ana.player);
    ana.say('north');
    assert.equal(ana.ch.room, S(next));
  }
  ana.go('calf-yard');
  ana.say('west');
  assert.equal(ana.ch.room, S('animal-pens'));
});

test('the calf: not past the tiger; then its mother leaves, and everybody inside hears it', () => {
  const w = world();
  const [ana, bram, cyra] = [w.join('Ana'), w.join('Bram'), w.join('Cyra', { level: 20 })];
  ana.say('enter');
  bram.go('cook-tent');
  ana.go('calf-yard');
  assert.match(ana.say('look'), /A mastodon calf stands in the pen/);
  assert.match(ana.say('open pen'), /there's a tiger on it/);
  assert.ok(w.one('mastodon'));
  w.kill(ana, 'tiger');
  w.game.combat.disengage(ana.player);
  assert.equal(ana.say('open'), 'Open what?');
  assert.match(ana.say('open box'), /can't open "box"/);
  bram.seen.length = 0; cyra.seen.length = 0;
  const out = ana.say('open the pen');
  assert.match(out, /The calf looks at it[\s\S]*Up at the pavilion, a fence goes down/);
  assert.match(bram.seen.join('\n'), /a fence goes down/);
  assert.doesNotMatch(cyra.seen.join('\n'), /fence/, 'outside, nobody hears');
  assert.equal(w.one('mastodon'), undefined);
  assert.ok(w.one('shu'));
  assert.match(ana.say('look'), /The pen is empty/);
  assert.match(ana.say('open pen'), /The pen is empty/);
  // Back again on the next visit.
  w.game.dungeons.reset(S('park-notice'));
  w.game.dungeons.visits.clear();
  ana.go('park-notice');
  ana.say('enter alone');
  assert.ok(w.one('mastodon'));
  ana.go('calf-yard');
  assert.match(ana.say('look'), /A mastodon calf stands/);
});

test('"open pen" does nothing anywhere else', () => {
  const ana = world().join('Ana');
  assert.match(ana.say('open pen'), /You can't open "pen"\./);
});

test('let out in the middle of the last fight, the mother leaves it, and Shu fights on', () => {
  const w = world();
  const [ana, bram] = [w.join('Ana'), w.join('Bram')];
  ana.say('enter');
  ana.go('calf-yard');
  w.kill(ana, 'tiger');
  w.game.combat.disengage(ana.player);
  bram.go('hunting-pavilion');
  const [shu, mother] = [w.one('shu'), w.one('mastodon')];
  for (const m of [shu, mother]) w.game.combat.engage(bram.player, m, 2);
  ana.say('open pen');
  assert.deepEqual([...bram.player.fight.foes.keys()], [shu]);
});

test('beaten in the pavilion instead, she gives up and fetches the calf herself', () => {
  const w = world();
  const ana = w.join('Ana');
  ana.say('enter');
  ana.go('hunting-pavilion');
  w.kill(ana, 'mastodon');
  assert.match(ana.seen.join('\n'), /The mastodon has had enough/);
  assert.equal((w.game.combat.corpses.get(S('hunting-pavilion')) || []).length, 0);
  ana.go('calf-yard');
  assert.match(ana.say('look'), /The pen is empty/);
});

test('Shu gives up, and leaves something mastercrafted and a prize for each who earned one', () => {
  const w = world({ pct: () => true });
  const [ana, bram] = [w.join('Ana', { cls: 'mage' }), w.join('Bram', { cls: 'warrior' })];
  ana.say('enter');
  for (const p of [ana, bram]) p.go('hunting-pavilion');
  const shu = w.one('shu');
  w.game.combat.sharing.hurt(shu, bram.player, 5);
  w.kill(ana, 'shu');
  assert.match(ana.seen.join('\n'), /is beaten\.\nShu puts the whip down/);
  const [desk] = w.game.combat.corpses.get(S('hunting-pavilion'));
  assert.equal(desk.name, 'the Prefect\'s desk');
  assert.equal(desk.items.filter((i) => i.q === 'mastercrafted').length, 1);
  assert.deepEqual(desk.items.filter((i) => i.q !== 'mastercrafted').map((i) => i.t).sort(), [S('prefects-hat'), S('signed-release')]);
  bram.say('loot');
  assert.ok(bram.ch.inventory.some((i) => i.t === S('signed-release')));
  assert.ok(!bram.ch.inventory.some((i) => i.t === S('prefects-hat')));
});

test('with no luck, Shu still leaves the mastercrafted piece and no prizes', () => {
  const w = world();
  const ana = w.join('Ana', { cls: 'warrior' });
  ana.say('enter');
  ana.go('hunting-pavilion');
  w.kill(ana, 'shu');
  const [desk] = w.game.combat.corpses.get(S('hunting-pavilion'));
  assert.deepEqual(desk.items.map((i) => i.q), ['mastercrafted']);
});

test('Tuuli and Jarmo talk, and have gone home once Shu is beaten, until the next visit', () => {
  const w = world();
  const ana = w.join('Ana');
  assert.match(ana.say('talk tuuli'), /They took her calf/);
  ana.say('enter');
  ana.go('lockup');
  assert.match(ana.say('talk jarmo'), /you can open the pen/);
  ana.go('hunting-pavilion');
  w.kill(ana, 'shu');
  for (const [room, name] of [['lockup', /Jarmo/], ['park-notice', /Tuuli/]]) {
    ana.go(room);
    assert.doesNotMatch(ana.say('look'), name);
  }
  w.game.dungeons.reset(S('park-notice'));
  ana.go('park-notice');
  assert.match(ana.say('look'), /Tuuli, a hunter from the camps/);
});

test('Shu\'s move takes the mastodon: "brace" is the answer, and without her there is none', () => {
  const run = (calfOut, answer) => {
    const w = world();
    w.game.combat.fumbles = { pct: () => false, range: (lo) => lo };
    const ana = w.join('Ana');
    ana.say('enter');
    ana.go('hunting-pavilion');
    ana.ch.hits = 5000;
    if (calfOut) w.game.combat.monsters.delete(w.one('mastodon'));
    for (const id of calfOut ? ['shu'] : ['shu', 'mastodon']) w.game.combat.engage(ana.player, w.one(id), 2);
    for (let i = 0; i < 30 && !/lowers her head|no mastodon there/.test(ana.seen.join('\n')); i++) w.game.tick(1);
    if (answer) ana.say(answer);
    for (let i = 0; i < 12; i++) w.game.tick(1);
    return ana.seen.join('\n');
  };
  assert.match(run(false, null), /The mastodon comes across the hall at everybody/);
  assert.match(run(false, 'brace'), /You get your shoulder against a pillar/);
  const alone = run(true, null);
  assert.match(alone, /there's no mastodon there/);
  assert.doesNotMatch(alone, /comes across the hall/);
});

test('Mingo\'s needles jab, and don\'t bite', () => {
  const pcts = [];
  const w = world({ pct: () => true, fumbles: { pct: () => pcts.shift() || false, range: (lo) => lo } });
  const ana = w.join('Ana');
  ana.say('enter');
  ana.go('records-office');
  ana.ch.hits = 999;
  w.game.combat.engage(ana.player, w.one('mingo'), 0);
  pcts.push(false, true); // no critical hit; the poison takes
  w.game.combat.monsterAttacks(w.one('mingo'), ana.player);
  assert.match(ana.seen.join('\n'), /Mingo's jab stings with cold\. Your arm goes numb/);
});

test('no quest leads there: the park stands on its own', () => {
  assert.ok(!JSON.stringify(require('../server/quest-script').quests).includes('park/'));
});
