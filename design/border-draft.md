# The Empire's border, levels 80 to 90

Claude's draft, 15 December 2026. **Approved by the user on 15 December 2026
("Yes, approve it"), with all seven recommendations in section 9.** It follows
the user's picks (notes, section 7.14). Every name, line
and number is a draft for the user to change. Rewritten the same day, after the
user asked why so many plots turn on counting and knocks: those are gone.
Measured with `node sim/border.js`. **Half A is built (15 December 2026);**
half B, the region, isn't. The game's own numbers are in the notes, 7.14.

What the user picked:
- The place: "A chain of forts", each lighting a fire at night to say it still
  stands. One has gone dark.
- The enemy: "A great horde" of beastman tribes under several demon lords,
  Vorrhak among them, barely holding together.
- The story: "The Empire hides a defeat". The ending: "The truth gets out",
  and the line holds for now.
- The way there: "On foot, then travel". The Last Door: "Signs only". Size:
  "25 rooms, two bosses": "Two rival warlords".

Section 9 has the seven decisions, each with a recommendation.

## 1. Getting there

- **On foot:** east from the Eastward Lookout in the beast wastes, which gets
  a new way down the far side of the rock.
- **By pony:** "travel border" from On the East Wall, so nobody has to cross
  the wastes every time:
  > Sergeant Dorn whistles over the parapet. Down in the dark, something
  > whistles back. A very small rider in a very large hat is holding two
  > ponies. "Keep your mouth shut and your knees in," the rider says. You go
  > round the wastes by the north, at night, for five nights. On the sixth
  > morning there's grass.
- "travel wall" from the Grass Sea brings you home:
  > You wait by the last milestone with your hat on a stick. The ponies come
  > before dark. Five nights later Dorn lets down the rope, and looks you
  > over for missing parts on the way up.
- Like the others it's free and takes no time. Nobody is turned away for being
  too low in level. Dorn gets a new line: *"You'll want to be eighty. The
  Red Jaw were the ones who got left behind."*

## 2. What's going on there

- **The line:** twelve forts on a ridge, a day's ride apart, named in order from
  the west. A fire burning at night means "we're holding". A dark fort means
  "send help". Hill stations pass the sight of it back to the capital.
- **It isn't holding.** The horde broke the line in the spring, and most of the
  forts are empty. The fires still burn because a few riders on tired ponies go
  round and light them. Nobody can bear to light the Tenth. The Ninth burns a
  second fire off to one side, and from far away it looks right.
- **How the lie began:** General Hadan covered up one bad night, to spare the
  young emperor until the line was mended. Then he had to cover up the next.
  He's a long way back from the line now, where the reports go. Players never
  meet him.
- **The horde:** hundreds of tribes, each with its own demon lord. It has never
  stayed together this long. Two warlords lead it, and they can't
  stand each other:
  - **Khorvun Gate-Eater** serves Vorrhak, the Hunger, as the Red Jaw did. He
    wants to go over the wall tonight.
  - **Yaghra the Patient** serves Ulmaz, the Still, a demon lord who waits.
    She wants to sit here until the last fort starves.
  They'd have won months ago if they could agree on a day.
- **The horde tends a fire too.** The Twelfth Fire is lit every night by
  beastmen. Yaghra worked out what the fires are for. Both sides are telling
  the emperor the same lie (decision 5).
- **How it ends:** you put the whole line out, for one night. One dark fort can
  be explained away as wet wood. A dark border can't. Riders come on
  fast horses, and behind them comes a real army, slowly. The horde is still
  there.
- **The sign of the Last Door** (one, and no more): a picket of the horde stands
  with its back to the Empire, watching the ice far to the north. It isn't
  afraid of the Empire.

## 3. The rooms (a new area file, `areas/border.txt`, 25 rooms)

The lost fields (8 rooms):

```
 WAY-HOUSE -------- Granary ---------- Shrine Grove
     |                 |                : (up)  |
 GRASS SEA -------- Milestones ------- Burnt Village
  : (west: the         |                : (up)  |
  Eastward Lookout) Drowned Paddies -- LEANING STONE
```

The line (9 rooms), one level up, on the ridge:

```
 Copying Room ------ PONY LINES ------- Pantry Door
     |                  |                   |
 NINTH FIRE -------- Wall Road -------- Tenth Fire
  : (down: Shrine    : (down: Burnt     : (down: Tent Sea)
     Grove) |            Village) |         |
 Killing Ground ---- Powder House ----- Eleventh Fire
                                        : (down: Wrong-Way Picket)
```

The horde (8 rooms), down the far side:

```
 Siege Yard -------- Ground Between --- Quiet Camp
     |                  |                   |
 Wrong-Way Picket --- Tent Sea --------- Larder
  : (up: Eleventh    : (up: Tenth Fire)
     Fire) |            |
 Twelfth Fire ------ Hungry Camp
```

There are two ways on at each stage, one past a band and one past a single
monster. **You can reach 20 of the 25 rooms without meeting a band.** The other
five are the bands' own rooms. The only one a story needs is the Tenth Fire,
and its band holds off while you're on that step.

