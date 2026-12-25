# The beast wastes (step 9, last region): draft for approval

Claude's draft, 28 November 2026. **Approved by the user on 28 November
2026 ("Approve, build later")**, with "One between them" for band pay and
"Fix mages first": the weak-mage piece comes first, then this region is
re-measured and built in two halves (rules, then region). **Built on 28
November 2026**, after the mage fix (`design/archive/mage-fix-draft.md`), as
drafted. Small changes while building: the Grey Strand is "the Gray
Strand" (American spelling); "say rope" hauls you up after 6 seconds;
"read" takes "tide marks", "red jaw" and "hide map" as well as single
words; Net-Menders' Street now leads east to the wall instead of
"towards Sea Square". It follows the
user's words and picks (notes, "The beast wastes"): levels 30 to 40; in
by the east wall (lowered on a rope, call up to come back) and through
the rubble at the end of the old mines' Beast Tunnel; small war bands
that attack together; "the second chapter" of the beastmen story; about
25 rooms; Abyssal and low Tennic as flavor only; the Empire to the east;
two new quest givers (a wall-guard sergeant and a shipwreck survivor),
two dailies and two stories; wrecks with salvage, beastmen picking over
them, and a survivor hiding in one. Every name, line and number is a
draft for the user to change. Measured with `node sim/beast-wastes.js`.

Still open from the notes, and drafted here for the user to decide: the
named leader and the demon lord (sections 2 and 6), the monsters and
their numbers (section 5), where the menhir and campsite go (section 3).

**Read section 8 first.** Under today's rules mages lose almost every
fight in this region. That needs a decision before anything is built.

## 1. Getting there

**Down the east wall.** Two new rooms in the lower city:
- Net-Menders' Street gets an exit east to **the Foot of the East Wall**:
  a cobbled yard under the wall, a long ladder up, and a sign.
- "up" climbs to **On the East Wall**, where Sergeant Ilka Dorn and her
  guards keep watch with a winch and a coil of rope.
- "east" on the wall:
  > The guards loop the rope under your arms, mutter about their backs,
  > and lower you down the outside of the wall. The stones scrape past.
  > Your boots touch frozen mud, and the rope jerks away upward.
- You arrive **Below the East Wall**. There is no way up on foot. "say
  rope" (any "say" with the word "rope" in it) gets you pulled back up
  after a few seconds, with a grumble from one of the guards, picked at
  random:
  > "Again? Fine. Grab hold."
  > "All right, all right, we heard you. Hold still."
  > "Sergeant says you owe us a drink for this. Up you come."
  Not during a fight: *"The guards won't lower a rope into a fight."*

**Through the old mines.** At the end of the Breach story in the old
mines the roof came down on the Beast Tunnel. The beastmen have dug a
crawl back through it from the far side:
- The Beast Tunnel's description changes: *"...After a few yards it is
  choked with rubble, but someone has dug a crawl hole through it from
  the far side. Claw marks are fresh on the stones. The air coming
  through smells of blood and smoke."* It gets an exit east.
- **The Clawed Run** (dark, tunnel): a long, low tunnel under the hills,
  nobody in it. "up" comes out at **the Tunnel Mouth** in the broken
  hills (levels 34 and up, so a level-25 player coming through finds
  everything red).

## 2. The beastmen out here

- **The Red Jaw:** the western tribe that hates Iron Torvah. Its mark is
  a jaw painted in red on stones and tent hides. Its members have the
  heads of hyenas, jackals, wolves, goats, rams, bulls and vultures.
- **Vorrhak, the Hunger:** the demon lord the Red Jaw worships. Its
  altars are old Serpent ruins with the carvings chiseled off and mouths
  painted over them. Its hounds are demons, not beastmen.
- **Ghorrak Torvah-Bane:** war-chief of the Red Jaw, a huge wolf-headed
  beastman (the named monster).
