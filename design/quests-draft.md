# Build step 8, half B: draft for approval

Claude's draft, 25 November 2026. **Approved by the user ("Approve, build
it") and built the same day**, with one addition found while building:
the web blocks the stairway down until the stairway task is done (a
task "blocks" a way while it's the step you're on). It follows the
user's picks (notes 5.7): a small patrol area of about 10 rooms beyond the
menhir, for levels 5 to 10 (monsters 4 to 9); three daily patrols for
Captain Vorta; one story quest for Fire Master Harg, aimed at about level
8, with more than one way through; rewards of coins, experience and
items. Every name, line and number below is a draft for the user to
change.

## 1. The rooms (a new area file, `areas/west-road.txt`, 11 rooms)

The road runs west from the menhir, along the coast towards the tundra
and the tribe lands. Bandits closer to town, beasts further out (from the
notes: "Bandits closer to town"; wolves, tundra burrowers, tundra spiders;
Serpent ruins as landmarks).

```
            Wallside       Wolf          Bandit
            Shanties       Hollow  ----  Gully
               |             |             |
 Menhir --- Tundra   ---  Old      ---  Old       --- Serpent ---(down)--- Under the
            Road          Waystation    Watchtower    Stones               Serpent Stones
               |             |             |
            Frost    ---  Cliff    ---  Spider
            Fields        Path          Scree
```