**The lost fields (levels 81-84)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Grass Sea | Grass as high as your chest, all the way to a ridge with fires on it. They look very steady from here. | nobody |
| The Way-House (campsite) | An inn for post riders, with the roof half gone and the kitchen still going. | Benka |
| The Milestones | A straight road with a stone every mile. Each one says how far it is to the emperor, and not how far it is to anything else. | nobody |
| The Granary | A round tower with rice running out of a hole in it. Something is going in by another one. | a granary worm (tough) |
| The Drowned Paddies | Terraces of still water. The rice came up by itself this year, and nobody has cut it. | a paddy heron |
| The Burnt Village | A street of houses with no doors. The doors went to make shields. | a band: 2 ram-headed reavers |
| The Shrine Grove | Small stone houses for small gods, each with a bowl outside. One of the bowls is full, and it isn't rice. | a shrine-sitter |
| The Leaning Stone (menhir) | A standing stone that leans toward the ridge. The beastmen's road splits in two to go round it. | nobody, ever |

**The line (levels 84-87)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Ninth Fire | A fort for two hundred, with a handful of people in it, coats on poles along the wall, and two watchfires where there should be one. | Lieutenant Sorai Vey |
| The Copying Room | A desk, a lamp, and copies of the same letter stacked to the window. | an ink-drinker |
| The Wall Road | The road along the ridge, worn by boots, and lately only by ponies. | nobody |
| The Pony Lines | A long row of stalls, nearly all empty. The ponies that are left are asleep on their feet. | Ruu |
| The Tenth Fire | A fort with its gate off and its brazier cold. It's the only one nobody could bear to light. | a band: 3 rat-headed gnawers |
| The Pantry Door | The kitchens of the Tenth Fire. Everything is broken but one small door, and somebody is still guarding it. | the door-sergeant |
| The Killing Ground | Open ground under the Ninth Fire's wall. They come most nights to see whether the coats move. | a band: 2 boar-headed shield-breakers |
| The Powder House | Barrels to the roof, with the Empire's seal on them. They sound wrong when you bump into one. | a cellar centipede |
| The Eleventh Fire | The fire is burning beautifully. The beds are made. There's dust on the soup. | a coat on a pole |

**The horde (levels 87-90)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Wrong-Way Picket | A lookout's hole, dug so that the lookout has its back to the Empire. | a picket owl |
| The Tent Sea | Hide tents to the skyline, and every tribe's drum beating a different time. | a band: 3 jackal-headed tent-guards |
| The Larder | Racks, hooks and salt. You recognize some of the boots. | a band: 2 crocodile-headed butchers |
| The Siege Yard | Towers and ladders, very well made, half of them cut down again for firewood by the other half of the horde. | a siege-beast (tough) |
| The Ground Between | A strip of bare mud with a camp on each side. Nobody has pitched a tent on it. A stool stands exactly in the middle. | Ozrek Two-Tongues (named) |
| The Twelfth Fire | The last fort. The fire is lit, right on time, by the wrong people. | a fire-tender |
| The Hungry Camp | Cook fires the size of houses, and every one of them has gone out for want of anything to cook. | Khorvun Gate-Eater (group fight) |
| The Quiet Camp | Thousands of them, sitting in rows. Nobody speaks. You can hear the mud dry. | Yaghra the Patient (group fight) |

Nothing that attacks on sight is in, or next to, the campsite or the Grass Sea.
The campsite and the menhir are four rooms apart. All of this was checked by
script.

## 4. The monsters (18)

| Monster | Level | Kind | Habits | Where | Drops | Weak / resists |
| --- | --- | --- | --- | --- | --- | --- |
| a granary worm | 78 | **tough**, animal | waits | Granary | | weak fire |
| a paddy heron | 82 | ordinary, animal | waits | Drowned Paddies | | weak lightning |
| a ram-headed reaver | 75 | ordinary | **on sight**, band of 2 (room 84) | Burnt Village | coins | weak fire |
| a shrine-sitter | 83 | ordinary | waits | Shrine Grove | coins | |
| an ink-drinker | 84 | ordinary | waits | Copying Room | coins | weak fire |
| a rat-headed gnawer | 72 | ordinary | **on sight**, band of 3 (room 86) | Tenth Fire | coins | weak fire |
| the door-sergeant | 85 | ordinary, undead | **on sight** | Pantry Door | coins | |
| a cellar centipede | 85 | ordinary, animal | waits | Powder House | | weak frost |
| a coat on a pole | 86 | ordinary | waits | Eleventh Fire | coins | weak fire, resists frost |
| a boar-headed shield-breaker | 78 | ordinary | **on sight**, band of 2 (room 87) | Killing Ground | coins | weak fire |
| a picket owl | 87 | ordinary | waits | Wrong-Way Picket | coins | weak fire |
| a jackal-headed tent-guard | 74 | ordinary | **on sight**, band of 3 (room 88) | Tent Sea | coins | weak fire |
| a siege-beast | 82 | **tough**, animal | waits | Siege Yard | | weak lightning |
| a fire-tender | 88 | ordinary | **on sight** | Twelfth Fire | coins | resists fire |
| a crocodile-headed butcher | 80 | ordinary | **on sight**, band of 2 (room 89) | Larder | coins | weak frost |
| Ozrek Two-Tongues | 83 | **named** | waits | Ground Between | coins; **Ozrek's second tongue** 50% | weak fire |
| Khorvun Gate-Eater | 90 | **named, huge** (section 5) | waits | Hungry Camp | coins; **the gate-eater's cleaver** 50% | weak frost |
| Yaghra the Patient | 90 | **named, huge** (section 5) | waits | Quiet Camp | coins; **the patient bow** 50% | weak fire |

