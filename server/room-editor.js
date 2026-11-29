// Rooms and areas: editing rooms from the GM screen (design/rooms-areas-
// draft.md, approved 28 November 2026). The area files stay the one true
// copy. A change is made to a copy of the file text, checked by the same
// area checker the game uses, and only then written: the old file is kept
// in data/area-backups/<area>/ (the last 20), and only the changed lines
// are rewritten, so comments and everything else stay as they were.
//
// Editable: name, description, exits (with the way back, "both ways"),
// light, terrain, rest, menhir, sign and search. New rooms can be added,
// joined to a room by an exit. Shops, trainers, healers, ropes, journeys
// and floor items stay in the files for now.
const fs = require('fs');
const path = require('path');
const { GameError } = require('./errors');
const { buildWorld, readAreaFiles, formatError, DIRECTIONS, LIGHT, TERRAIN, REST } = require('./areas');

const OPPOSITE = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
const KEEP_BACKUPS = 20;
const WRAP = 70;
const HEADER = /^(room|monster|item):\s*(\S+)\s*$/;
const NEW_ROOM_TEXT = 'A new room. Describe it here.';

// Wrap a description into indented lines, about 70 characters each, with a
// blank line between paragraphs.
function wrap(text) {
  const paragraphs = String(text || '').replace(/\r/g, '').split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const out = [];
  paragraphs.forEach((p, i) => {
    if (i) out.push('');
    let line = '';
    for (const word of p.split(' ')) {
      if (line && (`  ${line} ${word}`).length > WRAP) { out.push(`  ${line}`); line = word; }
      else line = line ? `${line} ${word}` : word;
    }
    if (line) out.push(`  ${line}`);
  });
  return out;
}

// The date on this PC ("2026-11-28"), for the comment above a new room.
const localDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// One line of text: no line breaks, no colour codes.
const oneLine = (s) => String(s || '').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();

// "The Chalk Pit" -> "chalk-pit".
function slug(name) {
  return String(name || '').toLowerCase().replace(/^the\s+/, '').replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'room';
}

// Where a room's lines are in a file: [start, end) of the room's own part
// (up to a journey, which comes last), and of the whole block.
function findRoom(lines, id) {
  const start = lines.findIndex((l) => { const m = HEADER.exec(l.trim()); return m && m[1] === 'room' && m[2] === id; });
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\S/.test(lines[i]) && HEADER.test(lines[i].trim())) { end = i; break; }
  }
  // Comments and blank lines just before the next block belong to it.
  while (end > start + 1 && (lines[end - 1].trim() === '' || lines[end - 1].trim().startsWith('#'))) end--;
  let own = end;
  for (let i = start + 1; i < end; i++) {
    if (/^journey:/.test(lines[i])) { own = i; break; }
  }
  return { start, end, own };
}

// The lines of a description that starts after line i ("description:").
function descriptionEnd(lines, i, end) {
  let last = i;
  for (let j = i + 1; j < end; j++) {
    if (/^\s+\S/.test(lines[j])) last = j;
    else if (lines[j].trim() === '') continue;
    else break;
  }
  return last + 1;
}

class RoomEditor {
  // areasDir: the area files. backupsDir: where old copies go. reload():
  // reloads the game's areas (server/index.js). game: for the hint to
  // players and the GM log. clock: for backup names.
  constructor({ areasDir, backupsDir, reload, game, clock = () => new Date() }) {
    this.areasDir = areasDir;
    this.backupsDir = backupsDir;
    this.reload = reload;
    this.game = game;
    this.clock = clock;
    this.lastWrite = 0;
  }

  // ---------- Reading ----------

  files() {
    const files = readAreaFiles(this.areasDir);
    const byArea = {};
    for (const [file, text] of Object.entries(files)) {
      const m = /^area:\s*(\S+)/m.exec(text);
      if (m) byArea[m[1]] = file;
    }
    return { files, byArea };
  }

  // The pick lists: areas, and each area's rooms.
  lists() {
    const areas = {};
    for (const [id, r] of Object.entries(this.game.rooms)) {
      if (!areas[r.area]) areas[r.area] = { id: r.area, name: r.areaName || r.area, rooms: [] };
      areas[r.area].rooms.push({ id, name: r.name });
    }
    const list = Object.values(areas).sort((a, b) => a.name.localeCompare(b.name));
    for (const a of list) a.rooms.sort((x, y) => x.name.localeCompare(y.name));
    return { areas: list, lights: LIGHT, terrains: TERRAIN, rests: REST };
  }

