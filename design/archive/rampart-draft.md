# The Giant's Rampart, levels 70 to 80

Claude's draft, 15 December 2026. **Approved by the user on 15 December
2026 ("Yes, approve it"), with all seven recommendations in section 9.** It
follows the user's picks and answers (notes, section 7.13). Every name, line and
number is a draft for the user to change. Measured with
`node sim/rampart.js`.

What the user decided, in their words:
- The Rampart is "a mix of mountains that has been re-enforced with massive
  wall sections."
- The enemy: "Former giant slaves of the serpent empire who have been slowly
  building their forces to become a new group of conquerors, a few small
  tribes of unaligned or formerly enslaved giants opposed to them or in
  hiding from them."
- The story: "none of the giants want to be enslaved, but some want to rule
  and will not allow themselves to be dominated by returning tyrants."
- The way there: "By ship from the docks". The Last Door: "Signs only". Size:
  "25 rooms, one boss".

Section 9 has the seven decisions, each with a recommendation.

## 1. Getting there

- **By ship:** "travel rampart" from Dockside, aboard the *Stubborn Goose*.
  Captain Ruta Maslen stands on the quay and tells you what you're in for:
  > The *Stubborn Goose* shoulders out through the harbor ice with iron on
  > her bows. Six days west and south, the coast gets up on its hind legs.
  > First there are mountains. Then there are walls between the mountains.
  > Ruta won't tie up. You jump.
- "travel docks" from the Stone Landing brings you home:
  > You light a fire on the landing and wait. The *Goose* comes in close on
  > the second morning, and Ruta throws you a rope without slowing down.
- It's the first sea journey from the city. Like the others it's free and
  takes no time. Nobody is turned away for being too low in level, and
  Dockside is a place for levels 5 to 10, so Ruta's warning is plain.
- The harbor ices over in deep winter (notes 3). The iron on the *Goose's*
  bows is there so the journey always works.

**Captain Ruta Maslen** (Dockside; no quests)
- **Room line:** "Captain Ruta Maslen is here, knocking ice off a rope with
  the handle of a knife."
- **Description:** A short woman as wide as a barrel, in two coats. She has
  one gold tooth and a ship with iron on its bows, and she's prouder of the
  ship.
- **Talk:** *"I run to the Giant's Rampart and back. Say 'travel rampart'
  when you're ready. You'll want to be seventy, or as good as. There are
  giants there who'd use you for a doorstop, and those aren't the bad
  ones."*

## 2. What's going on there

- **The wall:** in the First Age the Serpents made their giants close every
  gap in these mountains with blocks as big as houses. It took six hundred
  years. What it was meant to keep out, or in, the Serpents never told them.
  Nobody has found out since.
- **The Unbowed:** giants whose grandparents wore the collar. For a long time
  they only swore never to kneel again. Then they began to drill, and to take
  in other giants, at first by asking. Now they mean to rule, because then
  nobody can ever rule them.
- **Why now:** the stone carries sound. When the engine in the deep ice began
  to sing, the Rampart hummed. The Unbowed know that song from their
  grandparents. They believe the tyrants are coming back, and they mean to
  own the whole coast first, starting with Iron Torvah.
- **They aren't wrong about the danger.** They're wrong about what to do.
  Nobody in the story says which of the two matters more.
- **The others:** small families of giants who want neither master nor
  servants. Some stand up to the Unbowed, and some hide. The two who give
  quests are one of each.
- **The secret:** the Unbowed are making collars again. Small ones.
- **How it ends:** the order of march is lost, the small collars are out in
  the open, and some of the Unbowed walk away. The rest are still there. They
  aren't beaten, and nobody says they are.
- **Signs of the Last Door** (two, and no more): the giants felt one knock
  come through the rock, and the dust on the great drum lies in rings.

## 3. The rooms (a new area file, `areas/rampart.txt`, 25 rooms)

The foot (8 rooms):

```
  THE BEND --------- Fallen Section ---- Drowned Quarry
  : (up)                  |              : (up)
     |                    |                  |
 Goat Terraces ------ Long Scree ------- Yoke Field
                          |
 LOW DOOR --------- STONE LANDING (ship: "travel docks")
```

