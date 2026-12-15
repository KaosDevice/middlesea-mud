# The northern sea, levels 40 to 50

Claude's draft, 15 December 2026. **Approved by the user on 15 December
2026 ("Yes, approve it")**, with the three recommendations in section 9:
Pinning shot once a fight, Arcane focus +15%, and a new ship, the
*Sorrow*. Built in two halves (section 11).
It follows the user's picks (notes, section 7.10): the northern sea, about
25 rooms, solo with one group fight, a Black Keep ship as the enemy, in by
sled from the tribe lands, and "signs, no answer" about the deep ice.
Every name, line and number is a draft for the user to change. Measured
with `node sim/northern-sea.js`.

Section 9 has the three decisions, all settled as recommended.

## 1. Getting there

- At **the Sledge Camp** in the tribe lands there's a new person, the
  guide **Halka Long-Track**, with a dog sled. "travel sea" from there:
  > Halka whistles, and the dogs lean into their harness. You run two days
  > over the last of the tundra, until the land stops and the white goes
  > on without it. The ice booms under the runners all the way out.
- You arrive at **the Sled Landing**. A second team waits there, so
  "travel tundra" takes you back to the Sledge Camp.
- The Sledge Camp's description says a sled is being loaded for the north.
- Nobody is turned away for being too low in level. Everything shows red,
  and Halka says so: *"Out there the bears are the easy part."*

**Halka Long-Track** (gives no quests)
- **Description:** A lean, wind-burned woman in sealskin, with frost
  scars across both cheeks. She checks each dog's paws before she looks
  at you.
- **Room line:** "Halka Long-Track is here, checking her dogs' harness."
- **Talk:** *"I run to the sea ice and back. Say 'travel sea' when
  you're ready. The hunters out there are my mother's people, and some of
  them are missing."*

## 2. What's going on out there

- **The ice hunters** are a small tribe who live on the sea ice and hunt
  seals. They know the deep ice only as the place the singing comes from,
  and they don't go there.
- **The *Sorrow*** is a slave-taking ship of the Black Keep. She came
  north in late summer looking for something, and the sea froze round her.
  Her crew raid the hunters for people to dig.
- **What they dig for:** a green Serpent stair under the ice. It's a
  marker, not the thing itself, and it points north. The captain doesn't
  know what's at the end of the line.
- **What players learn:** something is out in the deep ice, the Black
  Keep wants it, and it lies due north of the last cairn. **What they
  don't learn:** what it is. Nothing here limits what you choose later
  beyond those three facts.

## 3. The rooms (a new area file, `areas/northern-sea.txt`, 25 rooms)

```
                                              LAST CAIRN
                                                  |
                         Breaking Place ------ Far Shore      Captain's Cabin
                                                  |                 |
 Cold Pit --- Green Stair                   Ship's Shadow ------- Deck --- Black Chapel
                  |                               |                 : (down)
            Echo Gallery --- Slave Diggings --- Slaver Picket    Slave Hold
                  |                               |
             Blue Mouth --- BLACK SKERRY ------ Ice Road --- Frozen Cog
                                 |                |              : (down)
                             Whale Road       Empty Camp      Cog's Hold
                                 |                |
                          Breathing Holes --- Shore Ice --- Pressure Ridge
                                                  |
                                           HUNTERS' CAMP --- SLED LANDING
```

There are two ways north: past the raiders in the Empty Camp, or round by
the Whale Road and the Black Skerry.

**The edge of the ice (levels 40-43)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Sled Landing | Flat ice below the last beach. A second dog team waits by a flag on a pole. | nobody |
| The Hunters' Camp (campsite) | Five snow houses round a seal-oil fire. Two of them are dark. | Sanna Seal-Caller |
| The Shore Ice | Ridged grey ice, loud with cracks. A signpost of whale rib. | nobody |
| The Breathing Holes | Round holes kept open by seals, rimmed with blood. | a long-toothed seal |
| The Pressure Ridge | Slabs of ice as big as houses, pushed up on end. | a white ice bear |
| The Whale Road | A long crack of open black water, with ice on both sides. | a hunting orca |
| The Empty Camp | Snow houses kicked in, a cold fire, and drag marks leading north. | a band: 2 Black Keep raiders |