- **Their plan (the story's secret):** a war band comes through the
  tunnel into the lower city at midwinter, while other bands attack the
  east wall to draw the guards away.
- **How they talk (flavor only):** they snarl in Abyssal among
  themselves, shout in broken Common at you, and use a few bad words of
  low Tennic, the Imperial language. Some fight and room lines:
  > A hyena-headed skulker giggles something in Abyssal.
  > The bull-headed reaver roars, "Torvah meat! Good meat!"
  > The wolf-headed hunter barks a word of bad Tennic at the other.
- **The Empire to the east:** only seen from the Eastward Lookout (far
  watchfires) and on the old battlefield (rusted Imperial armor). No
  quests about it yet.

## 3. The rooms (a new area file, `areas/beast-wastes.txt`, 25 rooms)

```
                 Frozen Flats --- Black Ice --- Wolf Run --- Mastodon Ground --- Red Jaw Gate --- WAR CAMP --- Chief's Tent
                      |                            |                                  |               |
 Goat Track --- HORNED STONE --- Tunnel Mouth --- Bear Den --- Serpent Steps --- Altar of the Hunger  Eastward Lookout
      |                              |    (up from the Clawed Run)   |
 BELOW THE --- Ditch of Bones ... Twisted Wood --- Thornwood --- Hanging Trees --- Old Battlefield
 EAST WALL                                                             |
      |                                                                |
 Gray Strand --- GULL'S PROMISE --- Tide Flats ------------------- Broken Keel --- Outer Wreck
```

(Exits: Below the East Wall east to the Ditch of Bones and south to the
Gray Strand. The Ditch of Bones east to the Twisted Wood and north to the
Goat Track. Thornwood north to the Tunnel Mouth. The Hanging Trees south
to the Broken Keel and east to the Old Battlefield. The Old Battlefield
north to the Serpent Steps. The Goat Track north to the Frozen Flats.
The Bear Den north to the Wolf Run. The Altar north to the Red Jaw Gate.
The War Camp north to the Eastward Lookout.)

**The twisted forest (levels 30-32)**

| Room | What it is | Who's there |
| --- | --- | --- |
| Below the East Wall | Frozen mud at the foot of the city wall; the rope hangs far above. Nothing comes this close to the guards' crossbows. | nobody |
| The Ditch of Bones | An old siege ditch along the wall, half full of snow and old bones. | nobody |
| The Twisted Wood | Black trees bent and knotted as if wrung by giant hands. | a goat-headed stalker |
| The Thornwood | Thorn thickets taller than a man, with tunnels through them at boar height. | a thorn-backed boar |
| The Hanging Trees | Bodies and bones hang from the branches: the Red Jaw's trophies, facing the city. | a war band: 2 hyena-headed skulkers |
| The Old Battlefield | A wide field of frozen mud, rusted Imperial armor and the bones of a beastman army that went east and didn't come back. | nobody |

**The shipwreck shore (levels 31-34)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Gray Strand | A grey beach below the wall; a smashed longboat lies keel up. Can be searched. | nobody |
| The Gull's Promise (campsite) | The front half of a trading ship, driven high up the beach. Mate Pavel Rusk has made a hideout in the hold, with a fire in an iron pot. | Mate Pavel Rusk |
| The Tide Flats | Wet sand and rock pools; the tide comes in fast here. | a great shore crab |
| The Broken Keel | A ship's keel and ribs on the rocks, picked clean. Can be searched. | a war band: 2 jackal-headed wreckers |
| The Outer Wreck | The stern half of the Gull's Promise, out on the rocks, reached at low water. Can be searched. | a war band: 3 beastman wreckers |

Rusk on the tides: *"The current runs in a circle round the whole Middle
Sea. Everything that's lost out there ends up on this shore sooner or
later. Us too."*

**The broken hills (levels 33-35)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Goat Track | A narrow track up through split rock. | a ram-headed brute (tough) |
| The Horned Stone (menhir) | A standing stone with two great horns of rock; beasts and beastmen alike keep away from it. | nobody, ever |
| The Tunnel Mouth | A hollow in the rocks where the clawed tunnel comes out; bones piled at the mouth, a red jaw painted above it. | a vulture-headed lookout |
| The Bear Den | A cave under an overhang, the snow trampled flat. | a hill bear |
| The Serpent Steps | Broad stone steps of a Serpent ruin climbing out of the hills. | a beastman shaman |

**The frozen badlands (levels 35-37)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Frozen Flats | Flat white land, cracked like old paint, under a huge sky. | nobody |
| The Black Ice | A frozen lake of black ice, with dark shapes under the surface. | a bull-headed reaver |
| The Wolf Run | A trail of paw prints and bootprints running east. | a war band: 2 wolf-headed hunters |
| The Mastodon Ground | Churned snow and broken trees where a mastodon feeds. | an enraged mastodon |

**The ruins and the war camp (levels 38-40)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Altar of the Hunger | A Serpent altar with its carvings chiseled away and mouths painted over them. | a hound of the Hunger |
| The Red Jaw Gate | A gate of tusks and timber in a wall of piled stones, with red jaws painted on it. | a war band: 2 Red Jaw sentries |
| The War Camp | Hide tents, cook fires, bones, and the noise of hundreds. | a war band: 3 Red Jaw warriors |
| The Chief's Tent | The biggest tent, hung with skulls. | Ghorrak Torvah-Bane (named) |
| The Eastward Lookout | A rock above the camp. Far to the east, on clear nights, the watchfires of the Empire. | nobody |

The Gull's Promise (campsite) and the Horned Stone (menhir) are five
rooms apart. Nothing that attacks on sight is in, or next to, the
campsite or the arrival.

## 4. War bands (new)

The user picked "Small war bands": two or three beastmen who attack on
sight together and help each other. The game already lets up to three
monsters attack you at once; this adds the rest.

- **Spawn line:** `spawn: hanging-trees x2 band 32`: two monsters in one
  band, built for a level-32 room.
- **They help each other:** if you attack one member (from hiding, say),
  the others join the fight at once. They come back together: nothing
  refills while one member is alive (like the western road's pairs).
- **Their level:** members are lower than a lone monster of the room's
  level, so the whole band is about as dangerous as one lone monster.
  Measured (section 7): a pair 6 levels below the room, a band of three
  10 levels below.
- **Danger color and experience (a rules change; needs the user's
  yes):** today each monster's color and experience come from its own
  level, so band members would show **gray** and pay a twentieth, though
  the band is a real fight. Drafted: each member shows the room's danger
  color, "consider" says *"One of a war band of three."*, and the band
  together pays the experience and coins of one monster of the room's
  level, shared out between the members. Measured: that pays 98-103% of
  hunting lone monsters for pairs and bands of three.

## 5. The monsters (17, all by the existing level-and-kind rules)

| Monster | Level | Kind | Habits | Where | Drops | Weak / resists |
| --- | --- | --- | --- | --- | --- | --- |
| a goat-headed stalker | 30 | ordinary | waits | Twisted Wood | coins | weak fire |
| a thorn-backed boar | 31 | ordinary, animal | waits | Thornwood | | |
| a hyena-headed skulker | 26 | ordinary | **attacks on sight**, band of 2 (room 32) | Hanging Trees | coins | weak fire |
| a great shore crab | 33 | ordinary, animal | waits | Tide Flats | | resists frost |
| a jackal-headed wrecker | 27 | ordinary | **attacks on sight**, band of 2 (room 33) | Broken Keel | coins | weak fire |
| a beastman wrecker | 24 | ordinary | **attacks on sight**, band of 3 (room 34) | Outer Wreck | coins | weak fire |
| a ram-headed brute | 29 | **tough** | waits | Goat Track | coins | weak fire |
| a vulture-headed lookout | 34 | ordinary | **attacks on sight**, fast, hunts | Tunnel Mouth | coins | weak fire |
| a hill bear | 35 | ordinary, animal | **attacks on sight** | Bear Den | | |
| a beastman shaman | 38 | ordinary | **attacks on sight** | Serpent Steps | coins | weak fire |
| a bull-headed reaver | 36 | ordinary | **attacks on sight** | Black Ice | coins | weak fire |
| a wolf-headed hunter | 31 | ordinary | **attacks on sight**, fast, hunts, band of 2 (room 37) | Wolf Run | coins | weak fire |
| an enraged mastodon | 37 | ordinary, animal | waits | Mastodon Ground | | resists frost |
| a hound of the Hunger | 39 | ordinary (a demon) | **attacks on sight**, fast, hunts | Altar of the Hunger | | resists fire |
| a Red Jaw sentry | 32 | ordinary | **attacks on sight**, band of 2 (room 38) | Red Jaw Gate | coins | weak fire |
| a Red Jaw warrior | 29 | ordinary | **attacks on sight**, band of 3 (room 39) | War Camp | coins | weak fire |
| Ghorrak Torvah-Bane | 38 | **named** | waits | Chief's Tent | coins; **Ghorrak's bone-toothed axe** 50% | weak fire |

Ghorrak comes back an hour after he dies. **Ghorrak's bone-toothed axe**
is a rare axe, item level 40, with fire. Mastercrafted drops apply as
usual. Beastmen fight with weapons (so their critical misses drop
weapons); animals and the hound use teeth and claws.

Draft descriptions (each monster needs one; "look", "examine" and
"consider" show it):
- **goat-headed stalker:** A lean beastman with a goat's head and long
  yellow eyes, moving from tree to tree with a stolen spear.
- **thorn-backed boar:** A huge boar whose bristles have grown into
  thorns, scraping the bark off the trees as it pushes through.
- **hyena-headed skulker:** A hunched beastman with a hyena's spotted
  head, giggling to itself, a rusty knife in each hand.
- **great shore crab:** A crab as wide as a cart, its shell crusted with
  barnacles and ice.
- **jackal-headed wrecker:** A thin beastman with a jackal's head,
  dragging a sack of salvage and a boat hook.
- **beastman wrecker:** A beastman with a dog's head and a sailor's coat
  torn at the seams, prying at the hull with an iron bar.
- **ram-headed brute:** A hulking beastman with a ram's curled horns and
  a club made from a ship's capstan bar.
- **vulture-headed lookout:** A bony beastman with a vulture's bald head,
  crouched on the rocks with a crossbow of Imperial make.
- **hill bear:** A brown bear with a scarred muzzle, bigger than the
  tundra's bears and far less patient.
- **beastman shaman:** A beastman with a goat's skull worn over its own
  head, hung with bone charms, its hands painted red to the elbow.
- **bull-headed reaver:** A huge bull-headed beastman in pieces of
  stolen armor, swinging a great hooked blade.
- **wolf-headed hunter:** A rangy beastman with a grey wolf's head and a
  hunting spear, sniffing the wind.
- **enraged mastodon:** A shaggy mastodon with one tusk broken short,
  stamping and trumpeting at anything that moves.
- **hound of the Hunger:** A hound of black, wet-looking flesh with too
  many teeth and no eyes. Steam rises off it in the cold.
- **Red Jaw sentry:** A beastman with a boar's head, a red jaw painted
  on its shield, watching the gate.
- **Red Jaw warrior:** A beastman with a dog's head, a red jaw painted
  across its muzzle, sharpening an axe by a cook fire.
- **Ghorrak Torvah-Bane:** A wolf-headed beastman a head taller than
  any other, his grey fur braided with Iron Torvah coins. He wears a
  city guard's breastplate, dented and painted red.

## 6. People and quests

### Sergeant Ilka Dorn (On the East Wall)

- **Description:** A broad, weathered woman in a guard's mail coat with
  the city's iron tower on the chest, a crossbow propped beside her.
  Names are chalked on the parapet behind her, and some are crossed out.
- **Room line:** "Sergeant Ilka Dorn is here, watching the wastes."
- **Talk:** *"Want to go over? We lower you on the rope. To come back,
  say 'rope' from the bottom and we'll haul you up. Don't make us wait
  in the cold."*

**Daily: Clear the Wall Foot** (suggested level 32)
- Offer: *"Two hyena-heads at the hanging trees pick off anyone we lower.
  Kill them both."*
- Accept: *"East through the twisted wood. They giggle before they
  jump."*
- Step: kill the 2 hyena-headed skulkers.
- Hand in: *"Good. That'll keep them off the wall for a day."*
- Reward: 220 experience, 5 silver moons.

**Story: The Red Jaw** (suggested level 39; the second chapter)
- Offer: *"Bogdan's lot brought the roof down on that tunnel under the
  mines. Now the beastmen are digging again from the other side. Find
  where it comes out, find out who dug it and what they pray to, and
  stop whatever they're planning."*
- Accept: *"The tunnel should come out in the hills to the north-east.
  Go carefully."*
- Steps:
  1. **The Tunnel Mouth** (a task). Hint: *"The clawed tunnel comes out
     in a hollow among broken rocks. Bones are piled at the mouth, and a
     red jaw is painted on a stone above it. A vulture-headed lookout
     watches from the rocks."*
     - Fight: kill the lookout.
     - Sneak: *"You keep below the rocks while the lookout watches the
       tunnel, and get close enough to see the painted mark."*
     - Pray: *"You pray, and a gust of wind drives grit into the
       lookout's eyes. It shrieks and flaps off, and you study the mark
       in peace."*
     - Read (the red jaw): *"It is a tribe's mark: the Red Jaw. Tally
       cuts beside it count the days of digging, and an arrow points east
       to the ruins."*
     - Done: *"(The Red Jaw dug the tunnel. Their signs point east, to the
       Serpent ruins.)"*
  2. **The Altar of the Hunger** (a task). Hint: *"A Serpent altar, its
     carvings chiseled away and mouths painted over them. A hound of the
     Hunger lies across the steps. Words are scratched into the altar in
     Abyssal and bad Tennic."*
     - Fight: kill the hound.
     - Sneak: *"The hound is eyeless; you move with the wind and it never
       smells you. You copy the words scratched in the altar."*
     - Pray: *"You pray aloud. The hound shudders, steaming, and sinks
       into the stones until it is gone."*
     - Read (the words): *"Most of it is Abyssal, but the Tennic is
       plain enough: 'Vorrhak, the Hunger. At the long night, under the
       wall and over it.'"*
     - Done: *"(The Red Jaw serve Vorrhak, the Hunger. Something happens
       at midwinter, under the wall and over it. Their war camp is north
       of here.)"*
  3. **The Chief's Tent** (a task). Hint: *"Ghorrak Torvah-Bane sits on a
     pile of hides by a map scratched on a hide: the city, the east wall
     and the tunnel. A brazier burns beside the map."*
     - Fight: kill Ghorrak.
     - Sneak: *"While Ghorrak shouts at his captains, you slip the hide map
       off its pegs and into the brazier. It is ash before anyone
       looks."*
     - Pray: *"You pray. The brazier flares up white, and the map catches.
       The beastmen howl that Vorrhak has turned his face from them."*
     - Read (the map): *"You read the plan: at midwinter one war band
       through the tunnel into the lower city, the rest at the east wall
       to draw the guards. You tear the map from its pegs and run."*
     - Done: *"(You know the Red Jaw's plan, and they've lost their
       map.)"*
  4. **Back to Sergeant Dorn.**