Inside the wall (9 rooms), one level up:

```
 Listening Stone ---- Inner Gate -------- The Fold
   : (up)               : (up)                |
     |                    |                   |
 Eagle Shelf -------- Hand Wall -------- Foreman's Tower
     |                    |                   |
 Wind Gallery ------- The Culvert        Block Road
   : (down: the Bend)                     : (down: Drowned Quarry)
```

The heights (8 rooms), one level further up:

```
                      Cook Pits           High Seat
                          |                   |
 Wall's Crown ------- Stone Table ------ Muster Ground
     |                    |                   |
 Long Stair --------- New Forge -------- Drum Yard
   : (down: Listening Stone)               : (down: Inner Gate)
```

There are two ways up at each stage, one past a band and one past a single
beast. **By the Bend, the Wind Gallery and the Long Stair you can reach 19 of
the 25 rooms without meeting a band.** The only story room that isn't one
of them is the Fold. You can walk to its gate without meeting another band, and
its own guards hold off while you're on that step.

**The foot (levels 71-74)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Stone Landing | A quay with steps as high as your waist, and mooring rings a ship could sail through. | nobody |
| The Low Door (campsite) | A guardroom inside the wall with a fire in it. The doorway is twenty feet high. Giants have to duck. | Gritha |
| The Long Scree | A slope of chips from six hundred years of cutting stone, and the only flat path across it is a footprint wide. A giant's foot. | nobody |
| The Goat Terraces | Steps of thin grass up the mountainside, each held in by a neat little wall, for goats that are not little. | a terrace ram |
| The Yoke Field | Stone yokes thrown down in heaps the day the Serpents fell. Nobody has ever moved one. | a yoked shade |
| The Fallen Section | A piece of the wall that came down whole. It lies along the valley like a hill with corners. | a mortar worm |
| The Drowned Quarry | A square lake with straight sides. There are still blocks on the bottom, cut and waiting. | a quarry snail (tough) |
| The Bend (menhir) | The wall runs dead straight for forty miles, except here, where it goes round one small standing stone. | nobody, ever |

**Inside the wall (levels 74-77)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Wind Gallery | A passage through the thickness of the wall, with slits on one side. They face inland. | a rime bat |
| The Culvert | A drain through the foot of the wall, dry, with somebody very large trying to be very small in it. | Oskel |
| The Block Road | Two grooves in the rock, as deep as you are tall, worn by dragging stone. | a band: 2 Unbowed haulers |
| The Eagle Shelf | A ledge with a nest on it made of whole trees, empty this year. You can see the sea. | nobody |
| The Hand Wall | Every block has a handprint cut in it by whoever laid it. Some are the size of a table, and some are small. | a wall-mender |
| The Foreman's Tower | A green basalt tower stuck to the wall like a wasps' nest, with its windows looking down on the road. | a brass foreman |
| The Listening Stone | One block that runs clean through the mountain. Put your hand on it and you can feel the sea. | a deaf sentry |
| The Inner Gate | A gap you could sail a ship through, shut with three tree trunks. | a band: 2 gate-spears |
| The Fold | A sheepfold made of wall blocks, roofed with nets. It isn't sheep. | a band: 3 fold-guards |

**The heights (levels 77-80)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Long Stair | Four hundred steps, each one a climb. Somebody has cut smaller ones beside them, for prisoners. | a war hound |
| The Wall's Crown | The top of the wall, as wide as a market square. The mountains go off to the south with walls between them as far as you can see. | nobody |
| The New Forge | Old collars go in at one end, hundreds of them, and come out as spearheads. | an Unbowed smith |
| The Stone Table | A table of one slab, with pebbles laid on it in rows and a crust of bread for a city. | Marshal Skarn (named) |
| The Cook Pits | Pits with a whole ox in each, and a smell you can't help liking. | the pit cook (tough) |
| The Drum Yard | A drum made from one hide. You don't like to think what wore it. Dust lies on it in rings. | a band: 3 drum-runners |
| The Muster Ground | A parade ground, swept clean. Boot marks are painted on the stone, each as long as you. | a band: 2 Unbowed champions |
| The High Seat | A chair cut out of the mountain, and nobody sitting in it. She stands beside it. | Ymra Never-Knelt (the group fight) |

