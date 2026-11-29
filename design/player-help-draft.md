# Player help: draft for approval

Claude's draft, 26 November 2026. **Approved by the user on 26 November
2026 ("Approve, build it").** It follows the
user's picks (notes, 7.5 "Help for players"): both in-game help topics and
a player guide, built from one text; the guide served by the game at
`/guide`, with a link on the login page; the rules plus where to go (no
quest or monster details; the grey zone stays unexplained); plain
English with a little Iron Torvah flavour. Every word below is a draft
for the user to change. Every fact was checked against the code on
26 November 2026.

## 1. How it works

- **One file holds the text:** `server/help-topics.js`, plain data like
  the quest text: each topic has a short name, the words that find it
  ("help money", "help coins"), a title and a few paragraphs.
- **In the game:**
  - `help` shows a short welcome and the list of topics (one line each).
  - `help <topic>` shows that topic ("help barter", "help dark").
  - `help commands` shows the full command list (today's `help`).
  - A word that matches nothing gets: "No help on "x". Topics: ...".
  - GMs still see their GM commands, under "help gm".
- **The guide:** the game's web server serves `/guide`: every topic on
  one page, in the same order, with a contents list at the top, in the
  same look as the game page. The login page gets a "Player guide" link
  (opens in a new tab), and so does the game screen.
- **Tests** check that every topic shows in the game and on the page,
  that "help <word>" finds each topic, and that the guide only names
  commands the game actually has.

## 2. The topics

Fifteen topics, in this order. The text of each follows.

| # | Topic | Found by |
| --- | --- | --- |
| 1 | Starting out | start, new, newbie, begin |
| 2 | Looking and moving | look, move, exits |
| 2a | The map (added 28 November 2026) | map, maps, mapping |
| 3 | Talking, people and quests | talk, quests, journal, say |
| 4 | Fighting | fight, combat, kill, flee |
| 5 | Classes and gods | classes, class, gods, trainers, skills |
| 6 | Ancestries and languages | ancestry, races, languages |
| 7 | Stats and raises | stats, raise, hits, stamina, power |
| 8 | Death and menhirs | death, dying, menhir, corpse, recover |
| 9 | Healing and resting | healing, heal, rest, potions |
| 10 | Darkness and lights | dark, light, lantern, torch |
| 11 | Gear | gear, items, armour, weapons, wear |
| 12 | Money and shops | money, coins, shops, buy, sell |
| 13 | Barter | barter, trade, hides |
| 14 | Travel and the regions | travel, regions, where, levels |
| 15 | Hiding and sneaking | hide, sneak |

Plus `help commands` (the full list) and `help gm` (GMs only).

## 3. The text

### 1. Starting out

Welcome to Iron Torvah, the dwarven city on the Middle Sea, five months
after the Burn. Autumn is here and winter is coming.

New characters wake on a cot in the Grey Hall. What happens there is for
you to find out; when you leave it, at level 5, you come out in West
Square, just inside the city's west gate.

A few things worth knowing from the start:
- Type commands in the box at the bottom and press Enter. "look" (or
  "l") is always a good first step.
- The line in brackets, [Hits 22/22 Stamina 22/22], shows how you're
  doing. "prompt off" hides it.
- The game saves as you play. "quit" leaves; you come back where you
  left off.
- At level 5 you choose a class at a trainer in West Square (see
  Classes and gods).
- If an account already has a character of level 5 or more, a new
  character can type "fast start" on the cot to answer a few questions
  and skip ahead.

### 2. Looking and moving

"look" shows the room you're in: what it's like, the ways out, who and
what is here. Walk with north, east, south, west, up and down, or n, e,
s, w, u, d. Some places also have diagonal ways: northeast, northwest,
southeast and southwest, or ne, nw, se, sw.

Some rooms say "From here you can travel: ...". That's a journey to
another part of the world (see Travel and the regions).

The box beside the text is your map, and "map" prints it (see The map).

"examine <thing>" (or "exa") looks closely at an item or a monster.
"who" shows who else is in the world.

### 2a. The map (added 28 November 2026, at the user's request: "add map explainer to help files")

You draw your own map as you go. A room goes on it the first time you
see it **with light**, and your map is kept with your character.

The map shows one area at a time (West Square, the old mines, the beast
wastes...) and one floor at a time. Going up or down a stair, ladder or
shaft moves you to another floor; walking into another area starts that
area's map.

**The box** beside the game text shows the rooms around you, about seven
across and five down, and moves with you:
- The gold square is you.
- A small triangle on a room's corner is a way up (top) or down (bottom).
- $ is a shop or a trader. * is a person: someone with work for you, a
  trainer or a healer.
- Lines are paths between rooms. A short line leading off a room is a
  way you haven't explored yet; a blue one leads into another area.
- Hold the mouse over a room to see its name.

**"map"** prints the whole floor you've mapped, in plain letters:
- [@] is you, [^] a way up, [v] a way down, [%] both, [$] a shop, [*] a
  person, [ ] any other room.
- Under the map it lists the ways off it into other areas, such as
  "North, from Gate Lane: to The old mines."

The map is a sketch, not a survey. Some paths are drawn longer than
others so that rooms don't sit on top of each other; a longer line
doesn't mean a longer walk. Where a path loops round and doesn't quite
meet up, the box draws a bent line and the printed map leaves it out.

**In the dark** your map stays as it was: you show as a dashed outline
(the printed map says the room isn't on your map yet), and the room only
goes on your map once you see it with a torch or a lantern (see Darkness
and lights).

### 3. Talking, people and quests

"say <words>", or just '<words>, speaks to everyone in the room. Each
character speaks Common and at least one other language; "language"
lists yours, and "language <name>" switches to it.

Some people have work for you. "talk <name>" to hear what they offer,
then "accept" (or "accept 2" when there's a list). Your journal keeps
track: "journal", "j" or "quests" shows what you've taken on, what to do
next and where, and how far along you are. When a job is done, go back
and "talk" to the person who gave it to collect your reward.

Daily patrols can be done again 24 hours after you hand them in. Story
quests are done once. "abandon <quest>" drops one.

Some quests can be solved in more than one way: fighting, sneaking past,
saying the right thing, praying, or reading what's written there. Look
around: the quest usually hints at what might work.

### 4. Fighting

"consider <monster>" (or "con") tells you how dangerous it is. "kill
<monster>" (or "k") starts a fight. After that you attack every round on
your own; you can add moves and spells as you go (see Classes and gods).

Fights have three distances: far, close and melee. Hand weapons work in
melee; bows and guns reach further. Guns hit hard but fire every other
round, and need shot and powder.

Some monsters attack on sight. Most wait for you to start something.

"flee" tries to run out a random exit. It works better with good
Dexterity and when you're not in melee. Some hunters follow you.

"numbers on" shows the damage numbers in fights.

### 5. Classes and gods

At level 5 you choose a class by going to its trainer and typing "join".
The trainers are along Trainers' Row and around West Square:

- **Warrior** (Dobran Hammerfall, Hammerfall's Yard): heavy armour,
  heavy blows, shields.
- **Rogue** (Lida Sokol, Sokol's Locks): light armour, hiding, dirty
  tricks.
- **Scout** (Urza Two-Rivers, the Butts Yard): light armour, bows,
  marking prey.
- **Mage** (Velimir Orlov's Workshop): cloth only, spells of fire and
  frost, using Power from Intellect.
- **Priest** (Sister Hester, the Temple of Ilomadar): medium armour,
  healing and blessings, using Power from Spirit.
- **Holy warrior** (Mirko Dalan, the Chapel of Praxas): heavy armour,
  a fighter with a god's gifts.

Priests and holy warriors serve one of three gods, named when they join
("join krakatal"): **Ilomadar**, of Suffering and Healing; **Krakatal**,
of Fire, the dwarves' god of the forge; or **Praxas**, of Justice. Each
god gives a gift, and allows its own weapons.

"skills" shows what your class knows and what it can still learn. New
skills come at levels 15, 25 and 35, for 2, 6 and 12 gold towers; your
first ones are free. Moves have their own words ("heavy", "bash",
"aim"); spells are cast with "cast" ("cast firebolt rat").

### 6. Ancestries and languages

You choose an ancestry when you make a character: dwarf, human,
half-orc, halfling, or one of the elves (dawn, dusk or wood). Each has
its own small gifts, shown when you choose. A few that matter out in the
world: dwarves see in the dark; half-orcs and elves see in dim places;
halflings are good at hiding.

Everyone speaks Common. Dwarves also speak Dwarvish, half-orcs Orcish
(the tribal tongue), halflings Halfling and elves Elvish; humans pick
one extra language. The tribes out west speak Orcish among themselves.

### 7. Stats and raises

Six stats: **Strength** (Hits, Stamina, and damage with hand weapons),
**Dexterity** (hitting, dodging, critical blows, fleeing, and damage
with bows), **Health** (Hits and Stamina), **Intellect** (a mage's
Power), **Spirit** (a priest's Power, healing, and holy power) and
**Will** (standing firm against fear, and staying on your feet after a
terrible blow). "score" shows yours.

**Hits** are your life. **Stamina** pays for fighters' moves. **Power**
pays for spells.

Every 5 levels you get a stat raise: "raise <stat> <stat>" adds 1 to two
different stats (up to 25). Raises wait until you spend them. Some gear
adds to your stats too, while you wear it.

### 8. Death and menhirs

If your Hits run out, you die, and wake beside the nearest menhir, one
of the old standing stones that people and animals keep well away from,
with a quarter of your Hits.

Everything you were carrying, coins too, stays on your corpse where you
fell; what you were wearing comes with you. Your corpse never rots, and
only you can loot it: go back and type "loot". If you can't get back,
"recover" carries your corpse to West Square, once an hour.

For 30 minutes after dying (real time, whether you're playing or not)
you earn half experience.

Stuck? If something has gone wrong that "recover" can't fix (your corpse
is somewhere you can't reach, or something looks like a bug), type
"appeal" and say what's wrong: "appeal my corpse is under the ice". A GM
will answer when they can; if you're not playing then, you'll see the
answer when you next come in. "appeal" on its own shows your open
appeals. (Added 28 November 2026 with the GM screen; found by "help
appeal" and "help stuck" too.)

### 9. Healing and resting

Hits, Stamina and Power come back by themselves over time, three times
as fast at an inn (the Pig and Shield, on West Square) or a campsite
(each region has one).

At the Temple of Ilomadar, "heal" restores your Hits for a copper bit a
Hit. Healing draughts (Milena Kos's apothecary) and the tribes' healing
remedies heal 10 Hits: "drink <potion>". In a fight, drinking costs you
your attack that round. Priests can also heal ("cast mend").

### 10. Darkness and lights

Old mines, deep halls and other dark places are pitch black without a
light. In the dark you see only the way out, hear monsters rather than
see them, can't read or examine anything, and fight at -20% to hit.

Carry a light and you can see: a **lantern** (1 gold tower) never runs
out; a **torch** (5 copper bits) burns for about half an hour in the
dark. Ivas' Goods sells both. One light lights the room for everyone in
it. Dwarves see in the dark without one.

### 11. Gear

"inventory" (or "i") shows what you carry; "equipment" (or "eq") shows
what you wear and hold. "wear", "wield" or "hold" an item to use it;
"remove" to take it off. "get", "drop" and "loot" pick things up and put
them down. You can carry 10 things loose; bags carry more. Guns take
extra room.

On the web page, the Gear box under the map lists what you're wearing,
head to feet, then rings and trinkets, then weapons. Hold the mouse over
an item for its full name, armor or damage; click it to examine it.
(Added 28 November 2026 with the gear list.)

Every item has a level, and you can't use gear above your level. Better
gear comes every 5 levels. Quality runs from shoddy, through good and
mastercrafted, to rare and unique. Shops sell good gear; better comes
from monsters and quests. Mastercrafted and better armour and jewellery
can add to your stats, and rare weapons can carry fire, frost or
lightning, which some monsters fear and others shrug off.

Each class wears its own weight of armour or lighter: heavy for warriors
and holy warriors, medium for priests, light for rogues and scouts, and
cloth for mages. Priests and holy warriors use their god's weapons.

### 12. Money and shops

Iron Torvah mints its own coins: 10 copper bits make a silver moon, and
10 silver moons make a gold tower.

In a shop, "list" shows what's for sale at about your level ("list all"
for everything you can use), "buy <item>" buys it, "value <item>" asks
what the shop would pay, and "sell <item>" sells it. Shops pay about a
quarter of an item's worth; some pay more for what they like, less for
what they don't, and some won't buy at all. Better gear is limited: a
shop may only have one or two a day.

The shops in the lower city, round West Square and Harbour Road: Ivas' Goods (supplies, lights,
daggers, staves, bows), Ondra Broznez's smithy (weapons, heavy and
medium armour), Zora Pell's tailoring (light armour and cloth), Taras
Icebreak's powder shop (guns, shot and powder) and Milena Kos's
apothecary (healing draughts).

### 13. Barter

Out in the tribe lands, the trader Brannoc Many-Knots doesn't take coins.
Brannoc trades for **trade goods**: hides, pelts and tusks from the
animals out there ("examine" shows when something is a trade good).

Each trade good counts as one, whatever it is. "list" shows Brannoc's
prices in goods, and how many you carry; "buy" takes them from your
pack. A weapon or a chest piece is 5 goods, a helm or leggings 3,
smaller pieces 2, a healing remedy 1. Brannoc trades good gear for levels
20, 25 and 30, of the kinds the tribes use. City shops buy trade goods
too, but pay very little for them.

### 14. Travel and the regions

Beyond the city walls the world is split into regions, joined by
journeys. Where a journey starts, "look" says so ("From here you can
travel: ..."). "travel <place>" takes you there at once, for free; the
trip is described as you go. "travel" on its own lists the places from
where you stand.

Where to go, by level:
- **The western road** (levels 5 to 10): west from the menhir outside
  the West Gate. The militia's Captain Vorta, at the gate, has work.
- **The near tundra** (levels 10 to 15): "travel tundra" from the Old
  Watchtower, out along the western road.
- **The old mines** (levels 15 to 25): north from West Square through
  Trainers' Row, at the top of Gate Lane: the Old Adit. Bring a light.
- **The tribe lands** (levels 20 to 30): "travel tribes" from the near
  tundra's Tundra's Edge, round the mountains to the west.
- **The beast wastes** (levels 30 to 40): east of the city, over the
  wall. From West Square go east along Harbour Road and Net-Menders'
  Street to the Foot of the East Wall, climb up, and the guards lower you
  on a rope ("say rope" at the bottom to come back). Or walk through the
  old mines' Beast Tunnel. Beastmen there fight in war bands of two or
  three. (Added 28 November 2026.)

Each region has a campsite to rest at and a menhir, never in the same
place. More of the world opens up later.

### 15. Hiding and sneaking

Rogues and scouts can "hide". While hidden, monsters that attack on
sight don't see you, and your next "kill" is a strike from hiding. "sneak
<direction>" moves you while staying hidden. Your chances grow with
Dexterity and level; halflings, and some others in the right places,
are better at it.

Anyone can try "sneak" when a quest gives you the chance to slip past
something.

## 4. Claude's additions (each needs the user's yes)

1. **The topic list and all the text above**, including which commands
   and places each topic names.
2. **Fixing the command list while moving it to "help commands":** the
   "drink" line names the tribes' healing remedy too, and the shop line
   mentions barter (both out of date today).
3. **"help gm"** for GMs, instead of GM commands appended to "help".
4. **No help for the grey zone beyond topic 1's two lines**, keeping it
   unexplained as the notes say.
5. **The regions topic names the quest givers only where a region
   starts** (Captain Vorta at the gate); no other quest or monster
   details.
6. **The guide page** shows every topic on one page with a contents list,
   in the game's own look; linked from the login page and the game
   screen, opening in a new tab.
7. **A test** that the guide only names commands the game has, so it
   can't quietly go out of date when commands change.
8. **The regions topic gets a line for each new region** as it's built
   (the beast wastes next).

## 5. A new topic: Using skills and spells (draft, 27 November 2026)

The user: "help needs a using skills and spells section I assume it gets
added to the player guide too". (It does: the guide is built from the
same text.) Claude's draft, written from how the game works now; nothing
built until the user approves.

**Using skills and spells** (found by "help skills", "help spells",
"help cast", "help moves" and "help learn")

- Once you have a class, "skills" lists what you know: what each one
  does, what it costs, and what to type. Moves cost Stamina; spells cost
  Power.
- Moves have their own short words: "heavy", "bash", "aim" and so on.
  Spells use "cast": "cast firebolt". Add a target to aim at someone
  ("bash rat"), or to start a fight with it ("cast firebolt rat").
- When they happen:
  - **Readied moves** (such as Heavy blow, Aimed shot and Cleave) go with
    your next attack, and are paid for when it lands.
  - **Actions** (such as Shield bash, Frost grip and Blessing) take your
    attack for the round.
  - **Quick ones** (Iron stance, Mark prey, Kindle and Divine
    Inspiration) happen at once and don't cost your attack.
  - **Long spells** (Firebolt, Smite, Mend and Thunderclap) take the
    whole round and land at its end. A hit while you cast may spoil the
    spell, and the Power is spent anyway. Good Will makes that less
    likely; holding a shield makes it more likely.
  - **Always on** (Two weapons): nothing to type.
- Out of a fight you can cast Mage Armour, Blessing and Mend on
  yourself. Blessing lasts only a few rounds, so cast it just before a
  fight. Mage Armour lasts 5 minutes, so keep it up while you explore
  (the mage fix, 28 November 2026).
- In a fight only Stamina comes back, slowly. Both refill after the
  fight, faster at inns and campsites.
- New skills come at levels 15, 25 and 35. Go back to your own trainer
  and type "learn <skill>": they cost 2, 6 and 12 gold towers. Your first
  skills are free when you join.

**A change to "Classes and gods"** to go with it: its last paragraph
(about "skills", "learn", moves and "cast") is replaced by one line:
"How to use your skills and spells: see Using skills and spells." The
word "skills" moves from that topic to the new one.
