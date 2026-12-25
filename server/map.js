// The map (build step 10; design/archive/map-draft.md, approved 28 November 2026).
// Rooms have only exits, no map positions, so each area is laid out by
// walking its exits: north is one step up the page, up and down change the
// floor. When a room would land on a spot already taken, the map widens at
// that line (everything beyond moves one step further out), so paths stay
// straight. The layout changes nothing about the rooms or the rules.
//
// Each character keeps the rooms they've seen with light ("mapped"). The
// web page's box shows about 7 by 5 rooms of your floor around you; the
// "map" command prints the whole floor you've mapped in plain characters.

// A diagonal (29 November 2026, design/archive/diagonal-exits-draft.md) is one step
// across and one up or down the page.
const FLAT = {
  north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0],
  northeast: [1, -1], northwest: [-1, -1], southeast: [1, 1], southwest: [-1, 1],
};
const ORDER = ['north', 'east', 'south', 'west', 'northeast', 'southeast', 'southwest', 'northwest', 'up', 'down', 'in', 'out'];
// Inside a building (through "in", 3 December 2026) is a map of its own:
// its floors are counted from INSIDE, each building its own hundred.
const INSIDE = 100;
const LEVEL = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];

// All the ways out of a room, the rope included (it's an up or down way).
function exitsOf(room) {
  const e = { ...room.exits };
  if (room.rope && !e[room.rope.dir]) e[room.rope.dir] = room.rope.to;
  return e;
}

// Lay out one area: { roomId: [x, y, floor] }. floorsFirst: finish each floor
// before taking any stairs from it.
function layoutArea(rooms, ids, floorsFirst = false) {
  const inArea = new Set(ids);
  const pos = {};
  const taken = new Map(); // "x,y,z" -> room id
  const key = (p) => p.join(',');
  const rebuild = () => { taken.clear(); for (const [id, p] of Object.entries(pos)) taken.set(key(p), id); };
  let nextX = 0;
  for (const start of ids) {
    if (pos[start]) continue;
    // A separate piece of the same area goes to the right of the others.
    pos[start] = [nextX, 0, 0];
    taken.set(key(pos[start]), start);
    let buildings = 0;
    const queue = [start];
    const stairs = []; // [room, way] still to take, with floorsFirst
    while (queue.length || stairs.length) {
      const [id, only] = queue.length ? [queue.shift()] : stairs.shift();
      const exits = exitsOf(rooms[id]);
      for (const dir of only ? [only] : ORDER) {
        const to = exits[dir];
        if (!to || !inArea.has(to) || pos[to]) continue;
        if (floorsFirst && !only && !FLAT[dir]) { stairs.push([id, dir]); continue; }
        const [x, y, z] = pos[id];
        let want;
        if (FLAT[dir]) {
          const [dx, dy] = FLAT[dir];
          want = [x + dx, y + dy, z];
          if (taken.has(key(want))) {
            // Widen the floor at this line (a diagonal widens both ways).
            for (const [axis, sign] of [[0, dx], [1, dy]]) {
              if (!sign) continue;
              for (const p of Object.values(pos)) {
                if (p[2] === z && (p[axis] - want[axis]) * sign >= 0) p[axis] += sign;
              }
            }
            rebuild();
          }
        } else if (dir === 'in' || dir === 'out') {
          // Each building gets a floor number of its own; out is back to 0.
          want = dir === 'in' ? [x, y, INSIDE * (buildings += 1)] : [x, y, 0];
          while (taken.has(key(want))) want[0] += 1;
        } else {
          want = [x, y, z + (dir === 'up' ? 1 : -1)];
          while (taken.has(key(want))) want[0] += 1; // rare: step aside
        }
        pos[to] = want;
        taken.set(key(want), to);
        queue.push(to);
      }
    }
    nextX = Math.max(...Object.values(pos).map((p) => p[0])) + 2;
  }
  return pos;
}

// How many flat paths of a layout don't run in their own direction.
function crooked(rooms, pos) {
  let n = 0;
  for (const [id, [x, y, z]] of Object.entries(pos)) {
    for (const [dir, to] of Object.entries(exitsOf(rooms[id]))) {
      if (!FLAT[dir] || !pos[to]) continue;
      const [dx, dy] = FLAT[dir];
      const [ax, ay] = [pos[to][0] - x, pos[to][1] - y];
      if (pos[to][2] !== z || Math.sign(ax) !== dx || Math.sign(ay) !== dy || (dx && dy && Math.abs(ax) !== Math.abs(ay))) n += 1;
    }
  }
  return n;
}