  // A room as the form shows it.
  room(id) {
    const r = this.game.rooms[id];
    if (!r) throw new GameError('Pick a room.');
    const fixed = [];
    if (r.shop) fixed.push(`a shop (${r.shop.name})`);
    if (r.trainer) fixed.push(`a ${r.trainer} trainer`);
    if (r.healer) fixed.push(`a healer (${r.healer})`);
    if (r.rope) fixed.push(`the guards' rope (${r.rope.dir})`);
    if (r.writing) fixed.push(`writing to read (${r.writing.words.join(', ')})`);
    if ((r.questDone || []).length) fixed.push(`words that change after a quest (${r.questDone.map((q) => q.quest).join(', ')})`);
    if ((r.journeys || []).length) fixed.push(`journeys (${r.journeys.map((j) => j.word).join(', ')})`);
    if ((r.floor || []).length) fixed.push('items on the floor');
    return {
      id, area: r.area, areaName: r.areaName, name: r.name,
      description: r.description,
      light: r.light, terrain: r.terrain, rest: r.rest || '', menhir: Boolean(r.menhir),
      sign: r.sign || '', search: r.search || '',
      exits: Object.fromEntries(DIRECTIONS.map((d) => [d, r.exits[d] || ''])),
      fixed,
    };
  }

  // ---------- Changing a file's text ----------

  // Set "field: value" in a room's own part: replace the first such line,
  // add it before the description if missing, or remove it (value null).
  setField(lines, at, field, value) {
    const re = new RegExp(`^${field}:`);
    const idx = [];
    for (let i = at.start + 1; i < at.own; i++) if (re.test(lines[i])) idx.push(i);
    if (value === null) {
      for (const i of idx.reverse()) { lines.splice(i, 1); at.own--; at.end--; }
      return;
    }
    const text = `${field}: ${value}`;
    if (idx.length) {
      lines[idx[0]] = text;
      for (const i of idx.slice(1).reverse()) { lines.splice(i, 1); at.own--; at.end--; }
      return;
    }
    let where = at.own;
    for (let i = at.start + 1; i < at.own; i++) if (/^description:/.test(lines[i])) { where = i; break; }
    lines.splice(where, 0, text);
    at.own++; at.end++;
  }

  setDescription(lines, at, text) {
    const wrapped = wrap(text);
    let i = -1;
    for (let j = at.start + 1; j < at.own; j++) if (/^description:/.test(lines[j])) { i = j; break; }
    if (i < 0) {
      lines.splice(at.own, 0, 'description:', ...wrapped);
      at.own += wrapped.length + 1; at.end += wrapped.length + 1;
      return;
    }
    const stop = descriptionEnd(lines, i, at.own);
    const removed = stop - (i + 1);
    lines.splice(i + 1, removed, ...wrapped);
    at.own += wrapped.length - removed; at.end += wrapped.length - removed;
  }

  // A room's exits as written in its file ("dir=target", in their order).
  readExits(lines, at) {
    const out = [];
    for (let i = at.start + 1; i < at.own; i++) {
      const m = /^exits:\s*(.*)$/.exec(lines[i]);
      if (!m) continue;
      for (const part of m[1].split(',').map((s) => s.trim()).filter(Boolean)) {
        const e = /^([a-z]+)\s*=\s*(\S+)$/.exec(part);
        if (e) out.push([e[1], e[2]]);
      }
    }
    return out;
  }

  writeExits(lines, at, exits) {
    this.setField(lines, at, 'exits', exits.length ? exits.map(([d, t]) => `${d}=${t}`).join(', ') : null);
  }

  // Set one exit of a room (full target id, or null to remove), written
  // the short way when it's in the same area.
  setExit(lines, at, area, dir, target) {
    const exits = this.readExits(lines, at).filter(([d]) => d !== dir);
    if (target) {
      const written = target.startsWith(`${area}/`) ? target.slice(area.length + 1) : target;
      const old = this.readExits(lines, at);
      const pos = old.findIndex(([d]) => d === dir);
      if (pos >= 0) exits.splice(pos, 0, [dir, written]);
      else exits.push([dir, written]);
    }
    this.writeExits(lines, at, exits);
  }

  // ---------- Saving ----------