**The stranded ships (levels 44-45)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Ice Road | A track worn into the ice by sleds and chained feet. | nobody |
| The Black Skerry (menhir) | A bare black rock rising out of the ice, with one tall stone on it. No snow settles there. | nobody, ever |
| The Frozen Cog | An old trading ship held in the ice, her rigging white. Can be searched. | a drowned sailor |
| The Cog's Hold | Black water frozen knee deep round the cargo. Can be searched. | a drowned boatswain (tough) |
| The Slaver Picket | A wall of ice blocks, a brazier, and a rack of spare shackles. | a band: 3 Black Keep slavers |

**The ice caves (levels 45-48)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Blue Mouth | A cave mouth in a hill of old blue ice. | an ice-cave spider |
| The Echo Gallery | A long hall of clear ice. The singing is loud enough here to feel in your teeth. | Dov Marrek, hiding |
| The Slave Diggings | A pit cut down through the ice by lamplight. People in rags are digging. | a band: 2 Black Keep overseers |
| The Green Stair | Steps of green basalt, frozen in the ice, leading down to a sealed door. Serpents are carved on every step, and all of them face north. | a brass sentinel |
| The Cold Pit | A round shaft melted through the ice by something's body. | a tusked ice worm (tough) |

**The *Sorrow* (levels 48-50)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Ship's Shadow | The black hull leans over you, tarred and iron-strapped, the ice piled against her. | a band: 2 Black Keep sentries |
| The Deck of the *Sorrow* | Ice on every rope. The wheel is chained in place. | a band: 3 Black Keep sailors |
| The Slave Hold | Rows of empty shackles, and a few that aren't empty. | a hold warden |
| The Black Chapel | A cabin painted black, with Abyssal written on every wall. | a Black Keep hexer |
| The Captain's Cabin | Charts, a small stove, and a locked desk. | Captain Sethra Vane (named) |

**The far shore (levels 49-50)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Far Shore | Land again: gravel, snow, and wind with nothing to stop it. | a woolly rhinoceros |
| The Breaking Place | A bay where the ice has been smashed from below, over and over. | Grandmother Maw (the group fight) |
| The Last Cairn | A hunters' cairn at the end of everything they know. North of it, the deep ice. Far off in it something glints, and the singing comes from there. | nobody |

Nothing that attacks on sight is in, or next to, the campsite or the
arrival. The campsite and the menhir are four rooms apart.

## 4. The monsters (18)

| Monster | Level | Kind | Habits | Where | Drops | Weak / resists |
| --- | --- | --- | --- | --- | --- | --- |
| a long-toothed seal | 41 | ordinary, animal | waits | Breathing Holes | | resists frost |
| a white ice bear | 42 | ordinary, animal | waits | Pressure Ridge | | resists frost |
| a hunting orca | 43 | ordinary, animal | waits | Whale Road | | resists frost |
| a Black Keep raider | 36 | ordinary | **on sight**, band of 2 (room 43) | Empty Camp | coins | |
| a drowned sailor | 44 | ordinary, undead | **on sight** | Frozen Cog | coins | weak fire, resists frost |
| a drowned boatswain | 39 | **tough**, undead | waits | Cog's Hold | coins | weak fire, resists frost |
| a Black Keep slaver | 33 | ordinary | **on sight**, band of 3 (room 45) | Slaver Picket | coins | |
| an ice-cave spider | 45 | ordinary, animal | waits | Blue Mouth | | weak fire |
| a Black Keep overseer | 40 | ordinary | **on sight**, band of 2 (room 47) | Slave Diggings | coins | |
| a brass sentinel | 47 | ordinary | waits | Green Stair | | weak lightning, resists fire |
| a tusked ice worm | 43 | **tough**, animal | waits | Cold Pit | | weak fire, resists frost |
| a Black Keep sentry | 41 | ordinary | **on sight**, band of 2 (room 48) | Ship's Shadow | coins | |
| a Black Keep sailor | 37 | ordinary | **on sight**, band of 3 (room 49) | Deck | coins | |
| a hold warden | 48 | ordinary | **on sight** | Slave Hold | coins | |
| a Black Keep hexer | 49 | ordinary | **on sight** | Black Chapel | coins | |
| Captain Sethra Vane | 45 | **named** | waits | Captain's Cabin | coins; **Vane's black cutlass** 50% | |
| a woolly rhinoceros | 49 | ordinary, animal | waits | Far Shore | | resists frost |
| Grandmother Maw | 50 | **named, huge** (section 5) | waits | Breaking Place | **a tooth of the Maw** 50% | resists frost |