- Hand in: *Dorn listens without a word, then rubs out a name on the
  parapet and chalks in "Vorrhak". "So now we know who. I'll tell the
  captain of the wall. They'll come again, but not at midwinter."* Dorn
  gives you a heavy wool cloak with the city's tower on it. *"Wall
  guard's cloak. You've earned it."*
- Reward: 9,700 experience (30% of a level at 39), 19 gold towers, and
  **the wall guard's cloak** (rare cloak, item level 40, +3 Strength).

(Only the fight in step 3 kills Ghorrak, so the axe only drops then; the
other ways finish the quest without it.)

### Mate Pavel Rusk (the Gull's Promise)

- **Description:** A thin, sunburned sailor in a salt-stained coat, one
  arm in a sling made of sailcloth. He keeps a boat hook across his
  knees and watches the beach through a crack in the hull.
- **Room line:** "Mate Pavel Rusk is here, watching the beach through a
  crack in the hull."
- **Talk:** *"The tide threw us up here three weeks ago. I'm the last.
  The rest went into the hills, or into the beastmen. If you're going
  along the shore, I've work for you."*

**Daily: Wreckers** (suggested level 33)
- Offer: *"Two jackal-heads strip the old keel every day, and they come
  here after. Kill them both."*
- Accept: *"East along the shore, past the rock pools."*
- Step: kill the 2 jackal-headed wreckers.
- Hand in: *"That's another quiet night. Thank you."*
- Reward: 100 experience, 2 silver moons and 5 copper bits.