// The usual layout, unless finishing each floor first draws straighter paths
// (the Empire's border, whose three ways up don't line up with each other).
function bestLayout(rooms, ids) {
  const usual = layoutArea(rooms, ids);
  const bent = crooked(rooms, usual);
  if (!bent) return usual;
  const other = layoutArea(rooms, ids, true);
  return crooked(rooms, other) < bent ? other : usual;
}

// Layouts for every area: { areaId: { roomId: [x, y, z] } }.
function layoutWorld(rooms) {
  const byArea = {};
  for (const [id, r] of Object.entries(rooms)) (byArea[r.area] ||= []).push(id);
  const out = {};
  for (const [area, ids] of Object.entries(byArea)) out[area] = bestLayout(rooms, ids);
  return out;
}

function floorName(z) {
  // Inside a building: "inside", "inside, upstairs", "inside, one level down".
  const building = Math.round(z / INSIDE);
  if (building) { const rest = floorName(z - building * INSIDE); return rest ? `inside, ${rest}` : 'inside'; }
  if (z === 0) return '';
  if (z === 1) return 'upstairs';
  if (z > 1) return `${z} levels up`;
  if (z === -1) return 'one level down';
  return `${-z} levels down`;
}

// The text map's one mark per room: you, then up/down, then a door (in or
// out), then shop, then person.
function textMark(cell) {
  if (cell.you) return '@';
  if (cell.up && cell.down) return '%';
  if (cell.up) return '^';
  if (cell.down) return 'v';
  if (cell.door) return '#';
  if (cell.shop) return '$';
  if (cell.person) return '*';
  return ' ';
}

class GameMap {
  // isPerson(roomId): is there a quest giver, trainer, healer or mentor.
  constructor(game, isPerson) {
    this.game = game;
    this.isPerson = isPerson;
    this.setRooms(game.rooms);
  }

  setRooms(rooms) {
    this.rooms = rooms;
    this.layouts = layoutWorld(rooms);
  }

  mapped(ch) {
    if (!Array.isArray(ch.mapped)) ch.mapped = [];
    return ch.mapped;
  }

  // Put the room you're in on your map, if you can see it. True if new.
  see(player) {
    const ch = player.character;
    if (!this.rooms[ch.room] || !this.game.canSee(player)) return false;
    const list = this.mapped(ch);
    if (list.includes(ch.room)) return false;
    list.push(ch.room);
    return true;
  }

  // Your floor of your area: the rooms you've mapped there, with their
  // paths and marks, and where you are.
  floor(player) {
    const ch = player.character;
    const here = this.rooms[ch.room];
    if (!here) return null;
    const layout = this.layouts[here.area] || {};
    const me = layout[ch.room];
    if (!me) return null;
    const z = me[2];
    const known = new Set(this.mapped(ch));
    const cells = [];
    for (const id of Object.keys(layout)) {
      const p = layout[id];
      if (p[2] !== z || !known.has(id)) continue;
      const room = this.rooms[id];
      const exits = exitsOf(room);
      const links = [];
      for (const dir of LEVEL) {
        const to = exits[dir];
        if (!to) continue;
        const tr = this.rooms[to];
        if (tr.area !== room.area) { links.push({ dir, off: this.areaName(tr.area) }); continue; }
        const tp = layout[to];
        if (tp[2] !== z) { links.push({ dir }); continue; }
        if (!known.has(to)) { links.push({ dir }); continue; }
        links.push({ dir, x: tp[0], y: tp[1] });
      }
      cells.push({
        id, x: p[0], y: p[1], name: room.name,
        you: id === ch.room,
        up: Boolean(exits.up), down: Boolean(exits.down), door: Boolean(exits.in || exits.out),
        shop: Boolean(room.shop), person: this.isPerson(id),
        links,
      });
    }
    return {
      area: this.areaName(here.area),
      floor: floorName(z),
      you: { x: me[0], y: me[1] },
      cells,
    };
  }

  areaName(areaId) {
    const r = Object.values(this.rooms).find((x) => x.area === areaId);
    return (r && r.areaName) || areaId;
  }