Beastmen are weak to fire, as in the old mines and the beast wastes, except
where the table says otherwise. Named ones come back an hour after they die.

**Ozrek's second tongue** is a rare dagger, item level 90, with frost. **The
gate-eater's cleaver** is a rare greataxe, item level 90, with fire, the first
rare greataxe in the game. **The patient bow** is a rare bow, item level 90,
with lightning.

Descriptions:
- **granary worm:** A white worm as wide as a cart, full of rice. You can hear
  it shift inside when the worm breathes.
- **paddy heron:** A gray heron twice your height, standing on one leg. It has
  learned that soldiers fall over in mud.
- **ram-headed reaver:** A beastman with a ram's curled horns, and a village
  door strapped to one arm. Somebody's lucky sign is still painted on it.
- **shrine-sitter:** A small demon in a stone house meant for a small god. It
  has put its feet up. It has been getting the god's rice.
- **ink-drinker:** A thin black thing folded up in the rafters over the desk.
  It comes down for the ink. It likes the taste of "all is well" best.
- **rat-headed gnawer:** A hunched beastman with a rat's head and an Imperial
  helmet on back to front. It's eating the gate.
- **door-sergeant:** The ghost of a big sergeant with his back against a small
  door. He was told to hold it. Nobody has told him he can stop.
- **cellar centipede:** A centipede as long as a rowboat, coiled round the
  barrels. They're sand, and it likes sand.
- **coat on a pole:** A soldier's coat on a pole, with a helmet on top. It's
  here to look like a guard. It has been taking the job very seriously.
- **boar-headed shield-breaker:** A beastman with a boar's head and a hammer
  made from a fence post. He's come to see whether the coats bleed.
- **picket owl:** A beastman with an owl's flat face. The body faces north.
  The head turns all the way round to look at you, and then turns back.
- **jackal-headed tent-guard:** A lean beastman with a jackal's head and a
  tent pole sharpened at both ends. It guards this tent from the next tent.
- **siege-beast:** Something between an ox and a hill, with a tower strapped to
  its back. Nobody has fed it. It's started on the tower.
- **fire-tender:** A salamander-headed beastman, gray with ash, feeding the
  fire one stick at a time. It takes great pride in its work.
- **crocodile-headed butcher:** A wide beastman with a crocodile's head and a
  leather apron. It has labels.
- **Ozrek Two-Tongues:** A weasel-headed beastman on a stool, in half of one
  general's coat and half of another's. He carries every message between the
  two camps, and improves them.
- **Khorvun Gate-Eater:** A bull-headed giant of a beastman with splinters in
  his teeth, as thick as your wrist. He really did eat one.
- **Yaghra the Patient:** A heron-headed beastwoman, very tall, sitting so
  still that moss has started on one side of her. Only her eye moves. It's
  been on you since the ridge.

Language, as in the beast wastes, is flavor only: beastmen snarl in Abyssal,
broken Common and low Tennic, and Tennic only sounds vaguely Asian.

## 5. The two group fights: Khorvun and Yaghra

Both are optional. No quest needs them, and neither attacks first. Ruu warns
you: *"You don't go and see those two by yourself. I've seen a whole troop go
to see Khorvun. I got their ponies."*

Each uses the "huge" rule that Ymra Never-Knelt does: a level 90 named monster
with twice the usual Hits (2,256) and the usual blows (69-106). They're exactly
as strong as each other, which is the trouble with them. Each pays twice what
a named monster does, shared as usual.

**They weaken each other** (decision 1). When one dies, half the other's
guards run off to loot the camp. Until the dead one comes back, an hour later,
the other has a quarter fewer Hits (1,692). Looking at them shows it:
- *"Khorvun is shouting for his guards. They've gone to see what Yaghra had in
  her tent."*
- *"Yaghra is sitting quite still. There used to be rows behind her."*

So a party that can just beat one can take the second while the camp is in an
uproar. It pays the same, and a fight that has already started doesn't change.

| All level 90 | The first | The second, a quarter weaker |
| --- | --- | --- |
| Alone, priest of Ilomadar | 5% | 19% |
| Alone, any other class | 0% | 0-4% |
| Warrior and priest of Ilomadar | 98% | 100% |
| Rogue and priest of Praxas | 70% | 90% |
| Two players without a priest (4 pairs) | 1-34% | 15-60% |
| Three players without a priest (3 teams) | 69-97% | 96-100% |
| Three players with a priest (2 teams) | 99-100% | 100% |

This model has been kind to warrior and priest each time: for Ymra it said 97%,
and the game's own code said 67-70%. Expect the same here. I'll measure it that
way in half A.

A lone priest at 5% is the first time a "huge" monster hasn't been 0-2% alone.
It comes from Sanctuary (section 8). I'd leave it unless half A shows more.

## 6. People and quests

Three story quests this time, not two, and two dailies.