**Story: The Captain's Chest** (suggested level 34)
- Offer: *"The stern of the Gull's Promise broke off on the rocks. The
  captain's chest is still in it, with the ship's papers and the crew's
  pay. Three wreckers are prying at it now. Get it back before they
  do."*
- Accept: *"Go at low water. The rocks are under the sea at high
  tide."*
- Steps:
  1. **The Outer Wreck** (a task). Hint: *"Three beastman wreckers pry at
     the stern with iron bars. The captain's chest is wedged under a
     beam. Tide marks are painted on the hull."*
     - Fight: kill the three wreckers.
     - Sneak: *"You wade round the far side of the rocks, waist deep in
       freezing water, and drag the chest out while they argue over a
       barrel."*
     - Pray: *"You pray to the sea. A wave breaks over the rocks, and the
       wreckers scramble ashore cursing in Abyssal. The chest is
       yours."*
     - Read (the tide marks): *"The marks say the tide is turning. You
       wait on the rocks until the sea rises round the wreckers and they
       run for the shore, then lift the chest out."*
     - Done: *"(You have the captain's chest.)"*
  2. **Back to Rusk** with the chest.
- Hand in: *Rusk opens the chest with one hand and sits looking at the
  papers a long time. "She'd want the pay to go to the families. I'll
  see it does, if I ever get home."* Rusk gives you a heavy silver ring.
  *"The captain's. She'd want it used."*
