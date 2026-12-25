// The fight panel (design/archive/fight-panel-draft.md, approved 23 December 2026):
// what the web page shows of a fight (the Foes box, and a button for each
// skill), and "fight", which prints the foes as text. It only reads the
// game; every button types a command. The reasons a button is grey follow
// the checks in skills.js, combat.js and the others, in the same order and
// words (test/fight-panel.test.js compares them with the commands).
const { SKILLS } = require('./class-data');
const { isReady } = require('./characters');
const { RECOVER_EVERY_MS } = require('./death');
const { SELF_ONLY_IN_FIGHT, ONCE_A_FIGHT, FRIEND_SPELLS } = require('./skills');

const bare = (name) => name.replace(/^(a|an|the)\s+/i, '');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const the = (name) => name.replace(/^(a|an)\s+/i, 'the ');
const RANGES = ['melee', 'close', 'far'];
// How hurt a foe looks: five steps, never its Hits. The last matches the
// red name in fight messages (combat.js).
const LOOKS = ['nearly dead', 'badly hurt', 'hurt', 'scratched', 'unhurt'];
const look = (m) => {
  const share = m.hits / m.maxHits;
  if (share >= 1) return 4;
  return share > 0.75 ? 3 : share > 0.5 ? 2 : share > 0.25 ? 1 : 0;
};
const NO_TIME = 'You have no time for that this round. Wait for the next one.';
// Everything that can be aimed at a friend; the last two only at one.
const FOR_FRIENDS = [...FRIEND_SPELLS, 'cleanse', 'haste', 'guard', 'bear-the-wound'];
const ONLY_FRIENDS = ['guard', 'bear-the-wound'];
const HOLDS = ['hold-person', 'hold-monster'];
// Effects on you that a skill leaves, and where their rounds are kept.
const LASTS = {
  'mage-armour': 'armour', blessing: 'bless', 'divine-inspiration': 'inspire', 'iron-stance': 'stance', evade: 'evade',
  kindle: 'kindle', endure: 'endure', haste: 'haste', forgefire: 'forge', 'shield-wall': 'wall', 'last-stand': 'last',
};

class FightPanel {
  constructor(game) {
    this.game = game;
  }

  get combat() { return this.game.combat; }

  get skills() { return this.game.skills; }

  fightOf(player) {
    return this.combat.inFight(player) ? player.fight : null;
  }

  // ---------- The foes ----------

  foes(player) {
    const f = this.fightOf(player);
    if (!f) return [];
    return [...f.foes.entries()].filter(([m]) => this.combat.monsters.has(m)).map(([m, band]) => {
      const e = m.effects || {};
      const other = m.target && m.target !== player ? m.target : null;
      return {
        no: m.fightNo,
        name: bare(m.name),
        aimed: f.target === m,
        range: RANGES[band] || RANGES[0],
        ...(other ? { on: this.game.invisible(other) ? 'somebody unseen' : other.character.name } : {}),
        look: look(m),
        word: LOOKS[look(m)],
        marks: [
          m.warned && 'getting ready', m.stunned && 'stunned', e.held > 0 && 'held', e.slowed && 'slowed', (e.pinned > 0 || e.frost > 0) && 'pinned',
          e.venom && 'poisoned', e.burn && 'burning', e.sunder > 0 && 'armor split',
        ].filter(Boolean),
      };
    }).sort((a, b) => a.no - b.no);
  }

  // "fight": the same, as text.
  text(player) {
    const foes = this.foes(player);
    if (!foes.length) return player.send('You aren\'t fighting anyone.');
    const wide = Math.max(...foes.map((x) => x.name.length));
    const where = (x) => `${x.range}${x.on ? `, on ${x.on}` : ''}`;
    const far = Math.max(...foes.map((x) => where(x).length));
    const lines = foes.map((x) => {
      const name = x.look === 0 ? `{red}${x.name}{/}` : x.name;
      return `${x.aimed ? '>' : ' '} ${x.no} ${name}${' '.repeat(wide - x.name.length)}  ${where(x).padEnd(far)}  ${[x.word, ...x.marks].join(', ')}`;
    });
    return player.send(['Foes:', ...lines].join('\n'));
  }