Nothing that attacks on sight is in, or next to, the campsite or the landing.
The campsite and the menhir are four rooms apart. All of this was checked by
script.

## 4. The monsters (18)

| Monster | Level | Kind | Habits | Where | Drops | Weak / resists |
| --- | --- | --- | --- | --- | --- | --- |
| a terrace ram | 71 | ordinary, animal | waits | Goat Terraces | | |
| a mortar worm | 72 | ordinary, animal | waits | Fallen Section | | weak frost |
| a yoked shade | 73 | ordinary, undead | **on sight** | Yoke Field | coins | |
| a quarry snail | 68 | **tough**, animal | waits | Drowned Quarry | | weak lightning |
| an Unbowed hauler | 65 | ordinary | **on sight**, band of 2 (room 74) | Block Road | coins | |
| a rime bat | 74 | ordinary, animal | **on sight** | Wind Gallery | | weak fire, resists frost |
| a wall-mender | 75 | ordinary | waits | Hand Wall | coins | resists fire |
| a brass foreman | 76 | ordinary | **on sight** | Foreman's Tower | coins | weak lightning, resists fire |
| a deaf sentry | 76 | ordinary | waits | Listening Stone | coins | |
| an Unbowed fold-guard | 62 | ordinary | **on sight**, band of 3 (room 76) | Fold | coins | |
| an Unbowed gate-spear | 68 | ordinary | **on sight**, band of 2 (room 77) | Inner Gate | coins | |
| a war hound | 77 | ordinary, animal | **on sight** | Long Stair | | |
| a drum-runner | 64 | ordinary | **on sight**, band of 3 (room 78) | Drum Yard | coins | |
| an Unbowed smith | 78 | ordinary | waits | New Forge | coins | weak frost, resists fire |
| the pit cook | 72 | **tough** | waits | Cook Pits | coins | resists fire |
| an Unbowed champion | 70 | ordinary | **on sight**, band of 2 (room 79) | Muster Ground | coins | |
| Marshal Skarn | 73 | **named** | waits | Stone Table | coins; **Skarn's paring knife** 50% | |
| Ymra Never-Knelt | 80 | **named, huge** (section 5) | waits | High Seat | coins; **the breaker's maul** 50% | |