  // The box's data: your floor, cut to about 7 by 5 rooms around you.
  box(player, width = 7, height = 5) {
    const f = this.floor(player);
    if (!f) return null;
    const hw = Math.floor(width / 2);
    const hh = Math.floor(height / 2);
    const near = (c) => Math.abs(c.x - f.you.x) <= hw && Math.abs(c.y - f.you.y) <= hh;
    return { ...f, width, height, cells: f.cells.filter(near) };
  }

  // The "map" command: the whole floor you've mapped, in plain characters.
  text(player) {
    const f = this.floor(player);
    if (!f) return 'You have no map of this place.';
    const cells = f.cells.slice();
    if (!cells.some((c) => c.you)) cells.push({ x: f.you.x, y: f.you.y, you: true, links: [], dark: true });
    const xs = cells.map((c) => c.x);
    const ys = cells.map((c) => c.y);
    const x0 = Math.min(...xs) - 1;
    const y0 = Math.min(...ys) - 1;
    const W = (Math.max(...xs) - x0 + 1) * 4 + 3;
    const H = (Math.max(...ys) - y0 + 1) * 2 + 1;
    const grid = Array.from({ length: H }, () => Array(W).fill(' '));
    const at = (x, y) => [(x - x0) * 4, (y - y0) * 2];
    const put = (cx, cy, ch) => { if (grid[cy] && cx >= 0 && cx < W && grid[cy][cx] === ' ') grid[cy][cx] = ch; };
    for (const c of cells) {
      const [cx, cy] = at(c.x, c.y);
      grid[cy][cx] = '['; grid[cy][cx + 1] = textMark(c); grid[cy][cx + 2] = ']';
      for (const l of c.links) {
        const straight = l.x !== undefined && ((l.dir === 'east' && l.y === c.y && l.x > c.x) || (l.dir === 'south' && l.x === c.x && l.y > c.y));
        if (straight && l.dir === 'east') { const [tx] = at(l.x, l.y); for (let x = cx + 3; x < tx; x++) grid[cy][x] = '-'; }
        else if (straight && l.dir === 'south') { const [, ty] = at(l.x, l.y); for (let y = cy + 1; y < ty; y++) grid[y][cx + 1] = '|'; }
        // A diagonal to the next room down: "\" or "/" between them.
        else if (l.dir === 'southeast' && l.x === c.x + 1 && l.y === c.y + 1) put(cx + 3, cy + 1, '\\');
        else if (l.dir === 'southwest' && l.x === c.x - 1 && l.y === c.y + 1) put(cx - 1, cy + 1, '/');
        else if (l.x === undefined) {
          // A way on to somewhere not on your map (or another area): a
          // short line. Other areas are listed under the map.
          const stub = l.dir === 'east' || l.dir === 'west' ? '-' : '|';
          if (l.dir === 'northeast' || l.dir === 'southwest') put(l.dir === 'northeast' ? cx + 3 : cx - 1, l.dir === 'northeast' ? cy - 1 : cy + 1, '/');
          if (l.dir === 'northwest' || l.dir === 'southeast') put(l.dir === 'southeast' ? cx + 3 : cx - 1, l.dir === 'southeast' ? cy + 1 : cy - 1, '\\');
          if (l.dir === 'east') put(cx + 3, cy, stub);
          if (l.dir === 'west') put(cx - 1, cy, stub);
          if (l.dir === 'north') put(cx + 1, cy - 1, stub);
          if (l.dir === 'south') put(cx + 1, cy + 1, stub);
        }
      }
    }
    const rows = grid.map((r) => r.join('').trimEnd());
    while (rows.length && !rows[0].trim()) rows.shift();
    while (rows.length && !rows[rows.length - 1].trim()) rows.pop();
    const left = Math.min(...rows.filter((r) => r.trim()).map((r) => r.match(/^ */)[0].length));
    const title = f.floor ? `${f.area}, ${f.floor}` : f.area;
    const lines = [`Map: ${title}`, ...rows.map((r) => r.slice(left))];
    lines.push('@ you  ^ up  v down  % both  # door  $ shop  * person');
    const off = [];
    for (const c of cells) for (const l of c.links) if (l.off) off.push(`${l.dir[0].toUpperCase()}${l.dir.slice(1)}, from ${c.name}: to ${l.off}.`);
    if (off.length) lines.push('Ways off this map:', ...off);
    if (cells.some((c) => c.dark)) lines.push('(You can\'t see this room, so it isn\'t on your map yet.)');
    return lines.join('\n');
  }
}

module.exports = { GameMap, layoutArea, layoutWorld, exitsOf, floorName };
