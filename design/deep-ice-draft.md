# The deep ice, levels 50 to 60

Claude's draft, 15 December 2026. **Approved by the user on 15 December
2026 ("Yes, approve it"), with all five recommendations in section 9.** It follows the user's picks (notes, section 7.11): the deep
ice, a Serpent city waking up, the Black Keep's main expedition and the
city's own guards as the enemy, and about 25 rooms with one optional group
boss. Every name, line and number is a draft for the user to change.
Measured with `node sim/deep-ice.js`.

Section 9 has the five decisions, each with a recommendation.

## 1. Getting there

- **On foot:** north from the Last Cairn, which gets a new way north.
- **By sled:** "travel ice" from the Sled Landing on the northern sea, so
  nobody has to fight past the *Sorrow* every time:
  > The driver shakes his head, but he goes. You run east of the black
  > ship and round it, then two days over ice with nothing on it at all.
  > He won't stop the dogs. You step off while they're still moving.
- "travel sea" from the White Plain takes you back to the Sled Landing.
- Nobody is turned away for being too low in level.

## 2. What's going on out there

- **The city** is green basalt, from the First Age, when the Serpent folk
  ruled. The ice closed over it whole. Nobody remembers its name.
- **The singing is its great engine**, starting up again by itself. It has
  been turning a little faster since autumn, and melting the ice above it.
- **What the song does** (decision 3): it's a summons. The Serpents used
  it to call their slaves to work. Animals and people who listen to it
  for too long start walking north. Most freeze on the way. The ones who
  arrive go to the old work places and start working.
- **That's what the Black Keep wants.** A song that makes people walk to
  you and obey is worth more to slavers than any ship. Their main force
  has crossed the ice from the *Wrack* (decision 4) to learn to play it.
- **The old guards still work.** They're brass and stone, and they treat
  the Black Keep and you the same way. No living Serpent folk are seen.
- **How it ends:** you stop the engine, for now. The song drops to a hum.
  The city is still there, the Black Keep still knows where it is, and
  below the engine there are doors nobody has opened. Who or what started
  it is not answered. That's left for you, for 60 and up.

## 3. The rooms (a new area file, `areas/deep-ice.txt`, 25 rooms)

On the ice (10 rooms):

```
 Fallen Roof : (down)      Melted Dome : (down)      Worm's Hole
      |                         |                        |
 BLACK TOOTH ------------- Sledge Park              Blue Crevasse
      |                         |                        |
 Walking Line ------------ Frozen Herd ------------------+
                                |
            WINDBREAK ----- WHITE PLAIN
                                |
                        (the Last Cairn)
```

In the city, one level down (15 rooms):

```
                           The Throat
                                |
                          Engine Hall ------ Work Pens
                                |
 First Court ------------ Engine Gate ------ Map Room
                                |
   Cistern --------------- Long March ------ Choir Room
      |                         |                |
 Statue Walk ---------- Hall of Collars ---- Tally House
      |                         |                |
  Dry Canal ------------- Basalt Street ---- House of Scales
      : (up: Fallen Roof)       : (up: Melted Dome)
```

There are two ways down: through the Black Keep at the Sledge Park and the
Melted Dome, or past the standing stone and through the Fallen Roof.

**The ice (levels 51-55)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The White Plain | Flat white ice to every horizon. The song comes up through your boots. | nobody |
| The Windbreak (campsite) | A half circle of ice blocks round a seal-oil lamp, with wool hung up to keep the sound out. | Runa Seal-Caller |
| The Frozen Herd | Two hundred reindeer, frozen in mid-step, all facing north. | a snow lion |
| The Walking Line | One line of footprints going north. Boots, bare feet, paws, all in step. | nobody |
| The Blue Crevasse | A crack in the ice, deep enough to have its own weather. | a rime troll |
| The Worm's Hole | A smooth tunnel, warm and wet. | a white wyrm (tough) |
| The Black Tooth (menhir) | A standing stone, black and bare. Beside it you can't hear the song. | nobody, ever |
| The Sledge Park | Thirty Black Keep sledges in rows, and a coil of rope the size of a house. | a band: 2 Black Keep sledgers |
| The Melted Dome | The ice has melted through to a green roof, and the roof has been broken in. Ladders go down. | a band: 3 Black Keep soldiers |
| The Fallen Roof | Another hole, an old one. Something has worn a path to it. | a brass scuttler |