  // ---------- The skill buttons ----------

  // Why this skill would do nothing now, or null. friend: who it's for, if
  // not yourself.
  why(player, id, friend = null) {
    const { game, combat, skills } = this;
    const ch = player.character;
    const skill = SKILLS[id];
    const f = this.fightOf(player);
    const t = f && f.target && f.foes.has(f.target) ? f.target : null;
    const band = t ? f.foes.get(t) : null;
    const short = () => (skills.canPay(ch, skill) ? null : skills.short(ch, skill));
    const busy = () => (f && (f.stunned || f.skipNext || f.lose > 0) ? NO_TIME : null);
    if (game.conditions.frozen(ch)) return 'You can\'t move! You\'re paralyzed.';
    if (ONLY_FRIENDS.includes(id) && !friend) return `Pick one of your group in the Help row first, or type "${this.command(id)} <name>".`;
    switch (id) {
      case 'hide':
        if (f) return 'Not in the middle of a fight!';
        return player.hidden ? 'You are already hidden.' : null;
      case 'use-poison':
        if (!(ch.inventory || []).some((i) => (game.inventory.t(i) || {}).coats)) return 'You have no poison to apply.';
        if (game.usePoison.coated(player)) return 'Your weapon is already coated.';
        return busy();
      case 'guard':
        if (!skills.friendsOf(player).includes(friend)) return `You and ${friend.character.name} aren't fighting the same foe.`;
        if (f.stunned) return NO_TIME;
        return short();
      case 'challenge': {
        if (!f) return 'You aren\'t fighting anyone.';
        const friends = skills.friendsOf(player);
        if (!combat.monstersIn(ch.room).some((m) => friends.includes(m.target))) return 'Nothing here is attacking a friend of yours.';
        if (f.stunned) return NO_TIME;
        if (f.challengedRound === f.rounds) return 'You have already shouted your challenge this round.';
        return short();
      }
      case 'bear-the-wound':
        if (skills.unhurt(friend)) return skills.noNeed(friend, friend.character.name);
        if (f && f.stunned) return NO_TIME;
        if (combat.now < (player.bearAgain || 0)) return 'You can only bear one wound a round.';
        if (ch.hits <= 1) return 'You are too badly hurt to bear anyone else\'s wounds.';
        return short();
      case 'snare':
        if (f) return 'There\'s no time to set a snare now. (Set it before a fight.)';
        return ch.snareSet ? 'You already have a snare ready.' : short();
      case 'call-back': {
        if (f) return 'Call back is for after the fight.';
        const left = RECOVER_EVERY_MS - (game.clock().getTime() - (ch.calledBackAt || 0));
        if (left > 0) return 'You can only call back once an hour.';
        return short();
      }
      case 'cleanse': {
        const who = friend || player;
        if (!skills.cleansable(who.character)) return friend ? `${friend.character.name} isn't poisoned, paralyzed or slowed.` : 'You aren\'t poisoned, paralyzed or slowed.';
        return short() || busy();
      }
      case 'haste': return short() || busy();
      default: break;
    }
    if (SELF_ONLY_IN_FIGHT.includes(id) && !f) return `${skill.name} is for the middle of a fight.`;
    if (short()) return short();
    if (!f) {
      if (friend && id === 'mend') {
        if (skills.unhurt(friend)) return skills.noNeed(friend, friend.character.name);
        if (combat.inFight(friend) && combat.now < (player.mendAgain || 0)) return 'You are still gathering yourself after the last Mend. (One a round, on someone who is fighting.)';
      }
      return skill.precast || friend ? null : 'You\'re not fighting anyone.';
    }
    if (ONCE_A_FIGHT[id] && f[ONCE_A_FIGHT[id]]) return `You have already used ${skill.name} in this fight.`;
    if ((id === 'mark-prey' || id === 'verdict') && !t) return 'You need a target.';
    if (id === 'shield-wall' && !game.inventory.shieldBonus(ch)) return 'You need a shield for a shield wall.';
    if (skill.timing === 'free') return null;
    if (id === 'quick-shot' && f.quickUsed) return 'You have already used Quick shot in this fight.';
    if (id === 'pinning-shot' && f.pinUsed) return 'You have already used Pinning shot in this fight.';
    if (id === 'second-wind' && skills.unhurt(player)) return skills.noNeed(player);
    if (id === 'vanish' && f.opening) return 'You are already out of sight. Strike!';
    if (id === 'hamstring' && t && skills.hamTried(player, t)) return `You have already tried to hamstring ${the(t.name)}.`;
    if ((id === 'ward' || id === 'sanctuary') && friend && !combat.inFight(friend)) return `${friend.character.name} isn't fighting anyone.`;
    if (skill.timing === 'next') return null;
    if (busy()) return busy();
    // What it would be refused for on your turn.
    if (id === 'shield-bash' && !game.inventory.shieldBonus(ch)) return 'You need a shield to bash with.';
    if (id === 'shield-bash' && !(band === 0)) return 'You need to be in melee to bash.';
    if (id === 'dirty-trick' && !(band === 0)) return 'You need to be in melee for a dirty trick.';
    if (id === 'volley') {
      const w = game.inventory.weapon(ch, 'ranged');
      if (!w || w.firearm) return 'You need a bow for a volley.';
    }
    if ((id === 'smite' || id === 'banish') && band > 1) return `${cap(the(t.name))} is too far away to ${id}.`;
    if (id === 'slow' && t && t.effects && t.effects.slowed && !t.effects.slowed.rounds) return `${cap(the(t.name))} is already slowed.`;
    if (id === 'slow' && t && t.effects && t.effects.slowOver) return skills.slowOver(t);
    if (HOLDS.includes(id) && t) {
      if (band > 0) return `${cap(the(t.name))} is too far away to hold. (It has to be next to you.)`;
      if (f.holdUsed) return 'You have already used a hold in this fight.';
      if (t.flags.includes('undead')) return `${cap(the(t.name))} is dead already. There's nothing to hold.`;
      const person = (combat.templates[t.template] || {}).attacks === 'weapon';
      if (id === 'hold-person' && !person && !ch.skills.includes('hold-monster')) return `Hold Person only works on people (foes that fight with a weapon). ${cap(the(t.name))} isn't one.`;
    }
    return null;
  }