Named ones come back an hour after they die. **Vane's black cutlass** is a
rare sword, item level 50, with lightning. **A tooth of the Maw** is a rare
spear, item level 50, with frost.

Descriptions:
- **long-toothed seal:** A seal as long as a rowboat, with teeth like
  tent pegs. It doesn't move away from its hole.
- **white ice bear:** A white bear, taller on its hind legs than a door.
  Old scars show pink through its fur.
- **hunting orca:** A black and white whale sliding along the edge of the
  ice. It tips the floes to see what falls off.
- **Black Keep raider:** A hard-faced sailor in a black fur coat, with a
  net over one shoulder and a short sword.
- **drowned sailor:** A dead man with frost in his beard, walking the
  deck of his ship. Seawater runs out of his boots and never stops.
- **drowned boatswain:** A huge dead man with a rope's end wound round
  his fist. He's still calling a crew that isn't there.
- **Black Keep slaver:** A thin sailor with a ring of keys and a long
  hooked pole.
- **ice-cave spider:** A spider the size of a pony, clear as glass, so
  that you can see its last meal.
- **Black Keep overseer:** A thick-armed sailor with a whip and a lamp,
  watching the diggers and not the dark behind.
- **brass sentinel:** A tall figure of green brass with a serpent's head.
  Something inside it ticks. It stands in front of the sealed door.
- **tusked ice worm:** A pale worm as thick as a barrel, with two tusks
  for scraping ice. Meltwater steams off its sides.
- **Black Keep sentry:** A sailor in a black iron breastplate, stamping
  against the cold, a horn at the belt.
- **Black Keep sailor:** A ragged sailor with frostbitten fingers and an
  axe meant for cutting ice.
- **hold warden:** A broad woman in a leather apron, with a club in one
  hand and a tally stick in the other.
- **Black Keep hexer:** A shaved, pale man with Abyssal words tattooed
  across his scalp. His lips never stop moving.
- **Captain Sethra Vane:** A tall woman in a black sea coat with silver
  buttons, her hair cropped short. She looks at you as if working out
  what you'd sell for.
- **woolly rhinoceros:** A shaggy rhinoceros with a horn as long as a
  spear, sweeping snow off the grass with it.
- **Grandmother Maw:** A whale older than the hunters' songs, white with
  scars, with a mouth that could take a sled and its dogs whole. She
  breaks the ice from below and waits to see what falls in.

## 5. The group fight: Grandmother Maw

She's optional. No quest needs her, and she never attacks first. Sanna
warns you: *"She's older than our songs. Don't go to the bay alone."*

She's a level 50 named monster with **twice a named monster's usual Hits**
(1,296) and a named monster's usual blows (39-61). That needs one small
rule: an area file can mark a monster "huge". She pays twice what a named
monster does, split between everyone who hurt her or healed, as any shared
kill is now.

| All level 50 | Win |
| --- | --- |
| Alone, any class | 0% |
| Two players, average of 6 pairs | 34% |
| ...warrior and priest of Ilomadar | 98% |
| ...rogue and priest of Praxas | 80% |
| ...holy warrior and rogue | 25% |
| ...warrior and scout, warrior and mage, or scout and mage | 2-4% |
| Three players, average of 5 teams | 88% |
| ...with a priest | 100% |
| ...without a priest | 70-91% |

So three players of any kind have a good chance, and two need a priest.
On average about one of a team of three falls. Also tried: 1,080 Hits (two 43%, three 96%).

The group model is simple: she fights one player at a time, the others do
their average damage, and a priest heals whoever is being hit.

## 6. People and quests