**The city (levels 55-58)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Basalt Street | A wide green street under a ceiling of ice. The lamps are lit. | nobody |
| The Dry Canal | A canal with no water in it. Not quite empty. | a pale eel |
| The House of Scales | Baths, mirrors and warm stone. Everything is made for something without legs. | a glass serpent |
| The Statue Walk | Forty basalt serpents in two rows. One has no dust on it. | a basalt guardian |
| The Hall of Collars | Green brass collars on hooks, thousands of them, every size down to a child's. | a band: 2 Black Keep collar-wrights |
| The Tally House | Stone shelves of brass plates: names, weights and prices. | Grusha Icebreak, hiding |
| The Cistern | Black water, perfectly still, with a stair going down into it. | a cistern serpent (tough) |
| The Long March | The slaves' road to the engine, worn into a groove. | a band: 3 Black Guards of the *Wrack* |
| The Choir Room | A round room where a whisper comes back as a shout. The Black Keep is learning the song here. | a song-hexer |

**The engine (levels 58-60)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Engine Gate | Two brass doors, each as tall as a ship's mast. One stands open. | a brass gatekeeper |
| The Map Room | The whole world in colored stone on the floor, with lights on it. Some of them are lit. | Varn Thole (named) |
| The First Court | A court with a drain in the middle and room for ten thousand to kneel. | the First Overseer (the group fight) |
| The Engine Hall | Wheels within wheels, turning. Nothing here is rusty. | an engine tender |
| The Work Pens | People in furs and rags haul on a chain, in time, with their eyes open. | a band: 2 Black Keep drivers |
| The Throat | A shaft with no bottom. The song comes out of it. There are doors on the way down. | nobody |

Nothing that attacks on sight is in, or next to, the campsite or the
arrival. The campsite and the menhir are four rooms apart.

## 4. The monsters (18)

| Monster | Level | Kind | Habits | Where | Drops | Weak / resists |
| --- | --- | --- | --- | --- | --- | --- |
| a snow lion | 51 | ordinary, animal | waits | Frozen Herd | | resists frost |
| a rime troll | 52 | ordinary | waits | Blue Crevasse | coins | weak fire, resists frost |
| a white wyrm | 48 | **tough**, animal | waits | Worm's Hole | | weak fire, resists frost |
| a Black Keep sledger | 45 | ordinary | **on sight**, band of 2 (room 53) | Sledge Park | coins | |
| a Black Keep soldier | 42 | ordinary | **on sight**, band of 3 (room 55) | Melted Dome | coins | |
| a brass scuttler | 54 | ordinary | **on sight** | Fallen Roof | coins | weak lightning, resists fire |
| a pale eel | 55 | ordinary, animal | waits | Dry Canal | | |
| a glass serpent | 56 | ordinary | waits | House of Scales | coins | resists fire and frost |
| a basalt guardian | 56 | ordinary | waits | Statue Walk | coins | resists fire |
| a Black Keep collar-wright | 48 | ordinary | **on sight**, band of 2 (room 56) | Hall of Collars | coins | |
| a cistern serpent | 52 | **tough** | waits | Cistern | coins | weak lightning |
| a song-hexer | 57 | ordinary | **on sight** | Choir Room | coins | |
| a Black Guard of the *Wrack* | 45 | ordinary | **on sight**, band of 3 (room 58) | Long March | coins | |
| a brass gatekeeper | 58 | ordinary | waits | Engine Gate | coins | weak lightning, resists fire |
| Varn Thole | 54 | **named** | waits | Map Room | coins; **Thole's black staff** 50% | |
| an engine tender | 59 | ordinary | **on sight** | Engine Hall | coins | weak lightning, resists fire |
| a Black Keep driver | 51 | ordinary | **on sight**, band of 2 (room 59) | Work Pens | coins | |
| the First Overseer | 60 | **named, huge** (section 5) | waits | First Court | coins; **the Overseer's rod** 50% | resists fire |

