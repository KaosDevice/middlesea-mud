// Stat raises (build step 7, part 3, half A). The user's rules: every 5
// levels you earn a raise, +1 to two different stats; no stat can go above
// 25; raises wait until you spend them ("raise <stat> <stat>"), and
// characters already past level 5 get the ones they're owed.
//
// Spent raises are saved on the character as raises: [[stat, stat], ...].
// What's left is always worked out (earned by level minus spent), so older
// characters get their back pay without anything special, and "start over"
// in the fog can undo them.
const { STATS, STAT_NAMES } = require('./ancestries');
const { pools } = require('./characters');

const RAISE_EVERY = 5;
const STAT_CAP = 25;

// "str", "strength", "Dex", "health"... -> the stat's id.
function statFor(word) {
  const w = String(word || '').trim().toLowerCase();
  if (!w) return null;
  return STATS.find((s) => s === w || STAT_NAMES[s].toLowerCase() === w)
    || STATS.find((s) => w.length >= 3 && STAT_NAMES[s].toLowerCase().startsWith(w))
    || null;
}

class Raises {
  constructor(game) {
    this.game = game;
  }

  earned(ch) {
    return Math.floor((ch.level || 1) / RAISE_EVERY);
  }

  spent(ch) {
    return Array.isArray(ch.raises) ? ch.raises.length : 0;
  }

  waiting(ch) {
    return Math.max(0, this.earned(ch) - this.spent(ch));
  }

  // A line after reaching a new level, if it earned a raise.
  levelLine(ch) {
    if ((ch.level || 1) % RAISE_EVERY !== 0) return null;
    return 'You have earned a stat raise: +1 to two different stats. Type "raise <stat> <stat>", e.g. "raise str dex".';
  }

  scoreLines(ch) {
    const n = this.waiting(ch);
    return n ? [`Stat raises waiting: ${n}. Type "raise <stat> <stat>" (two different stats, +1 each).`] : [];
  }

  // raise <stat> <stat>
  raise(player, rest) {
    const ch = player.character;
    const words = String(rest || '').trim().split(/\s+/).filter(Boolean);
    const n = this.waiting(ch);
    if (!n) {
      const next = (Math.floor((ch.level || 1) / RAISE_EVERY) + 1) * RAISE_EVERY;
      return player.send(`You have no stat raises to spend. The next comes at level ${next}.`);
    }
    if (words.length !== 2) return player.send('Raise which two stats? For example "raise str dex". (Strength, Dexterity, Health, Intellect, Spirit, Will.)');
    const [a, b] = words.map(statFor);
    const bad = words.find((w, i) => ![a, b][i]);
    if (bad) return player.send(`"${bad}" isn't a stat. Use Strength, Dexterity, Health, Intellect, Spirit or Will.`);
    if (a === b) return player.send('A raise is +1 to two different stats.');
    const full = [a, b].find((s) => ch.stats[s] >= STAT_CAP);
    if (full) return player.send(`Your ${STAT_NAMES[full]} is already ${STAT_CAP}, as high as it can go.`);

    const before = pools(ch);
    ch.stats[a] += 1;
    ch.stats[b] += 1;
    if (!Array.isArray(ch.raises)) ch.raises = [];
    ch.raises.push([a, b]);
    this.follow(ch, before);
    this.game.save(player);
    const left = this.waiting(ch);
    return player.send(`You raise your ${STAT_NAMES[a]} to ${ch.stats[a]} and your ${STAT_NAMES[b]} to ${ch.stats[b]}.${left ? ` (${left} more to spend.)` : ''}`);
  }

  // Current Hits, Stamina and Power rise (or fall) with their maximums.
  follow(ch, before) {
    const after = pools(ch);
    for (const k of ['hits', 'stamina', 'power']) {
      ch[k] = Math.max(0, Math.min(after[k], (ch[k] || 0) + after[k] - before[k]));
    }
  }

  // "start over" in the fog: take back every raise spent.
  undoAll(ch) {
    for (const [a, b] of ch.raises || []) {
      ch.stats[a] -= 1;
      ch.stats[b] -= 1;
    }
    ch.raises = [];
  }
}

module.exports = { Raises, statFor, RAISE_EVERY, STAT_CAP };
