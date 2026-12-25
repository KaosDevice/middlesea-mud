# NPC descriptions and colors: draft

**Status: approved and built** (the user: "approved"; notes 7.7, with the
user's notes on five drafts recorded below). The descriptions now live
with each NPC's data in `server/` (see the handoff); later NPCs (Karl,
Vesna) were added there directly.

The user asked (27 November 2026): "npcs need to have descriptions that
can be looked at". The user picked "Draft file first (Recommended)".

All descriptions below are **Claude's drafts**, for the user to change,
cut or approve. Nothing in the game changes until the user approves.

## How it would work (Claude's proposal)

- `look <name>`, `look at <name>` and `examine <name>` show the NPC's
  description, the same way looking at a monster does. The NPC is found
  by the same words `talk` uses (first name, surname or title, such as
  "vorta", "captain" or "quartermaster").
- Only NPCs in the room can be looked at. A mentor following you can be
  looked at wherever they are with you.
- The descriptions are kept with each NPC's other words (the mentors in
  `zone-script.js`, quest people in `quest-script.js`, shopkeepers in
  `shop-talk.js`, trainers in `class-data.js`), and the area checker
  makes sure every NPC has one.
- Each description is what the NPC looks like, plus one detail that hints
  at who they are. Nothing in them changes any rules.
- Written in American spelling, as the user asked for game text.

## Colors (the user's picks, 27 November 2026)

The user asked: "should NPC names be in a color like blue to make them
stand out? is that being used anywhere?" (only monsters were colored:
the consider colors, and red for a badly hurt monster in a fight). Then:
"sky blue is good, maybe also white for interactable items and gray for
dead mobs". In the question box: "Bold bright white (Recommended)" and
"Anything you can use (Recommended)".