- Reward: 7,450 experience (30% of a level at 34), 17 gold towers, and
  **the captain's ring** (rare ring, item level 35, +3 Dexterity).

## 7. The numbers (`node sim/beast-wastes.js`, 600 fights per class and line)

"On sight" fights start close, with no buffs cast; "waits" fights start
far, buffs cast. Ten builds (all classes, each god).

**Lone monsters (tuned gear)**

| Fight | Average win | Lowest | Lowest that isn't a mage |
| --- | --- | --- | --- |
| goat-headed stalker (30), waits | 90% | priest of Krakatal 78% | the same |
| thorn-backed boar (31), waits | 87% | priest of Krakatal 77% | the same |
| great shore crab (33), waits | 85% | mage 69% | priest of Ilomadar 74% |
| vulture-headed lookout (34), on sight | 77% | **mage 14%** | priest of Krakatal 74% |
| hill bear (35), on sight | 82% | **mage 5%** | priest of Krakatal 85% |
| bull-headed reaver (36), on sight | 83% | **mage 3%** | priest of Krakatal 86% |
| enraged mastodon (37), waits | 84% | mage 30% | holy warrior of Krakatal 83% |
| beastman shaman (38), on sight | 82% | **mage 4%** | priest of Krakatal 86% |
| hound of the Hunger (39), on sight | 78% | **mage 2%** | priest of Krakatal 80% |
| ram-headed brute, tough (29), at 34 | 70% | mage 1% | priest of Krakatal 50% |