Named ones come back an hour after they die. **Skarn's paring knife** is a
rare axe, item level 80, with fire. (It's a paring knife to him.) **The
breaker's maul** is a rare maul, item level 80, with lightning: the hammer
that broke the first collar. The rare weapons that drop between 40 and 70
include no axe and no maul.

Descriptions:
- **terrace ram:** A ram as tall as a cottage door, with grass seed in its
  wool. It looks at you the way you'd look at a hen.
- **mortar worm:** A gray worm as thick as a barrel. It eats the mortar out
  of old walls, and leaves the stones where they are, for now.
- **yoked shade:** The shape of a giant, bent over, with a yoke across its
  back that isn't there either. It's still pulling. It thinks you're the one
  with the whip.
- **quarry snail:** A snail the size of a barn. Its shell is made of cut
  stone, very well fitted.
- **Unbowed hauler:** A giant with a rope burn round each shoulder and a red
  rag tied where a collar would go. They're dragging a block. They put it
  down when they see you.
- **rime bat:** A white bat with wings as wide as a sail, hanging in the
  slits where the wind comes through. Frost falls off it when it lets go.
- **wall-mender:** A figure built out of chips of the wall, with a trowel for
  a hand. Nobody told it to stop.
- **brass foreman:** A brass serpent bolted to the floor by its tail. The
  giants knocked its eyes out long ago. It's still giving orders.
- **deaf sentry:** An old giant with no ears, put here because the stone
  can't bother him. He feels you coming through his feet.
- **Unbowed fold-guard:** A young giant with a shepherd's crook and a red rag
  round the neck. They won't look at what's under the nets.
- **Unbowed gate-spear:** A giant with a spear made from a ship's mast. There
  are marks on it for height. You come up to the first one.
- **war hound:** A gray hound as big as a plow horse. It doesn't bark. It
  leans down to see whether you're worth getting up for, and gets up.
- **drum-runner:** A giant child's older brother or sister, only nine feet
  tall, with a drumstick in each fist and a great wish to be noticed.
- **Unbowed smith:** A giant in a scorched apron, with tongs as long as you.
  She has a box by her foot, and she moves in front of it.
- **pit cook:** A giant as broad as he is tall, with a ladle you could bathe
  in. He has nothing against you. He has a pot.
- **Unbowed champion:** A giant in armor beaten out of brass collars, hundreds
  of them, riveted edge to edge. All of them are open.
- **Marshal Skarn:** A lean old giant with spectacles made from two ship's
  portholes, moving pebbles about a table. He says "excuse me" before he
  picks up the knife.
- **Ymra Never-Knelt:** The tallest of them, white-haired, with a ring of old
  scar round her neck from a collar she wore for one day, as a child. She
  has never sat in the chair. She says it makes your knees bend.

## 5. The group fight: Ymra Never-Knelt

It's optional. No quest needs it, and she never attacks first. Oskel warns
you: *"Don't go up to the chair. She's not cruel. She'll ask you to stand
aside, once, nicely. Bring friends, or stand aside."*

She uses the "huge" rule that the Coiled Saint does: a level 80 named monster
with twice the usual Hits (2,016) and the usual blows (61-96). She pays twice
what a named monster does, shared as usual.

| All level 80 | Win |
| --- | --- |
| Alone, any class | 0-2% |
| Warrior and priest of Ilomadar | 97% |
| Rogue and priest of Praxas | 75% |
| Two players without a priest (4 pairs) | 2-33% |
| Three players without a priest (3 teams) | 70-98% |
| Three players with a priest (2 teams) | 99-100% |

This model has been kind to warrior and priest each time: 98% here against 65%
on the game's own code for the Saint. Expect the same, and I'll measure it
that way in half A.

## 6. People and quests

### Gritha Low-Door (the Low Door)

- **Who she is:** the head of a family of eleven giants who want to be left
  alone. Three are at home. She's the one who stands up to the Unbowed, by
  herself if she has to.
- **Description:** A giantess sitting down, which puts her face level with
  yours if you stand on the table. She has a goat under one arm and flour up
  to the elbows.
- **Room line:** "Gritha Low-Door is here, sitting down so as not to frighten
  you."
- **Talk:** *"Mind the step. It's a big one. My grandmother laid this stretch
  of wall with a collar on, and the day it came off she cut a door in it and
  moved in. I don't kneel to anybody. I don't want anybody kneeling to me
  either. The draft's bad enough."*

**Daily: Fewer Backs** (suggested level 74)
- Offer: *"They're dragging blocks up the old road to build higher. Two of
  them. Nobody's whipping them, and that's what I can't forgive. Stop them."*
- Accept: *"Go for the knees. Everybody does. It works."*
- Step: kill the 2 Unbowed haulers.
- Hand in: *"That's one block that stays where it is. They'll send two more
  in the morning."*
- Reward: 440 experience, 9 silver moons.

**Story: The Shepherd's Count** (suggested level 76)
- Offer: *"I count my family every night, like goats. There were eleven. Now
  I get to three and start again. The Unbowed came and asked them to join.
  They'd been asking for years. This time they didn't wait for the answer."*
- Accept: *"Look on the Hand Wall. If they went by there, they'll have left
  me a hand."*
- Steps:
  1. **The Hand Wall** (a task). Hint: *"A thing made of stone chips is
     filling in cracks with a trowel. Handprints cover every block. A few,
     low down, are in wet clay. You could fight it, sneak past, pray, or read
     the handprints."*
     - Fight: kill the wall-mender.
     - Sneak: *"You keep to the side it has already mended. There are eight
       new hands in clay, and all of them have the thumb pointing the same
       way."*
     - Pray: *"You pray with your hand on the wall. For a moment there's
       another hand against it from the far side, a good deal bigger than
       yours, and it pushes you gently to the right."*
     - Read (the handprints): *"Eight in clay, still damp. The smallest is
       only as big as a shield, and somebody has drawn a goat beside it.
       Every thumb points up the hill, to the Fold."*
     - Done: *"(Eight of Gritha's family were taken up to the Fold.)"*
  2. **The Fold** (a task). Hint: *"Three young guards stand round a
     sheepfold with their backs to it. There are people under the nets, giant
     ones and ordinary ones. A tally board hangs on the gate. You could fight
     them, sneak in, pray, or read the tally board."*
     - Fight: kill the three fold-guards. *(The nets come off. The smallest of
       them picks you up to say thank you, and has to be told to put you
       down.)*
     - Sneak: *"You go in under the nets from the uphill side. There's a
       knot, and then there isn't. They come out on their hands and knees,
       very quietly, for people that size."*
     - Pray: *"You pray. One of the guards unties the red rag from his neck
       and looks at it. Then he opens the gate, and goes out through it
       first."*
     - Read (the tally board): *"Two columns. One says 'asked', and the other
       says 'answered'. The second one is empty. You read it out. The guards
       hadn't known. They go to find somebody to shout at, and leave the gate
       open."*
     - Done: *"(The Fold is empty. They're going home.)"*
  3. **Back to Gritha.**
- Hand in: *Gritha counts them in at the door, touching each one on the head.
  "Eleven," she says. She counts again. "Eleven." Then she counts you, and
  that seems to settle something. "My grandmother's," she says. "It was her
  thumb ring. It'll go round your wrist."*
- Reward: 19,400 experience (30% of a level at 76), 34 gold towers, and
  **Gritha's grandmother's ring** (a rare bracelet, item level 75, +7 Will).

### Oskel (the Culvert)

- **Who he is:** a young giant who joined the Unbowed because they asked him
  nicely, and left when he saw what was in the smith's box. He's hiding, and
  he isn't good at it.
- **Description:** A young giant folded into a drain, with his knees by his
  ears. There's a red rag in his fist. He has pulled a bush in after him.
- **Room line:** "Oskel is here, being a bush."
- **Talk:** *"You can see me? Everybody can see me. I carried a spear for them
  for two years. Nobody makes you kneel, they said. It's true, nobody does.
  Then I asked the smith who the little ones were for."*

**Daily: The Brass Voice** (suggested level 76)
- Offer: *"There's an old brass foreman bolted down in the tower. It's had
  orders for us since before my grandfather. I can hear it all night. Make it
  stop."*
- Accept: *"Don't do what it says. You'll want to. It's got the voice for
  it."*
- Step: kill the brass foreman.
- Hand in: *"Listen to that. Nothing. They'll wind it up again tomorrow. They
  say it keeps them angry."*
- Reward: 250 experience, 5 silver moons.

**Story: Small Collars** (suggested level 79)
- Offer: *"They're not wicked. They're frightened, and they've got very good
  at it. Find out what they heard, and what they're making, and where they're
  taking it. I know some of it. I want somebody else to know it too."*
- Accept: *"Start with the stone. Put your hand on it. Then you'll know why
  nobody up there sleeps."*
- Steps:
  1. **The Listening Stone** (a task). Hint: *"An old giant with no ears sits
     with his feet flat on the floor. One great block runs back into the
     mountain. Dates are scratched on it. You could fight him, sneak in, pray,
     or read the dates."*
     - Fight: kill the deaf sentry.
     - Sneak: *"You take your boots off. He lifts one foot, and puts it down
       again. You lay your hand on the stone, and it's humming, and you know
       the tune."*
     - Pray: *"You pray with your hand on the stone. The old giant watches
       your lips. He holds up one finger, and knocks on the floor with it,
       once. Then he looks at the door for a long time."*
     - Read (the dates): *"Somebody has kept a record. 'The song. The song.
       The song, louder.' It goes on like that for a year. The last line is in
       a different hand. It says: 'No song. One knock.'"*
     - Done: *"(They felt it here too. They think the tyrants are coming
       back.)"*
  2. **The New Forge** (a task). Hint: *"A smith feeds old brass collars into
     a furnace. Spearheads cool in rows. There's a box by her foot with a
     label on it. You could fight her, sneak in, pray, or read the label."*
     - Fight: kill the Unbowed smith.
     - Sneak: *"You wait until she turns to the furnace, and lift the lid.
       They're collars. New ones. They'd be a ring for a giant. They'd fit
       you."*
     - Pray: *"You pray. The smith stops with the hammer up. She says, not
       really to you, 'It's only until it's safe.' She kicks the box over
       herself."*
     - Read (the label): *"It says 'Lowland, small, four thousand.' Under
       that, in the same neat hand, it says 'for their own good'."*
     - Done: *"(The Unbowed are making collars, and they're your size.)"*
  3. **The Stone Table** (a task). Hint: *"A lean old giant in porthole
     spectacles is moving pebbles along a slab. A crust of bread stands at the
     end of the line. His orders are chalked on the edge. You could fight him,
     sneak in, pray, or read the orders."*
     - Fight: kill Marshal Skarn. *(You sweep the pebbles off the table and
       empty Oskel's sack in their place. Small collars roll everywhere.
       People come to see what the noise was.)*
     - Sneak: *"You come up the table leg. While he cleans his spectacles you
       leave a small collar on every pebble. He puts them back on. He sits
       down. He calls the others in to look."*
     - Pray: *"You pray. Skarn waits for you to finish, because he has
       manners. Then he picks up one small collar, and tries it on his finger,
       and can't get it off."*
     - Read (the orders): *"The bread is Iron Torvah. They march at the thaw.
       You read it out from the edge of the wall, all of it, with the line
       about the collars. It echoes very well up here."*
     - Done: *"(The whole camp knows about the collars. Some of them are
       taking off their red rags.)"*
  4. **Back to Oskel.**