### Benka (the Way-House)

- **Who she is:** the cook. She's badger-kin, one of the Empire's animal-kin,
  the first seen in the game along with Ruu (decision 7). She has fed the forts
  for thirty years.
- **Description:** A broad old badger-kin woman in an apron, with a white
  stripe from her nose to the back of her neck and a ladle she could stop a
  door with. She comes up to your ribs.
- **Room line:** "Benka is here, stirring something that's mostly water."
- **Talk:** *"Sit. Eat. It's soup. I don't ask who you are. Nobody who walked
  here from the west is a tax man. Tennic says 'have you eaten' for 'good
  day', so: have you eaten?"*

**Daily: Off My Rice** (suggested level 82)
- Offer: *"There's rice in the paddies, ready to cut, and a heron standing in
  it. It's had two of my cutters. Go and explain to it."*
- Accept: *"Don't stand in the mud. That's how it does it."*
- Step: kill the paddy heron.
- Hand in: *"Good. I can send the boys down for an hour. There'll be another
  one tomorrow. There's always another one."*
- Reward: 260 experience, 5 silver moons.

**Story: Nobody Rode Out** (suggested level 85)
- Offer: *"My boy's the cook at the Tenth Fire. Tamo. I taught him, so it's good
  soup up there. Then the Tenth went dark. A dark fort means send help, every
  child knows that. Nobody rode out. I asked the lieutenant about it, and she
  looked at her boots. You go."*
- Accept: *"I know what I'm asking you to find. I'd still sooner know. He's got
  a white stripe like mine, and he never shuts a door behind him."*
- Steps:
  1. **The Powder House** (a task). Hint: *"Something long is wound round a
     stack of sealed barrels. A ticket for the Tenth Fire is nailed to one of
     them. You could fight it, sneak past, pray, or read the ticket."*
     - Fight: kill the cellar centipede. *(One of the barrels breaks. Sand runs
       out of it for a long time.)*
     - Sneak: *"You ease the lid off a barrel behind its back. Sand. You try
       the one beside it. Sand. After a while you stop looking."*
     - Pray: *"You pray. The centipede unwinds itself and goes down a hole in
       the floor. It leaves a trail in the sand it was lying on. There
       shouldn't be any sand in here."*
     - Read (the ticket): *"'Tenth Fire, best black powder, urgent.' Under
       that, in pencil: 'Sold. Sand will do for inspection.' There's no name
       on it."*
     - Done: *"(The Tenth Fire asked for powder, and was sent sand.)"*
  2. **The Tenth Fire** (a task). Hint: *"Three beastmen are chewing on what's
     left of a gate. The brazier is cold. The gate book lies open in the
     guardroom. You could fight them, sneak in, pray, or read the gate
     book."*
     - Fight: kill the three rat-headed gnawers. *(The gate book is under one of
       them. The last line says: 'The cook won't leave.')*
     - Sneak: *"You go in over the wall, through the guardroom. The gate book
       is open on the table. The last line says: 'The cook won't leave.'"*
     - Pray: *"You pray. The gnawers stop chewing. One of them takes off the
       helmet, puts it down the right way round, and they go. The wind turns
       the gate book to its last page. 'The cook won't leave,' it says."*
     - Read (the gate book): *"'The powder was sand. They're at the gate.
       Everybody who can walk is going out by the back. The cook won't leave.
       Sergeant is staying to argue with him.'"*
     - Done: *"(Some of them got away. Tamo stayed, and so did a sergeant. Try
       the kitchens.)"*
  3. **The Pantry Door** (a task). Hint: *"A dead sergeant stands with his back
     to a small door. He's holding it shut against the whole world. His orders
     are chalked on the wood over his shoulder. You could fight him, sneak
     past, pray, or read the orders."*
     - Fight: kill the door-sergeant. *(He goes down slowly, the way he must
       have the first time. Behind the door somebody says, "Is that you,
       Sergeant?")*
     - Sneak: *"There's a hatch for the dirty plates. You're halfway through it
       when a ladle hits you on the head. 'Sorry,' says somebody with a white
       stripe. 'I thought you were a rat.'"*
     - Pray: *"You pray for him. He looks at you, and then at the door, and he
       steps to one side of it. It's the first time he's been off duty since
       the spring. The door opens by itself, a crack. There's a nose in it."*
     - Read (the orders): *"It says 'Keep the cook safe until relieved.' 'I
       relieve you,' you say. He salutes, and there's only the door. It
       opens. 'Is it lunch?' says somebody inside."*
     - Done: *"(Tamo is alive. He's been living on pickles, and he'd like to go
       home.)"*
  4. **Back to Benka.**
- Hand in: *Tamo gets there before you do. He has left the door open. Benka is
  holding on to him with both arms and telling him how thin he is, and how
  stupid, and how thin. "I couldn't leave," he's saying, "I had a stock on."
  After a while he tastes her soup, and says it wants salt, and she hits him
  with the spoon. He gives you the key to the pantry. "The Sergeant locked it
  from his side," he says. "He pushed the key under, so I'd know I could come
  out when I liked."*
- Reward: 21,700 experience (30% of a level at 85), 38 gold towers, and **the
  pantry key** (a rare necklace, on a cord, item level 85, +8 Spirit).

