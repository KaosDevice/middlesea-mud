# Iron Torvah MUD: design document

**Approved by the user on 24 November 2026**, section by section, including
Claude's technical proposal and build order.

A short summary of what we're building, what's in the first version, and the
order we'd build it in. The full answers live in `iron-torvah-notes.md`; the
approved cast is in `cast-draft.md`. Sections marked **Proposal** were
Claude's suggestions; the user approved them. Everything else is what the
user decided.

**Ground rules**
- Classic MUD rules, with Middle Sea mechanics on top. No EZD6, in any way.
- Nothing gets built until I've told you what I'm about to build and you've
  said yes.
- Before testing a section, I describe what I'm testing. Tests cover the
  section being changed, not the whole MUD. *(Later decision, 27 November
  2026: the whole set takes about 2 seconds, so all tests run every
  time.)*

## 1. The game in one paragraph

Iron Torvah, five months after the Burn, early autumn. The airship is still
due, the city knows what became of its 200 mercenaries and grieves, and life
goes on.
Beastmen are tunnelling through abandoned mines towards the city, and the
tribes talk of something strange in the deep ice. You start as a nobody in a
grey starter zone, pass through the fog into West Square at level 5, and from
there fight, explore and loot your way across the lower city, the old mines,
the tundra and the beast wastes.

## 2. What's in the first version

**Places**
- The parts of the lower city that matter to play: West Square (where players
  arrive), Sea Square, Gate Square, shops, inns, trainers, temples and quest
  givers.
- The grey newbie zone (levels 1–5).
- Some old mine sections, tied to the beastmen story. Critters near the top;
  fewer, tougher monsters deeper down.
- The near tundra and the western tribe lands (camps, trade, quests).
- The beast wastes to the east.
- Regions are built room by room and linked by described journeys with no
  encounters.

**Not in the first version:** the hidden city (apart from the mines), the
sea and ship travel, the Giant's Rampart, meeting the king or Petra,
factions, mercenary contracts, crafting, bombs and blasting, bind rings,
generated dungeons and areas, telnet and phones, Sea elves.

## 3. Characters

- **Ancestries:** dwarf, human, half-orc, halfling, and the Dawn, Dusk and
  Wood elves (Sea elves come later). Small, balanced stat adjustments
  (+2 / −2), two traits each, no class limits, one ancestry language each
  (humans: Common only, plus one of their choice). Full table in the notes
  (4.2).
- **Attributes:** Strength, Dexterity, Health, Intellect, Spirit, Will. Each
  starts at 5, you spread 30 points, then ancestry adds or takes away. Range
  1–20 at first, going higher later. Every 5 levels you raise two stats by 1
  each. *(Later decisions, 25 November 2026: two different stats, never above
  25; raises wait until you spend them.)*
- **Pools:**
  - Hits = Strength + Health + 1 per level.
  - Power = Intellect + 1 per level (arcane) or Spirit + 1 per level (divine).
  - Stamina (non-casters) = Strength + Health + 1 per level. Most attacks cost
    Stamina; a few basic ones are free.
  - *(Later decision, 25 November 2026: holy warriors have full Stamina plus
    a small Power pool, half of Spirit + level.)*
  - Power and Stamina regenerate at the same speed; Hits more slowly. All
    regenerate faster at campsites and inns.
- **Will:** resists fear and mind effects, and keeps you standing after a
  huge loss of Hits.
- **Classes (chosen at level 5):** mage, warrior, rogue, priest, scout, holy
  warrior. Choices in the newbie zone unlock them. Fixed skill lists from
  trainers, paid in coin. No multi-classing, no changing class. *(Later
  decisions, 25 November 2026: you "join" at a trainer after the fog; about
  five skills each, listed in `classes-draft.md`; weapon skill grows by
  itself.)*
- **The newbie zone:** about 30 minutes. You wake on a cot in a grey hall
  (never explained), meet five mentors (fight, sneak, talk, pray, study)
  and follow one through five areas: the Hall, the Yard, the Stores, the
  Wilds and the Fog. How you solve tasks decides which classes you're
  offered (always at least two). *(Later decision, 27 November 2026: only
  tasks and your mentor count, not the items you pick up.)* Returning
  accounts can take a short
  questionnaire and start at level 5 instead.
- **Gods:** only priests and holy warriors pray. Their god shapes their spells
  and weapons. *(Later decision, 25 November 2026: three to start, Ilomadar,
  Krakatal and Praxas, each giving one spell and a list of weapons.)*
- **Magic:** learned from a teacher, like a trade, or from scrolls and books.
  Spells are themed by tradition, god and element. Potions are for anyone;
  wands and scrolls for casters only.