- Hand in: *Oskel has come half out of the drain. "Forty went home," he says.
  "Forty! There are hundreds left, and she's still up there by that chair. But
  they're not marching at any thaw, not this one." He gives you the red rag.
  He has folded it small, and it still makes a cloak. "I don't want it. It's
  good cloth, though."*
- Reward: 20,100 experience (30% of a level at 79), 36 gold towers, and
  **Oskel's red rag** (a rare cloak, item level 80, +7 Strength).

Once you've finished **The Shepherd's Count**, the Low Door is crowded, the
nets in the Fold lie in a heap, and there are eight hands in dry clay on the
Hand Wall. Once you've finished **Small Collars**, the box is gone from the
New Forge, the crust has been eaten, and Oskel is sitting in front of the
drain, not in it. The monsters stay, as everywhere.

In every one of these rooms the monsters hold off while you're on that step,
as elsewhere.

## 7. Gear, tiers 75 and 80

Made by the approved formulas (`design/gear-draft.md`).

| Tier | Name | Line on each item |
| --- | --- | --- |
| 75 | wall-hammered | Beaten flat between two blocks that were meant for the Rampart. |
| 80 | giant-wrought | Made by somebody with very large hands and a great deal of patience. |

| Tier | Dagger | Sword | Greataxe | Staff | Bow | Arquebus |
| --- | --- | --- | --- | --- | --- | --- |
| 75 | 16-34 | 17-36 | 18-40 | 16-35 | 17-36 | 21-46 |
| 80 | 17-36 | 18-38 | 19-42 | 17-37 | 18-38 | 22-48 |

