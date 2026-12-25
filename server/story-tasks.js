// Three kinds of story step that aren't one word in a room
// (design/archive/story-tasks-draft.md, approved 24 December 2026). The stories'
// own words are in quest-script.js; a mistake never costs anything.
//
//   { type: 'work', room, hints, parts, notes, ask }: do things in order.
//     hints: the line in the room, one for each part still to do.
//     parts: [{ verbs, things, text, early, pray, spell, bash }]. "early" is
//       said when it's tried too soon. pray: praying does it too (true, or what
//       it says instead). spell: a
//       skill's id that does it when aimed at it, with "cast" said. bash: what a warrior
//       reads who bashes it instead. wrong: [{ things, text }]: other things
//       the same verb can be aimed at, with an answer each; "which" is said
//       when it's aimed at nothing (the plates on the great wheel). Later parts
//       can use the same verb on their own things (the airship's rings).
//     notes: { read: [words], shows, text }. ask: { person, text }: somebody
//       here who can tell you how (or several: person: [ids]).
//   { type: 'trail', room, signs, lost, lostText }: follow signs to a room.
//     signs: { room id: line }. lost: rooms that say lostText. Reaching
//       "room" by any way ends it.
//   { type: 'persuade', room, hint, end, people }: choose what to say.
//     people: { id: { name, words, greet, says: [{ label, text, right }] } }.
//       It's done once each of them has heard the right thing.
//
//   back: { monster, from, to } (optional): the foe you got past can be in
//     the room again; while it is, "from" in the room's line reads "to".
//
// Kept with the quest: n (parts done), sign (the last sign seen), won (who
// has come round).
const { SKILLS } = require('./class-data');
const { readable } = require('./npcs');

const HERE = ['work', 'persuade']; // steps that wait for you in one room
const has = (list, rest) => String(rest).toLowerCase().split(/[^a-z-]+/).some((w) => list.includes(w));

// Their names in the color people's names have. Only here, since a player
// may be called Ana too.
const named = (step, text) => Object.values(step.people)
  .reduce((t, p) => t.replace(new RegExp(`(?<![\\w-}])${p.name}(?![\\w'-])`), `{npc}${p.name}{/}`), text);

class StoryTasks {
  constructor(quests) {
    this.quests = quests;
    this.game = quests.game;
  }

  // The steps of one kind you're on, with what's saved for each.
  on(ch, type) {
    const { active } = this.quests.state(ch);
    return Object.keys(active)
      .map((id) => ({ id, step: this.quests.current(ch, id), a: active[id] }))
      .filter(({ step }) => step && step.type === type);
  }

  here(ch, type) {
    return this.on(ch, type).filter(({ step }) => step.room === ch.room);
  }

  waiting(ch) {
    return HERE.some((type) => this.here(ch, type).length > 0);
  }

  // ---------- Looking, and the journal ----------

  describeRoom(player) {
    const ch = player.character;
    const lines = [];
    for (const { step, a } of this.here(ch, 'work')) lines.push(this.workHint(ch, step, a));
    for (const { step } of this.here(ch, 'persuade')) if (step.hint) lines.push(named(step, this.now(ch, step, step.hint)));
    for (const { step, a } of this.on(ch, 'trail')) {
      if (step.signs[ch.room]) {
        lines.push(step.signs[ch.room]);
        if (a.sign !== ch.room) { a.sign = ch.room; this.game.saveSoon(player); }
      } else if (step.lost.includes(ch.room)) lines.push(step.lostText);
    }
    return lines;
  }

  // The room's line, when the foe from the step before is here (again).
  now(ch, step, text) {
    const b = step.back;
    return b && this.game.combat.monstersIn(ch.room).some((m) => m.template === b.monster) ? text.replace(b.from, b.to) : text;
  }

