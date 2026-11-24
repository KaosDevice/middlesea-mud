// Area files: one plain text file per area, in areas/. This reads them,
// checks them, and turns them into rooms the game can use.
//
// Format (lines starting with # are comments):
//   area: <id>
//   name: <area name>
//
//   room: <id>
//   name: <room name>
//   light: sunlit | normal | dim | dark          (optional, default normal)
//   terrain: city | indoors | wild | mine | tunnel  (optional, default city)
//   rest: inn | campsite                          (optional: faster healing)
//   exits: north=<room>, east=<other-area>/<room>
//   description:
//     Indented lines, as many as you like.
//
//   monster: <id>
//   name: <name, e.g. "a mine rat">
//   level: <number>
//   kind: weak | ordinary | tough | named         (optional, default ordinary)
//   flags: aggressive, fast, hunter, gun-shy      (optional)
//   keywords: rat, vermin                         (optional; default: words of the name)
//   spawn: <room> x2, <room>                      (optional; rooms it appears in)
//   description:
//     Indented lines.
const fs = require('fs');
const path = require('path');

const DIRECTIONS = ['north', 'east', 'south', 'west', 'up', 'down'];
const LIGHT = ['sunlit', 'normal', 'dim', 'dark'];
const TERRAIN = ['city', 'indoors', 'wild', 'mine', 'tunnel'];
const REST = ['inn', 'campsite'];
const MONSTER_KINDS = ['weak', 'ordinary', 'tough', 'named'];
// aggressive: attacks on sight. fast: closes two range bands a round.
// hunter: may follow you when you flee. gun-shy: may run from firearms.
const MONSTER_FLAGS = ['aggressive', 'fast', 'hunter', 'gun-shy'];
const ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const AREA_EXT = '.txt';