Named ones come back an hour after they die. **Thole's black staff** is a
rare staff, item level 60, with frost. **The Overseer's rod** is a rare
mace, item level 60, with lightning. Coins from the old guards are
Serpent pieces, worth their weight.

Descriptions:
- **snow lion:** A white lion with ice in its mane, walking up and down in
  front of the frozen herd as if it owned them.
- **rime troll:** A troll with a hide of blue ice, twice your height. It
  cracks when it moves, and the cracks close again.
- **white wyrm:** A blind white worm as long as a street. It hums, in
  tune with the song, and doesn't seem to know that it's doing it.
- **Black Keep sledger:** A big sailor in a harness, with wool in his
  ears and an ice axe in each hand.
- **Black Keep soldier:** A soldier in black mail with a spear and a
  wool-lined helmet. The wool is there to keep out the song.
- **brass scuttler:** A crab of green brass, as big as a dog, with a saw
  for one claw. It keeps the roof clear of ice, and of you.
- **pale eel:** An eel as thick as a man, white as candle wax, sliding
  over dry stone where the water used to be.
- **glass serpent:** A snake made of hundreds of glass rings. The light of
  the lamps goes round and round inside it.
- **basalt guardian:** A stone serpent with arms, holding a stone sword.
  There's no dust on it, and there are fresh chips on the blade.
- **Black Keep collar-wright:** A smith in a leather apron with a brass
  collar over one arm. He looks at your neck first.
- **cistern serpent:** Only the head is out of the water: a snake's head
  the size of a cart, green brass and real scales together.
- **song-hexer:** A pale woman with her mouth stitched at the corners. She
  hums two notes at once.
- **Black Guard of the *Wrack*:** A tall soldier in black plate with a
  wreck painted on the shield. They don't talk, even to each other.
- **brass gatekeeper:** A brass serpent as tall as the door, with a key in
  its chest. The key is turning.
- **Varn Thole:** A thin, tidy old man in a captain's coat, taking notes.
  His eyes are kind. Nothing else about him is.
- **engine tender:** A brass thing with eight arms and no head, oiling the
  wheels. It picks up anything that doesn't belong here.
- **Black Keep driver:** A heavy sailor with a whip he doesn't need. The
  people on the chain never look round.
- **the First Overseer:** A brass serpent coiled round a throne, sixty feet
  long, with a silver face. It lifts its head and waits for you to kneel.

## 5. The group fight: the First Overseer

It's optional. No quest needs it, and it never attacks first. Grusha warns
you: *"There's a thing in the court to the west of the gate. My charges
wouldn't scratch it. Take friends or leave it be."*

It uses the "huge" rule that Grandmother Maw does: a level 60 named monster
with twice the usual Hits (1,536) and the usual blows (46-73). It pays
twice what a named monster does, shared as usual.

| All level 60 | Win |
| --- | --- |
| Alone, any class | 0% |
| Two players, average of 6 pairs | 33% |
| ...warrior and priest of Ilomadar | 98% |
| ...rogue and priest of Praxas | 68% |
| ...pairs without a priest | 1-22% |
| Three players, average of 5 teams | 91% |
| ...with a priest | 99-100% |
| ...without a priest | 71-93% |

That's about the same as Grandmother Maw in the same model (34% for two,
88% for three). On the game's
own code she came out a little harder than this (61-87% for three without
a priest), so expect the same here. It'll be measured that way once built.

## 6. People and quests

### Runa Seal-Caller (the Windbreak)

- **Description:** A young hunter with Sanna's eyes and a rope round her
  waist. The other end is tied to a spike in the ice, so that she can't
  walk off in her sleep.
- **Room line:** "Runa Seal-Caller is here, stuffing wool into a hat."
- **Talk:** *"Put wool in your ears when you sleep. I mean it. I'm Sanna's
  daughter. I follow the ones who walk, and I bring back who I can."*