- **Levels:** cap of 40 (eventually 100). Levels 1–5 go quickly.
- **Languages:** Common plus your ancestry's language (Dwarvish, Orcish,
  Halfling or Elvish; humans pick one extra). Switch which you speak; people
  who don't know it see gibberish. More can be learned later. The city
  patois is flavour in NPC speech, not a language.

## 4. Play systems

- **Combat:**
  - Timed rounds: 4 seconds in a group, 6 seconds solo. Your free basic
    attack happens every round by itself; you type commands for Stamina and
    Power moves, spells, fleeing and potions.
  - Some monsters attack on sight; most wait to be attacked. Up to three can
    attack you at once.
  - Hits: a percent chance (5–95%) from skill and Dexterity against defence
    (Dexterity, weapon skill, shield), then damage from weapon and Strength,
    minus armour. Small chance of a critical for extra damage.
  - Range bands: far, close, melee, tracked for each monster. Fights usually
    start at far; ambushes and on-sight attackers start closer; tunnels have
    no far. One band per round; some fast monsters move two. Melee fighters
    advance automatically. Moving away costs your attack. Spells each have a
    range; fleeing is easier with nothing in melee.
  - Will: a blow taking a third of your maximum Hits makes you roll Will or
    be knocked down or stunned. At 0 Hits, a Will roll keeps you up until the
    next hit lands.
  - Firearms fire once every other round; any hit while reloading restarts
    the reload. They hit hard at range and can make some creatures run off
    for a while. Pistols are one-handed. On purpose, they're "a trap for lazy
    uncreative players".
  - Longer spells take a round; a hit may spoil them (Will helps) and the
    Power is spent.
  - Shields for anyone, but not with two-handed weapons, bows or big
    blunderbusses. Two-weapon fighting is a trained skill. Rogues and scouts
    get an opening strike from hiding. *(Later decisions, 25 November 2026:
    only they can hide; the chance comes from Dexterity and level; speaking,
    walking or attacking gives you away; "sneak" rolls each step.)*
  - Only Stamina regenerates mid-fight, slowly. Flee with a Dexterity roll
    out a random exit; some monsters follow.
  - Corpses to loot, which rot after a few minutes. Areas refill on a timer.
    Experience depends on level difference. Coloured monster names and a
    "consider" command.
  - Messages in words, with numbers as an option. No player-versus-player
    fighting for now; taunting comes later, for groups.
  - Numbers: drafted and tuned with a seeded simulator (`sim/`); details in
    `combat-numbers-draft.md`. Two even monsters at once is meant to be
    dangerous.
- **Items:** classic World of Warcraft slots (with a ranged slot). Carrying is
  by item count, with bags. Quality: shoddy, good, mastercrafted, rare,
  unique. Firearms take a lot of slots; shot and powder are expensive and
  can sell out.
- **Money:** 10 copper bits = 1 silver moon; 10 moons = 1 gold tower. Shops
  pay according to their own tastes and your reputation.
- **Death:** you come back at the nearest menhir (or at the entrance of a
  generated dungeon). Your gear stays where you fell, so you go back for it. You
  earn less experience for 30 minutes of real time. Stuck gear: a GM appeal,
  or an automatic restart in the town square. *(Later decisions: what you
  carry stays on your corpse, which never rots; half experience; "recover"
  once an hour. In the grey zone, death is gentler: you keep everything.)*
- **Healing:** over time, faster at campsites and inns; temples and healers
  will patch you up for a fee.
- **Quests:** from people, and from scrolls and described items. Any kind
  except escort quests. A handful of daily patrol quests with small rewards.
  Mixed rewards. A quest journal.

## 5. How it runs

- **Now:** on your Windows PC, played in the browser.
- **Later:** an Ubuntu machine at home with port forwarding; a separate GM
  screen; telnet; maybe phones.
- **Player screen:** text and a command line, a small map, Hits/Power/Stamina
  bars, exits on hotkeys, maybe a character tab. *(Built early, 26 November
  2026: the status bar with the pools as bars, a button per exit and a few
  quick buttons. The map is still to come.)*
- **GM screen:** watch players, edit rooms, spawn monsters and items, answer
  appeals, broadcast, and build new areas on the fly.
- **Content:** one plain text file per area, editable by hand or from the GM
  screen. Changes show up in the running game straight away. We write it
  together.
- **Accounts:** one login per person, up to 10 characters. Autosave.
- **Timers:** clock-based, so daily resets and penalties are right even if
  the server was switched off.
- **Backups:** a local git repository, plus checked snapshots in the Google
  Drive folder "Iron Torvah MUD backups".