  workHint(ch, step, a) {
    const n = a.n || 0;
    const left = step.parts.slice(n);
    const also = [];
    const spell = left.find((p) => p.spell && (ch.skills || []).includes(p.spell));
    if (spell) also.push(`"cast ${SKILLS[spell.spell].verb} ${spell.things[0]}"`);
    const bash = ch.className === 'warrior' && left.find((p) => p.bash);
    if (bash) also.push(`"bash ${bash.things[0]}"`);
    return readable(this.now(ch, step, step.hints[n]), step.notes && step.notes.shows) + (also.length ? ` (As a ${ch.className}, you could also ${also.join(' or ')}.)` : '');
  }

  // A step has just begun: if it's here, say what there is to do.
  begin(player, step) {
    const ch = player.character;
    if (!HERE.includes(step.type) || step.room !== ch.room) return;
    const lines = this.describeRoom(player);
    if (lines.length) player.send(lines.join('\n'));
  }

  journal(step, a) {
    if (step.type !== 'trail' || !step.signs[a.sign]) return '';
    return ` The last sign you found was at ${this.game.rooms[a.sign].name.replace(/^The /, 'the ')}: ${step.signs[a.sign]}`;
  }

  // ---------- Work it ----------

  // Any command, before the game's own. True if a task here took it.
  command(player, verb, rest) {
    const ch = player.character;
    for (const w of this.here(ch, 'work')) {
      const { step } = w;
      if (verb === 'read' && step.notes && has(step.notes.read, rest)) {
        if (!this.game.canSee(player)) return false; // the game says so
        player.send(step.notes.text);
        return true;
      }
      const pick = step.parts.findIndex((p) => p.wrong && p.verbs.includes(verb));
      if (pick >= 0 && !step.parts.some((p) => p.verbs.includes(verb) && has(p.things, rest))) {
        const p = step.parts[pick];
        const other = p.wrong.find((x) => has(x.things, rest));
        if (this.game.combat.inFight(player)) player.send('Not in the middle of a fight!');
        else if (!step.parts.slice(w.a.n || 0).some((p) => p.verbs.includes(verb))) player.send('You\'ve already done that.');
        else player.send(other ? other.text : p.which);
        return true;
      }
      const i = step.parts.findIndex((p) => (p.verbs.includes(verb) && (!rest || has(p.things, rest)))
        || (p.pray && verb === 'pray' && !rest)
        || (p.bash && verb === 'bash' && ch.className === 'warrior' && has(p.things, rest)));
      if (i < 0 || (verb === 'pray' && i < (w.a.n || 0))) continue;
      this.part(player, w, i, verb === 'bash' || (verb === 'pray' && typeof step.parts[i].pray === 'string') ? verb : 'text');
      return true;
    }
    return false;
  }

  part(player, { id, step, a }, i, how = 'text') {
    if (this.game.combat.inFight(player)) return player.send('Not in the middle of a fight!');
    const n = a.n || 0;
    const p = step.parts[i];
    if (i < n) return player.send('You\'ve already done that.');
    this.game.stealth.reveal(player);
    if (i > n) return player.send(p.early);
    player.send(p[how] || p.text);
    a.n = n + 1;
    if (a.n >= step.parts.length) this.quests.advance(player, id);
    else this.game.save(player);
    return undefined;
  }

  // "cast firebolt firebox": the spell is paid for, and can fizzle, as ever.
  spell(player, skillId, target) {
    const ch = player.character;
    if (!target || this.game.combat.inFight(player)) return false;
    for (const w of this.here(ch, 'work')) {
      const i = w.step.parts.findIndex((p) => p.spell === skillId && has(p.things, target));
      if (i < 0) continue;
      const { skills } = this.game;
      const skill = SKILLS[skillId];
      if (i < (w.a.n || 0)) player.send('You\'ve already done that.');
      else if (!skills.canPay(ch, skill)) player.send(skills.short(ch, skill));
      else {
        skills.pay(ch, skill);
        if (!skills.misfired(player, skill)) this.part(player, w, i, 'cast');
        this.game.save(player);
      }
      return true;
    }
    return false;
  }

  // ---------- Talk them round ----------

