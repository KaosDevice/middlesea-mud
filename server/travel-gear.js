// Rewards that make travel easier and do nothing in a fight, from the side
// stories past level 40 (design/archive/side-stories-draft.md; approved by the user
// on 23 December 2026, "Build them"). The tent and the whistle work once an
// hour each, and the glass as often as you like. (The fourth, Signe's
// mitten, is a plain bag, and needs nothing here.)
//
// - Aila's small tent, "pitch tent": for ten minutes the room is as good as
//   a campsite, for everyone there. It comes down when its owner leaves.
//   Outdoors in the wilds only; not in a dungeon, not at a menhir, and not
//   with a monster there.
// - Osku's whistle, "blow whistle": Inka's sled fetches you, and anyone in
//   your group who is with you, to the Hunters' Camp or the Windbreak. Only
//   outdoors on the northern sea or the deep ice, and not from a ship.
// - Tessik's glass, "listen north": what monsters are in the next room, how
//   hard each would be for you, and which attack on sight. Dungeons too, but
//   not through a way that's shut to you. It doesn't make anything notice you.
//
// A pitched tent is in memory only (player.tent), so a restart takes it
// down. When each was last used is saved: character.usedGear = { id: ms }.
const TENT = 'northern-sea/ailas-tent';
const WHISTLE = 'deep-ice/oskus-whistle';
const GLASS = 'below/tessiks-glass';
const TENT_MS = 10 * 60 * 1000;
const BETWEEN_MS = 60 * 60 * 1000;

const ICE = ['northern-sea', 'deep-ice'];
const DECKS = ['northern-sea/frozen-cog', 'northern-sea/sorrow-deck'];
const CAMPS = [
  { word: 'camp', words: ['camp', 'hunters', 'hunters\'', 'hunter'], room: 'northern-sea/hunters-camp', name: 'the Hunters\' Camp' },
  { word: 'windbreak', words: ['windbreak'], room: 'deep-ice/windbreak', name: 'the Windbreak' },
];
const WHICH = 'Type "blow whistle camp" for the Hunters\' Camp, or "blow whistle windbreak" for the Windbreak.';

const minutes = (ms) => { const n = Math.ceil(ms / 60000); return `${n} minute${n === 1 ? '' : 's'}`; };

const DIRS = { n: 'north', e: 'east', s: 'south', w: 'west', u: 'up', d: 'down', ne: 'northeast', nw: 'northwest', se: 'southeast', sw: 'southwest' };

class TravelGear {
  constructor(game) {
    this.game = game;
  }

  now() { return this.game.clock().getTime(); }

  has(ch, id) {
    return (ch.inventory || []).some((i) => i.t === id);
  }

  // How long before it can be used again, in ms.
  wait(ch, id) {
    const last = (ch.usedGear || {})[id];
    return last === undefined ? 0 : Math.max(0, last + BETWEEN_MS - this.now());
  }

  use(player, id) {
    const ch = player.character;
    ch.usedGear = { ...ch.usedGear, [id]: this.now() };
    this.game.save(player);
  }

  // ---------- The tent ----------

  standing(player) {
    return Boolean(player.tent && player.tent.room === player.character.room && this.now() < player.tent.until);
  }

  tentIn(roomId) {
    return this.game.inRoom(roomId).some((p) => this.standing(p));
  }

  describeRoom(roomId) {
    return this.tentIn(roomId) ? ['A small sealskin tent is pitched here. You can rest in it as you would at a camp.'] : [];
  }

  pitch(player, rest) {
    const { game } = this;
    const ch = player.character;
    const room = game.rooms[ch.room];
    if (rest && !/^(the |my |a )?(small )?tent$/i.test(rest.trim())) return player.send(`You can't pitch "${rest.trim()}".`);
    if (!this.has(ch, TENT)) return player.send('You don\'t have a tent.');
    if (game.combat.inFight(player)) return player.send('Not in the middle of a fight!');
    if (room.rest || this.tentIn(ch.room)) return player.send('There\'s already a good place to rest here.');
    if (room.terrain !== 'wild' || room.light === 'dark' || game.zone.inZone(ch.room)) return player.send('You need to be outdoors, in the wilds, to pitch a tent.');
    if (game.dungeons.doorFor(ch.room)) return player.send('Not in here. Nobody would let you sleep.');
    if (room.menhir) return player.send('It doesn\'t seem right to put a tent up beside the old stone.');
    const m = game.combat.monstersIn(ch.room)[0];
    if (m) return player.send(`Not with ${m.name.replace(/^(a|an)\s+/i, 'the ')} here.`);
    const wait = this.wait(ch, TENT);
    if (wait) return player.send(`The tent is still wet from last time. It'll be dry in ${minutes(wait)}.`);
    game.stealth.reveal(player, 'You step out of hiding.');
    this.use(player, TENT);
    player.tent = { room: ch.room, until: this.now() + TENT_MS };
    player.send('You pitch the tent and crawl in out of the wind. (For ten minutes, everybody here recovers three times as fast. It comes down if you leave.)');
    game.toRoom(ch.room, `${ch.name} pitches a small sealskin tent. (You can rest here as you would at a camp.)`, player);
    return undefined;
  }

