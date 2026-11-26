# The tribe lands (step 9, third region): draft for approval

Claude's draft, 26 November 2026. **Approved by the user on 26 November
2026 ("Approve, build it")**, to be built in two halves (barter, then the
region). It follows the
user's picks (notes, "The tribe lands"): levels 20 to 30; "travel tribes"
from the near tundra's Tundra's Edge; three or more small camps; barter
for hides; two new quest givers (Kesh stays at the Winter Camp), two
dailies and two stories; about 20 rooms; safe camps, harsh wilds (single
hunters out in the wild, never two together, nothing attacking in or
beside a camp); a named blood-cult warlord with a rare item; deep ice
hints only, no beastmen. Every name, line and number is a draft for the
user to change. Measured with `node sim/tribe-lands.js`.

Still open from the notes, and drafted here for the user to decide: who
lives in the camps (section 2) and how barter works (section 4).

## 1. Getting there

- At the near tundra's **Tundra's Edge**, "travel tribes":
  > You follow the coast west for two days, the sea grey on your left, then
  > climb round the shoulder of the mountains on an old sledge track. On the
  > far side the land opens out, wide and white, and you see the smoke of
  > camps.
- You arrive at **the Shoulder Pass**. "travel tundra" there takes you back
  to the Tundra's Edge.

## 2. The camps and who lives there

Four small camps of a few tents each. No tribe is named; each camp is
known by what it does, and the people are humans and half-orcs of the
western tundra, speaking Common to strangers and the tribal tongue
(Orcish) among themselves.

| Camp | Who lives there | Notes |
| --- | --- | --- |
| The Fish-weir Camp | Fishers, on the shore by a stone weir across a stream mouth | Elder Mirka Grey-Gull (quests) |
| The Crossing Camp | Where the sledge tracks meet; families from all the camps trade here | The campsite. Old Brannoc Many-Knots, the trader (barter) |
| The Antler Camp | Hunters; antler racks, drying meat | Hunt-leader Toruk Far-Spear, a half-orc (quests) |
| The Sledge Camp | Herders who follow the reindeer north each spring | Nobody to talk to; the old herders' talk of the deep ice is in the room description |

## 3. The rooms (a new area file, `areas/tribe-lands.txt`, 20 rooms)

```
                      North Lookout
                            |
 Skull Ring ------------ High Moor ------------ Red Cairns
                                                    |
 SLEDGE CAMP            Burnt Camp ------------ Ash Fields
      |                     |
 Mammoth Trail          Thaw Pools ------------ WEEPING STONE
      |                     |                       |
 ANTLER CAMP            Frozen Falls ---------- Bear Gorge
      |                     |                       |
 Reindeer Plain ------- CROSSING CAMP          Windward Slope
                            |                       |
                       Shoulder Pass ---------------+   <- journey
                            |
 Whale Bones --- Shingle Beach --- FISH-WEIR CAMP
```

(Shoulder Pass: north to the Crossing Camp, east to Windward Slope, south
to the Fish-weir Camp. Skull Ring is reached from the High Moor.)

**The coast and the pass (levels 20-23)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Shoulder Pass | Where the journey arrives: an old sledge track over the mountain's shoulder, a cairn hung with bone charms. | nobody |
| The Fish-weir Camp | Hide tents above a stone weir; fish drying on racks, gulls everywhere. | Elder Mirka Grey-Gull |
| The Shingle Beach | A long grey beach of stones; walrus haul out here. | 2 tusked walrus |
| The Whale Bones | The ribs of a great whale, half buried in ice; a broken sledge among them, webbed over. | 2 frost spiders |
| The Windward Slope | A bare slope where the wind never stops; tracks of something big and pale. | a frost wolf (attacks on sight) |

**The middle land (levels 21-26)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Crossing Camp (campsite) | Where the sledge tracks meet: a big fire, trade blankets spread on the snow, dogs. | Brannoc Many-Knots (barter) |
| The Reindeer Plain | Open plain, churned by hooves. | 2 great elk |
| The Antler Camp | Tents behind a fence of antlers; meat drying, spears stacked. | Hunt-leader Toruk Far-Spear |
| The Mammoth Trail | A trail trodden deep through the snow by heavy feet. | a woolly rhinoceros |
| The Sledge Camp | Herders' sledges in a circle; the old ones sit by the fire and talk about the ice in the north, where the reindeer won't go. | nobody to talk to |
| The Frozen Falls | A waterfall frozen solid; an old mammoth stands below it and won't move. | an old mammoth (tough) |
| The Bear Gorge | A narrow gorge, bones at the mouth of a cave. | a cave bear (attacks on sight) |
| The Thaw Pools | Warm springs steaming in the snow; a quiet place. | nobody |
| The Weeping Stone (menhir) | A standing stone streaked with frozen water like tears; nothing lives here and the tribes won't come near. | nobody, ever |

