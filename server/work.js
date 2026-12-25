// "journal": who has work near your level, and where (design/archive/journal-draft.md,
// approved 24 December 2026). It shows by itself when you have no quests, and
// any time with "journal work". Only work they would really offer you: it asks
// the quests' own rules (available, isThere).
const BELOW = 5; // from this many levels under yours
const ABOVE = 3; // to this many over
const MOST = 3; // lines, before "Later on"
const HIDDEN = ['last-door']; // the ending: never named until you've been there

// How each region is said. One that isn't here is "in" its own name.
const REGIONS = {
  'west-square': 'in the city',
  'west-road': 'on the western road',
  below: 'below the engine',
  rampart: "on the Giant's Rampart",
  border: "on the Empire's Border",
  'northern-sea': 'on the northern sea',
  'near-tundra': 'on the near tundra',
  'deep-ice': 'on the deep ice',
  'last-door': 'behind the Last Door',
};

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const the = (name) => name.replace(/^The /, 'the ');

class Work {
  constructor(quests) {
    this.quests = quests;
    this.game = quests.game;
  }

  region(room) {
    return REGIONS[room.area] || `in ${the(room.areaName || room.area)}`;
  }

  // Everything they'd be offered now: { q, pid, room, known }. "known": they've
  // been to that region (the map remembers the rooms they've seen).
  open(ch) {
    const { rooms, map } = this.game;
    const been = new Set([ch.room, ...map.mapped(ch)].map((id) => rooms[id] && rooms[id].area));
    const out = [];
    for (const [pid, p] of Object.entries(this.quests.script.people)) {
      const room = rooms[this.quests.roomOf(p, ch)];
      if (!room || !this.quests.isThere(p, room.id, ch)) continue;
      const known = been.has(room.area);
      if (!known && HIDDEN.includes(room.area)) continue;
      for (const id of this.quests.available(ch, pid)) out.push({ q: this.quests.quest(id), pid, room, known });
    }
    return out;
  }

  // One line a person; one line a region where you haven't been.
  grouped(list) {
    const by = new Map();
    for (const w of list) {
      const key = w.known ? w.pid : `region ${w.room.area}`;
      by.set(key, [...(by.get(key) || []), w]);
    }
    return [...by.values()];
  }

  line(group) {
    const [{ pid, room, known }] = group;
    const who = known ? `${cap(this.quests.script.people[pid].name)}, ${the(room.name)}, ${this.region(room)}` : `Someone ${this.region(room)}`;
    const kinds = [['a story', 'stories', false], ['a patrol', 'patrols', true]].map(([one, many, daily]) => {
      const levels = group.filter((w) => Boolean(w.q.daily) === daily).map((w) => w.q.level);
      if (!levels.length) return null;
      const [lo, hi] = [Math.min(...levels), Math.max(...levels)];
      return `${levels.length > 1 ? many : one}, ${lo === hi ? `level ${lo}` : `levels ${lo} to ${hi}`}`;
    });
    return `${who}: ${kinds.filter(Boolean).join('; ')}`;
  }

  // { near, later, older }: groups near your level (stories first, then the
  // closest), the next story up if none is near, and stories left behind.
  find(ch) {
    const level = ch.level || 1;
    const all = this.open(ch);
    const rank = (group) => Math.min(...group.map(({ q }) => (q.daily ? 1000 : 0) + Math.abs(q.level - level)));
    const near = this.grouped(all.filter(({ q }) => q.level >= level - BELOW && q.level <= level + ABOVE))
      .sort((a, b) => rank(a) - rank(b)).slice(0, MOST);
    const stories = all.filter(({ q }) => !q.daily).sort((a, b) => a.q.level - b.q.level);
    const later = near.flat().some(({ q }) => !q.daily) ? null : stories.find(({ q }) => q.level > level + ABOVE) || null;
    return { near, later, older: stories.filter(({ q }) => q.level < level - BELOW) };
  }

  // The lines for the journal. "all" ("journal work") also says who has the
  // older stories; without it they're only counted.
  lines(ch, all) {
    const { near, later, older } = this.find(ch);
    const lines = near.length ? ['These people have work near your level:'] : ["Nobody you've heard of has work near your level."];
    lines.push(...near.map((g) => `  ${this.line(g)}`));
    if (later) lines.push(`  Later on: ${this.line([later])}`);
    if (older.length && all) lines.push('Older stories you passed by:', ...this.grouped(older).map((g) => `  ${this.line(g)}`));
    else if (older.length) lines.push(`You also passed by ${older.length} older ${older.length === 1 ? 'story' : 'stories'}. (Type "journal work" to see who has ${older.length === 1 ? 'it' : 'them'}.)`);
    return lines;
  }
}

module.exports = { Work, REGIONS };