  // Called each tick: a tent whose time is up, or whose owner has left it.
  tick() {
    for (const player of this.game.players.values()) {
      const { tent } = player;
      if (!tent || this.standing(player)) continue;
      player.tent = null;
      const stayed = tent.room === player.character.room;
      player.send(stayed ? 'The wet is coming through the hides. You take the tent down and roll it up.' : 'You\'ve taken your tent down and brought it with you.');
      this.game.toRoom(tent.room, `${player.character.name}'s tent comes down.`, player);
    }
  }

  // ---------- The whistle ----------

  hears(roomId) {
    const room = this.game.rooms[roomId];
    return ICE.includes(room.area) && room.terrain === 'wild' && !DECKS.includes(roomId) && !this.game.dungeons.doorFor(roomId);
  }

  blow(player, rest) {
    const { game } = this;
    const ch = player.character;
    const words = rest.trim().toLowerCase().split(/\s+/).filter((w) => w && !['the', 'my', 'to', 'for'].includes(w));
    if (words.length && words[0] !== 'whistle') return player.send(`You can't blow "${rest.trim()}".`);
    if (!this.has(ch, WHISTLE)) return player.send('You don\'t have a whistle that a sled dog would come to.');
    if (game.combat.inFight(player)) return player.send('Not in the middle of a fight!');
    if (!this.hears(ch.room)) return player.send('No sled could get to you here. (The whistle works outdoors, on the northern sea and the deep ice, but not on a ship.)');
    const wait = this.wait(ch, WHISTLE);
    if (wait) return player.send(`Inka's dogs are resting. They'll be ready in ${minutes(wait)}.`);
    if (!words[1]) return player.send(`Where to? ${WHICH}`);
    const camp = CAMPS.find((c) => c.words.includes(words[1]) || (words[1].length >= 3 && c.word.startsWith(words[1])));
    if (!camp) return player.send(`Inka doesn't go there. ${WHICH}`);
    if (camp.room === ch.room) return player.send('You\'re there already.');
    this.use(player, WHISTLE);
    const from = ch.room;
    const group = game.groups.of(player);
    const friends = game.inRoom(from, player).filter((p) => group && game.groups.of(p) === group
      && !game.combat.inFight(p) && !game.conditions.frozen(p.character));
    game.toRoom(from, 'Dogs start barking, a long way off.', player);
    player.send('You blow the whistle, and hear nothing at all. Then dogs start barking, a long way off.');
    for (const p of [player, ...friends]) {
      game.stealth.reveal(p, 'You step out of hiding.');
      p.send(`Inka's sled comes over the ice at a run. "Get on," she says. "Mind the one with the sock." She takes you to ${camp.name}, and she's gone again before you've thanked her.`);
      game.moveTo(p, null, `${p.character.name} gets on a dog sled and is gone.`, camp.room, `${p.character.name} gets off a dog sled.`);
      if (p !== player) game.prompt(p);
    }
    return undefined;
  }

  // ---------- The glass ----------

  // Whether this player could walk through that exit now. Monsters in the
  // way of a story don't count as a shut door: you can hear past those.
  shutTo(player, dir) {
    const { game } = this;
    const here = player.character.room;
    if (game.invisible(player)) return false;
    return Boolean(game.zone.blocked(player, dir) || game.passShut(player, dir)
      || game.dungeons.blocked(player, dir) || game.dungeons.barred(player, dir)
      || (game.lighthouse.isDoor(here, dir) && !game.lighthouse.allowed(player, here)));
  }

  listen(player, rest) {
    const { game } = this;
    const ch = player.character;
    const words = String(rest || '').trim().toLowerCase().split(/\s+/).filter((w) => w && !['to', 'at', 'the', 'through'].includes(w));
    if (!this.has(ch, GLASS)) return player.send('You listen, and hear nothing you couldn\'t hear before. (You\'d need something to listen with.)');
    if (game.combat.inFight(player)) return player.send('Not in the middle of a fight!');
    if (!words.length) return player.send('Listen which way? Type "listen north", or any other way out of here.');
    const dir = DIRS[words[0]] || words[0];
    const wayout = game.dungeons.wayOut(player, dir);
    const to = game.rooms[ch.room].exits[dir] || (wayout && wayout.to);
    if (!to) return player.send(`There's no way "${words[0]}" to listen at.`);
    if (!wayout && this.shutTo(player, dir)) return player.send('That way is shut to you, and you can\'t hear a thing through it.');
    // Several of a kind are said once (a war band).
    const heard = new Map();
    for (const m of game.combat.monstersIn(to)) {
      const line = `${game.combat.howHard(player, m)}${m.flags.includes('aggressive') ? ' It attacks on sight.' : ''}`;
      heard.set(line, (heard.get(line) || 0) + 1);
    }
    const lines = [...heard].map(([line, n]) => `${line}${n > 1 ? ` (You hear ${n} of them.)` : ''}`);
    return player.send([`You put your ear to the glass and listen ${dir}.`, ...(lines.length ? lines : ['You don\'t hear any monsters.'])].join('\n'));
  }
}

module.exports = { TravelGear, TENT, WHISTLE, GLASS, TENT_MS, BETWEEN_MS };