  // Ready for your next turn (true), or still working: the rounds left.
  // Null if neither.
  lit(player, id) {
    const { game } = this;
    const ch = player.character;
    const f = this.fightOf(player);
    const e = player.effects || {};
    const t = f && f.target && f.target.effects ? f.target.effects : {};
    if (f) {
      const same = (q) => q && (q.id === id || (HOLDS.includes(id) && HOLDS.includes(q.id)));
      if (same(f.queued) || same(f.casting) || same(f.casting2) || (f.next && f.next[id])) return true;
      if (id === 'quicken' && f.quicken) return true;
      if (id === 'ward' && f.ward) return true;
      if (id === 'sanctuary' && f.sanct) return f.sanct.rounds;
      if (id === 'mark-prey' && t.mark && t.mark.by === player && t.mark.rounds > 0) return t.mark.rounds;
      if (id === 'verdict' && t.verdict && t.verdict.by === player) return t.verdict.rounds;
    }
    if (LASTS[id] && e[LASTS[id]] > 0) return e[LASTS[id]];
    if (id === 'renewal' && e.renew) return e.renew.rounds;
    if (id === 'hide' && player.hidden) return true;
    if (id === 'snare' && ch.snareSet) return true;
    if (id === 'use-poison' && game.usePoison.coated(player)) return true;
    if (id === 'guard') {
      const kept = game.inRoom(ch.room, player).find((p) => p.effects && p.effects.guard && p.effects.guard.by === player);
      if (kept) return kept.effects.guard.rounds;
    }
    return null;
  }