**The cult lands (levels 26-30)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Burnt Camp | A hunters' camp burned last month: black tent poles, a scorched drum, red hand-marks on the stones. | 2 blood-cult raiders |
| The Ash Fields | Ash blown over the snow from the cult's fires. | a cult hunter (attacks on sight) |
| The Red Cairns | Cairns daubed red, with bones on top. | a blood-cult bonecaller (attacks on sight) |
| The High Moor | A high, windswept moor; a troll's cave in the rocks. | a tundra troll |
| The Skull Ring | A defiled camp: a ring of skulls on poles round a fire pit, all facing north. | the blood-cult warlord (named) |
| The North Lookout | A high cairn with a view north over endless white; on clear days something glints far off on the ice. | nobody |

The Crossing Camp (campsite) and the Weeping Stone (menhir) are three
rooms apart. No monster that attacks on sight is in, or next to, a camp.

## 4. Barter

- **Trade goods** drop from the region's animals: walrus tusks, elk hides,
  frost wolf pelts, bear hides, rhinoceros hides, and mammoth tusks. Spiders
  drop nothing.
- **Brannoc Many-Knots** at the Crossing Camp takes trade goods instead of
  coins. "list" shows prices in goods ("5 goods"); "buy" hands over the
  goods from your pack. Any trade good counts as one good.
- **What Brannoc sells:** good-quality pieces from the gear list at item
  levels 20, 25 and 30 that suit the tribes (light and medium armour,
  spears, axes, bows), and healing remedies. Same numbers as the city's;
  only the price is different.
- **Prices:** a weapon or a chest piece 5 goods (about an hour of hunting
  the region's animals, like the city's "an hour per main piece"); other
  armour pieces 2 or 3 goods; a healing remedy 1 good.
- **Why:** animals carry no coins, so hunting animals out here earns
  nothing today. Barter makes it pay.

## 5. The monsters (12, all by the existing level-and-kind rules)

| Monster | Level | Kind | Habits | Where | Drops | Weak / resists |
| --- | --- | --- | --- | --- | --- | --- |
| a tusked walrus | 20 | ordinary, animal | waits | Shingle Beach x2 | walrus tusk 50% | |
| a great elk | 21 | ordinary, animal | waits | Reindeer Plain x2 | elk hide 50% | |
| a frost wolf | 22 | ordinary, animal | **attacks on sight**, fast | Windward Slope | wolf pelt 50% | resists frost |
| a frost spider | 23 | ordinary, animal | waits | Whale Bones x2 | | weak fire, resists frost |
| a cave bear | 24 | ordinary, animal | **attacks on sight** | Bear Gorge | bear hide 50% | |
| a woolly rhinoceros | 25 | ordinary, animal | waits | Mammoth Trail | rhinoceros hide 50% | |
| an old mammoth | 22 | **tough**, animal | waits | Frozen Falls | mammoth tusk (always) | |
| a blood-cult raider | 26 | ordinary | waits | Burnt Camp x2 | coins | |
| a cult hunter | 27 | ordinary | **attacks on sight**, fast, hunts | Ash Fields | coins | |
| a blood-cult bonecaller | 28 | ordinary | **attacks on sight** | Red Cairns | coins | |
| a tundra troll | 30 | ordinary | waits | High Moor | | weak fire |
| the blood-cult warlord | 26 | **named** | waits | Skull Ring | coins; **the warlord's bone maul** 50% | |

The warlord comes back an hour after it dies. **The warlord's bone maul**
is a rare maul, item level 30, with frost. Mastercrafted drops apply as
usual.

## 6. Quests

### Elder Mirka Grey-Gull (the Fish-weir Camp)

**Daily: Walrus on the Weir** (suggested level 21)
- Offer: *"The walrus bulls come up the stream mouth and break the weir
  stones looking for fish. Drive off two of them, and we eat this winter."*
- Accept: *"West along the beach. Mind the tusks."*
- Step: kill 2 tusked walrus.
- Hand in: *"The weir will hold another week. Thank you."*
- Reward: 150 experience, 1 gold tower.