### Sanna Seal-Caller (the Hunters' Camp)

- **Description:** An old woman in a sealskin coat sewn with small bone
  fish. Her hands are burned by cold and rope. She keeps looking at the
  two dark snow houses.
- **Room line:** "Sanna Seal-Caller is here, tending the seal-oil fire."
- **Talk:** *"Warm yourself. Sleep here if you need to. Nine of ours are
  gone, and it wasn't the sea that took them."*

**Daily: Break the Raid** (suggested level 43)
- Offer: *"Two raiders wait in the empty camp for anyone who goes back
  for their things. Kill them both."*
- Accept: *"North over the shore ice. They have nets. Watch your feet."*
- Step: kill the 2 Black Keep raiders.
- Hand in: *"Then tonight we can hunt."*
- Reward: 135 experience, 3 silver moons.

**Story: The Taken** (suggested level 46)
- Offer: *"The black ship took nine of us. The drag marks go north. Find
  our people and bring them home."*
- Accept: *"Start at the empty camp. The snow will tell you."*
- Steps:
  1. **The Empty Camp** (a task). Hint: *"Two Black Keep raiders sit by a
     cold fire. Drag marks lead away across the snow. You could fight
     them, sneak past, pray, or read the drag marks."*
     - Fight: kill the two raiders.
     - Sneak: *"You crawl behind the broken snow houses and listen. 'The
       diggings,' one says. 'They don't last long in the diggings.'"*
     - Pray: *"You pray. Snow blows up in a sheet, and the raiders turn
       their backs to it. You look the camp over without being seen."*
     - Read (the drag marks): *"Nine people, roped together. They went
       north to the ice road, then west into the blue caves."*
     - Done: *"(The hunters were taken to the diggings, in the ice caves
       to the north.)"*
  2. **The Slave Diggings** (a task). Hint: *"Two overseers watch the
     hunters dig. A work tally hangs on a post by the pit. You could
     fight them, sneak in, pray, or read the work tally."*
     - Fight: kill the two overseers.
     - Sneak: *"You slide down the dark side of the pit and cut the rope.
       The hunters climb out behind you, one by one, without a sound."*
     - Pray: *"You pray. Every lamp in the pit goes out at once. The
       hunters know the dark better than any sailor."*
     - Read (the work tally): *"The tally says the next shift is due. You
       shout 'Shift's up!' in your best Black Keep voice, and walk the
       hunters out past the overseers."*
     - Done: *"(The hunters are free and on their way home.)"*
  3. **Back to Sanna.**
- Hand in: *Sanna counts them in under her breath. She gets to nine, and
  sits down. Then she takes a carved seal from round her neck and puts it
  round yours. "It was my daughter's. She says you should have it."*
- Reward: 11,700 experience (30% of a level at 46), 21 gold towers, and
  **the seal-caller's charm** (rare charm, item level 45, +4 Will).

### Dov Marrek (the Echo Gallery)

- **Description:** A thin man in a ship's carpenter's apron, with wool
  stuffed in his ears. There's a pale ring on his wrist where a shackle
  used to be.
- **Room line:** "Dov Marrek is here, sitting with his back to the ice
  and his hands over his ears."
- **Talk:** *"Keep your voice down. I was the *Sorrow*'s carpenter. I
  never chose to be. I ran when I saw what they were digging at."*

**Daily: The Overseers** (suggested level 47)
- Offer: *"Two overseers, just east of here. While they stand there, I
  can't get food. Kill them both."*
- Accept: *"They watch the diggers. They don't watch the dark."*
- Step: kill the 2 Black Keep overseers.
- Hand in: *"I got a whole loaf. Here, take something for it."*
- Reward: 75 experience, 1 silver moon and 5 copper bits.

**Story: The Singing** (suggested level 49)
- Offer: *"You hear it too? The captain does. She's followed it since
  summer. Find out what she's after and where she thinks it is. Somebody
  has to know besides her."*
- Accept: *"Start with the stair they're digging out. It's just north of
  here."*