// Parse one file. Returns { area, rooms, errors }; nothing is checked
// against other files here.
function parseArea(text, file) {
  const errors = [];
  const err = (line, msg) => errors.push({ file, line, msg });
  const area = { id: null, name: null, line: 0 };
  const rooms = [];
  const monsters = [];
  let room = null;
  let monster = null;
  let current = null; // the room or monster being read
  let inDescription = false;

  const lines = text.split(/\r?\n/);
  lines.forEach((raw, i) => {
    const n = i + 1;
    if (inDescription) {
      if (/^\s+\S/.test(raw)) { current.description.push(raw.trim()); return; }
      if (raw.trim() === '') { current.description.push(''); return; }
      inDescription = false;
    }
    const line = raw.trim();
    if (line === '' || line.startsWith('#')) return;
    const m = /^([a-z]+):\s*(.*)$/.exec(line);
    if (!m) return err(n, `Can't read this line: "${line}". Expected "field: value".`);
    const [, field, value] = m;

    if (field === 'area') {
      if (area.id) return err(n, 'A second "area:" line. Use one file per area.');
      if (!ID_RE.test(value)) return err(n, `Area id "${value}" must be lower-case letters, numbers and hyphens.`);
      area.id = value;
      area.line = n;
      return undefined;
    }
    if (field === 'room') {
      if (!ID_RE.test(value)) return err(n, `Room id "${value}" must be lower-case letters, numbers and hyphens.`);
      room = { id: value, line: n, name: null, light: 'normal', terrain: 'city', rest: null, exits: {}, exitLines: {}, description: [] };
      rooms.push(room);
      monster = null;
      current = room;
      return undefined;
    }
    if (field === 'monster') {
      if (!ID_RE.test(value)) return err(n, `Monster id "${value}" must be lower-case letters, numbers and hyphens.`);
      monster = { id: value, line: n, name: null, level: null, kind: 'ordinary', flags: [], spawns: [], keywords: [], description: [] };
      monsters.push(monster);
      room = null;
      current = monster;
      return undefined;
    }
    if (!current) {
      if (field === 'name') { area.name = value; return undefined; }
      return err(n, `"${field}:" must come after a "room:" or "monster:" line.`);
    }
    if (monster) {
      switch (field) {
        case 'name': monster.name = value; break;
        case 'level': {
          const lv = Number(value);
          if (!Number.isInteger(lv) || lv < 1 || lv > 100) err(n, 'Level must be a whole number from 1 to 100.');
          else monster.level = lv;
          break;
        }
        case 'kind':
          if (!MONSTER_KINDS.includes(value)) err(n, `Kind must be one of: ${MONSTER_KINDS.join(', ')}.`);
          else monster.kind = value;
          break;
        case 'flags':
          for (const f of value.split(',').map((s) => s.trim()).filter(Boolean)) {
            if (!MONSTER_FLAGS.includes(f)) err(n, `Unknown flag "${f}". Use: ${MONSTER_FLAGS.join(', ')}.`);
            else monster.flags.push(f);
          }
          break;
        case 'keywords':
          monster.keywords = value.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
          break;
        case 'spawn':
          // e.g. "spawn: cellar x2, yard" - a room, and optionally how many.
          for (const part of value.split(',').map((s) => s.trim()).filter(Boolean)) {
            const sp = /^(\S+?)(?:\s+x(\d+))?$/.exec(part);
            if (!sp) { err(n, `Can't read spawn "${part}". Write it like cellar x2.`); continue; }
            monster.spawns.push({ room: sp[1], count: Number(sp[2] || 1), line: n });
          }
          break;
        case 'description': inDescription = true; break;
        default: err(n, `Unknown field "${field}:" for a monster.`);
      }
      return undefined;
    }
    switch (field) {
      case 'name': room.name = value; break;
      case 'light':
        if (!LIGHT.includes(value)) err(n, `Light must be one of: ${LIGHT.join(', ')}.`);
        else room.light = value;
        break;
      case 'terrain':
        if (!TERRAIN.includes(value)) err(n, `Terrain must be one of: ${TERRAIN.join(', ')}.`);
        else room.terrain = value;
        break;
      case 'rest':
        if (!REST.includes(value)) err(n, `Rest must be one of: ${REST.join(', ')}.`);
        else room.rest = value;
        break;
      case 'exits':
        for (const part of value.split(',').map((s) => s.trim()).filter(Boolean)) {
          const e = /^([a-z]+)\s*=\s*(\S+)$/.exec(part);
          if (!e) { err(n, `Can't read exit "${part}". Write it like north=east-square.`); continue; }
          const [, dir, target] = e;
          if (!DIRECTIONS.includes(dir)) { err(n, `"${dir}" isn't a direction. Use: ${DIRECTIONS.join(', ')}.`); continue; }
          if (room.exits[dir]) { err(n, `Two exits ${dir} from room "${room.id}".`); continue; }
          room.exits[dir] = target;
          room.exitLines[dir] = n;
        }
        break;
      case 'description': inDescription = true; break;
      default: err(n, `Unknown field "${field}:".`);
    }
    return undefined;
  });

  if (!area.id) err(1, 'The file needs an "area: <id>" line at the top.');
  const seen = new Set();
  for (const r of rooms) {
    if (seen.has(r.id)) err(r.line, `Room "${r.id}" appears twice in this file.`);
    seen.add(r.id);
    if (!r.name) err(r.line, `Room "${r.id}" has no "name:".`);
    while (r.description.length && r.description[r.description.length - 1] === '') r.description.pop();
    if (!r.description.length) err(r.line, `Room "${r.id}" has no description.`);
  }
  const seenMonsters = new Set();
  for (const m of monsters) {
    if (seenMonsters.has(m.id)) err(m.line, `Monster "${m.id}" appears twice in this file.`);
    seenMonsters.add(m.id);
    if (!m.name) err(m.line, `Monster "${m.id}" has no "name:".`);
    if (!m.level) err(m.line, `Monster "${m.id}" has no "level:".`);
    while (m.description.length && m.description[m.description.length - 1] === '') m.description.pop();
    if (!m.description.length) err(m.line, `Monster "${m.id}" has no description.`);
  }
  return { area, rooms, monsters, errors };
}