**Story: The Silent Drum** (suggested level 23)
- Offer: *"Our spirit drum went north with old Bera's sledge at the first
  snow, to be sung over at the Sledge Camp. Bera never got there. Without
  the drum, our dead go unsung. The sledge track runs along the shore past
  the whale bones. Find out what happened."*
- Accept: *"Go carefully. The bones are full of webs now."*
- Steps:
  1. **The broken sledge** (a task at the Whale Bones). Hint: *"A broken
     sledge lies among the whale ribs, wrapped in web. Two frost spiders
     crouch above it. Signs are scratched on the sledge's runner."*
     - Fight: kill the frost spiders.
     - Sneak: *"You creep under the ribs while the spiders sit still, cut
       the drum free of the web and slip away."*
     - Pray: *"You pray, and the cold eases for a moment. The spiders
       draw back into the bones, and you lift the drum free."*
     - Read (the signs): *"Bera scratched a warning: the spiders hate
       smoke. You light a fire of driftwood, and they scuttle off into the
       dark between the ribs."*
     - Done: *"(You have the spirit drum. Bera's sledge was wrecked here;
       of Bera there is no sign.)"*
  2. **Back to Mirka** with the drum.
- Hand in: *Mirka takes the drum and taps it once. "It still has its
  voice." A long pause. "Bera always said the ice in the north was singing
  louder this year. We laughed."* Mirka hands you an amulet of carved
  bone. *"For carrying our voice home."*
- Reward: 3,500 experience (30% of a level at 23), 11 gold towers, and
  **Mirka's bone amulet** (rare amulet, item level 23, +3 Will).

### Hunt-leader Toruk Far-Spear (the Antler Camp)

**Daily: The Hunters' Trail** (suggested level 24)
- Offer: *"A frost wolf on the windward slope and a cave bear in the gorge
  have both had hunters this month. Kill them both, and the trail is ours
  again for a day or two."*
- Accept: *"The slope's east of the pass; the gorge is north of it."*
- Steps: kill a frost wolf and a cave bear.
- Hand in: *"Good. The young ones can hunt again."*
- Reward: 300 experience, 1 gold tower 5 moons.

**Story: The Burnt Camp** (suggested level 28)
- Offer: *"Last month a hunters' camp to the north was burned, with
  everyone in it. Blood-cultists: they paint their hands red and pray to
  something that isn't any god of ours. They're camped beyond it now.
  Find out who leads them, and end it."*
- Accept: *"North past the thaw pools. The burnt camp first."*
- Steps:
  1. **What happened** (a task at the Burnt Camp). Hint: *"Black tent poles
     and a scorched drum. Red hand-marks on the stones lead north. Two
     blood-cult raiders pick through the ashes."*
     - Fight: kill the two raiders.
     - Sneak: *"You keep low in the ashes while the raiders argue, and
       follow the hand-marks north."*
     - Pray: *"You pray for the dead of the camp. In the quiet afterwards
       the red marks stand out plainly, leading north."*
     - Read (the hand-marks): *"The marks are a cult sign: a count of
       the dead, and an arrow to the Skull Ring, where the warlord waits."*
     - Done: *"(The cult's warlord is at the Skull Ring, north beyond the
       moor.)"*
  2. **The Skull Ring** (a task). Hint: *"A ring of skulls on poles faces
     north round a fire pit. The blood-cult warlord stands in the middle,
     a bone maul across the shoulders, chanting. The fire pit is ringed
     with painted stones."*
     - Fight: kill the warlord.
     - Sneak: *"While the warlord chants, you cut the skull poles one by
       one. When the last falls, the cultists see their ring broken and
       scatter, and the warlord goes with them, howling."*
     - Pray: *"You pray aloud over the chanting. The fire in the pit
       gutters out, and the cultists flee from the dark ring."*
     - Read (the painted stones): *"The stones name the thing the cult
       prays to. You say its name backwards, as the old tales say to, and
       the fire dies. The cultists run."*
     - Done: *"(The Skull Ring is broken.)"*
- Hand in: *Toruk is quiet a long time. "The camp can be sung over now."*
  Toruk gives you a heavy fur cloak. *"My father's. Wear it in the north."*
- Reward: 5,100 experience (30% of a level at 28), 14 gold towers, and
  **Toruk's fur cloak** (rare cloak, item level 28, +3 Health).

(Only the fight in step 2 kills the warlord, so the maul only drops then;
the other ways finish the quest without it.)

## 7. The numbers (`node sim/tribe-lands.js`)