  // What the button types.
  command(id) {
    if (id === 'call-back') return 'cast call back';
    return `${SKILLS[id].pool === 'power' ? 'cast ' : ''}${SKILLS[id].verb}`;
  }

  // Your group here, for the Help row.
  friends(player) {
    const g = this.game.groups.of(player);
    if (!g) return [];
    return this.game.groups.online(g).filter((p) => p !== player && p.character.room === player.character.room && isReady(p.character));
  }

  buttons(player) {
    const known = (player.character.skills || []).filter((id) => SKILLS[id] && SKILLS[id].verb && SKILLS[id].timing !== 'passive' && !SKILLS[id].soon);
    const friends = known.some((id) => FOR_FRIENDS.includes(id)) ? this.friends(player) : [];
    const skills = known.filter((id) => id !== 'hold-monster' || !known.includes('hold-person')).map((id) => { // "cast hold" picks between the two
      const s = SKILLS[id];
      const lit = this.lit(player, id);
      const why = this.why(player, id);
      return {
        name: id === 'hold-person' && known.includes('hold-monster') ? 'Hold' : s.name,
        type: this.command(id),
        cost: s.amount || 0,
        pool: s.pool,
        effect: s.effect,
        ...(lit ? { lit } : {}),
        ...(why ? { why } : {}),
        ...(id === 'call-back' ? { fill: true } : {}), // it needs a name, so the page only starts the command
        ...(FOR_FRIENDS.includes(id) && friends.length ? { friends: friends.map((p) => this.why(player, id, p)) } : {}),
      };
    });
    return { skills, friends: friends.map((p) => p.character.name) };
  }

  // Flee and Drink, in a fight.
  fleeWhy(player) {
    const f = player.fight;
    if (this.game.conditions.frozen(player.character)) return 'You can\'t move! You\'re paralyzed.';
    return f.fleeTriedRound === f.rounds ? 'You\'re still trying to get away. Wait for the next round.' : null;
  }

  drink(player) {
    const { inventory, skills, conditions } = this.game;
    const f = player.fight;
    const all = (player.character.inventory || []).map((i) => inventory.t(i)).filter((t) => t && t.kind === 'potion' && t.heals > 0);
    if (!all.length) return null;
    const least = all.reduce((a, b) => (b.heals < a.heals ? b : a));
    const why = conditions.frozen(player.character) ? 'You can\'t move! You\'re paralyzed.'
      : f.stunned ? 'You\'re knocked off your feet! Wait for the next round.'
        : f.skipNext ? NO_TIME
          : skills.unhurt(player) ? skills.noNeed(player) : null;
    return { type: `drink ${bare(least.name)}`, count: all.length, name: bare(least.name), ...(why ? { why } : {}) };
  }

  // ---------- The page ----------

  // Only there when there's something to show.
  status(player) {
    const { skills, friends } = this.buttons(player);
    const foes = this.foes(player);
    const drink = foes.length ? this.drink(player) : null;
    const flee = foes.length ? this.fleeWhy(player) : null;
    const answers = foes.length ? this.game.bossMoves.buttons(player) : null; // Dodge and Brace
    return {
      ...(foes.length ? { foes, flee: flee ? { why: flee } : {} } : {}),
      ...(drink ? { drink } : {}),
      ...(answers ? { answers } : {}),
      ...(skills.length ? { skills } : {}),
      ...(friends.length ? { helping: friends } : {}),
    };
  }

  key({ foes, flee, drink, answers, skills, helping }) {
    return JSON.stringify([foes, flee, drink, answers, skills, helping]);
  }

  // Once a second: friends hurt your foes, and time passes, between your
  // own rounds. Sent only when something shows differently.
  tick() {
    for (const p of this.game.players.values()) {
      if (!p.status || !isReady(p.character)) continue;
      const now = this.key(this.status(p));
      if (now !== p.panelSent) this.game.sendStatus(p);
    }
  }
}

module.exports = { FightPanel, LOOKS };
