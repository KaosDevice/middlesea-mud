// Strengths and weaknesses of bosses (design/archive/boss-traits-draft.md, approved by
// the user on 24 December 2026: "All eight", with "consider" saying it too).
// A monster's area file may say:
//   hurts: shots 130%, spells 70%   how much each kind of attack does to it
//   armour: none | thick            nothing off a blow, or half as much again
//   swings: wild | sure             misses more but hits harder, or the reverse
//   quick: yes                      harder to hit; spells don't miss
//   called: Yagh-Seo                a short name for the lines below
// Element weaknesses (weak:, resists:) are separate, and stay as they were.
const KINDS = ['blows', 'shots', 'spells'];
const ARMOUR = { none: 0, thick: 1.5 }; // times the usual
const SWINGS = { wild: { attack: -10, damage: 1.4 }, sure: { attack: 10, damage: 0.75 } };
const QUICK = 15; // Defence: 30% harder to hit

const listed = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const has = (t) => Boolean(t && (t.hurts || t.armour || t.swings || t.quick));

// Its attack, Defence and armor as it appears (combat.js, spawn).
function shape(m, t) {
  if (!has(t)) return;
  if (t.swings) m.attack += SWINGS[t.swings].attack;
  if (t.quick) m.defence += QUICK;
  if (t.armour) m.armourRed = Math.floor(m.armourRed * ARMOUR[t.armour]);
}

// How much of its damage an attack of this kind does to it: 1 is all of it.
const share = (t, kind) => ((t && t.hurts && t.hurts[kind]) || 100) / 100;

// The least and most damage one of its blows does.
function blow(m, t) {
  const k = t && t.swings ? SWINGS[t.swings].damage : 1;
  return { min: Math.floor(m.min * k), max: Math.floor(m.max * k) };
}

// What a player notices as they attack it: each line once a fight.
// kind: 'blows', 'shots' or 'spells'; landed: false for a miss.
function notice(player, t, kind, landed) {
  const f = player.fight;
  if (!f || !has(t)) return;
  const say = (id, text) => {
    f.noticed = f.noticed || new Set();
    const key = `${t.id} ${id}`;
    if (f.noticed.has(key)) return;
    f.noticed.add(key);
    player.send(text);
  };
  if (!landed) {
    if (t.quick) say('quick', `${cap(t.called || t.name)} is out of the way before you get there.`);
    return;
  }
  const much = share(t, kind);
  if (much > 1) say(kind, { blows: 'Your blow goes in deep.', shots: 'Your shot goes in deep.', spells: 'Your spell goes in deep.' }[kind]);
  if (much < 1) say(kind, { blows: 'Your blow hardly marks it.', shots: 'Your shot hardly marks it.', spells: 'Your spell thins out before it gets there.' }[kind]);
  if (kind === 'spells') return;
  if (t.armour === 'thick') say('armour', 'Your weapon scrapes on thick armor.');
  if (t.armour === 'none') say('armour', 'There\'s no armor in the way.');
}

// What "consider" adds (and look and examine, which say the same).
function words(t) {
  if (!has(t)) return '';
  const name = t.called || t.name;
  const said = { blows: 'hand weapons', shots: 'shots', spells: 'spells' };
  const more = KINDS.filter((k) => share(t, k) > 1).map((k) => said[k]);
  const less = KINDS.filter((k) => share(t, k) < 1).map((k) => said[k]);
  const weak = t.weak || [];
  const out = [];
  if (more.length) out.push(`${cap(listed(more))} hurt ${name} more${weak.length ? `, and so does ${listed(weak)}` : ''}.`);
  else if (weak.length) out.push(`${cap(listed(weak))} ${weak.length > 1 ? 'hurt' : 'hurts'} ${name} more.`);
  if (less.length) out.push(`${cap(listed(less))} hurt ${name} less.`);
  if (t.armour === 'thick') out.push('The armor is thick.');
  if (t.armour === 'none') out.push('There\'s no armor in the way.');
  if (t.swings === 'wild') out.push('The blows often miss, but they\'re heavier.');
  if (t.swings === 'sure') out.push('The blows seldom miss, but they\'re lighter.');
  if (t.quick) out.push(`${cap(name)} is quick, and harder to hit. Spells don't miss.`);
  return out.join(' ');
}

module.exports = { KINDS, ARMOUR, SWINGS, QUICK, has, shape, share, blow, notice, words };