| Room | What it is | Who's there |
| --- | --- | --- |
| The Tundra Road | The road just past the menhir: frozen ruts, the wall at your back, open country ahead. | nobody |
| The Wallside Shanties (named by the user) | Huts and lean-tos against the outside of the wall, where people who can't pay city rent live. | 3 footpads |
| Frost Fields | The last farmed strips, hard with frost, dotted with fresh earth mounds. | 2 frost burrowers |
| The Old Waystation | A roofless stone waystation where carts once changed horses. | nobody (a crossroads) |
| Wolf Hollow | A sheltered dip in the land, scattered with gnawed bones. | 2 grey wolves |
| The Cliff Path | A path along the cliff top above the grey sea, gulls below. | 2 frost burrowers |
| The Old Watchtower | A militia outpost in an old stone tower, a brazier at the door. | Corporal Ilka Danek (a person, for quests) |
| Bandit Gully | A narrow gully with a cold campfire and a lookout rock. | 2 tundra bandits |
| Spider Scree | A slope of loose stones strung with frosted web. | 2 tundra spiders |
| The Serpent Stones | A ring of leaning carved pillars, older than the city; a stairway leads down. | the web-mother (Harg's quest) |
| Under the Serpent Stones | A low vault with a cold stone altar in the middle. | the cinder-wight (Harg's quest), Dusa Broznez (a person, Harg's quest) |

Light and ground: the road, fields, cliff and stones are sunlit and wild;
the gully and the scree are normal; the vault is dark. No menhir out here
(you come back at the one outside the West Gate) and no campsite.

## 2. The monsters (7, all made by the existing level-and-kind rules)

| Monster | Level | Kind | Habits | Where | Loot |
| --- | --- | --- | --- | --- | --- |
| a footpad | 4 | ordinary | waits to be attacked | Shanties x3 | dagger 10% |
| a frost burrower | 5 | ordinary, animal | waits | Frost Fields x2, Cliff Path x2 | none |
| a grey wolf | 6 | ordinary, animal | fast, hunter, gun-shy, waits | Wolf Hollow x2 | wolf pelt 50% |
| a tundra bandit | 7 | ordinary | waits | Bandit Gully x2 | dagger 15%, leather jerkin 10% |
| a tundra spider | 8 | ordinary, animal | waits | Spider Scree x2 | none |
| the web-mother | 8 | ordinary, animal | waits | Serpent Stones | none |
| a cinder-wight | 9 | ordinary | waits | Under the Serpent Stones | none |

Coins: by the approved rule (level to 3 x level copper bits; animals carry
none). Everything comes back every 10 minutes, like the proving ground.

**Why nothing attacks on sight:** in the simulator, two level 7 bandits
attacking together beat a level 7 character only 10% of the time (mages
and rogues never), and two level 8 spiders 7%. Pairs in one room are fine
as long as you choose to fight them one at a time.

## 3. Captain Vorta's daily patrols

Each comes back a day after you hand it in. Vorta offers whichever are
ready, as a numbered list.

**Patrol 1: The Shanty Watch** (suggested level 5)
- Offer: *"Footpads are working the shanties under the wall, robbing folk
  on their way to market. Thin them out. Three should do it."*
- Accept: *"Go on, then. Mind your purse."*
- Step: kill 3 footpads (the Wallside Shanties).
- Hand in: *"That'll keep them quiet for a day or two. Here."*
- Reward: 100 experience, 5 silver moons.

**Patrol 2: Burrowers in the Frost Fields** (suggested level 6)
- Offer: *"The farmers outside the wall say burrowers are tunnelling under
  the frost fields and eating the winter roots. Kill four of them."*
- Accept: *"South of the road. Look for fresh mounds."*
- Step: kill 4 frost burrowers (Frost Fields or the Cliff Path).
- Hand in: *"The farmers will sleep better. So will I."*
- Reward: 100 experience, 6 silver moons.

**Patrol 3: The Western Round** (suggested level 7)
- Offer: *"Walk the western round. Check in with Corporal Danek at the old
  watchtower, then clear the wolves out of the hollow before they take
  another goat."*
- Accept: *"West along the road. Danek keeps the brazier lit."*
- Steps: talk to Corporal Danek (*"Danek warms both hands at the brazier.
  "Quiet out here, apart from the wolves. You'll want the hollow, north of
  the waystation.""*); then kill 2 grey wolves (Wolf Hollow).
- Hand in: *"Good. The round's walked. Same again tomorrow."*
- Reward: 100 experience, 7 silver moons.

## 4. Fire Master Harg's story: The Cold Altar (suggested level 8)

**The idea (Claude's, for the user to change):** long ago, when the Serpent
People were driven out, Krakatal's fire was carried to the Serpent Stones
and lit on their altar each autumn, as a ward over the western road. The
custom lapsed. A young acolyte, Dusa Broznez (of the smith's clan), went
alone to light it again, and hasn't come back.

- **Offer** (Harg): *"One of my acolytes, Dusa Broznez, took a coal from
  this forge three days ago and walked west to the Serpent Stones, to light
  the old altar there, as we used to every autumn. Alone, and without
  asking me. Dusa should have been back by now. Find out what happened."*
- **Accept:** *"Take the road west. The militia at the old watchtower will
  have seen anyone pass."*

Steps:
1. **Talk to Corporal Danek** at the Old Watchtower. *"A young dwarf with a
   covered firepot? Went west to the Stones, two days back. Didn't come
   back this way."*
2. **The stairway at the Serpent Stones** (a task). Hint: *"The stairway
   down is choked with web, and the web-mother, a spider as big as a pony,
   sits in the middle of it. You could fight it, sneak past, call down the
   stairs, pray, or read the carvings round the arch."*
   - Fight: kill the web-mother.
   - Sneak: *"You wait until the web-mother turns to wrap something, and
     slip down the side of the stair along the wall."*
   - Talk (say anything): *"You call down the stairs. A faint voice
     answers: "Third pillar! There's a crawl under the third pillar!" You
     find it, and squeeze through."*
   - Pray: *"You pray to Krakatal and hold up a torch. The webs shrivel
     from the flame, and the web-mother backs into its hole."*
   - Read (carvings): *"The carvings show the stair, and a second, narrow
     way under the third pillar. You find it and squeeze through."*
3. **Talk to Dusa** below the Stones. *"Dusa is sitting against the wall,
   ankle bound in a torn sleeve, with a cold firepot. "The altar," Dusa
   says. "Something's on it. It ate my fire.""*
4. **The cold altar** (a task). Hint: *"A cinder-wight, a shape of grey ash
   and frost, crouches on the altar. You could fight it, pray, read the
   runes round the altar's rim, or ask Dusa how the rite goes."*
   - Fight: kill the cinder-wight.
   - Pray: *"You blow on the last spark in Dusa's firepot and pray. The
     spark catches, the wight hisses into ash, and the altar burns."*
   - Read (runes): *"The runes are the words of the rite. You speak them,
     and fire runs round the rim. The wight falls apart into cold ash."*
   - Talk: *"Dusa talks you through the rite, word by word. At the last
     word the altar catches, and the wight is gone."*
5. **Back to Harg.** *"Lit? Truly? Then the road west is warded again, and
   Dusa is a fool who will make a fine priest. Take this, with the
   temple's thanks."*

- **Reward:** 500 experience, 3 gold towers, and a mail shirt (an existing
  item: armour 4, worth 2 gold towers).
- No sneaking at the altar: the wight sits on it.

## 5. The numbers, measured (`node sim/half-b.js`)

**Fights** (1,000 per class and line; full skill lists; buffs cast first;
win %, averaged over the 10 class and god builds, then the lowest):

| Fight | Average win | Lowest |
| --- | --- | --- |
| footpad (4) at level 5 | 100% | 100% |
| burrower (5) at level 6 | 99% | mage 96% |
| grey wolf (6) at level 7 | 97% | rogue 85% |
| tundra bandit (7) at level 7 | 91% | rogue 64% |
| tundra spider (8) at level 8 | 89% | rogue 68% |
| web-mother (8, ordinary) at level 8 | 89% | rogue 68% |
| cinder-wight (9, ordinary) at level 8 | 82% | rogue 52% |
| *two* bandits (7) at once, at level 7 | 10% | rogue and mage 0% |
| *two* spiders (8) at once, at level 8 | 7% | rogue and mage 0% |
| web-mother as a *tough* monster, level 8 | 12% | mage 0% |
| cinder-wight as a *tough* level 9 | 6% | mage 0% |

So the two story foes are ordinary monsters (the tough versions are close
to unbeatable at level 8), and nothing attacks on sight. Rogues and mages
are the weakest at these levels, as the known balance gap says; the story
has other ways past both fights.

**Rewards** (time = fights from `sim/pace.js` plus 30 seconds per room
walked; hunting = even kills back to back at the same level):

| Quest | Time | Reward | Quest vs hunting, per hour |
| --- | --- | --- | --- |
| Patrol 1 (level 5) | about 10 min | 100 xp, 5 moons | xp 103%, coins 173% |
| Patrol 2 (level 6) | about 12 min | 100 xp, 6 moons | xp 108%, coins 108% |
| Patrol 3 (level 7) | about 9 min | 100 xp, 7 moons | xp 104%, coins 166% |
| Harg's story (level 8) | about 20 min | 500 xp, 3 towers, mail shirt | xp 165%, coins 317% |

The first draft gave patrols 1 and 3 only 60 and 85 experience, which came
to 84% and 97% of hunting; Claude raised both to 100 so a patrol is never
worse than hunting. Patrols pay more coins than hunting, since wolves and
burrowers carry none.

## 6. Claude's additions (each needs the user's yes)

1. Two quest people who aren't givers: **Corporal Ilka Danek** at the
   watchtower and **Dusa Broznez** below the Stones (both "talk"-able).
2. The new monsters wait to be attacked (see the measurements above).
3. The story's two foes stay in their rooms after you've passed them
   another way (as Gorm does in the grey zone); they don't block later.
4. No menhir or campsite in the new area.
5. The reward item is an existing mail shirt, not a new item, until gear
   above level 1 has its own prices (a known open item).