// Words a player can use to target a monster: its keywords, or else the
// words of its name without "a", "an" or "the".
function keywordsFor(m) {
  if (m.keywords.length) return m.keywords;
  return m.name.toLowerCase().split(/\s+/).filter((w) => !['a', 'an', 'the', 'of'].includes(w));
}

// Build the whole world from a set of { file: text }. Returns
// { rooms, errors }; rooms are keyed "<area>/<room>". If errors is not
// empty, the rooms should not be used.
function buildWorld(files, startRoom) {
  const errors = [];
  const parsed = [];
  const areaFiles = new Map();
  for (const [file, text] of Object.entries(files)) {
    const p = parseArea(text, file);
    errors.push(...p.errors);
    if (p.area.id) {
      if (areaFiles.has(p.area.id)) {
        errors.push({ file, line: p.area.line, msg: `Area "${p.area.id}" is also used by ${areaFiles.get(p.area.id)}.` });
      } else areaFiles.set(p.area.id, file);
    }
    parsed.push(p);
  }

  const rooms = {};
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const r of p.rooms) {
      rooms[`${p.area.id}/${r.id}`] = {
        id: `${p.area.id}/${r.id}`,
        area: p.area.id,
        name: r.name,
        light: r.light,
        terrain: r.terrain,
        rest: r.rest,
        description: r.description.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 '),
        exits: {},
      };
    }
  }
  // Resolve exits: a plain room id means this area; "area/room" another.
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const r of p.rooms) {
      for (const [dir, target] of Object.entries(r.exits)) {
        const full = target.includes('/') ? target : `${p.area.id}/${target}`;
        if (!rooms[full]) {
          errors.push({ file: areaFiles.get(p.area.id), line: r.exitLines[dir], msg: `Exit ${dir} from "${r.id}" goes to "${target}", which doesn't exist.` });
        } else rooms[`${p.area.id}/${r.id}`].exits[dir] = full;
      }
    }
  }
  // Monsters: keyed "<area>/<monster>", with spawn rooms resolved like exits.
  const monsters = {};
  const spawns = [];
  for (const p of parsed) {
    if (!p.area.id) continue;
    for (const m of p.monsters) {
      const id = `${p.area.id}/${m.id}`;
      monsters[id] = {
        id, area: p.area.id, name: m.name, level: m.level, kind: m.kind, flags: m.flags,
        keywords: keywordsFor(m),
        description: m.description.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 '),
      };
      for (const s of m.spawns) {
        const full = s.room.includes('/') ? s.room : `${p.area.id}/${s.room}`;
        if (!rooms[full]) {
          errors.push({ file: areaFiles.get(p.area.id), line: s.line, msg: `Monster "${m.id}" spawns in "${s.room}", which doesn't exist.` });
        } else spawns.push({ monster: id, room: full, count: s.count });
      }
    }
  }
  if (startRoom && !rooms[startRoom]) errors.push({ file: '(world)', line: 0, msg: `The starting room "${startRoom}" doesn't exist.` });
  return { rooms, monsters, spawns, errors };
}

function readAreaFiles(dir) {
  const files = {};
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith(AREA_EXT)).sort()) {
    files[name] = fs.readFileSync(path.join(dir, name), 'utf8');
  }
  return files;
}

function loadWorld(dir, startRoom) {
  return buildWorld(readAreaFiles(dir), startRoom);
}

const formatError = (e) => (e.line ? `${e.file}, line ${e.line}: ${e.msg}` : `${e.file}: ${e.msg}`);

module.exports = {
  parseArea, buildWorld, loadWorld, readAreaFiles, formatError,
  DIRECTIONS, LIGHT, TERRAIN, REST, MONSTER_KINDS, MONSTER_FLAGS, AREA_EXT,
};