- **NPC names: sky blue.** Wherever the game names them: the "is here"
  line in a room, when they speak or greet you, when you look at them.
  Their names inside room descriptions stay plain (that's scenery).
- **Things you can use: bold bright white.** Items you can pick up, buy
  or carry (on the floor, in shop lists, in your inventory and
  equipment), plus things you can read or use where they stand: the
  word for the thing in the line that points it out (the West Square
  "signpost", the "ledger", the "slate", the "notice" and so on).
  Claude's way to do that: the words "read" accepts in that room are
  colored where they appear in the room's hint or sign line.
- **Dead monsters: gray.** Corpses ("the corpse of a fat yard rat") in
  the room and when you loot them.
- Monsters keep their colors as now (consider colors, red when nearly
  dead). Colors show on the web page only; telnet later would use the
  terminal's own blue, white and gray.

## The start zone: the five mentors

**Bora Krenn** (fight)
> A scarred old sergeant with a soldier's haircut gone grey and a nose
> that has been broken more than once. Bora's arms stay folded and both
> eyes follow your hands, as if counting the swings you haven't made yet.

**Nix** (sneak)
> A small halfling in soft gray clothes with a dozen pockets, most of
> them full of things that used to belong to other people. Nix is always
> just where you weren't looking a moment ago.

**Oska Vranj** (talk)
> A big half-orc with patient eyes and a weathered, unhurried face. He
> leans on the wall as if he has all day, and he listens the way other
> people stare.

**Teodor Silvercoin** (pray)
> A gray-bearded dwarf in a coat dotted with candle wax. A little shrine
> of candle stubs stands at Teodor's elbow, one for every god you can name, and
> a few you can't.

**Sefira** (study)
> A dawn elf with ink on every finger and a book open in one hand, a
> pencil behind one ear and another tucked in her hair. Sefira looks up
> from the page as if you might be the most interesting question of the day.

## Quest people

**Captain Tyrus Vorta** (West Gate)
> A lean human captain of the militia in dark wool, with a slate of duty
> rosters under one arm and a sword that has seen use. Vorta watches the
> road west the way a farmer watches the sky.

**Fire Master Harg** (Forge-Shrine of Krakatal)
> A broad dwarf, high priest of Krakatal, sleeves rolled to the shoulder
> and forearms scarred white by sparks. Harg's beard is braided tight
> against the fire, and the hammer at Harg's belt is worn smooth with use.

**Corporal Ilka Danek** (the watchtower on the West Road)
> A wiry human corporal of the militia, wrapped in a cloak that has been
> rained on too often. Danek keeps both hands near the brazier and both
> eyes on the road.

**Urza Two-Rivers** (the Butts Yard; also the scout trainer)
> A rangy half-orc with a weathered face and two blue lines tattooed down
> one cheek, one for each river of a western tribe's home. Urza wears
> tundra furs even in the city, and has a bowstring always half-restrung.

**Kesh** (the winter camp)
> A half-orc in layered furs, with the beads of several tribes worked into
> one long braid. Kesh stands very still, the way people do when they are
> holding something in.

**Bogdan Mardelve** (the old mines' adit)
> A stocky dwarf foreman of the miners' guild, his beard gray with rock
> dust and a lamp hooked to his belt. Bogdan keeps glancing past the
> barrier into the dark, frowning.

**Engineer Radka Icebreak** (the old mines' adit)
> A neat, careful dwarf of the blast engineers' guild, eyebrows singed
> short, fingers quick and steady. Radka sorts fuses by length and never
> once looks at the lamp.

**Elder Mirka Grey-Gull** (the fish-weir camp)
> An old woman of the shore tribe, weathered as driftwood, with a net
> across both knees and hands that mend it without needing her eyes.
> Mirka watches the sea while she works.

**Hunt-leader Toruk Far-Spear** (the antler camp)
> A broad half-orc with a gray braid and a hunter's scars, leaning on a
> spear taller than any of the others. Toruk looks at you the way he
> might judge a frozen lake: where it will hold, and where it won't.

**A chained herder** (the abandoned camp)
> A young herder, thin and cold, chained by one ankle to a stake beside
> the cultists' fire. Red paint has been daubed on the herder's forehead,
> and the herder keeps trying to rub it off.

**Dusa Broznez** (the Serpent Vault)
> A young dwarf acolyte of Krakatal in a scorched apron, one ankle bound
> in a torn sleeve. A clay coal-pot sits beside Dusa, gone cold.

## Shopkeepers

**Ivas** (Ivas' Goods)
> A sharp-eyed human with a pencil behind one ear and a tally of socks on
> the counter. Ivas weighs every customer quickly and fairly, the same
> way Ivas weighs rope.

**Ondra Broznez** (the smithy)
> A dwarf smith in a scorched leather apron, arms like bridge cables,
> beard tucked into a belt away from the sparks. Ondra looks every blade
> over twice before it goes up on the wall.

**Zora Pell** (the tailor)
> A halfling of the weavers' guild sitting cross-legged on the counter,
> a needle flashing in and out of dark wool. A strip of bright red braid
> is pinned on Zora's own collar, the same as the one in the window.

**Taras Icebreak** (the powder shop)
> A careful dwarf with both hands kept flat on the counter, well away
> from the kegs. Taras smells faintly of sulfur, and wears the royal
> licence's crown mark stitched on one sleeve.

**Milena Kos** (the apothecary)
> A brisk halfling with green-stained fingertips and a sprig of something
> drying in her hair. Milena looks at you the way she looks at a jar on
> the shelf: checking what's inside, and how much is left.

**The quartermaster** (the start zone's Stores)
> A tired, tidy person in gray with spectacles on a string and a pen worn
> to a stub. The quartermaster's ledger is open on the counter, and the
> quartermaster seems to know what's in it without looking.

**Brannoc Many-Knots** (the crossing camp)
> An old trader wrapped in furs, sitting on a sledge with a string of
> knotted cords running through his fingers. Every knot is a trade
> remembered, and Brannoc remembers a great many.

## Trainers

**Dobran Hammerfall** (Hammerfall's Yard, warriors)
> A retired dwarf gate guard with a bad knee, a loud voice and a shield
> dented in a dozen places. Dobran leans on a blunted sword like a
> walking stick, and watches your feet more than your blade.

**Lida Sokol** (Sokol's Locks, rogues)
> A quiet human locksmith with a jeweler's loupe on a cord and a ring of
> picks at her belt. Lida never seems surprised to see anyone, even when
> the door was locked.

**Urza Two-Rivers** (the Butts Yard, scouts)
> Urza's description is the one under quest people above: one
> description, shown wherever Urza is.

**Velimir Orlov** (the workshop, mages)
> A thin, harried human in a robe singed at the cuffs, with two tired
> apprentices and a lot to say about the price of candles. Velimir talks
> about magic like any other trade: with chalk, figures and a scowl.

**Sister Hester** (the Temple of Ilomadar, priests; also the healer)
> A gentle human woman in plain gray robes, with tired eyes and steady
> hands. Sister Hester moves between the pallets without hurrying, and
> always knows which patient needs her next.

**Mirko Dalan** (the Chapel of Praxas, holy warriors)
> A tall human in plain mail with the scale of Praxas worked on his
> breastplate and a sword worn plain and sharp. Mirko speaks as if every
> word were an oath, and keeps every one.

## The user's notes (27 November 2026)

- Oska: "not in beard? not hair or..i dunno sounds weird". Changed: no
  knot; "patient eyes and a weathered, unhurried face".
- Teodor: "candle stubs". Changed: "a little shrine of candle stubs".
- Harg: "ear turned to coals? nonsensical." Changed: "the hammer at
  Harg's belt is worn smooth with use".
- Bogdan: "ear to the dar? what's with all this ear business and
  dwarves?" Changed: "Bogdan keeps glancing past the barrier into the
  dark, frowning."
- Ondra: "blade owes money? swing and a miss there claude". Changed:
  "Ondra looks every blade over twice before it goes up on the wall."
- Pronouns (Claude's "he" or "she" for Oska, Sefira, Toruk, Brannoc,
  Bogdan, Lida, Milena, Hester, Mirko, Mirka): "pronoun selections are
  fine".