Brute tried and not used: at 30 (53%) and 28 (76%). At 29 it is close to
the mines' brute (63%) and the tribe lands' mammoth (65%).

**War bands, on sight (tuned gear; well-geared in brackets)**

| Room | One at the room's level | A pair, 6 below | Three, 8 below | Three, 10 below |
| --- | --- | --- | --- | --- |
| 32 | 81% (87%) | 75% (83%) | 57% (74%) | 83% (88%) |
| 36 | 82% (90%) | 81% (90%) | 67% (87%) | 86% (90%) |
| 40 | 86% (90%) | 86% (89%) | 78% (86%) | 88% (90%) |

Drafted: pairs 6 below, threes 10 below. In every band line **mages win
0-6%** (the 90% averages are nine builds near 100% and the mage near 0).
Also tried: three at the room's level minus 2, 4 or 6 (1-53%), and "weak"
monsters in place of lower levels (no better: three blows a round is
what kills you, not their Hits).

**Experience from bands (tuned gear), against hunting lone monsters**

| Band | Today's rule | Each pays as the room | One between them (drafted) |
| --- | --- | --- | --- |
| a pair (rooms 32, 36, 40) | 8-9% | 196-206% | 98-103% |
| three, 10 below | 10-11% | 303-307% | 101-102% |

**Ghorrak Torvah-Bane, waits, a level-40 player**

| Level | Well-geared | Tuned | Lowest that isn't a mage (geared) |
| --- | --- | --- | --- |
| 34 | 80% | 63% | 70% |
| 36 | 61% | 37% | 41% |
| 37 | 52% | 29% | 25% |
| **38 (drafted)** | **38%** | 20% | 12% |