  // Check the whole world with the changed files; throw the problems.
  check(files) {
    const world = buildWorld(files);
    if (world.errors.length) {
      throw new GameError(`Not saved. The area checker found problems:\n${world.errors.map(formatError).join('\n')}`);
    }
    return world;
  }

  backup(file, text) {
    const area = file.replace(/\.txt$/, '');
    const dir = path.join(this.backupsDir, area);
    fs.mkdirSync(dir, { recursive: true });
    const stamp = this.clock().toISOString().replace(/[:.]/g, '-');
    fs.writeFileSync(path.join(dir, `${stamp}.txt`), text);
    const all = fs.readdirSync(dir).filter((f) => f.endsWith('.txt')).sort();
    for (const old of all.slice(0, Math.max(0, all.length - KEEP_BACKUPS))) fs.unlinkSync(path.join(dir, old));
  }

  // Write the changed files (after a backup of each), reload the game, and
  // tell players in the touched rooms.
  commit(before, after, touched) {
    const changed = Object.keys(after).filter((f) => after[f] !== before[f]);
    if (!changed.length) return false;
    this.lastWrite = Date.now();
    for (const f of changed) {
      this.backup(f, before[f]);
      fs.writeFileSync(path.join(this.areasDir, f), after[f]);
    }
    if (this.reload) this.reload();
    for (const roomId of new Set(touched)) {
      for (const p of this.game.inRoom(roomId)) p.send('The world shifts subtly around you.');
    }
    return true;
  }

  // Save a room's changes. c: { name, description, light, terrain, rest,
  // menhir, sign, search, exits: {dir: full id or ''}, bothWays: {dir: bool} }.
  save(gmName, id, c) {
    const r = this.game.rooms[id];
    if (!r) throw new GameError('Pick a room.');
    const { files, byArea } = this.files();
    const before = { ...files };
    const split = {};
    const linesOf = (area) => {
      const f = byArea[area];
      if (!split[f]) split[f] = files[f].split(/\r?\n/);
      return split[f];
    };
    const roomAt = (fullId) => {
      const [area, rid] = fullId.split('/');
      const lines = linesOf(area);
      const at = findRoom(lines, rid);
      if (!at) throw new GameError(`Can't find room "${fullId}" in its area file.`);
      return { area, lines, at };
    };

    const me = roomAt(id);
    const what = [];
    const name = oneLine(c.name);
    if (!name) throw new GameError('A room needs a name.');
    if (name !== r.name) { this.setField(me.lines, me.at, 'name', name); what.push('name'); }
    if (c.description !== undefined && String(c.description).replace(/\s+/g, ' ').trim() !== String(r.description).replace(/\s+/g, ' ').trim()) {
      if (!String(c.description).trim()) throw new GameError('A room needs a description.');
      this.setDescription(me.lines, me.at, c.description);
      what.push('description');
    }
    // A field the form didn't send is left as it is.
    const sent = (f) => c[f] !== undefined;
    const settings = [
      ['light', () => c.light || 'normal', r.light],
      ['terrain', () => c.terrain || 'city', r.terrain],
      ['rest', () => c.rest || null, r.rest || null],
      ['menhir', () => (c.menhir ? 'yes' : null), r.menhir ? 'yes' : null],
      ['sign', () => oneLine(c.sign) || null, r.sign || null],
      ['search', () => (c.search === '' || c.search === null ? null : String(c.search).trim()), r.search ? String(r.search) : null],
    ];
    for (const [field, value, was] of settings) {
      if (!sent(field)) continue;
      const now = value();
      if ((now || null) !== (was || null)) { this.setField(me.lines, me.at, field, now); what.push(field); }
    }

    // Exits, and the way back.
    const touched = [id];
    const exits = c.exits || {};
    for (const dir of DIRECTIONS) {
      if (!(dir in exits)) continue;
      const next = exits[dir] || null;
      const prev = r.exits[dir] || null;
      if (next === prev) continue;
      if (next && !this.game.rooms[next]) throw new GameError(`There's no room "${next}".`);
      // Found afresh each time: the way back may be in the same file, and
      // writing it moves the lines.
      const mine = roomAt(id);
      this.setExit(mine.lines, mine.at, mine.area, dir, next);
      what.push(`exit ${dir}`);
      const both = !c.bothWays || c.bothWays[dir] !== false;
      if (!both) continue;
      const back = OPPOSITE[dir];
      if (prev && prev !== id) {
        // The old room led back here: take that away too.
        const o = roomAt(prev);
        if (this.game.rooms[prev].exits[back] === id) { this.setExit(o.lines, o.at, o.area, back, null); touched.push(prev); }
      }
      if (next && next !== id) {
        const there = this.game.rooms[next];
        if (there.exits[back] && there.exits[back] !== id) {
          throw new GameError(`Not saved. ${there.name} already has an exit ${back} (to ${this.game.rooms[there.exits[back]].name}). Untick "both ways" to save just the one way.`);
        }
        if (there.rope && there.rope.dir === back) {
          throw new GameError(`Not saved. ${there.name} uses ${back} for the guards' rope. Untick "both ways" to save just the one way.`);
        }
        const t = roomAt(next);
        this.setExit(t.lines, t.at, t.area, back, id);
        touched.push(next);
      }
    }

    const after = { ...files };
    for (const [f, lines] of Object.entries(split)) after[f] = lines.join(files[f].includes('\r\n') ? '\r\n' : '\n');
    if (!what.length) return 'Nothing to save: no changes.';
    this.check(after);
    this.commit(before, after, touched);
    const text = `Edited ${name}: ${what.join(', ')}.`;
    this.game.gmScreen.record(gmName, text);
    return `Saved ${name}. The game has reloaded the areas.`;
  }