Whole-set armor at 75 and 80: heavy 79 and 84, medium 60 and 64, light 41 and
44, cloth 19 and 21.

**Prices:** an hour of hunting measures 12t 6m at 75 and 13t at 80, so both
would be priced at 12t 9m an hour: a sword 13t, a greataxe 32t 5m, an arquebus
129t. The same four city shops sell them, one of each a day.

**Mastercrafted pieces give +7 to a stat** (decision 3). Even fight / a
monster 3 levels above, average of the ten builds:

| Gear | Level 75 | Level 80 |
| --- | --- | --- |
| What the tuning assumes | 98 / 78 | 98 / 82 |
| Shop gear only | 68 / 24 | 67 / 24 |
| 6 mastercrafted pieces at +6 | 97 / 74 | 96 / 71 |
| **6 mastercrafted pieces at +7 (drafted)** | 98 / 79 | 97 / 77 |
| 9 mastercrafted pieces at +7 | 100 / 93 | 100 / 93 |

So far it has gone +3 at 35 and 40, +4 at 45 and 50, +5 at 55 and 60, +6 at 65
and 70.

## 8. The level 75 skills, measured

Win % against an even monster / one 3 levels above / one 5 above, buffs cast
first. The goals are about 95 / 65 / under 20. "Without" means without the
level 75 skill.

