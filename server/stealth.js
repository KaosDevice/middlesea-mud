// Hiding and sneaking (build step 7, part 3, half B). The user's rules:
// only rogues and scouts (the Hide skill) can hide; attacking, speaking and
// walking normally give you away; monsters that attack on sight leave a
// hidden player alone; "sneak <direction>" rolls the same chance each step.
// The chance is Claude's draft, approved by the user (combat draft, section
// 21): 40% + 3% per point of Dexterity over 10 + your level, 5% to 95%,
// +15% with an ancestry bonus where it applies (halflings anywhere, dusk
// elves in dim or dark rooms, wood elves in the wilds). A failed "hide" can
// be tried again.
//
// Hiding lasts until something gives you away; it isn't saved (player.hidden).
const { effectiveStats } = require('./characters');
const R = require('./combat-rules');
const { wayWord, leavesWord } = require('./areas');

// The ancestry +15% (the user's ancestry traits).
function ancestryBonus(ch, room) {
  if (ch.ancestry === 'halfling') return 15;
  if (ch.ancestry === 'dusk-elf' && room && (room.light === 'dim' || room.light === 'dark')) return 15;
  if (ch.ancestry === 'wood-elf' && room && room.terrain === 'wild') return 15;
  return 0;
}

function hideChance(ch, room) {
  return R.clamp(40 + 3 * (effectiveStats(ch).dex - 10) + (ch.level || 1) + ancestryBonus(ch, room), 5, 95);
}

class Stealth {
  constructor(game) {
    this.game = game;
  }

  canHide(ch) {
    return (ch.skills || []).includes('hide');
  }

  chance(player) {
    const ch = player.character;
    return hideChance(ch, this.game.rooms[ch.room]);
  }

  hide(player) {
    const ch = player.character;
    if (!this.canHide(ch)) return player.send('You don\'t know how to hide. (Rogues and scouts learn it.)');
    if (this.game.combat.inFight(player)) return player.send('Not in the middle of a fight!');
    if (player.hidden) return player.send('You are already hidden.');
    if (!this.game.combat.rng.pct(this.chance(player))) return player.send('You can\'t find anywhere to hide. (You can try again.)');
    player.hidden = true;
    return player.send('You slip into the shadows. You are hidden.');
  }

  // Something gave you away.
  reveal(player, text) {
    if (!player.hidden) return;
    player.hidden = false;
    if (text) player.send(text);
  }

  // sneak <direction>: move while trying to stay hidden.
  sneak(player, dir) {
    const game = this.game;
    const ch = player.character;
    if (!this.canHide(ch)) return player.send('You don\'t know how to sneak. (Rogues and scouts learn it.)');
    if (!player.hidden) return player.send('You need to hide first.');
    if (game.combat.inFight(player)) return player.send('You\'re fighting! Use "flee" to get away.');
    const from = ch.room;
    const blocked = game.invisible(player) ? null // invisible GMs pass every way block
      : game.zone.blocked(player, dir) || (game.quests && game.quests.blocked(player, dir))
        || (game.lighthouse && game.lighthouse.blocked(player, dir))
        || (game.dungeons && game.dungeons.blocked(player, dir)) || game.passShut(player, dir);
    if (!game.rooms[from].exits[dir] && game.dungeons && game.dungeons.leave(player, dir)) return undefined;
    if (!game.rooms[from].exits[dir]) return player.send(blocked || 'You can\'t go that way.');
    if (blocked) return player.send(blocked);
    game.zone.beforeMove(player, from, game.rooms[from].exits[dir]);
    if (game.combat.rng.pct(this.chance(player))) {
      player.send(`You sneak ${wayWord(dir)}.`);
      return game.moveTo(player, dir, null, null, null, { quiet: true, soon: true });
    }
    player.hidden = false;
    player.send(`You stumble on the way ${wayWord(dir)} and are seen.`);
    return game.moveTo(player, dir, `${ch.name} ${leavesWord(dir)}.`, null, null, { soon: true });
  }
}

module.exports = { Stealth, hideChance, ancestryBonus };