**Daily: Cut the Traces** (suggested level 53)
- Offer: *"The Keep pick up walkers on their sledges. Two of them are
  loading now, north of the herd. Kill them both."*
- Accept: *"They can't hear you. They've got wool in, the same as us."*
- Step: kill the 2 Black Keep sledgers.
- Hand in: *"Two fewer. And I've got their dogs."*
- Reward: 190 experience, 4 silver moons.

**Story: The Walkers** (suggested level 56)
- Offer: *"Eleven people walked past here in one night, all in step. I
  tied down the one I could catch. Find where the rest went."*
- Accept: *"Follow the line. Don't walk in time with it."*
- Steps:
  1. **The Walking Line** (a task, no monster). Hint: *"One line of
     footprints goes north, every step the same length. You could read the
     footprints, pray, or sneak along beside them."*
     - Read (the footprints): *"Ten people. One of them is a child. None
       of them ever stopped, or turned, or looked round. Near the black
       stone the steps go wrong, as if they had woken for a moment. Then
       they go on, down through the broken roof."*
     - Pray: *"You pray, and for a breath the song stops. Far ahead you
       see them, ten small shapes climbing down into the ice."*
     - Sneak: *"You keep low and off the line. Ahead, the last of them
       climbs down through the broken roof without using her hands."*
     - Done: *"(The walkers went down into the city under the ice.)"*
  2. **The Hall of Collars** (a task). Hint: *"Two collar-wrights are
     fitting ten people with brass collars. Nobody is struggling. A
     fitting list hangs on a hook. You could fight them, sneak in, pray,
     or read the fitting list."*
     - Fight: kill the two collar-wrights.
     - Sneak: *"You stuff wool into ten pairs of ears, one after another,
       from behind. They blink. They see the collars. They run."*
     - Pray: *"You pray out loud, over the song. One by one the ten turn
       their heads. The child starts to cry, and then they're all awake."*
     - Read (the fitting list): *"The list has a word at the top of every
       page, in Serpent, with how to say it written underneath. You say
       it. Every collar in the hall falls open."*
     - Done: *"(The walkers are awake, and on their way back to Runa.)"*
  3. **Back to Runa.**
- Hand in: *Runa hands out hats with wool sewn into them until she runs
  out, and gives the child her own. Then she unties the rope from her
  waist. "I don't need this tonight. It held me. It'll hold you."*
- Reward: 14,300 experience (30% of a level at 56), 24 gold towers, and
  **Runa's rope belt** (rare belt, item level 55, +5 Strength).

### Grusha Icebreak (the Tally House)

- **Who she is:** Radka Icebreak's sister, from the same guild (Radka
  gives the old mines quests).
- **Description:** A short, square dwarf with no eyebrows left at all and
  a satchel she doesn't let you stand near. The tower of Iron Torvah is
  stamped on the buckle.
- **Room line:** "Grusha Icebreak is here, counting fuses in the dark."
- **Talk:** *"Blast engineers' guild. You'll know my sister, Radka. She
  sorts fuses. I light them. I'm not here, and the king doesn't know. Somebody had to come and look. Now I've
  looked, and I wish I'd brought more powder."*

**Daily: The Choir** (suggested level 57)
- Offer: *"There's a hexer next door, teaching the rest of them to sing.
  Stop the lesson."*
- Accept: *"Hum something. Anything. It puts her off."*
- Step: kill the song-hexer.
- Hand in: *"Quieter already. They'll send another one tomorrow."*
- Reward: 85 experience, 2 silver moons.

**Story: The Long Song** (suggested level 59)
- Offer: *"That engine calls people. The old man from the* Wrack *wants to
  call cities. I can stop it, but I need to know how it starts."*