- Steps:
  1. **The Green Stair** (a task). Hint: *"A brass sentinel stands before
     a sealed door. Serpents are carved on every step. You could fight
     it, sneak past, pray, or read the carvings."*
     - Fight: kill the sentinel.
     - Sneak: *"You step only when it ticks. It never turns its head. The
       door has no handle, no lock and no hinge."*
     - Pray: *"You pray. The ticking slows, and stops. For as long as you
       hold your breath, the sentinel is only a statue."*
     - Read (the carvings): *"You can't read Serpent, but every carved
       head faces the same way. North. It's a signpost."*
     - Done: *"(The stair is a marker. It points north, past the
       ship.)"*
  2. **The Black Chapel** (a task). Hint: *"A hexer mutters before a
     black altar. Orders from the Black Keep are nailed to it. You could
     fight him, sneak in, pray, or read the orders."*
     - Fight: kill the hexer.
     - Sneak: *"You wait until his eyes roll back, then lift the orders
       off their nail."*
     - Pray: *"You pray out loud, over him. He stops in the middle of a
       word and can't find it again. He runs out holding his throat."*
     - Read (the orders): *"Half is Abyssal. The rest says: 'Follow the
       song. Mark the place. Touch nothing, and tell no one, until we
       come.'"*
     - Done: *"(The Black Keep knows about the singing. They've told the
       captain to find the place and wait.)"*
  3. **The Captain's Cabin** (a task). Hint: *"Captain Sethra Vane stands
     over a sea chart. You could fight her, sneak in, pray, or read the
     sea chart."*
     - Fight: kill Captain Vane.
     - Sneak: *"You come in through the stern window while she shouts at
       the watch, and leave the same way with the chart under your
       coat."*
     - Pray: *"You pray. The ship groans from end to end. Vane runs on
       deck to see if the hull is going, and leaves the chart."*
     - Read (the sea chart): *"One line, ruled due north from the last
       cairn into the deep ice. There's no name at the end of it, only a
       small empty circle."*
     - Done: *"(You have the chart. Whatever it is lies due north of the
       last cairn, in the deep ice.)"*
  4. **Back to Dov** with the chart.
- Hand in: *Dov looks at the empty circle for a long time. "She doesn't
  know either," he says. "That's worse, isn't it?" He unpicks the hem of
  his apron and takes out a ring. "It was payment. I don't want it."*
- Reward: 12,500 experience (30% of a level at 49), 23 gold towers, and
  **the carpenter's ring** (rare ring, item level 50, +4 Health).

Only the fight in step 3 kills Vane, so only that way can drop the
cutlass.

## 7. Gear, tiers 45 and 50

Made by the approved formulas (`design/gear-draft.md`).

| Tier | Name | Line on each item |
| --- | --- | --- |
| 45 | ice-tempered | Cooled in meltwater from the northern sea. |
| 50 | storm-forged | Forged on the far shore during a winter gale. |

| Tier | Dagger | Sword | Greataxe | Staff | Bow | Arquebus |
| --- | --- | --- | --- | --- | --- | --- |
| 45 | 10-22 | 11-24 | 12-28 | 10-23 | 11-24 | 15-34 |
| 50 | 11-24 | 12-26 | 13-30 | 11-25 | 12-26 | 16-36 |

Whole-set armor at 45 and 50: heavy 49 and 54, medium 37 and 41, light 26
and 29, cloth 12 and 13.

| Tier | An hour of hunting | Sword | Greataxe | Dagger | Staff | Bow | Arquebus | Heavy chest | Medium | Light | Cloth |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 45 | about 8t 7m | 8t 5m | 22t | 3t 5m | 1t | 11t | 87t | 8t 5m | 6t | 4t 5m | 3t |
| 50 | about 9t 1m | 9t | 23t | 3t 5m | 1t | 11t 5m | 91t | 9t | 6t 5m | 4t 5m | 3t |

(t = gold towers, m = silver moons.) The same four city shops sell them,
one of each a day, as for tiers 30 to 40.

**Mastercrafted pieces at 45 and 50 give +4 to a stat** (they give +3 at
35 and 40). Measured, even fight / a monster 3 levels above, average of
the ten builds:

