// The people of the world (NPCs): the start zone's mentors, quest people,
// shopkeepers and trainers. Their words live with the rest of their data
// (zone-script.js, quest-script.js, shop-talk.js, class-data.js); this
// finds who is here, so "look <name>" and "examine <name>" can show their
// description (the user's request and approval, 27 November 2026; the
// text is in design/archive/npc-descriptions-draft.md).
//
// It also colors NPC names sky blue in what players read (the user's
// pick, 27 November 2026), except inside room descriptions, which are
// scenery.
const S = require('./zone-script');
const SHOP_TALK = require('./shop-talk');
const { CLASSES } = require('./class-data');
const { people: QUEST_PEOPLE } = require('./quest-script');
const { NAMES: CAPTIVES } = require('./escort');

// Marks a stretch of text that must not be colored (room descriptions).
const PLAIN_START = '\u0001';
const PLAIN_END = '\u0002';
const plain = (text) => `${PLAIN_START}${text}${PLAIN_END}`;

// Titles that come before a name ("Captain Tyrus Vorta").
const TITLES = ['Captain', 'Fire Master', 'Corporal', 'Sergeant', 'Engineer', 'Elder', 'Hunt-leader', 'Sister'];

// Every NPC in the game data, once each, as { name, words, description }.
function allNpcs() {
  const list = [
    ...Object.values(S.mentors).map((m) => ({ name: m.name, words: m.keywords || [], description: m.description })),
    ...Object.values(QUEST_PEOPLE).map((p) => ({ name: p.name, words: p.keywords || [], description: p.description, doneDescription: p.doneDescription })),
    ...Object.values(SHOP_TALK).filter((k) => k && k.name).map((k) => ({ name: k.name, words: k.keywords || [], description: k.description })),
    ...Object.values(CLASSES).map((c) => ({ name: c.trainer, words: ['trainer'], description: c.trainerDescription })),
  ];
  const byName = new Map();
  for (const n of list) {
    const seen = byName.get(n.name);
    if (seen) seen.words = [...new Set([...seen.words, ...n.words])];
    else byName.set(n.name, { ...n, words: [...n.words] });
  }
  return [...byName.values()];
}

// The forms of a name the game writes: "Captain Tyrus Vorta", "Tyrus
// Vorta", "Tyrus", "Captain Vorta"; "the quartermaster"; "the herder".
function nameForms(name) {
  if (/^the /i.test(name)) return [name.replace(/^the /i, '')]; // matched after "the"
  if (name === 'a chained herder') return ['herder'];
  const title = TITLES.find((t) => name.startsWith(`${t} `));
  const bare = title ? name.slice(title.length + 1) : name;
  const parts = bare.split(/\s+/);
  const forms = [name, bare];
  if (parts.length > 1) forms.push(parts[0]);
  if (title && parts.length > 1) forms.push(`${title} ${parts[parts.length - 1]}`);
  return [...new Set(forms)];
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

class Npcs {
  constructor(game) {
    this.game = game;
    this.all = allNpcs();
    // Longest forms first, so "Captain Tyrus Vorta" wins over "Tyrus".
    // Not before "'s" or "' " ("Hammerfall's Yard", "Ivas' Goods", "the
    // quartermaster's stores"): those name places, not people.
    const forms = [...new Set([...this.all.flatMap((n) => nameForms(n.name)), ...CAPTIVES])].sort((a, b) => b.length - a.length);
    // Nor a first name when the rest of a place's name follows ("Taras" in
    // "Taras Icebreak's Powder Shop").
    this.pattern = new RegExp(`(?<![\\w-])((?:[Tt]he )?(?:${forms.map(escape).join('|')}))(?![\\w-])(?!['’](?:s\\b|\\s|$))(?!\\s[A-Z][\\w-]*['’](?:s\\b|\\s|$))`, 'g');
  }

  // Everyone here who can be looked at.
  here(player) {
    const game = this.game;
    const ch = player.character;
    const roomId = ch.room;
    const names = new Set();
    if (game.zone && game.zone.inZone(roomId)) {
      const z = game.zone.state(ch);
      if (roomId === S.YARD) for (const m of Object.values(S.mentors)) names.add(m.name);
      else if (z.mentor && S.mentors[z.mentor]) names.add(S.mentors[z.mentor].name);
    }
    // Someone in two places has a description for each (Olen, in and out).
    const own = new Map();
    if (game.quests) for (const [, p] of game.quests.peopleIn(roomId, ch)) { names.add(p.name); own.set(p.name, p.description); }
    const room = game.rooms[roomId];
    if (room && room.shop && SHOP_TALK[roomId]) names.add(SHOP_TALK[roomId].name);
    if (room && room.trainer && CLASSES[room.trainer]) names.add(CLASSES[room.trainer].trainer);
    return this.all.filter((n) => names.has(n.name)).map((n) => ({ ...n, description: own.get(n.name) || n.description }));
  }

  // The NPC here that a word means ("vorta", "captain", "the quartermaster").
  find(player, word) {
    const w = String(word || '').trim().toLowerCase().replace(/^the\s+/, '');
    if (!w) return null;
    const here = this.here(player);
    const words = (n) => [...n.words, ...n.name.toLowerCase().replace(/^(the|a)\s+/, '').split(/\s+/)];
    return here.find((n) => n.name.toLowerCase().replace(/^(the|a)\s+/, '') === w || words(n).includes(w))
      || (w.length >= 3 ? here.find((n) => words(n).some((k) => k.startsWith(w))) : null)
      || null;
  }

  // "doneDescription" is for someone whose quest you've finished (Sanna).
  describe(n, player) {
    const d = n.doneDescription;
    const done = d && player && this.game.quests && this.game.quests.state(player.character).done[d.quest];
    return `{npc}${n.name[0].toUpperCase()}${n.name.slice(1)}{/}: ${done ? d.text : n.description}`;
  }

  // NPC names in sky blue, outside other colors and room descriptions.
  color(text) {
    if (typeof text !== 'string') return text;
    const out = [];
    // Split into: plain stretches, existing color spans, and the rest.
    const parts = text.split(/(\u0001[\s\S]*?\u0002|\{[a-z]+\}[\s\S]*?\{\/\})/);
    for (const part of parts) {
      if (!part) continue;
      if (part.startsWith(PLAIN_START)) out.push(part.slice(1, -1));
      else if (/^\{[a-z]+\}/.test(part)) out.push(part);
      else out.push(part.replace(this.pattern, '{npc}$1{/}'));
    }
    return out.join('');
  }
}

// Things you can read where they stand (a slate board, a ledger, a
// signpost): their phrase ("shows" in the study), in bold bright white at
// its first mention in the line that points it out (the user's picks, 27
// November 2026: "Anything you can use", then "One phrase each"). Given
// several phrases, the first one found is used.
function readable(text, phrases) {
  if (!text || !phrases) return text;
  for (const phrase of [].concat(phrases)) {
    const m = new RegExp(`(?<![\\w{-])${escape(phrase)}(?![\\w-])`).exec(text);
    if (m) return `${text.slice(0, m.index)}{item}${m[0]}{/}${text.slice(m.index + m[0].length)}`;
  }
  return text;
}

module.exports = { Npcs, plain, readable, allNpcs, nameForms };