- Accept: *"Begin with the choir. They've been writing it all down."*
- Steps:
  1. **The Choir Room** (a task). Hint: *"A song-hexer stands in the
     middle of the round room, humming two notes at once. Sheets of music
     are pinned round the wall. You could fight her, sneak in, pray, or
     read the music."*
     - Fight: kill the song-hexer.
     - Sneak: *"You walk round the wall when she breathes in, and stop
       when she breathes out. The last sheet is the one you want."*
     - Pray: *"You pray. The room turns your whisper into a shout, and she
       falls to her knees with her hands over her ears."*
     - Read (the music): *"It isn't music. It's a list of orders: wake,
       walk, kneel, work. The last page says only 'sleep'."*
     - Done: *"(The song is a set of orders. One of them is 'sleep'.)"*
  2. **The Map Room** (a task). Hint: *"Varn Thole kneels on the map,
     writing. Small lights are lit on the floor round him. You could fight
     him, sneak in, pray, or read the map."*
     - Fight: kill Varn Thole.
     - Sneak: *"He's talking to himself, very politely, about Iron Torvah.
       You take the notebook out of his coat while he measures it."*
     - Pray: *"You pray. All the lights on the floor go out but one, the
       one you're standing on. Thole bows to you, and leaves the room."*
     - Read (the map): *"There's a light for every place the song can
       reach. The reindeer camps. The hunters' camp. One is just starting
       to glow, on the coast, where a mountain meets the sea. It's Iron
       Torvah."*
     - Done: *"(The song will soon be strong enough to reach Iron
       Torvah.)"*
  3. **The Engine Hall** (a task). Hint: *"An engine tender moves among
     the wheels. One great wheel drives all the rest, and brass plates are
     set round its rim. You could fight the tender, sneak in, pray, or
     read the plates."*
     - Fight: kill the engine tender. *(You set Grusha's charge under the
       great wheel. It jumps off its pin, and the rest run down.)*
     - Sneak: *"You ride the great wheel round, flat on your back, and
       drop Grusha's charge where the pin goes in."*
     - Pray: *"You pray with both hands on the great wheel. It's a while
       before you notice that it's you who's moving, and not the wheel."*
     - Read (the plates): *"Wake, walk, kneel, work, sleep. You put your
       shoulder to the great wheel and turn it to the last plate."*
     - Done: *"(The engine slows. The song drops to a hum.)"*
  4. **Back to Grusha.**
- Hand in: *Grusha takes the wool out of one ear, and then the other. "It
  isn't dead," she says. "Listen. It's breathing. But it's asleep, and
  they'll be years finding that pin." She unbuckles her lucky goggles.
  "Saved my eyes twice. Not the eyebrows."*
- Reward: 15,000 experience (30% of a level at 59), 26 gold towers, and
  **Grusha's goggles** (rare trinket, item level 60, +5 Intellect).

Once you've finished **The Walkers**, Runa, the Walking Line and the Hall
of Collars read differently for you. Once you've finished **The Long
Song**, so do the Engine Hall and the Throat: the wheels are still and the
song is a hum. The monsters stay, as everywhere.

In every one of these rooms the monsters hold off while you're on that
step, by the rule just built.

## 7. Gear, tiers 55 and 60

Made by the approved formulas (`design/gear-draft.md`).

| Tier | Name | Line on each item |
| --- | --- | --- |
| 55 | basalt-ground | Ground to an edge on green basalt from under the ice. |
| 60 | song-forged | Hammered in time to something the smith couldn't quite hear. |

| Tier | Dagger | Sword | Greataxe | Staff | Bow | Arquebus |
| --- | --- | --- | --- | --- | --- | --- |
| 55 | 12-26 | 13-28 | 14-32 | 12-27 | 13-28 | 17-38 |
| 60 | 13-28 | 14-30 | 15-34 | 13-29 | 14-30 | 18-40 |

Whole-set armor at 55 and 60: heavy 59 and 64, medium 45 and 49, light 31
and 34, cloth 14 and 16.

**Prices:** an hour of hunting measures about 10t 3m at 55 and 10t 1m at
60, so both tiers would be priced at 10t 3m an hour: a sword 10t 5m, a
greataxe about 26t, an arquebus 103t. The same four city shops sell them,
one of each a day.

**Mastercrafted pieces give +5 to a stat** (decision 2). Even fight / a
monster 3 levels above, average of the ten builds:

