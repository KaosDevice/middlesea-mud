# The old mines (step 9, second region): draft for approval

Claude's draft, 26 November 2026. **Approved by the user on 26 November
2026 ("Approve, build it")**, to be built in two halves (darkness and
lights, then the mines). It
follows the user's picks (notes, "The old mines"): levels 15 to 25 in
three depths; entered from an adit at the top of Gate Lane; darkness
matters everywhere (a light needed; the grey zone's fog made dim);
lanterns carried and never running out, torches burning out; the first
chapter of the beastmen story with a named war-leader at the breach;
quests from Bogdan Mardelve and a blast engineer (two dailies, two
stories); nothing attacks on sight up top, single hunters in the
galleries, beastmen on sight in the deep, one at a time. Every name, line
and number is a draft for the user to change. Measured with
`node sim/old-mines.js`.

## 1. Darkness and lights (a new rule, for every dark room)

- **In a dark room without a light**, unless you're a dwarf (Darksight):
  - "look" shows only: *"It is pitch dark. You can feel your way: exits
    north, down."* No description, no items, no people.
  - Monsters are only heard: *"Something moves in the dark."* You can
    still attack by name.
  - You can't "read" or "examine".
  - In a fight you're at **-20% to hit** (measured below: about 14 to 19
    points of win rate).