| Fight | Average win | Lowest |
| --- | --- | --- |
| tusked walrus (20), at 20 | 94% | mage 90% |
| great elk (21), at 21 | 92% | mage 88% |
| frost wolf (22), at 22 | 91% | mage 82% |
| frost spider (23), at 23 | 85% | mage 68% |
| cave bear (24), at 24 | 86% | mage 68% |
| woolly rhinoceros (25), at 25 | 90% | priest of Krakatal 76% |
| old mammoth, tough (22), at 26 | 65% | mage 3% |
| blood-cult raider (26), at 26 | 87% | priest of Ilomadar 74% |
| cult hunter (27), at 27 | 84% | priest of Krakatal 72% |
| bonecaller (28), at 28 | 84% | mage 72% |
| tundra troll (30), at 30 | 90% | priest of Krakatal 79% |
| warlord, named (26), a well-geared 30 | 42% | mage 0% |
| warlord, named (26), a 30 in tuned gear | 25% | mage 0% |

Tried and not used: an old mammoth at 24 (42%) or 23 (56%); the troll at
29 (78%, just before the weapon step at 30) or 28 (84%); the warlord at
28 (18%), 27 (28%) or 25 (57%). The mammoth at 22 matches the mines'
brute (63%); the warlord at 26 matches "about 4 in 10" for the named
monsters so far. Groups still can't be simulated.

**Barter:** trade goods per hour of hunting the region's animals (about
1 kill in 6 a spider):

| Drop chance | Level 21 | Level 23 | Level 25 |
| --- | --- | --- | --- |
| 40% | 4.2 | 3.8 | 3.9 |
| **50% (drafted)** | **5.3** | **4.7** | **4.9** |
| 60% | 6.4 | 5.6 | 5.8 |

So at 50%, a 5-good weapon or chest piece is about an hour of hunting.

| Quest | Time | Reward | Against hunting, per hour |
| --- | --- | --- | --- |
| Walrus on the Weir (21) | about 12 min | 150 xp, 1t | xp 104%, coins 94% |
| The Hunters' Trail (24) | about 17 min | 300 xp, 1t 5m | xp 99%, coins 98% |
| The Silent Drum (23) | about 16 min | 3,500 xp, 11t, rare amulet | xp 586% (a one-off) |
| The Burnt Camp (28) | about 38 min | 5,100 xp, 14t, rare cloak | xp 375% (a one-off) |

(The first draft's dailies, 250 and 450 xp with 150 and 200 bits, came to
123% and 119% of hunting. Lowered.)

## 8. What gets built

- **Half A, barter:** a shop that takes trade goods instead of coins
  (area file: a new shop line, e.g. `barter: goods`, and trade-good items
  marked `trade: yes`), "list" and "buy" showing and taking goods, tests.
- **Half B, the region:** the journey from the Tundra's Edge, the area
  file (20 rooms, 12 monsters, the trade goods, the maul, the amulet, the
  cloak), Brannoc's list, Mirka and Toruk as quest people, the four
  quests, tests, the checker, the monster reference, and a browser check
  at desktop size.

## 9. Claude's additions (each needs the user's yes)

1. **The camps' people** (still open in the notes): no tribe named;
   camps known by what they do (fishers, traders, hunters, herders);
   humans and half-orcs who speak Orcish among themselves.
2. **The four camps** and the names Mirka Grey-Gull, Toruk Far-Spear and
   Brannoc Many-Knots (the trader), in the style of Urza Two-Rivers.
3. **How barter works** (still open in the notes): any trade good counts
   as one; prices in goods; Brannoc sells good-quality gear-list pieces
   at item levels 20, 25 and 30 (light and medium armour, spears, axes,
   bows) and healing remedies; a main piece costs 5 goods.
4. **Trade goods sell for little in the city** (8 bits each, like the
   wolf pelt), so barter is the better deal.
5. **The drop chance:** 50% from the region's animals; the old mammoth
   always drops a tusk; spiders drop nothing.
6. **The deep-ice hints:** in the Sledge Camp's and North Lookout's room
   descriptions, and in Mirka's hand-in line. No quest about it.
7. **Weaknesses:** frost wolves resist frost; frost spiders are weak to
   fire and resist frost; the troll is weak to fire.
8. **The warlord at level 26 (named)**, back an hour after it dies, with
   the warlord's bone maul (rare, item level 30, frost) half the time.
9. **The troll at 30** (the region's top ordinary monster, after the
   weapon step), on the High Moor next to the Skull Ring.
10. **The story rewards:** Mirka's bone amulet (+3 Will) and Toruk's fur
    cloak (+3 Health), rare, matching the old mines' +3 rewards.
11. **Built in two halves:** barter first, then the region.