| Gear | Level 55 | Level 60 |
| --- | --- | --- |
| What the tuning assumes | 97 / 74 | 96 / 71 |
| Shop gear only | 73 / 27 | 68 / 23 |
| 6 mastercrafted pieces at +4 | 96 / 70 | 94 / 64 |
| **6 mastercrafted pieces at +5 (drafted)** | 98 / 78 | 96 / 72 |
| 9 mastercrafted pieces at +5 | 100 / 91 | 99 / 86 |

So far it has gone +3 at 35 and 40, then +4 at 45 and 50.

## 8. The level 55 skills, measured

Win % against an even monster / one 3 levels above / one 5 above, buffs
cast first. The goals are about 95 / 65 / under 20. "Without" means
without the level 55 skill.

| Class | Skill | Level 55 without | with | Level 60 without | with |
| --- | --- | --- | --- | --- | --- |
| Warrior | Second wind | 96/64/22 | 99/72/28 | 96/64/22 | 98/73/33 |
| Rogue | Vanish | 93/57/19 | 98/81/49 | 90/51/15 | 97/78/47 |
| Scout | Steady hand | 95/78/42 | 98/91/61 | 91/68/29 | 97/84/52 |
| Mage | Chain lightning | 97/77/43 | 99/90/68 | 95/77/45 | 98/90/68 |
| Priest of Ilomadar | Bear the wound (needs a friend) | 97/74/31 | | 96/70/31 | |
| Priest of Krakatal | Forgefire, as drafted | 98/79/37 | 99/82/47 | 97/73/34 | 98/80/47 |
| Priest of Praxas | Verdict, as drafted | 99/78/34 | 99/81/45 | 97/73/32 | 98/77/44 |
| Holy warriors | Oath strike | 88-89 / 37-41 / 6-7 | 94-96 / 52-55 / 15-16 | 87-89 / 35-39 / 5-8 | 92-94 / 52-53 / 13-17 |

- **The gods' gifts don't work as approved.** If Forgefire or Verdict
  takes your round, as their level 5 gifts mostly do, the priest does no
  better with it than without: at level 55, +3, Forgefire goes from 79% to
  74% and Verdict from 76% to 78%. If they don't take the round, they help
  a little, and that's how they're drafted (decision 1). Bear the wound
  would follow the same rule.
- **Bear the wound has no use alone**, as the class plan says. The idea
  there of healing yourself for half when alone is far too strong: 97%
  against monsters 3 levels above. So it stays a gift for groups. It'll be
  measured on the game's own code once built, as Challenge and Guard were.
- **Chain lightning isn't the group spell its name suggests.** Against a
  pair at room 56 a mage wins 88% with Thunderclap and 41% casting Chain
  lightning instead. Even with full damage to all three it stays behind
  (75%). It's the mage's best spell against one foe, and against anything
  weak to lightning, which here means four of the old guards. It can stay
  as approved as long as players are told that (decision 5).
- **Chain lightning is very strong against the lightning-weak ones.** A
  level 59 mage beat an engine tender every time in 1,500 fights. That's
  the same doubling Firebolt gets against monsters weak to fire.
- **Vanish** is drafted as: 10 Stamina, once a fight, takes your round.
  Nothing hits you that round, and your next blow is a strike from hiding.
  If a friend is in the fight, your foes turn on the friend.
- **Second wind** was used below half Hits. **Oath strike** waits for your
  next hit, so a miss doesn't waste it.
- **Rogues, scouts and mages come out well above the goals** against
  tougher monsters (78-91% at +3). That was already so at 45. They're also
  the weakest against named monsters and, for scouts, bands, so I'd leave
  it. **Holy warriors are the weakest alone**, at 52-55%.

**Price: 25 gold towers**, the class plan's figure, about 2.5 hours of
hunting at 55.

## 9. Decisions

1. **The gods' second gifts: should they be quick, so they don't take your
   round?** This changes how approved skills work. Recommended: yes.