| Gear | Level 45 | Level 50 |
| --- | --- | --- |
| What the tuning assumes | 96 / 64 | 96 / 67 |
| Shop gear only | 74 / 19 | 68 / 20 |
| 6 mastercrafted pieces at +3 | 95 / 59 | 93 / 58 |
| **6 mastercrafted pieces at +4 (drafted)** | 97 / 67 | 95 / 66 |
| 9 mastercrafted pieces at +4 | 99 / 82 | 98 / 81 |

## 8. The level 45 skills, measured

Win % against an even monster / one 3 levels above / one 5 above, buffs
cast first. The goals are about 95 / 65 / under 20.

| Class | Skill | Level 45 without | with | Level 50 without | with |
| --- | --- | --- | --- | --- | --- |
| Scout | Pinning shot, **once a fight** | 88/53/17 | 97/79/41 | 88/54/19 | 97/83/45 |
| Mage | Arcane focus, +15% | 88/44/8 | 99/77/41 | 82/42/7 | 97/78/37 |
| Priest of Ilomadar | Renewal | 96/59/16 | 98/70/29 | 95/67/22 | 98/79/39 |
| Priest of Krakatal | Renewal | 96/63/22 | 99/77/36 | 97/71/29 | 99/83/44 |
| Priest of Praxas | Renewal | 97/58/16 | 99/75/33 | 97/69/24 | 99/83/43 |
| Rogue, not hidden | Deep cut (no effect) | 91/49/13 | | 91/55/16 | |
| Warrior | Challenge (needs friends) | 98/64/24 | | 97/62/24 | |
| Holy warriors | Guard (needs friends) | 93-95 / 44-48 / 9-11 | | 92-94 / 48-55 / 10-12 | |

- **Deep cut**, starting hidden: 96/64 becomes 97/75 at 45 (even / 3
  above), and 96/70 becomes 98/80 at 50.
- **Pinning shot as approved doesn't work.** With no limit, a scout wins
  100% against even monsters and 100% against ones 3 above, because the
  monster never arrives. Twice a fight is still 100/95. So it's drafted
  as once a fight.
- **The solo skills come out stronger than the goals** against tougher
  monsters. That's one skill bought at 45 that has to last until 55.
  Scouts and mages are also the weakest classes against bands and named
  monsters, so I'd leave it.
- **Challenge and Guard, measured after half A was built**, with
  `node sim/group-skills.js`, which plays group fights on the game's own
  code (1,000 fights a line, all level 50). Win % without and with the
  skill, and players down per fight. Kept as approved.

| Team | Grandmother Maw | Three ordinary monsters at level 50 |
| --- | --- | --- |
| **Challenge:** mage + warrior | 1 → 4 | 18 → 75 (1.8 → 0.6 fall) |
| rogue + warrior | 10 → 7 | 38 → 49 |
| priest + warrior | 63 → 67 | 69 → 89 |
| mage + priest + warrior | 96 → 99 | 99 → 100 |
| mage + scout + warrior | 74 → 84 | 99 → 100 |
| rogue + scout + warrior | 62 → 61 | 99 → 99 |
| **Guard:** mage + holy warrior | 1 → 1 | 7 → 13 |
| rogue + holy warrior | 4 → 11 | 24 → 57 |
| priest + holy warrior | 53 → 90 | 54 → 92 |
| mage + priest + holy warrior | 89 → 100 | 95 → 100 |
| mage + scout + holy warrior | 61 → 87 | 97 → 100 |
| rogue + scout + holy warrior | 50 → 85 | 94 → 100 |

  Challenge shines against several foes; a named monster shrugs it off
  half the time. These are the better numbers for Grandmother Maw too:
  three players without a priest win 61-87%, two with a priest 67-90%.

**Price: 18 gold towers** at your trainer, about 2 hours of hunting at 45.
It was 1.5 hours at 35, so it fits the pattern.

## 9. Decisions

1. **Pinning shot: once a fight?** This changes a skill you approved.
   Recommended: yes.
2. **Arcane focus: +15% as approved, or +10%?** At +10% a mage lands on
   the goals (95/68 at 45, 94/68 at 50), but stays weaker than scouts and
   priests. Recommended: keep +15%.