| Class | Skill | Level 75 without | with | Level 80 without | with |
| --- | --- | --- | --- | --- | --- |
| Warrior | Sunder | 98/71/28 | 99/76/36 | 98/71/30 | 99/77/40 |
| Rogue | Riposte | 98/83/50 | 99/86/54 | 98/83/53 | 99/84/56 |
| Scout | Rapid fire, as approved | 99/93/65 | 100/98/90 | 98/91/61 | 100/98/87 |
| Scout | Rapid fire, as drafted | 99/93/65 | 98/92/67 | 98/91/61 | 98/90/63 |
| Mage | Deep frost (for bands) | 98/89/66 | same | 97/88/69 | same |
| Priests | Banish (for the undead) | 97-99 / 74-83 / 34-48 | same | 98-99 / 79-86 / 44-57 | same |
| Holy warrior, Ilomadar | Divine Inspiration | 90/43/9 | 96/63/21 | 93/51/14 | 97/69/28 |
| Holy warrior, Krakatal | Divine Inspiration | 92/51/15 | 98/71/29 | 92/58/21 | 98/75/38 |
| Holy warrior, Praxas | Divine Inspiration | 94/46/13 | 97/67/27 | 95/55/19 | 97/73/34 |

- **Holy warriors catch up at last.** They've been the weakest alone since 50.
  Divine Inspiration puts them where warriors are.
- **Rapid fire is far too strong as approved.** A scout would win 98% against
  a monster 3 levels above and 87-90% at 5 above. Scouts are already strong
  against one foe. Where they fall behind is bands. Drafted instead (decision
  1): the second shot goes at *another* foe fighting you, and comes half the
  time, not 35%:

  | Scout against | Without | As approved | As drafted |
  | --- | --- | --- | --- |
  | A pair 9 below, room 76 / 79 | 76 / 56% | 93 / 86% | 92 / 83% |
  | Three 14 below, room 76 / 79 | 61 / 39% | 87 / 74% | 86 / 73% |

- **Deep frost as approved is worse than Thunderclap,** which mages have had
  since 25: 12 Power to 8, and less damage. A mage who kept casting it would
  win 3-8% against bands they now beat 96-98% of the time. Thunderclap's dice
  are doubled (the mage fix of 28 November), and Deep frost's weren't. Drafted
  with its dice doubled too (decision 2), it's level with Thunderclap against
  bands, and better against anything weak to frost. It also holds everyone off
  for 2 rounds, which helps friends, and that can only be measured on the
  game's own code.
- **Banish** (*this was wrong, and the user changed the spell on 15 December
  2026: see notes 7.13*) **stays as approved.** Used to open a fight it makes no difference
  alone, and cast over and over it makes a priest worse (80% down to 62% at 75, against one 3 above). It
  pays against the undead: half as much again. Its description will say so.
- **Riposte is small** (1 to 3 points alone, 2 to 7 against bands).
  Rogues don't need more.
- **Sunder** halves the target's armor for everybody hitting it, so it should
  help friends more than this shows.
- **The helpers for friends** will be measured on the game's own code once
  built.

**Price: 42 gold towers**, the class plan's figure, about 3 and a quarter
hours of hunting at 75.

## 9. Decisions

1. **Rapid fire: a half chance of a second shot at another foe, instead of 35%
   at anyone?** This changes an approved skill. Recommended: yes.
2. **Deep frost: double its dice, as Thunderclap's are?** This changes an
   approved spell too. Recommended: yes. Otherwise nobody should buy it.
3. **Mastercrafted pieces at 75 and 80: +7 or +6?** Recommended: +7. It keeps 6
   pieces level with what the fights are tuned for.