### Ruu (the Pony Lines)

- **Who he is:** a post rider, hare-kin, and one of the few who still light the
  fires. He's the one in the very large hat.
- **Description:** A hare-kin rider no taller than your belt, asleep standing
  up with his hat over his eyes. His ears come through two holes in it. One of
  the ears is listening to you.
- **Room line:** "Ruu is here, asleep on his feet among the ponies."
- **Talk:** *"I'm awake. It's a long ridge, and there aren't many of us, and
  it gets dark every single night. They think I'm brave. I'm just fast."*

**Daily: The Night Round** (suggested level 86)
- Offer: *"One of the coats up at the Eleventh has started doing sentry duty.
  By itself. It nearly had my ear off. I've got a fire to light in there."*
- Accept: *"Say 'friend'. It won't help, but it's only polite. It's one of
  ours."*
- Step: kill the coat on a pole.
- Hand in: *"Back on its nail? Good. We'll have to put it up again tomorrow.
  We haven't got enough people who aren't coats."*
- Reward: 280 experience, 5 silver moons.

**Story: Two Tents** (suggested level 88)
- Offer: *"You know why we're not dead? They can't agree. Khorvun says tonight,
  and Yaghra says wait. There's one weasel who runs between them and keeps it
  all sweet. I know the job. It's my job. If the messages stopped being
  sweet..."*
- Accept: *"Find out what they're saying to each other. Then help them say what
  they mean."*
- Steps:
  1. **The Wrong-Way Picket** (a task). Hint: *"An owl-headed beastman sits in
     a hole with its back to you. Orders are scratched on a shingle beside it.
     You could fight it, sneak past, pray, or read the orders."*
     - Fight: kill the picket owl.
     - Sneak: *"You go by on the side it's watching. That's the trick of it. It
       isn't looking for you. It's looking at the ice, a long way off, and its
       feathers are up."*
     - Pray: *"You pray. The head comes round. 'Not you,' it says, in bad
       Common. 'You, I'm not afraid of.' It turns back to the north."*
     - Read (the orders): *"'Khorvun says look at the wall.' Crossed out.
       'Yaghra says look behind us.' Neither of them has told the other."*
     - Done: *"(The two of them are giving different orders to the same
       guards.)"*
  2. **The Siege Yard** (a task). Hint: *"A huge beast in harness is eating a
     siege tower. A notice is nailed to the gate, with something scratched
     under it. You could fight it, sneak in, pray, or read the notice."*
     - Fight: kill the siege-beast.
     - Sneak: *"You go by under its belly. Behind it there are heaps of ash where
       half the towers ought to be, and Yaghra's people asleep round the warm
       ones. A sign says 'struck by lightning'. It's in Ozrek's writing."*
     - Pray: *"You pray. The beast lies down with a noise like a barn. There's
       a message tied to its harness, months old: 'Brother, why are your people
       burning my towers?' Nobody ever passed it on."*
     - Read (the notice): *"'Khorvun's towers. Do not touch.' Scratched under
       it, by other claws: 'Good dry wood.'"*
     - Done: *"(Yaghra's people burned the towers. Khorvun doesn't know.)"*
  3. **The Ground Between** (a task). Hint: *"A weasel-headed beastman sits on
     a stool between two camps, smoothing out a letter. A satchel hangs on the
     back of the stool. You could fight him, sneak in, pray, or read the
     letters."*
     - Fight: kill Ozrek Two-Tongues. *(You deliver the letters yourself, as
       they were written. It takes a moment. Then both camps start shouting.)*
     - Sneak: *"You change over two letters in the satchel. He delivers them.
       He's very proud of never reading them. You're back at the picket when
       the shouting starts."*
     - Pray: *"You pray. Ozrek sighs, and for once in his life delivers a
       message exactly as he was given it. He's out of the other side of the
       camp before anyone has finished listening."*
     - Read (the letters): *"Yaghra's says 'Tell the cow to sit down.' Ozrek
       has written over it: 'My honored brother, a little patience.' You read
       out the first one, from the stool, to both sides. You have to do the
       voice."*
     - Done: *"(They've heard each other, for the first time in a year. There
       won't be an attack this month.)"*
  4. **Back to Ruu.**
- Hand in: *You can hear it from the Pony Lines: two lots of drums, and neither
  of them pointed this way. Ruu has both ears up. "Listen to that," he says.
  "That's the nicest thing anybody's ever brought me." He unbuckles his belt.
  It goes round him twice, and you once. "Post riders' issue. It's held me on
  in my sleep for a year."*
- Reward: 22,400 experience (30% of a level at 88), 39 gold towers, and
  **Ruu's post belt** (a rare belt, item level 90, +8 Health).

### Lieutenant Sorai Vey (the Ninth Fire)

- **Who she is:** the last officer on the line, and the one who writes the
  reports (decision 4). She was told to copy the general's letter, so she
  copied it. That was in the spring, and she's still copying it. No daily.
- **Description:** A young officer with ink to the elbows and a uniform brushed
  so often that you can see through it. She stands very straight. It's the only
  thing holding the coat up.