  talk(player, word) {
    const ch = player.character;
    const w = String(word || '').trim().toLowerCase();
    for (const { step } of this.here(ch, 'work')) {
      if (w && step.ask && [].concat(step.ask.person).includes(this.quests.findPerson(ch.room, w, ch))) { player.send(step.ask.text); return true; }
    }
    for (const { id, step, a } of this.here(ch, 'persuade')) {
      // "talk" on its own will do when there's only one of them.
      const ids = Object.keys(step.people);
      const pid = w ? ids.find((x) => step.people[x].words.includes(w)) || (w.length >= 3 && ids.find((x) => step.people[x].words.some((k) => k.startsWith(w))))
        : ids.length === 1 && ids[0];
      if (!pid) continue;
      if (this.game.combat.inFight(player)) { player.send('Not in the middle of a fight!'); return true; }
      const p = step.people[pid];
      if ((a.won || []).includes(pid)) { player.send(`(You've already talked ${p.name} round.)`); return true; }
      player.saying = { id, step, pid, room: ch.room };
      player.send([named(step, p.greet), ...p.says.map((s, i) => `  ${i + 1}. ${s.label}`), `(Type "ask 1" to "ask ${p.says.length}". You can try more than one.)`].join('\n'));
      return true;
    }
    return false;
  }

  // "ask <number>", with somebody listening. False if nobody is.
  ask(player, rest) {
    const ch = player.character;
    const s = player.saying;
    if (!s || s.room !== ch.room || this.quests.current(ch, s.id) !== s.step) { player.saying = null; return false; }
    if (this.game.combat.inFight(player)) { player.send('Not in the middle of a fight!'); return true; }
    const p = s.step.people[s.pid];
    const said = p.says[Number(String(rest || '').trim()) - 1];
    if (!said) { player.send(`Type "ask 1" to "ask ${p.says.length}".`); return true; }
    player.send(named(s.step, said.text));
    if (!said.right) return true;
    player.saying = null;
    const a = this.quests.state(ch).active[s.id];
    a.won = [...(a.won || []), s.pid];
    if (Object.keys(s.step.people).every((x) => a.won.includes(x))) {
      if (s.step.end) player.send(named(s.step, s.step.end));
      this.quests.advance(player, s.id);
    } else this.game.save(player);
    return true;
  }
}

// Mistakes in one of these steps, for the area checker.
function problems(s, { rooms, people }) {
  const out = [];
  if (!rooms[s.room]) out.push(`no room "${s.room}".`);
  if (s.back && ![s.hint, ...(s.hints || [])].some((h) => h && h.includes(s.back.from))) out.push('"back" changes words that aren\'t in the room\'s line.');
  if (s.type === 'work') {
    if (!Array.isArray(s.parts) || !s.parts.length) return [...out, 'work needs parts.'];
    if (!s.hints || s.hints.length !== s.parts.length) out.push('work needs a hint for each part.');
    s.parts.forEach((p, i) => {
      if (!p.text || !(p.verbs || []).length || !(p.things || []).length || (i > 0 && !p.early)) out.push(`part ${i + 1} needs verbs, things, text and (after the first) "early".`);
      if (p.wrong && !(p.which && p.wrong.every((x) => (x.things || []).length && x.text))) out.push(`part ${i + 1}: wrong choices need things and text, and a "which".`);
      if (p.spell && !(SKILLS[p.spell] && p.cast)) out.push(`part ${i + 1}: a spell needs a skill's id and "cast".`);
    });
    for (const id of s.ask ? [].concat(s.ask.person) : []) if (!people[id]) out.push(`no person "${id}".`);
  } else if (s.type === 'trail') {
    for (const id of [...Object.keys(s.signs || {}), ...(s.lost || [])]) if (!rooms[id]) out.push(`no room "${id}".`);
    if (!Object.keys(s.signs || {}).length || !s.lost || !s.lostText) out.push('a trail needs signs, lost and lostText.');
  } else {
    const all = Object.entries(s.people || {});
    if (!all.length) out.push('persuade needs people.');
    for (const [id, p] of all) if (!p.name || !p.greet || !(p.words || []).length || !(p.says || []).some((x) => x.right)) out.push(`"${id}" needs a name, words, a greet and a right thing to say.`);
  }
  return out;
}

module.exports = { StoryTasks, problems, KINDS: ['work', 'trail', 'persuade'] };