4. **Who are the "returning tyrants"?** I've read your words as the Serpents:
   the Unbowed heard the engine's song and think their old masters are waking.
   Recommended: yes. It ties the last three regions together.
5. **The small collars:** the giants who swore never to be slaves are making
   collars for lowlanders, and most of them don't know. Recommended: yes. It
   takes "some want to rule" as far as it will go.
6. **They aren't beaten at the end:** forty leave, there's no march this
   spring, and Ymra is still up there. Recommended: yes. It keeps the Unbowed
   for later.
7. **What the wall was for is never said.** Recommended: yes, until you decide
   it.

## 10. How the fights measure

All with the gear the tuning assumes and the skills as drafted, ten builds,
1,500 fights a line.

| Fight | Average win | Lowest |
| --- | --- | --- |
| One monster at your level, waits (71-80) | 96-98% | holy warrior 90% (73) |
| One monster at your level, on sight | 95-97% | mage 89% (73) |
| A pair, 9 below the room (74 / 77 / 79) | 93 / 96 / 95% | scout 69 / 89 / 84% |
| A band of three, 14 below the room (76 / 78) | 98 / 95% | scout 87 / 76% |
| Quarry snail, tough 68, at 74 | 77% | mage 22% |
| The pit cook, tough 72, at 78 | 80% | mage 23% |
| Marshal Skarn, named 73, at 80 | 57% | **mage 0%, scout 11%** |

None of these count a weakness to fire, frost or lightning.

- The level 75 skills come at 75, so the first band (room 74) is still hard for
  a scout. There's a way round it.
- **Mages and scouts can't beat Skarn alone.** His quest step has three ways
  that aren't a fight, like every other one.

| Quest | Time | Reward | Against hunting, per hour (xp, coins) |
| --- | --- | --- | --- |
| Fewer Backs (74) | about 13 min | 440 xp, 90 bits | 98%, 99% |
| The Brass Voice (76) | about 10 min | 250 xp, 50 bits | 93%, 93% |
| The Shepherd's Count (76) | about 22 min | 19,400 xp, 34t, rare bracelet | a one-off |
| Small Collars (79) | about 45 min | 20,100 xp, 36t, rare cloak | a one-off |

**How long 70 to 80 takes:** 850 kills at about 7 and a half minutes each, so
about 105 hours alone. The two stories save about 6 of those.

## 11. What gets built

- **Half A, the rules:** the level cap to 80; gear tiers 75 and 80 with +7
  drops; the level 75 skills at the trainers; the group skills and the group
  boss measured on the game's own code; tests.
- **Half B, the region:** Captain Ruta and the *Stubborn Goose*; the 25 rooms,
  18 monsters and four rare items; Gritha and Oskel with their four quests; the
  help, the area map and the "Journeys so far" line; tests, the checker, and a
  browser walk at desktop size.

## 12. Claude's additions (each needs the user's yes)

1. **The people:** Captain Ruta Maslen ("she") and her ship, the *Stubborn
   Goose*; Gritha Low-Door ("she") and Oskel ("he"), giants; Marshal Skarn
   ("he") and Ymra Never-Knelt ("she"), their enemies. With their descriptions
   and lines.
2. **The name "the Unbowed"** for the giants who want to rule, and the red rag
   worn where a collar would go.
3. **How the wall came to be:** built by enslaved giants in the First Age, over
   six hundred years, for a reason the Serpents never gave.
4. **The six days by sea**, and that the wall runs south from the coast.
5. **The two signs of the Last Door:** one knock in the stone, and the dust in
   rings on the drum.
6. **The Bend:** the wall goes round the menhir. Nothing says why.
7. **All the rooms, monsters, levels and descriptions**, and what each is weak
   to or resists.
8. **The gear names** (wall-hammered, giant-wrought) and their prices.
9. **The four rare items:** Skarn's paring knife, the breaker's maul, Gritha's
   grandmother's ring (+7 Will), Oskel's red rag (+7 Strength).
10. **Ordinary people in the Fold:** tribesfolk caught along with the giants.
11. **A way through that avoids every band**, and no salvage here.