- **Room line:** "Lieutenant Sorai Vey is here, with her back to the fires."
- **Talk:** *"Welcome to the Ninth Fire. The line is at full strength, and the
  men are in good heart." She looks along the wall at the coats. "I've said
  that so often that I said it to you."*

**Story: All Is Well** (suggested level 89)
- Offer: *"I have good handwriting. That's why they picked me. I could write the
  truth tonight. The general would read it first, and by morning there'd be
  somebody else here with good handwriting. But nobody reads the fires for the
  emperor. He can see those for himself, all along the hills."*
- Accept: *"A dark fort means send help. I used to know that. Do it properly, all
  of them. If it's one, he'll say the wood was wet. And find out who lights the
  Twelfth. It isn't us."*
- Steps:
  1. **The Copying Room** (a task). Hint: *"A thin black thing hangs over the
     desk, licking a pen. Copies of one letter are stacked to the window. You
     could fight it, sneak in, pray, or read the letters."*
     - Fight: kill the ink-drinker. *(It comes apart into words. They're all
       'well'.)*
     - Sneak: *"You take the first letter from the bottom of the stack while
       it's busy with the last one. The first is blotted. She'd been
       crying. The last is perfect."*
     - Pray: *"You pray. The thing covers its ears. It brings up a long string
       of ink, and then another, and goes out of the window a good deal
       thinner."*
     - Read (the letters): *"'All is well,' says the first one, and all the rest.
       On the first, somebody has written in the margin, in a general's hand:
       'Only until it's mended.'"*
     - Done: *"(It was only going to be for one night.)"*
  2. **The Eleventh Fire** (a task). Hint: *"A coat on a pole is marching up
     and down in front of a bright fire. The duty board is behind it. You could
     fight it, sneak past, pray, or read the duty board."*
     - Fight: kill the coat on a pole.
     - Sneak: *"You fall in behind it and march. At the turn you step off and
       put the fire out with the soup. The coat marches on. It has nothing to
       guard now, and it seems easier in itself."*
     - Pray: *"You pray. The coat comes to attention. You tell it the watch is
       over. It folds itself up, very neatly, sleeves in."*
     - Read (the duty board): *"Ruu and the other riders have a fort each, and
       some have two. Beside 'Twelfth Fire' there's no name at all. It's lit,
       though. You can see it from here."*
     - Done: *"(The riders have put out the rest, all along the ridge. The
       Twelfth is still burning.)"*
  3. **The Twelfth Fire** (a task). Hint: *"A salamander-headed beastman is
     laying sticks on a watchfire, one at a time. An order is pinned up
     where it can see it. You could fight it, sneak in, pray, or read the
     order."*
     - Fight: kill the fire-tender. *(You kick the fire off the wall. It's a
       long way down. Then it's dark, all the way along.)*
     - Sneak: *"You swap its dry sticks for wet ones. It lays them on, one at a
       time, with great care, and watches the thing go out. It looks
       really upset."*
     - Pray: *"You pray. It begins to rain, on this fort and no other. The
       fire-tender holds its hands over the flames for as long as it can."*
     - Read (the order): *"It's Yaghra's. 'Light it at dusk. While it burns,
       nobody will come.' You hold the order up where the fire-tender
       can see it, and then you put it on the fire, and then you put the fire
       out."*
     - Done: *"(There isn't one light on the whole of the border.)"*
  4. **Back to Sorai.**
- Hand in: *It's a very long night. Sorai stands on the wall for all of it, with
  no fire behind her. On the second day there are riders from the east on good
  horses, and the first one down has the emperor's own seal round his neck.
  "Who's holding this line?" he says. "We are," says Sorai, "and some coats."
  She tells him all of it. She doesn't look at her boots once. "There's an army
  coming," she tells you afterward. "A real one. It's slow. We've got to hold until
  it's here, and I think we can." She gives you her brush case. "I'm not going
  to need it for a while."*
- Reward: 22,700 experience (30% of a level at 89), 40 gold towers, and
  **Sorai's brush case** (a rare trinket, item level 90, +8 Intellect).

Once you've finished **Nobody Rode Out**, Tamo is at the Way-House, arguing with
his mother about salt, and the little door in the Tenth Fire's kitchens stands
open. Once you've finished **Two Tents**, the stool in the Ground Between
is on its side, and the drums in the Tent Sea are arguing. Once you've finished
**All Is Well**, the Copying Room is swept, an Imperial flag flies at the
Ninth Fire with a real person under it, and from the Grass Sea the ridge has
gaps in it. The fires that are left are true ones. The monsters stay, as
everywhere.

In every one of these rooms the monsters hold off while you're on that step,
as elsewhere.

## 7. Gear, tiers 85 and 90

Made by the approved formulas (`design/gear-draft.md`).

| Tier | Name | Line on each item |
| --- | --- | --- |
| 85 | watch-tempered | Heated in a border watchfire, and cooled when the watch changed. |
| 90 | oath-lacquered | Nine coats of black lacquer, and a promise under each. |

| Tier | Dagger | Sword | Greataxe | Staff | Bow | Arquebus |
| --- | --- | --- | --- | --- | --- | --- |
| 85 | 18-38 | 19-40 | 20-44 | 18-39 | 19-40 | 23-50 |
| 90 | 19-40 | 20-42 | 21-46 | 19-41 | 20-42 | 24-52 |

Whole-set armor at 85 and 90: heavy 89 and 94, medium 67 and 71, light 46 and
49, cloth 22 and 23. (Rounding piece by piece may move these by one.)

**Prices:** an hour of hunting measures about 13t at 85 and 12t 8m at 90, so
both would stay at the last two tiers' 12t 9m an hour: a sword 13t, a greataxe
32t 5m, an arquebus 129t. The same four city shops sell them, one of each a
day.

**Mastercrafted pieces give +8 to a stat** (decision 3). Even fight / a monster
3 levels above, average of the ten builds:

| Gear | Level 85 | Level 90 |
| --- | --- | --- |
| What the tuning assumes | 98 / 80 | 97 / 80 |
| Shop gear only | 70 / 24 | 64 / 22 |
| 6 mastercrafted pieces at +7 | 98 / 78 | 97 / 75 |
| **6 mastercrafted pieces at +8 (drafted)** | 99 / 83 | 98 / 79 |
| 9 mastercrafted pieces at +8 | 100 / 95 | 100 / 93 |

So far it has gone up by one every two tiers: +6 at 65 and 70, +7 at 75 and 80.

## 8. The level 85 skills, measured

Win % against an even monster / one 3 levels above / one 5 above, buffs cast
first, 1,500 fights a number. The goals are about 95 / 65 / under 20.
"Without" means without the level 85 skill.

| Class | Skill | Level 85 without | with | Level 90 without | with |
| --- | --- | --- | --- | --- | --- |
| Warrior | Battle rhythm | 99/78/38 | 100/84/49 | 99/73/38 | 99/84/49 |
| Rogue | Black venom, as drafted | 99/82/52 | 99/85/57 | 97/80/48 | 99/84/55 |
| Scout | Volley (for bands) | 99/89/58 | same | 97/83/46 | same |
| Mage | Quicken | 99/88/72 | 98/91/78 | 96/88/73 | 97/91/77 |
| Priest, Ilomadar | Sanctuary | 98/73/38 | 99/82/43 | 99/80/43 | 99/87/50 |
| Priest, Krakatal | Sanctuary | 99/80/52 | 100/88/60 | 98/83/56 | 100/91/69 |
| Priest, Praxas | Sanctuary | 99/85/58 | 100/91/67 | 100/89/61 | 100/93/71 |
| Holy warriors | Unshaken (for friends) | 95-96 / 59-68 / 20-31 | same | 94-96 / 57-63 / 16-27 | same |

- **Black venom does nothing as approved.** It would last 8 rounds, not 5, but
  rogues land a new dose long before the old one runs out. Over 3,000 fights a
  line, every result is within about 2 points of having no skill at all. I tried
  six other versions. Doubling its damage as well is the one that helps (decision 2):

  | Rogue against | Without | As approved | Spreads to every foe at hand | Double damage, as drafted |
  | --- | --- | --- | --- | --- |
  | One, 3 above, level 85 / 90 | 82 / 80% | 83 / 80% | 83 / 80% | 85 / 84% |
  | Three 14 below, room 86 / 89 | 83 / 73% | 82 / 72% | 83 / 75% | 84 / 77% |

- **Volley is right as approved.** Bands are where scouts fall behind, and it
  fixes that: three 14 below go from 64 to 97% (room 86) and 49 to 92% (room
  89). It changes nothing against one foe.
- **Quicken is small, 1 to 6 points.** If the quickened spell didn't take the
  round either, a mage would win 98% against monsters 3 above and 93% at 5
  above, which is far too much. I'd leave it.
- **Sanctuary is worth 4 to 9 points alone,** to a class that's already well
  over the goal. Its real use is saving a friend, which this can't show. I'd
  leave it as approved and look again on the game's own code in half A.
- **Unshaken does nothing you can measure alone.** It's for friends, and helps
  against being stunned, wails and paralysis. Holy warriors stay the weakest
  alone, but near the goals.
- **Every class but the holy warriors is well above the goal of 65% against a
  monster 3 above,** at 83 to 93%. Most already were at 75.

**Price: 52 gold towers**, the class plan's figure, about 4 hours of hunting at
85.

**Mages and bands: a wrong number, put right.** The notes for the Rampart say a
mage wins only 5% against its three fold-guards at 75. That was my test's fault.
The test mage never cast Thunderclap or Deep frost. With them, on the game's own
code, 300 fights a line:

| A mage alone against | As the notes say | No area spells | With them |
| --- | --- | --- | --- |
| Three fold-guards, at 75 | 5% | 4% | 87% |
| Three drum-runners, at 80 | 44% | 36% | 97% |
| Two champions, at 80 | 59% | 59% | 96% |

So mages don't need a fix before more bands are built.

## 9. Decisions

1. **The two warlords weaken each other:** when one dies, the other has a
   quarter fewer Hits until the dead one comes back. This is a new rule, for
   these two only. Recommended: yes. It makes two bosses into one story, and
   gives a party a reason to go on to the second.
2. **Black venom: double its damage, as well as 8 rounds and the lower save?**
   This changes an approved skill. Recommended: yes. Otherwise nobody should
   buy it.
3. **Mastercrafted pieces at 85 and 90: +8 or +7?** Recommended: +8. It keeps 6
   pieces about level with what the fights are tuned for.
4. **Sorai writes the false reports herself,** and the general who ordered it is
   never met. Recommended: yes. It gives you somebody to like who has done
   something wrong.
5. **How the truth gets out:** a dark fort means "send help", so you put the
   whole line out for one night, and the last fire is being kept by the horde.
   Recommended: yes. It's the one report nobody can rewrite on the way.
6. **A second demon lord: Ulmaz, the Still,** who waits, against Vorrhak, the
   Hunger. It's a new name in your world. Recommended: yes.
7. **Animal-kin:** Benka (badger-kin) and Ruu (hare-kin) are the first seen in
   the game. The World Bible says only that the Empire has them instead of
   halflings. I've drawn them small, furred and otherwise ordinary people.
   Recommended: yes, if that's how you see them.

## 10. How the fights measure

All with the gear the tuning assumes and the skills as drafted, ten builds.
The bands, tough ones and Ozrek are 1,500 fights a line; the first two lines
are 800, over levels 81 to 90.

| Fight | Average win | Lowest |
| --- | --- | --- |
| One monster at your level, waits | 97-98% | holy warrior 94% |
| One monster at your level, on sight | 94-97% | mage 87% (83, 89) |
| A pair, 9 below the room (84 / 87 / 89) | 94 / 95 / 94% | scout 76 / rogue 87 / scout 83% |
| A band of three, 14 below the room (86 / 88) | 97 / 97% | rogue 86 / 84% |
| Granary worm, tough 78, at 84 | 77% | mage 17% |
| Siege-beast, tough 82, at 88 | 81% | mage 19% |
| Ozrek, named 83, at 87 | 29% | mage and scout 0% |
| Ozrek, named 83, at 90 | 53% | **mage 0%, scout 4%** |

None of these count a weakness to fire, frost or lightning.

- **Mages and scouts can't beat Ozrek alone,** and a mage will struggle with the
  siege-beast. Both steps have three ways that aren't a fight, like every other
  one.
- The level 85 skills come at 85, so the first pair (room 84) is still hard for
  a scout. There's a way round it.

| Quest | Time | Reward | Against hunting, per hour (xp, coins) |
| --- | --- | --- | --- |
| Off My Rice (82) | about 11 min | 260 xp, 50 bits | 95%, 94% |
| The Night Round (86) | about 11 min | 280 xp, 50 bits | 96%, 94% |
| Nobody Rode Out (85) | about 31 min | 21,700 xp, 38t, rare necklace | a one-off |
| Two Tents (88) | about 48 min | 22,400 xp, 39t, rare belt | a one-off |
| All Is Well (89) | about 32 min | 22,700 xp, 40t, rare trinket | a one-off |

**How long 80 to 90 takes:** 850 kills at about 8 minutes each, so about 113
hours alone. The three stories save about 10 of those. That's better than the
last region's 6, but it's still a long way, and stories alone won't fix it.
Changing the experience curve would, and that's yours to bring up: you picked
85 kills a level.

## 11. What gets built

- **Half A, the rules:** the level cap to 90; gear tiers 85 and 90 with +8
  drops; the level 85 skills at the trainers; the warlords' weakening rule; the
  group skills and both group bosses measured on the game's own code; tests.
- **Half B, the region:** the way east from the Eastward Lookout and the ponies
  from the East Wall; the 25 rooms, 18 monsters and six rare items; Benka, Ruu
  and Sorai with their five quests; the help, the area map and the "Journeys so
  far" line; tests, the checker, and a browser walk at desktop size.

## 12. Claude's additions (each needs the user's yes)

1. **The people:** Benka ("she"), Ruu ("he") and Lieutenant Sorai Vey ("she");
   Benka's son Tamo ("he"); General Hadan ("he"), never met; Khorvun Gate-Eater ("he"), Yaghra the
   Patient ("she") and Ozrek Two-Tongues ("he"). With their descriptions and
   lines.
2. **How the line works:** a lit fire for "we're holding" and a dark one for
   "send help", a few riders lighting them, and a second fire at the Ninth to
   stand in for the Tenth.
3. **The sand in the powder barrels,** sold by somebody never named. It fits an
   Empire that hoards its powder, and leaves a thread for later.
4. **The Tenth Fire:** some of the garrison got away, Tamo is alive, and the
   sergeant died holding the door for him.
5. **The sign of the Last Door:** the picket that watches the ice. No knock this
   time.
6. **The beastmen's road goes round the menhir,** as the Rampart's wall does.
7. **Five nights by pony** round the north of the wastes, and Dorn's new lines.
8. **The Tennic greeting "have you eaten?"** It's a real greeting in several
   Asian languages, so say if that's closer than you want.
9. **Small demons in the shrine and the Copying Room.** The notes say demons
   appear in the wider world.
10. **All the rooms, monsters, levels and descriptions,** and what each is weak
    to or resists.
11. **The gear names** (watch-tempered, oath-lacquered).
12. **The six rare items:** Ozrek's second tongue, the gate-eater's cleaver, the
    patient bow, the pantry key (+8 Spirit), Ruu's post belt
    (+8 Health), Sorai's brush case (+8 Intellect).
13. **No salvage here.**
