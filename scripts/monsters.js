// Writes design/monsters.md, the master monster reference, from the area
// files (the user's request, 25 November 2026). The area files are what
// the game uses, so the document is always built from them, never edited
// by hand.
// Usage: npm run monsters            rewrite design/monsters.md
//        node scripts/monsters.js --check   exit 1 if it's out of date
const fs = require('fs');
const path = require('path');
const { buildWorld, readAreaFiles, parseArea } = require('../server/areas');
const R = require('../server/combat-rules');
const { formatMoney } = require('../server/items');
const questScript = require('../server/quest-script');

const AREAS_DIR = path.join(__dirname, '..', 'areas');
const DOC = path.join(__dirname, '..', 'design', 'monsters.md');

const HABITS = {
  aggressive: 'attacks on sight',
  huge: 'huge (a group fight: at least twice the Hits, and twice the pay)',
  fast: 'fast',
  hunter: 'chases you when you flee',
  'gun-shy': 'may run from gunfire',
  animal: 'animal (no coins)',
  harmless: 'never hits back',
  yields: 'gives up instead of dying (no corpse, no loot)',
};
const KIND_XP = { weak: 1, ordinary: 1, tough: 2, named: 5 };
const KIND_COINS = { weak: 0.5, ordinary: 1, tough: 2, named: 5 };

const cell = (s) => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');

// Which quests use a monster (kill steps and task fights).
function questsFor(id) {
  const out = [];
  for (const q of Object.values(questScript.quests || {})) {
    if (q.steps.some((s) => (s.type === 'kill' && s.monster === id) || (s.type === 'task' && s.fight && s.fight.monster === id))) out.push(q.title);
  }
  return out;
}