At 38 he matches "about 4 in 10" for the named monsters so far (the
tribe lands' warlord, 42%). Mages: 0% at every level. Ghorrak with two
guards beside him came to 22%, so he is alone in his tent.

**Quests**

| Quest | Time | Reward | Against hunting, per hour |
| --- | --- | --- | --- |
| Clear the Wall Foot (32) | about 10 min | 220 xp, 50 bits | xp 99%, coins 104% |
| Wreckers (33) | about 8 min | 100 xp, 25 bits | xp 98%, coins 104% |
| The Captain's Chest (34) | about 10 min | 7,450 xp, 17t, rare ring | xp 1400% (a one-off) |
| The Red Jaw (39) | about 41 min | 9,700 xp, 19t, rare cloak | xp 520% (a one-off) |

(The first draft's dailies, 300 xp and 150 bits each, came to 108% and
125% of hunting. Lowered.)

## 8. The mage problem (needs a decision first)

The numbers above say it plainly: a mage at levels 34-40 wins 2-14% of
fights against a lone monster that attacks on sight, and 0-6% against
any war band, even well geared. Half this region attacks on sight, so as
drafted the beast wastes are closed to mages. (Without mages, the lowest
build is usually the priest of Krakatal, at 74-86% on lone monsters.)

This is the "weak mage" piece the user already lined up as next ("Build
mix, look at mages next"). Claude's suggestion: do that piece first, in
the simulator (for example a longer-lasting Mage Armour, or Mage Armour
that can be kept up before you walk in), then re-measure this region.
Nothing about the region would need to change.

## 9. What gets built

- **Half A, the rules:** war bands (`band` on a spawn line: they help
  each other and refill together; members show the room's danger color
  and share one room-level monster's experience and coins); "say rope"
  to be hauled up the east wall; "search" in wreck rooms; tests.
- **Half B, the region:** the two city rooms and Sergeant Dorn; the
  Beast Tunnel's new crawl hole and the Clawed Run; the area file (25
  rooms, 17 monsters, the axe, the ring, the cloak); Dorn and Rusk as
  quest people with descriptions and talk; the four quests; the help
  "travel" topic and the "Journeys so far" line; tests, the checker, the
  monster reference, and a browser walk at desktop size.

## 10. Claude's additions (each needs the user's yes)

1. **The Red Jaw**, **Vorrhak, the Hunger** and **Ghorrak Torvah-Bane**
   (wolf-headed; Claude chose "he"), and the plan (midwinter, under the
   wall and over it).
2. **The east wall rooms:** the Foot of the East Wall off Net-Menders'
   Street, "up" to On the East Wall, "east" to be lowered; "say rope" to
   come back, a few seconds' wait, a random grumble, not during a fight.
3. **The Beast Tunnel:** the beastmen dug a crawl through the rubble from
   the far side; the Clawed Run comes up at the Tunnel Mouth.
4. **Sergeant Ilka Dorn** (human, "she") and **Mate Pavel Rusk** (human,
   "he"), their descriptions, talk and room lines.
5. **War band numbers:** pairs 6 levels below the room, threes 10 below;
   members show the room's color and share one room-level monster's
   experience and coins (a rules change).
6. **Salvage:** "search" in the Gray Strand, the Broken Keel and the
   Outer Wreck, only with no monster in the room, once an hour per
   character per wreck: coins worth one room-level monster, and one time
   in five a common gear-list piece at item level 30 or 35.
7. **The monsters, levels and descriptions** in section 5, with the
   animal heads from the user's words (hyena, jackal, wolf, goat, ram,
   bull, vulture, boar, dog); beastmen weak to fire, as in the mines;
   the hound of the Hunger a demon that resists fire.
8. **Ghorrak at level 38 (named)**, alone in his tent, back an hour
   after he dies, with Ghorrak's bone-toothed axe (rare, item level 40,
   fire) half the time.
9. **The menhir (the Horned Stone) and campsite (the Gull's Promise)**,
   five rooms apart.
10. **The story rewards:** the captain's ring (+3 Dexterity, item level
    35) and the wall guard's cloak (+3 Strength, item level 40), rare.
11. **The Empire** only as scenery: far watchfires from the Eastward
    Lookout and rusted Imperial armor on the Old Battlefield.
12. **Built in two halves:** the rules first, then the region, and only
    after the mage decision.