2. **Mastercrafted pieces at 55 and 60: +5 or +4?** Recommended: +5. It
   keeps 6 pieces level with what the fights are tuned for.
3. **What the song does: a summons that makes people walk north and
   obey?** This is a new fact about your world. Recommended: yes. It says
   why the animals keep away, why slavers care, and why the city should.
4. **The Black Keep's ship: the *Wrack*, one of the two infamous ones from
   the World Bible?** It stays offstage, frozen in at the edge of the ice.
   Recommended: yes. It keeps the *Ruin* for later.
5. **Chain lightning: keep it as approved**, described as the spell for one
   strong foe? Recommended: yes.

## 10. How the fights measure

All with the gear the tuning assumes, ten builds, 1,500 fights a line
(800 for the single monsters).

| Fight | Average win | Lowest |
| --- | --- | --- |
| One monster at your level, waits (51-60) | 93-97% | rogue 88% (53), holy warriors 88% (59) |
| One monster at your level, on sight | 90-96% | rogue 81% (53), mage 83% (53) |
| A pair, 8 below the room (53 / 56 / 59) | 87 / 92 / 86% | **scout 39 / 62 / 42%** |
| A band of three, 13 below the room (55 / 58) | 94 / 93% | **scout 61 / 55%** |
| White wyrm, tough 48, at 54 | 74% | mage 27% |
| Cistern serpent, tough 52, at 57 | 73% | mage 14% (without its lightning weakness) |
| Varn Thole, named 54, at 60 | 42% | **mage 0%, scout 9%** |

- The same weak spots as before: **scouts against bands, and mages against
  named monsters**. Both stories can be finished without a fight in any
  quest room, but everyone still has to get past the bands in between, or
  hide from them.
- By the Fallen Roof you can reach the Hall of Collars without meeting a
  band on the way.

| Quest | Time | Reward | Against hunting, per hour |
| --- | --- | --- | --- |
| Cut the Traces (53) | about 10 min | 190 xp, 40 bits | xp 96%, coins 97% |
| The Choir (57) | about 8 min | 85 xp, 20 bits | xp 100%, coins 103% |
| The Walkers (56) | about 15 min | 14,300 xp, 24t, rare belt | a one-off |
| The Long Song (59) | about 46 min | 15,000 xp, 26t, rare trinket | a one-off |

**How long 50 to 60 takes:** 850 kills at 6 to 7 minutes each, so about 95
hours alone. The two stories save about 5 of those.

## 11. What gets built

- **Half A, the rules:** the level cap to 60; gear tiers 55 and 60 with +5
  drops; the level 55 skills at the trainers; Vanish, Bear the wound and
  the group boss measured on the game's own code; tests.
- **Half B, the region:** the way north and the sled; the 25 rooms, 18
  monsters and four rare items; Runa and Grusha with their four quests;
  the help, the area map and the "Journeys so far" line; tests, the
  checker, and a browser walk at desktop size.

## 12. Claude's additions (each needs the user's yes)

1. **The people:** Runa Seal-Caller ("she"), Sanna's daughter, the one
   whose carved seal Sanna gives away; Grusha Icebreak ("she"), Radka's
   sister; Varn Thole ("he"),
   master of the *Wrack*. With their descriptions and lines.
2. **What the song does, the map of lights, and Iron Torvah on it.**
3. **How it ends:** the engine asleep, not destroyed; unopened doors below
   it; nobody knows who started it.
4. **The Black Tooth menhir silences the song.** It fits the menhirs being
   strange, and says nothing about why.
5. **All the rooms, monsters, levels and descriptions**, and what each is
   weak to or resists.
6. **Bands** at 8 and 13 levels below the room. They were 7 and 12 on the
   northern sea; the gap has to grow to keep the odds about the same.
7. **The gear names** (basalt-ground, song-forged) and their prices.
8. **The four rare items:** Thole's black staff, the Overseer's rod, Runa's
   rope belt (+5 Strength), Grusha's goggles (+5 Intellect).
9. **Vanish turns your foes on your friends**, and takes your round.
10. **No salvage** ("search") here: there are no wrecks.