- **Lights:** carrying a light is enough (no slot, no hand).
  - **A lantern** (Ivas' Goods, 1 gold tower) never runs out.
  - **A torch** (Ivas' Goods, 5 copper bits) burns for 30 minutes of
    time spent in dark rooms, then gutters out.
- **Dwarves** see in the dark (their Darksight trait, which does nothing
  today).
- **Elsewhere:** the grey zone's "In the Fog" becomes dim (new players
  have no light). Harg's vault and the tundra's Sunken Hall stay dark,
  so reading the runes or the rite needs a light; their hints will say
  so.

## 2. The rooms (a new area file, `areas/old-mines.txt`, 20 rooms)

Gate Lane gets an exit north to the adit.

**Upper workings (levels 15-18)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Old Adit (dim) | A tunnel mouth cut into the rock at the top of Gate Lane, a guild barrier, a lamp on a hook. | Bogdan Mardelve, Engineer Radka Icebreak, guild guards |
| The Upper Gallery | A wide, timbered gallery, the first stretch of the old workings. | a giant tunnel rat |
| The Rat Warrens | Side passages gnawed and nested in. | 3 giant tunnel rats |
| The Ore Chute | A steep chute where ore once rattled down; grubs in the walls. | 2 rock grubs |
| The Timbered Drift | A long drift held up by old timbers, some sagging. | 2 cave crawlers |
| The Miners' Rest (campsite, lamp-lit) | A side chamber with a cold stove, benches and a guild lamp still burning. | nobody |
| The Shaft Head | A winding wheel over a black shaft; a ladder goes down. | nobody |

**Middle galleries (levels 18-22)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Shaft Foot | The bottom of the ladder; dripping water. | nobody |
| The Long Gallery | A long gallery where something pale hunts. | a gallery stalker (attacks on sight) |
| The Fungus Gallery | Old mushroom beds, run wild and glowing faintly. | 2 fungus shamblers |
| The Flooded Gallery | Black water to the knee and rising; an old sluice gate. | a blind eel |
| The Pump Room | An old steam pump, cold and silent. | nobody |
| The Collapsed Gallery | Fallen roof, a narrow way through. | a deep crawler (attacks on sight) |
| The Deep Stone (menhir) | A natural cavern round a standing stone older than the mine; nothing lives here. | nobody, ever |

**Deep workings (levels 23-25)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Deep Landing | Stairs end at a landing; old guild warning signs. | nobody |
| The Old Face | An abandoned rock face, picks still in the stone. | a beastman raider (attacks on sight) |
| The Claw Gallery | A gallery scored with claw marks and tally-cuts. | a beastman scout (attacks on sight) |
| The Sump | A pit of standing water; something big wallows. | a beastman brute (tough) |
| The Breach | Where a rough tunnel breaks into the workings from the east. | the beastman war-leader (named) |
| The Beast Tunnel | A raw tunnel running east into the dark, choked with rubble after a few yards. | nobody (a way to the beast wastes, later) |

The Miners' Rest (campsite) is in the upper workings; the Deep Stone
(menhir) in the middle galleries, well apart.

## 3. The monsters (11, all by the existing level-and-kind rules)

| Monster | Level | Kind | Habits | Where | Weak / resists |
| --- | --- | --- | --- | --- | --- |
| a giant tunnel rat | 15 | ordinary, animal | waits | Rat Warrens x3, Upper Gallery | |
| a rock grub | 16 | ordinary, animal | waits | Ore Chute x2 | |
| a cave crawler | 17 | ordinary, animal | waits | Timbered Drift x2 | |
| a gallery stalker | 18 | ordinary, animal | **attacks on sight**, fast, hunts | Long Gallery | |
| a fungus shambler | 20 | ordinary | waits | Fungus Gallery x2 | weak fire |
| a blind eel | 21 | ordinary, animal | waits | Flooded Gallery | resists lightning |
| a deep crawler | 22 | ordinary, animal | **attacks on sight** | Collapsed Gallery | |
| a beastman scout | 23 | ordinary | **attacks on sight**, fast, hunts | Claw Gallery | weak fire |
| a beastman raider | 24 | ordinary | **attacks on sight** | Old Face | weak fire |
| a beastman brute | 20 | **tough** | waits | The Sump | weak fire |
| the beastman war-leader | 21 | **named** | waits | The Breach | weak fire |

Beastmen carry coins; the critters don't. The war-leader comes back an
hour after it dies and drops **the war-leader's cleaver** half the time
(rare hand axe, item level 25, fire). Mastercrafted drops apply as usual.

## 4. Quests

### Bogdan Mardelve (at the Old Adit)

**Daily: Clear the Warrens** (suggested level 16)
- Offer: *"Rats the size of dogs in the upper warrens, gnawing the props.
  Four fewer and the timbers might last the winter."*
- Accept: *"Take a light. Down the gallery, off to the side."*
- Step: kill 4 giant tunnel rats.
- Hand in: *"Good. The props'll thank you, even if they can't say so."*
- Reward: 200 experience, 1 gold tower 5 moons.

**Story: The Noises Below** (suggested level 24)
- Offer: *"Something's digging, down in the deep workings we closed forty
  years ago. Not ours. The guild won't send miners down until we know what
  it is. Go down, find it, and stop it."*
- Accept: *"Take a light. Take two."*
- Steps:
  1. **The Claw Gallery** (a task). Hint: *"Claw marks score the walls,
     cut over with rows of tally-marks, all leading east. A beastman scout
     prowls the gallery."*
     - Fight: kill the beastman scout.
     - Sneak: *"You keep to the shadows and follow fresh tracks east, to
       where the old face gives way to raw new tunnel."*
     - Pray: *"You pray to Grond and Krakatal both. The tally-marks seem
       to point, all of them, the same way: east."*
     - Read (the marks): *"They're beastman tally-cuts, counting days of
       digging. Hundreds of them. The newest point east, to the breach."*
     - Done: *"(They came from the east, towards the breach.)"*
  2. **Hold the breach** (a task at the Breach). Hint: *"A rough tunnel
     breaks into the workings from the east. The beastman war-leader
     stands in it, roaring orders down into the dark. An old survey map
     is nailed to a prop."*
     - Fight: kill the war-leader.
     - Sneak: *"While the war-leader roars down the tunnel, you wedge
       Bogdan's blasting charge into the roof and light it. You're round
       the corner when the roof comes down."*
     - Pray: *"You pray, and fire fills the tunnel mouth from wall to wall.
       The beastmen fall back into the dark, and the old roof, cracked by
       the heat, comes down after them."*
     - Read (the map): *"The survey map shows the roof here was never
       shored. You knock out the last old prop and run. The roof comes
       down behind you."*
     - Done: *"(The breach is closed. For now.)"*
- Hand in: *"Beastmen. Under the city." Bogdan is quiet a long while.
  "The guild needs to hear this, and the king. You've done the mountain a
  service."*
- Reward: 3,800 experience (30% of a level at 24), 12 gold towers, and
  **Bogdan's foreman's ring** (rare ring, item level 24, +3 Strength).

### Engineer Radka Icebreak (blast engineers' guild, at the Old Adit)

**Daily: Old Charges** (suggested level 19)
- Offer: *"There are old blasting charges left in the middle galleries
  from before my time. They sweat as they age, and then they go off on
  their own. Bring me three, and carry them gently."*
- Accept: *"Gently. I mean it."*
- Step: bring 3 old blasting charges (lying in the Long Gallery, the
  Fungus Gallery and the Collapsed Gallery; they turn up again after a
  while).
- Hand in: *"Three fewer surprises. Here."*
- Reward: 350 experience, 1 gold tower 5 moons.

**Story: The Drowned Gallery** (suggested level 20)
- Offer: *"The old pump in the middle galleries has stopped, and the
  flooded gallery is rising. Another week and it'll be into the fungus
  beds the harvesters still use. Find out why the pump's dead, and get it
  going."*
- Accept: *"The sluice first, then the pump. And take a light."*
- Steps:
  1. **The sluice** (a task at the Flooded Gallery). Hint: *"The old
     sluice gate is jammed open, and the water pours through. Something
     long and pale coils in the outflow. A brass plaque is fixed beside
     the gate."*
     - Fight: kill the blind eel.
     - Sneak: *"You wait until the eel turns away, slip into the water
       and haul the gate shut."*
     - Pray: *"You pray, and the water stills long enough for you to
       heave the gate shut."*
     - Read (the plaque): *"The plaque says the gate's crank turns
       backwards. You turn it backwards, and the gate swings shut."*
     - Done: *"(The sluice is shut.)"*
  2. **The pump** (a task in the Pump Room). Hint: *"The old steam pump
     is cold. Notes are chalked on the wall beside the firebox."*
     - Read (the notes): *"Prime it first, then light it. You prime it,
       light it, and it shudders into life."*
     - Pray: *"You pray to Krakatal and touch a match to the firebox. The
       fire takes at once, and the pump begins to thump."*
     - Talk (say anything): *"You do what Radka told you: you swear at it
       the way the old engineers did, and kick it twice. It starts."*
     - Done: *"(The pump is working again.)"*
- Hand in: *"You got it going? Then the beds are safe, and so are the
  harvesters." Radka hands you a pair of gloves. "Proper engineer's
  gloves. Steady hands."*
- Reward: 2,700 experience (30% of a level at 20), 9 gold towers, and
  **the engineer's gloves** (rare cloth gloves, item level 20, +3
  Dexterity).