3. **The ship: a new one, the *Sorrow*, or one of the two infamous ones?**
   The World Bible has the *Wrack* and the *Ruin*. Recommended: a new
   ship, which saves those two for something bigger.

## 10. How the fights measure

All with the gear the tuning assumes, ten builds, 1,500 fights a line.

| Fight | Average win | Lowest |
| --- | --- | --- |
| One monster at your level, waits (41-50) | 92-96% | mage 89% (43), rogue 89% (47, 49) |
| One monster at your level, on sight | 90-95% | mage 76% (43), rogue 81% (49) |
| A pair, 7 below the room (43 / 46 / 49) | 86 / 90 / 83% | **scout 50 / 51 / 29%** |
| A band of three, 12 below the room (43 / 46 / 49) | 93 / 93 / 88% | **scout 56 / 52 / 28%** |
| Drowned boatswain, tough 39, at 44 | 76% | mage 27% |
| Tusked ice worm, tough 43, at 48 | 76% | mage 34% |
| Captain Vane, named 45, at 50 | 41% | **mage 1%, scout 7%** |

- **Bands are gentler than in the beast wastes** (pairs 6 below and
  threes 10 below there). With those numbers scouts won 7% at room 49.
- **Scouts and bands** is an older problem: with the same tool a scout
  wins 24% against the Red Jaw's band of three. This region doesn't fix
  it. Scouts can sneak through both stories.
- **Mages and named monsters** is older too (0% against Ghorrak). The
  story has three ways past Vane that aren't a fight.

| Quest | Time | Reward | Against hunting, per hour |
| --- | --- | --- | --- |
| Break the Raid (43) | about 9 min | 135 xp, 30 bits | xp 101%, coins 104% |
| The Overseers (47) | about 8 min | 75 xp, 15 bits | xp 101%, coins 101% |
| The Taken (46) | about 21 min | 11,700 xp, 21t, rare charm | a one-off |
| The Singing (49) | about 42 min | 12,500 xp, 23t, rare ring | a one-off |

**How long 40 to 50 takes:** at the approved 85 kills a level, 850 kills
at 6 to 7 minutes each, so about 90 hours alone. The two stories save
about 5 of those.

## 11. What gets built

- **Half A, the rules:** the level cap to 50; weapon skill +1 every 3
  levels past 40; 85 kills a level; gear tiers 45 and 50 with +4 drops;
  the six level 45 skills at the trainers; "huge" monsters; Challenge and
  Guard measured; tests.
- **Half B, the region:** Halka and the sled; the 25 rooms, 18 monsters
  and four rare items; Sanna and Dov with their four quests; salvage; the
  help "travel" topic, the area map and the "Journeys so far" line;
  tests, the checker, and a browser walk at desktop size.

## 12. Claude's additions (each needs the user's yes)

1. **The people:** Halka Long-Track ("she"), Sanna Seal-Caller ("she"),
   Dov Marrek ("he"), Captain Sethra Vane ("she"), with their
   descriptions and lines. The hold warden is "she", the hexer "he".
2. **The ice hunters** as a small tribe of their own, nine of them taken.
3. **The *Sorrow***, why she came, and her orders from the Black Keep.
4. **The three facts about the deep ice:** it's real, the Black Keep
   wants it, and it lies due north of the last cairn. Also the Serpent
   stair as a signpost, which hints that the Serpents knew of it.
5. **All the rooms, monsters, levels and descriptions**, and what each is
   weak to or resists.
6. **Grandmother Maw**, the "huge" rule (twice the Hits, twice the pay),
   and no quest for her.
7. **Bands** at 7 and 12 levels below the room, gentler than before.
8. **The gear names** (ice-tempered, storm-forged), their prices, and +4
   on mastercrafted pieces.
9. **The four rare items:** Vane's black cutlass, a tooth of the Maw, the
   seal-caller's charm (+4 Will), the carpenter's ring (+4 Health).
10. **Salvage** ("search") in the Frozen Cog and the Cog's Hold, by the
    beast wastes' rules, with gear of item level 40 or 45.
11. **The menhir** on the Black Skerry and **the campsite** at the
    Hunters' Camp.
12. **18 gold towers** for a level 45 skill.