  // A new room in an area, joined to a room by an exit.
  newRoom(gmName, { area, name, from, dir, bothWays = true }) {
    const { files, byArea } = this.files();
    const file = byArea[area];
    if (!file) throw new GameError('Pick an area.');
    const title = oneLine(name);
    if (!title) throw new GameError('A room needs a name.');
    const fromRoom = this.game.rooms[from];
    if (!fromRoom) throw new GameError('Pick the room to join it to.');
    if (!DIRECTIONS.includes(dir)) throw new GameError('Pick a direction.');
    if (fromRoom.exits[dir] || (fromRoom.rope && fromRoom.rope.dir === dir)) {
      throw new GameError(`${fromRoom.name} already has a way ${dir}. Pick another direction.`);
    }
    let rid = slug(title);
    const taken = (x) => Boolean(this.game.rooms[`${area}/${x}`]);
    if (taken(rid)) { let n = 2; while (taken(`${rid}-${n}`)) n++; rid = `${rid}-${n}`; }
    const id = `${area}/${rid}`;

    const before = { ...files };
    const nl = files[file].includes('\r\n') ? '\r\n' : '\n';
    const lines = files[file].split(/\r?\n/);
    // After the last room in the file (before the monsters and items).
    let lastRoom = -1;
    lines.forEach((l, i) => { if (/^room:/.test(l)) lastRoom = i; });
    let insertAt = lines.length;
    if (lastRoom >= 0) {
      const at = findRoom(lines, HEADER.exec(lines[lastRoom].trim())[2]);
      insertAt = at.end;
    }
    const back = bothWays ? `${OPPOSITE[dir]}=${from.startsWith(`${area}/`) ? from.slice(area.length + 1) : from}` : null;
    const block = [
      '',
      `# Added from the GM screen, ${localDate(this.clock())}.`,
      `room: ${rid}`,
      `name: ${title}`,
      `light: ${fromRoom.light}`,
      `terrain: ${fromRoom.terrain}`,
      ...(back ? [`exits: ${back}`] : []),
      'description:',
      ...wrap(NEW_ROOM_TEXT),
    ];
    // Keep one blank line between blocks.
    while (insertAt > 0 && lines[insertAt - 1].trim() === '') insertAt--;
    lines.splice(insertAt, 0, ...block);
    const files2 = { ...files, [file]: lines.join(nl) };

    // The exit from the joining room.
    const [farea, frid] = from.split('/');
    const ffile = byArea[farea];
    const flines = files2[ffile].split(/\r?\n/);
    const fat = findRoom(flines, frid);
    this.setExit(flines, fat, farea, dir, id);
    files2[ffile] = flines.join(files2[ffile].includes('\r\n') ? '\r\n' : '\n');

    this.check(files2);
    this.commit(before, files2, [from]);
    this.game.gmScreen.record(gmName, `Made a new room, ${title} (${id}), ${dir} of ${fromRoom.name}.`);
    return { text: `Made ${title}, ${dir} of ${fromRoom.name}. The game has reloaded the areas.`, id };
  }
}

module.exports = { RoomEditor, wrap, slug, findRoom, KEEP_BACKUPS };