function buildMonsterDoc(files = readAreaFiles(AREAS_DIR)) {
  const world = buildWorld(files, null);
  const names = {};
  const fileOf = {};
  for (const [file, text] of Object.entries(files)) {
    const { area } = parseArea(text, file);
    if (area.id) { names[area.id] = area.name || area.id; fileOf[area.id] = file; }
  }
  const where = {};
  const mixed = new Set(); // in a mixed pair somewhere (design/archive/west-road-mix-draft.md)
  const band = new Set(); // in a war band (design/archive/beast-wastes-draft.md)
  for (const s of world.spawns) {
    const room = world.rooms[s.room];
    (where[s.monster] = where[s.monster] || []).push(`${room ? room.name : s.room}${s.count > 1 ? ` x${s.count}` : ''}${s.mixed ? ' mixed' : ''}${s.band ? ` war band (room level ${s.band})` : ''}`);
    if (s.mixed) mixed.add(s.monster);
    if (s.band) band.add(s.monster);
  }
  // Patrols (design/archive/cliff-patrols-draft.md) and wanderers (design/archive/scaled-ones-draft.md).
  for (const [id, m] of Object.entries(world.monsters)) {
    if (!m.patrol) continue;
    const ends = [m.patrol.rooms[0], m.patrol.rooms[m.patrol.rooms.length - 1]].map((r) => world.rooms[r].name);
    (where[id] = where[id] || []).push(`patrols ${ends[0]} to ${ends[1]} and back (${m.patrol.rooms.length} rooms), a room every ${m.patrol.every / 60} minutes`);
  }
  const wanders = {};
  for (const r of Object.values(world.rooms)) {
    if (!r.wanders) continue;
    for (const id of r.wanders.monsters) (wanders[id] = wanders[id] || { rooms: [], min: r.wanders.min, max: r.wanders.max }).rooms.push(r.name);
  }
  for (const [id, w] of Object.entries(wanders)) {
    (where[id] = where[id] || []).push(`wanders in ${w.rooms.join(', ')} (its level set by the players there, ${w.min}-${w.max}; the level shown is for GMs' spawns)`);
  }
  // Behind a door (design/archive/lighthouse-draft.md): put in at each claim that rolls the adventure.
  for (const door of Object.values(world.rooms)) {
    if (!door.door) continue;
    for (const a of door.door.adventures) {
      const floors = new Map(); // the same random group in several rooms: one line
      for (const g of a.monsters) {
        const room = world.rooms[g.room].name;
        if (g.pool) {
          for (const id of g.pool) {
            const key = `${id}|${g.count}|${g.min}|${g.max}`;
            if (!floors.has(key)) {
              const entry = { rooms: [], g };
              floors.set(key, entry);
              (where[id] = where[id] || []).push(() => `behind the door of ${door.name}, adventure "${a.id}": ${entry.g.count} picked at random in each of ${entry.rooms.join(' and ')}, levels ${entry.g.min}-${entry.g.max}`);
            }
            floors.get(key).rooms.push(room);
          }
        } else {
          g.fixed.forEach(({ id, then }, i) => (where[id] = where[id] || []).push(`behind the door of ${door.name}, adventure "${a.id}": in ${room}${then ? ` (joins once ${g.fixed.slice(0, i).map((x) => world.monsters[x.id].name).join(' and ')} is down)` : ''}`));
        }
      }
    }
  }
  // In a dungeon (design/archive/hill-fort-draft.md): put in at each visit, to fit the players.
  const climbs = (area) => { // a dungeon that matches the group's level
    const door = Object.values(world.rooms).find((r) => r.area === area && r.dungeon && r.dungeon.matches);
    return door ? ` (for a group of level ${door.dungeon.matches.min}; one more for each level above, to ${door.dungeon.matches.max})` : '';
  };
  for (const [id, m] of Object.entries(world.monsters)) {
    if (!m.lair) continue;
    const f = m.fits || {};
    const four = (list, unit = '') => list.map((x) => `${x}${unit}`).join('/');
    const fits = [f.hits && `Hits ${four(f.hits, '%')}`, f.damage && `damage ${four(f.damage, '%')}`, f.levels && `level ${four(f.levels)}`, f.kinds && four(f.kinds)].filter(Boolean);
    (where[id] = where[id] || []).push(`${world.rooms[m.lair].name}, once a visit${fits.length ? `; for 1/2/3/4 players: ${fits.join(', ')}${f.hits ? ' (coins and experience follow its Hits)' : ''}` : ''}${climbs(m.area)}`);
  }
  for (const r of Object.values(world.rooms)) {
    if (r.each) for (const id of r.each.monsters) (where[id] = where[id] || []).push(`${r.name}, one for each player, levels ${r.each.min}-${r.each.max}${climbs(r.area)}`);
  }
  const ids = Object.keys(world.monsters).sort((a, b) => {
    const A = world.monsters[a]; const B = world.monsters[b];
    return A.area.localeCompare(B.area) || A.level - B.level || a.localeCompare(b);
  });
  const total = ids.length;
  const lines = [
    '# Iron Torvah: monsters',
    '',
    '**Generated by `npm run monsters` from the area files. Do not edit by',
    'hand:** change the monster in its area file and run `npm run monsters`',
    'again. `npm run check-areas` and `npm test` fail while this document is',
    'out of date.',
    '',
    `${total} monsters in ${new Set(ids.map((id) => world.monsters[id].area)).size} areas.`,
    'Hits, damage, attack and defence come from the approved level-and-kind',
    'rules (`server/combat-rules.js`). Coins are what one carries (level to',
    '3 x level copper bits, x0.5 weak, x2 tough, x5 named; animals and',
    'yielding monsters carry none). Experience is for a character of the',
    'same level (more for higher-level foes, less for lower). Monsters come',
    'back 10 minutes after they die. What the creatures are and where they',
    'come from is in the notes (3.5 The beastmen, 3.6 Wilderness and travel).',
  ];
  let area = null;
  for (const id of ids) {
    const m = world.monsters[id];
    if (m.area !== area) {
      area = m.area;
      lines.push('', `## ${names[area] || area} (\`areas/${fileOf[area] || '?'}\`)`, '');
      lines.push('| Monster | Id | Level | Kind | Hits | Damage | Attack / defence | Habits | Where | Loot | Coins | Experience | Quests |');
      lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    }
    const s = R.monsterStats(m.level, m.kind, m.flags.includes('huge'));
    if (m.hits) s.hits = m.hits;
    const big = m.flags.includes('huge') ? R.HUGE : 1;
    const noCoins = m.flags.includes('animal') || m.flags.includes('yields');
    const mult = (KIND_COINS[m.kind] || 1) * big;
    const coins = noCoins ? 'none' : `${formatMoney(Math.floor(m.level * mult))} to ${formatMoney(Math.floor(3 * m.level * mult))}`;
    const xp = 10 * m.level * (KIND_XP[m.kind] || 1) * big;
    const elements = [
      ...((m.weak || []).length ? [`weak to ${m.weak.join(' and ')}`] : []),
      ...((m.resists || []).length ? [`resists ${m.resists.join(' and ')}`] : []),
      // Strengths and weaknesses (design/archive/boss-traits-draft.md).
      ...Object.entries(m.hurts || {}).map(([k, pct]) => `${k} do ${pct}% to it`),
      ...(m.armour ? [m.armour === 'none' ? 'no armor' : 'thick armor (half as much again)'] : []),
      ...(m.swings ? [m.swings === 'wild' ? 'wild swings (20% less likely to hit, 40% more damage)' : 'sure swings (20% more likely to hit, 25% less damage)'] : []),
      ...(m.quick ? ['quick (30% harder to hit)'] : []),
      // What a critical miss does to it (design/archive/critical-misses-draft.md);
      // tooth and claw (the default) isn't written out.
      ...(m.attacks === 'weapon' ? ['fights with a weapon'] : m.attacks === 'spirit' ? ['a spirit (nothing to hurt)'] : []),
      // Poison (design/archive/poison-draft.md).
      ...(m.poison === 'venom' ? ['venomous bite (10% of hits: 1 Hit a round for 5 rounds)'] : []),
      ...(m.poison === 'numbing' ? ['numbing bite (10% of hits: -20% to hit for 3 rounds)'] : []),
      // Burning (design/archive/burning-draft.md).
      ...(m.burns ? [`flame attack (10% of hits: burns 1-${2 + Math.floor(m.level / 10)} a round for 3 rounds)`] : []),
      // Paralysis and slow (design/archive/conditions-draft.md).
      ...(m.paralyses ? ['paralyses (10% of hits, Will resists: frozen 2 rounds)'] : []),
      // Rivals (design/archive/border-draft.md).
      ...(m.rival ? [`a quarter fewer Hits while ${world.monsters[m.rival.id].name} is dead`] : []),
      // Bosses outside the dungeons fit the fight (design/archive/boss-odds-draft.md).
      ...(m.fits && !m.lair ? [`fits the fight: with 1/2/3/4 players, Hits ${m.fits.hits.map((x) => `${x}%`).join('/')} and damage ${(m.fits.damage || [100, 100, 100, 100]).map((x) => `${x}%`).join('/')} of what's shown (coins and experience don't change)`] : []),
      ...(m.slows ? ['slows (10% of hits: every other round for 5 rounds)'] : []),
    ];
    const habits = [...(mixed.has(id) ? ['sometimes attacks on sight (mixed pairs)'] : []), ...(m.flags.length ? m.flags.map((f) => HABITS[f] || f) : (mixed.has(id) ? [] : ['waits to be attacked'])), ...(band.has(id) ? ['fights in a war band (the band shares the coins and experience of one room-level monster)'] : []), ...elements].join(', ');
    const loot = [...(m.sureMastercrafted ? ['always a mastercrafted item of its tier'] : []),
      ...m.loot.map((l) => `${(world.items[l.item] && world.items[l.item].name) || l.item} ${l.chance}%`),
      ...(m.prizes ? [`for each player, a ${m.prizes.chance}% chance of one for their class: ${m.prizes.items.map((g) => `${world.items[g.item].name} (${g.classes ? g.classes.join(', ') : 'any class'})`).join('; ')}`] : [])].join(', ') || 'none';
    const quests = questsFor(id);
    lines.push(`| ${cell(m.name)} | \`${id}\` | ${m.level} | ${m.kind} | ${s.hits} | ${s.min}-${s.max} | ${s.attack} / ${s.defence} | ${cell(habits)} | ${cell((where[id] || ['nowhere (spawned by GMs)']).map((x) => (typeof x === 'function' ? x() : x)).join(', '))} | ${cell(loot)} | ${coins} | ${xp} | ${cell(quests.join(', ') || '-')} |`);
  }
  // Descriptions, after the tables.
  lines.push('', '## Descriptions', '');
  for (const id of ids) lines.push(`- **${world.monsters[id].name}** (\`${id}\`): ${world.monsters[id].description}`);
  return `${lines.join('\n')}\n`;
}

// True if design/monsters.md matches the area files.
function upToDate(files) {
  const want = buildMonsterDoc(files);
  const have = fs.existsSync(DOC) ? fs.readFileSync(DOC, 'utf8').replace(/\r\n/g, '\n') : '';
  return have === want;
}

if (require.main === module) {
  if (process.argv.includes('--check')) {
    if (!upToDate()) { console.log('design/monsters.md is out of date. Run: npm run monsters'); process.exit(1); }
    console.log('design/monsters.md is up to date.');
  } else {
    fs.writeFileSync(DOC, buildMonsterDoc());
    console.log('Wrote design/monsters.md.');
  }
}

module.exports = { buildMonsterDoc, upToDate, DOC };