## 5. The numbers (`node sim/old-mines.js`)

| Fight | Average win | Lowest |
| --- | --- | --- |
| giant tunnel rat (15), at 15 | 91% | rogue 78% |
| the same, in the dark | 76% | rogue 57% |
| rock grub (16), at 16 | 92% | mage 78% |
| cave crawler (17), at 17 | 87% | mage 65% |
| gallery stalker (18), at 18 | 85% | mage 70% |
| the same, in the dark | 69% | rogue 46% |
| fungus shambler (20), at 20 | 95% | mage 90% |
| blind eel (21), at 21 | 92% | mage 86% |
| deep crawler (22), at 22 | 91% | mage 78% |
| beastman scout (23), at 23 | 85% | mage 71% |
| beastman raider (24), at 24 | 85% | mage 68% |
| the same, in the dark | 71% | holy warrior 54% |
| beastman brute, tough (20), at 24 | 63% | mage 0% |
| war-leader, named (21), a well-geared 25 | 46% | mage 0% |
| war-leader, named (21), a 25 in tuned gear | 23% | mage 0% |
| war-leader, named (24), a well-geared 25 | 9% | mage 0% |

(A gallery stalker at 19 was 76%, sitting just before the weapon step at
20; moved to 18. Groups still can't be simulated.)

| Quest | Time | Reward | Against hunting, per hour |
| --- | --- | --- | --- |
| Clear the Warrens (16) | about 21 min | 200 xp, 1t 5m | xp 100%, coins 93% |
| Old Charges (19) | about 19 min | 350 xp, 1t 5m | xp 106%, coins 112% |
| The Drowned Gallery (20) | about 14 min | 2,700 xp, 9t, rare gloves | xp 472% (a one-off) |
| The Noises Below (24) | about 32 min | 3,800 xp, 12t, rare ring | xp 319% (a one-off) |

(The first draft's dailies, 600 and 900 xp, came to 149% and 182% of
hunting: the adit is close to the city. Lowered.)

## 6. What gets built

- **Darkness:** the rule in section 1 for every dark room; lantern and
  torch items ("light: lantern" / "light: torch" in the area files); Ivas
  sells them; the fog made dim; the two old stories' hints mention lights.
- The area file, the new items (old blasting charge, the war-leader's
  cleaver, Bogdan's ring, the engineer's gloves), Bogdan and Radka as
  quest people, the four quests, tests, the checker, the monster
  reference, the simulator's darkness option (already added, off by
  default), and a browser check.

## 7. Claude's additions (each needs the user's yes)

1. One person's light lights the room for everyone in it.
2. In the dark, monsters are heard, not seen, but you can still attack
   them by name.
3. Darksight also lets dwarves read and examine in the dark.
4. Torches only burn while you're in a dark room.
5. Prices: a lantern 1 gold tower, a torch 5 copper bits.
6. The engineer is named Radka Icebreak (of the powder shop's clan).
7. Beastmen are weak to fire; the blind eel resists lightning.
8. The Beast Tunnel is a dead end choked with rubble for now: the way to
   the beast wastes "through the old mines", for later.
9. The old charges lie in three rooms and turn up again (like the grey
   zone's floor items).
10. The beastman war-leader is level 21 (named), like the mastodon: about
    4 in 10 for a well-geared level 25 alone; a group should manage.