- **Testing:** two test characters, one with GM cheats and one playing by
  the rules.

**Proposal (technical), approved:**
- Node.js server with a browser front end. Telnet can be added later on the
  same command engine.
- Game state saved as plain JSON files, so they're easy to read, back up and
  repair. A seeded random number generator, so tests can replay the exact
  same fights.
- Area files in a simple text format you can read and edit (I'd show you a
  sample before we commit to it).
- No database and no paid services needed for the first version.

## 6. Build order (proposal, approved)

Each step ends with something you can try in the browser. I'll tell you what
each step involves before starting it.

1. **Bare world:** log in, make a character, walk between a few rooms, look,
   say, autosave.
2. **Area files:** West Square and a few streets loaded from text files, with
   live reload.
3. **Characters:** ancestry, point buy, attributes, Hits/Power/Stamina,
   regeneration, languages.
4. **Combat:** as designed, using the tuned numbers.
5. **Items and money:** slots, bags, quality, shops, coins.
6. **Death:** menhirs, going back for your gear, the experience penalty, healing.
7. **The newbie zone:** levels 1–5, mentors, the fog, classes and trainers.
8. **Quests:** quest givers, the journal, daily patrols.
9. **The wider world:** old mines, tundra, tribe lands, beast wastes.
   (Generated dungeons and areas come later.)
10. **Screens:** map, bars, hotkeys on the player screen; then the GM screen.
11. **Moving out:** the Ubuntu machine, port forwarding, automatic backups.

## 7. Rules for every new zone (from the user's playtest, 26-27 November 2026)

The user asked (27 November 2026): "let's make note of what we did in our
design document so it gets used in new zones". These come from the user's
walk around the start zone and the city; the details and the user's own
words are in `iron-torvah-notes.md`, section 7.7. Every new region, area
or NPC follows them, and the drafts shown to the user for approval should
already meet them.

**Words**
- Plain American English, in all new text. No British idioms ("talked
  round"), no unexplained jargon ("kit"), and no clever jokes or odd
  images that don't make sense when read literally ("a blade that owes
  money", "an ear turned to the coals"). Don't repeat the same image
  across characters.
- Names say what something is: "a chit thief", not "a crate thief".
- A task's hint says plainly what's going on and lists every way through,
  with the commands in quotes: fight it, sneak past, "say" something,
  "pray", or "read <thing>".
- Mentors and NPCs speak in short, clear sentences; their room lines say
  what they're doing ("Bora Krenn is here, keeping an eye on you").

**People (NPCs)**
- Every NPC (quest giver, shopkeeper, trainer, mentor, captive) has a
  description of two or three sentences: what they look like, plus one
  detail that hints at who they are. "look <name>" and "examine <name>"
  show it. The area checker fails if one is missing.
- Draft the descriptions in a design file for the user to approve before
  they go in. Where a character's pronouns aren't settled, use their name;
  the user is fine with Claude choosing "he" or "she" in a draft, listed
  for them to change.
- Every NPC answers "talk". Trainers say whether you'd suit their class
  and how to join, or which classes you can take and where.
- NPC names show sky blue automatically, from the NPC's name in its data;
  new NPCs need nothing extra. Room descriptions stay plain.

**Things**
- Things you can use show bold bright white. Items do this by themselves
  wherever they're listed.
- A thing you can read or use where it stands (a notice, a ledger, a slate
  board) needs its "read" words and one "shows" phrase: the words for it
  as they appear in the hint ("slate board", "notice on the gatepost").
  The area checker fails if the phrase isn't in the hint.
- Signs that give directions use the room's "sign:" line ("read sign"),
  and the room's description mentions the signpost.
- Shops that only sell use "buys: nothing"; their keeper says "I'm not
  buying anything today."

**Monsters and fights**
- Every monster has a description (already required); "look", "examine"
  and "consider" all show it, with how tough it is.
- Danger colors: gray, green, plain (an even match), yellow, red. Corpses
  show gray. Attacks name the weapon, fists, spell or move used.

**Checks before calling a zone done**
- The area checker, both combat fingerprints and all tests pass.
- Walk the zone in the browser at desktop size: look at every NPC and
  readable thing, talk to everyone, and check the colors read well.
- Add the zone to the help "travel" topic and the "Journeys so far" line
  when it's a new region.

## 8. Still to decide

- **Combat numbers:** drafted and tuned with the simulator in
  `combat-numbers-draft.md`, then paused; you judged them OK up to level 40.
  Tuning at level 40 and the known gaps (section 14 of that file) come later.
- **Bind rings.**
- **Folk beliefs**, to gather.
