# Keelrest, and the late airship

**Status: approved and built, 24 December 2026** ("Build it"). Section 10 says what changed on the way.

**From the user:** the crew took the airship themselves (idea 3 of three). A small island out at
sea, south of the harbor, with a tribe of whalers and fisher folk who bunker down in deep winter.
The crew bribed them with luxury goods to lie. The ship is down in a valley in the woods, covered
with green-painted whale skins, with her flight bags deflated and her elemental rings dormant. The
islanders brought the crew into town after dark. Picks: Petr Solny starts it; levels 25 to 30;
about 12 rooms; the islanders are Kalymnos families.

**From the World Bible:** the airships belong to the Seven Golden Cities, run by rival merchant
families. Kalymnos people are humans, orcs and half-orcs with longships that are nearly impossible
to sink, and they honor Ondeith, the Storm Father.

The user turned down "The Thumb" as the island's name. Everything else here is Claude's, approved by the
user.

## 1. What happened

- The Vantorelli family owns the *Second Helping*. This summer they dropped Iron Torvah from
  her route, because it's a long way to go for not much money.
- The crew came anyway. Half the city had ordered something in the spring and paid in advance.
  The cook has a wife here. The mate owes Karl for two winters of beer.
- They couldn't tie up at the mooring, where everybody would see. They came down on the island at
  night, and paid the islanders to say they hadn't.
- The islanders rowed three of them into the city after dark, with the parcels. The fourth, who
  looks after the rings, stayed with the ship.
- Then the family's agent arrived on a grain ship, and took a room at the Gull's Rest. The agent
  watches the quay every evening. The three can't get back to the island, and one person can't
  wake the rings alone. The islanders won't go near the rings.

Nobody is in danger, and nobody is wicked. The agent is doing a job.

## 2. The island

New file `areas/keelrest.txt`, "Keelrest", 12 rooms, levels 25 to 30. The name
comes from the houses, which are old longships turned over: it's where the keels came to rest.

```
 Kelp Strand -- Flensing Beach -- The Landing            (boat)
                                      |
                  The Oil Sheds -- The Upturned Boats -- The Winter Hall
                                      |
                  The Windfall --- Wood's Edge --- The Dark Firs --- The Storm Stone
                                                       |
                            The Green Valley --- The Stream
```

- **Getting there:** `travel keelrest` from Dockside, and `travel docks` from the Landing. Anybody
  can go, with or without the story, like the other boats.
- The valley is just south of Wood's Edge, but the bank between them is too steep and thorny to get
  through. You have to go round.
- **Safe rooms:** the Landing, the Upturned Boats, the Winter Hall (a place to rest) and Wood's
  Edge.

**The boat out:**

> The Sorry has a deck like a lid and a hull like a barrel. Hesk's family built her to roll right
> over and come up again. Four of them drag her across the harbor ice, and then it's south, for
> most of a day. She only rolls over once. "That was a small one," says Hesk.

**The boat back:**

> Hesk pushes off, and tells you to hold on to something that isn't Hesk. It's most of a day,
> north, the right way up. They drag the Sorry over the last of the ice with you still in it.

### The rooms

- **The Landing:** A strip of gray shingle between two arms of black rock. Longships are pulled up
  here in a row, with their decks laced shut like boots. A path of split whale ribs goes up the
  beach to the south. The city is a smudge under the mountains, a long way north.
- **The Flensing Beach:** A flat shelf of rock, scrubbed very clean. The iron hooks and long knives
  hang on a rack in order of size, and there's a painted outline behind each one, so that everybody
  knows where it goes. Gulls stand about, waiting for a whale.
- **The Kelp Strand:** Brown weed lies in heaps as high as your waist, and it hops with sand fleas.
  Something heavy has been sleeping on it. Black cliffs shut off the west.
- **The Upturned Boats:** The houses here are old longships, turned over and set on low stone walls.
  Smoke comes out where the keels have been cut. Children run along the tops of them, and are told
  not to. Paths go west to the sheds, east to the hall and south to the trees.
- **The Oil Sheds:** Three long sheds full of barrels, with sand on the floor and no lamps allowed.
  The smell gets into your hair. The back wall has been mended with driftwood, from about knee
  height down, several times.
- **The Winter Hall:** Half of this hall is underground, and the other half has turf on it. When the
  deep winter comes, the whole island moves in here with the goats, and shuts the door until it's
  over. Everybody has a bench, and everybody's bench has their name cut in it, some of them
  four deep.
- **Wood's Edge:** The trees start all at once, bent over by the wind on this side and straight behind.
  To the south the ground drops away behind a bank of thorns, too thick to push through. Paths go
  west and east.
- **The Windfall:** A storm took down half the wood here, long enough ago that there's moss on the
  trunks. The ground between them has been dug up, thoroughly, by noses.
- **The Dark Firs:** Tall black firs stand close together, and it's quiet enough to hear the needles
  come down. The trunks are roped with old web. One path climbs to the east and another
  goes down to the south.
- **The Storm Stone:** The top of the island is bare rock, with one gray stone standing on it, split
  down the middle. People have left things in the split: a fishhook, a braid of hair, a child's boot.
  This is Ondeith's. He hits it several times a year, and they take it as an answer.
- **The Stream:** A brown stream runs over flat stones, out of the wood and on down to the sea. The
  bank has been trodden flat. The stream bends west here, between two steep sides.
- **The Green Valley:** A deep, narrow valley, full of trees, with steep sides and no wind at all. It's
  very green for the time of year.

The last line is true for everybody, before and after the story. Anybody can walk in and see only
that. `look green` (or `skins`) shows more to somebody on the story.

### What lives there

| Creature | Level | Where | How it behaves |
| --- | --- | --- | --- |
| an elephant seal | 25 | Kelp Strand, two | leaves you alone |
| a great skua | 26 | Flensing Beach | attacks, fast |
| a wild pig | 26 | The Windfall, two | leaves you alone |
| a fir spider | 27 | The Dark Firs | attacks; numbing poison; weak to fire |
| a stone spark | 30 | The Storm Stone | leaves you alone; resists lightning |
| the old boar | 27, tough | The Green Valley | leaves you alone |

- **An elephant seal:** Two tons of seal, with a nose like a boot. It opens one eye at you, and
  decides you aren't worth the other.
- **A great skua:** A brown gull as big as a goose, and twice as rude. It has worked out that people
  drop things when you hit them on the head.
- **A wild pig:** The grandparents brought pigs. The pigs didn't care for the sty. This one is
  bristly, gray and in excellent health.
- **A fir spider:** Black, flat and as wide as a cartwheel. It looked like bark until it moved.
- **A stone spark:** A crackling blue thing the size of a dog, left behind in the rock by the last
  storm. It runs round and round the stone, and it isn't pleased to be here.
- **The old boar:** He's as high as your chest, with one tusk, and he's chewing. There isn't much on
  the island he hasn't tried.

Seals, pigs and the boar drop something to trade (a seal hide, a pig's bristles, a yellow tusk) at
8 bits each, like the tribe lands. No boss.

## 3. The people

- **Toska** speaks for the island. At the Upturned Boats. *An old half-orc in a patched sealskin
  coat, with a silk scarf the color of a sunset tied over it. She keeps looking down at it.*
- **Hesk** hunts whales and runs the boat. At the Landing. *A broad young human with rope-burned hands,
  drinking something out of a very thin cup with a gold rim. The cup looks frightened.*
- **Nico Fenn** looks after the rings. In the Green Valley, only during the story. *A thin human in a
  long scorched apron and three scarves, who has been talking to a ship for three weeks.*
- **Captain Livia Candro** is in the Pig and Shield, only during the story. *A small, upright human
  with gold rings in her ears and her sleeves rolled up. She's peeling turnips as if somebody might
  inspect them.*
- **Ottavio Prell,** the family's agent, is in the Gull's Rest, only during the story. *A neat human
  in a good gray coat, at the table with the view of the quay. There are two notebooks, and one is
  for expenses.*

The mate (**Tullia**) and the cook (**Beppo**) are only spoken about.

**When you have no business with them:**

- Toska: "We hunt whales and we mind our own business," says Toska. "There's more money in the
  whales."
- Hesk: "It's jasmine," says Hesk, and holds the cup out so you can smell it. "I've had it every day.
  I can't sleep."
- Prell: "I'm here for the sea air," says Ottavio Prell, and writes down what you're wearing.

If you ask Prell anything during the story: "I'm looking for something forty paces long," says
Ottavio Prell. "You'd think somebody would have noticed."

## 4. The story: Overdue (level 27)

**Petr offers it:**

> "The autumn airship's three weeks late," says Petr Solny. "I've got a mooring with nothing on it
> but a gull. There's an agent at the Gull's Rest who works for the owners, and buys me dinner,
> and asks if I've seen her. I haven't. Now, on Tuesday, Hesk brought me six barrels of whale oil from
> Keelrest. He comes every month. This time he was wearing silk gloves. To move oil. I asked
> about the ship, and he said, 'What ship?' I hadn't said which one."

**Yes:** "Take his boat. Nobody's in trouble with me. I'd just like to know what to write down."

### Step 1. Talk Toska round (the Upturned Boats)

> Toska has seen you looking at the scarf. You could talk to her.

> "There's no ship here," says Toska. "I've been asked to say that, and I've said it."

| You say | Toska answers |
| --- | --- |
| "You've been bribed." | "We've been paid," says Toska. "It's different. A bribe's when you don't do the work." |
| "The owners would pay you more." | "Then we'd have been paid twice, and nobody would ever pay us again," says Toska. |
| **"Petr only wants to know if anybody's hurt."** | see below |

> Toska thinks about it. "I took a scarf to say there's no ship," she says. "Nobody gave me
> anything to say there's nobody hurt. There's nobody hurt." She looks at the trees, and then
> at you. "We've been doing some painting, up in the wood. I don't suppose I'm supposed to
> mention that either. Mind the wet bits."

### Step 2. Follow the paint (to the Green Valley)

| Room | You see |
| --- | --- |
| Wood's Edge | There's a thumbprint in green paint on a tree by the east path. |
| The Dark Firs | Somebody has dripped green paint down the south path, and tried to cover it with needles. |
| The Stream | A green handprint is drying on a rock, on the west side. Something heavy has been dragged past it. |
| The Windfall, the Storm Stone | No paint here. |

### Step 3. The old boar (the Green Valley)

> Half of this valley isn't leaves. It's whale skins, dozens of them, sewn together and painted green,
> and laid over something forty paces long. An old boar has got hold of one corner and is
> eating it. Somebody underneath is hitting the inside with a spoon. Three crates stand by the
> stream. You could fight, sneak, pray, or read the crates.

- **Fight:** (after the old boar falls) "Is it dead?" says the voice. "Is it *very* dead?"
- **Sneak:** You go in under the skins on the far side, and pull. The corner goes out of the boar's
  mouth like a tablecloth. He looks at where it was for some time, and then goes to see if there
  are any acorns.
- **Pray:** You pray, and there's one clap of thunder over the Storm Stone, out of a clear sky. Every
  pig on the island knows what that means. The old boar goes home at a trot.
- **Read:** The first crate says CLOCK SPRINGS. The second says SPECTACLES. The third says PEPPER.
  You open the third one and throw. The old boar sneezes eleven times, and leaves with his eyes
  streaming.

**Done:**

> Nico Fenn comes out from under the skins with a spoon. "Are you from the family?" he says. "No?
> Good. Then come and hold something."

### Step 4. Wake the rings (the Green Valley)

This is the "work it out" kind. Four metal rings run right round the ship, one for each of the Four
Lords. Asleep, they're only metal. Awake, they fly her.

> Under the skins it's dim and green. The ship lies on her side with her flight bags folded flat, and
> four rings as tall as a house run round her: water, fire, air and stone. All but the stone one are
> dull and cold. Nico is holding a mallet out to you. You could wake the water, fire, air or stone ring.
> Or you could talk to Nico.

`talk nico`:

> "It takes two," says Nico. "One to hit it, and one to hold the other side, or it wakes up lopsided.
> The islanders won't touch them. They say going up is Ondeith's business, and he's got a temper.
> Fire makes it hot, and air goes up when it's hot. But you never light a fire on this ship unless there's water
> running. That's not a rule, that's what happened to the last ship."

| You type | You see |
| --- | --- |
| `wake water` | You hit the ring. It hums, and beads of water run round it, all the way over the top and down the other side. "Good morning," says Nico. |
| `wake fire` | You hit it, and a dull red goes round the ring like a cat looking for somewhere to lie down. The bags twitch. |
| `cast firebolt fire` (mages) | You don't bother with the mallet. The ring swallows your firebolt and glows. "You could have *asked*," says Nico, but he looks impressed. |
| `wake air` | You hit it, and it rings like a glass. The skins lift all along the ship, and settle. She has come upright. Nico wipes his nose on his second scarf. |
| `pray` at the air ring | You ask Arandine, politely. The ring wakes by itself. Nico looks at the mallet, and at you. |
| `wake fire` too soon | "Not without water!" says Nico, and takes the mallet off you until you've calmed down. |
| `wake air` too soon | It gives a sort of cough. "It's got nothing to lift with," says Nico. "It wants to be warm first." |
| `wake stone` | "That one's awake," says Nico. "That one's what's holding her *down*. Leave stone alone." |

The room's line as you go:

1. (above)
2. Water is running round the first ring. Fire and air are still cold. You could wake the fire ring or
   the air ring.
3. Water runs, and the fire ring glows. The air ring is still cold. You could wake it.

**Done:**

> "She'll want a few weeks to fill her bags," says Nico, "and then the first good north wind. Go
> and tell the captain, would you? She's in the city, at the Pig and Shield. She's in the kitchen.
> Don't laugh."

### Step 5. Tell the captain (the Pig and Shield)

> Captain Candro puts the knife down. "All of them? Awake?" She shuts her eyes for a moment. "Tullia owes
> Karl for two winters of beer," she says, "so we're washing up until it's paid. Beppo's at home with his
> wife. I've taken thirty-one parcels round, after dark. A spring for the temple clock. Spectacles
> for a man who hasn't seen his own feet since spring. They'd *paid*, you see. The family said to keep
> the money and send a letter." She takes a thin book out of her apron. "That's all of it, what they
> ordered and what they've asked for next year. Give it to Petr Solny. He's got a mooring. He ought to have a
> say. And this is for you. It's cold up there, and I shan't need it for turnips."

(You have the order book.)

### Back to Petr

> Petr Solny reads the order book standing up. Then he sits down on a barrel and reads it again. "I
> ordered pencils," he says. "In April. I'd forgotten." He feels in his coat, where there's a parcel he
> hasn't opened. "I thought that was from my sister."

**Reward:** 13 gold towers, 4,700 experience, and **the captain's flying cap** (between The Noises
Below, 12 and 3,800, and The Burnt Camp, 14 and 5,100).

> **the captain's flying cap** (head, cloth, armor 1, level 27, rare, int +3): A close leather cap lined
> with fleece, with flaps that button under the chin. It smells of cold air, and slightly of turnip.

No story reward near this level gives intelligence, so this one does.

## 5. The choice: what Petr tells the agent

No right answer, and no points either way.

> "He's buying me dinner again tonight," says Petr. "I can tell him no airship has tied up at my mooring
> this autumn. That's true. He'll write her off and go home, and she's theirs, near enough. They'd
> have to stay away from the Seven Cities, though. Or I show him the book. He'll see there's money in
> us after all, and he'll also see who's got his ship. What would you do?"

**Say no airship has tied up**

> "It's a very truthful sort of lie," says Petr. He has the fish. The next morning Ottavio Prell pays
> his bill, asks for a receipt, and goes home on the first ship that will take him.

- The Gull's Rest: *The table with the view of the quay is empty. There's an airship drawn on it, very small, in
  pencil.*
- Petr, later: "They want to call here four times a year," says Petr. "After dark. I've told them I go
  to bed early."

**Show the agent the book**

> Petr puts the book on the table between the plates. Ottavio Prell reads it, and gets out the other
> notebook, and adds something up. He adds it up again. "They told us it was all turnips here," he says.
> He docks the crew a season's pay for taking the ship, and puts the route back.

- The Gull's Rest: *Ottavio Prell's table has a card on it: RESERVED, SPRING. Morak has put a plate on top of
  it.*
- Petr, later: "She's on the list again," says Petr. "Spring, twice in summer, and autumn. Captain Candro
  says a season's pay was cheap. She's told them so, too, which I wouldn't have."

## 6. Two daily patrols

| Patrol | Level | From | Do | Pays |
| --- | --- | --- | --- | --- |
| Room on the Beach | 25 | Hesk | Kill 2 elephant seals on the Kelp Strand | 1 gold tower, 200 experience |
| Pigs in the Oil | 26 | Toska | Kill 2 wild pigs in the Windfall | 1 gold tower, 250 experience |

- **Hesk:** "There are seals on the kelp, and we need it for the goats. I've asked them to
  move over. I asked with an oar. Two of them would do it." / **Yes:** "West, past the hooks. Don't stand
  downhill." / **Done:** "That's the goats happy," says Hesk. "You can't tell, but they are."
- **Toska:** "The pigs get into the oil sheds. They don't drink it. They roll in it, and then they go
  and stand near the fires. Two fewer, please." / **Yes:** "West from the edge of the wood." / **Done:**
  "Did they smell of anything?" says Toska. "Good."

## 7. Small changes in the city

- **Sea Square** gets one sentence: "At the far end is the airship mooring, a tall iron mast with
  a gull asleep on it." The game has never shown the mooring.
- **Ivas's** line about the late airship stays as it is.
- The island isn't counted with the camps, so its patrols don't move anybody's opinion of you. Petr's story
  counts for the city, as his others would.

## 8. Checked

- **Petr's clue:** Hesk says "What ship?" when Petr has only asked about "the ship". The silk gloves and
  Toska's scarf come from the crew's cargo.
- **Why the islanders take you there:** they sell oil every month, and refusing passengers would look odd.
- **Why the crew hasn't left:** the agent watches the quay, and the rings need two people. The islanders think
  flying is Ondeith's business, and won't touch them.
- **How long it takes:** one trip to the island and one back.
- **The way there and the trail** match the map: south, south, east, south, west from the Landing.
- **Where the rewards come from:** the coins are Petr's, out of the harbor dues. The cap is
  the captain's own.
- **After the story,** the valley's description is still true: she's waiting for her bags to fill, and
  for a north wind to take her home.
- **Names** aren't used anywhere else in the game.

## 9. What building it takes

- A new area file, the boat both ways, and one sentence in Sea Square.
- Five people, one story, one choice and two patrols, all in ways the game can already do.
- One small addition: `pray` or `cast firebolt` at a ring already works for "work it out" tasks.
  `wake` would be a new word, as `turn` was.
- Tests for the map, the whole story each way, the wrong tries, and the choice.
- Fights measured with the simulator before it's called finished. No rule changes.

## 10. As built

Built as above, with these changes:

- **The old boar** is level 28 and ordinary, not level 27 and tough. As drafted, a player of level 27
  won only 11% of fights with him, on average over the ten builds. Now it's 75%.
- **The patrols** pay 100 experience each, not 200 and 250. As drafted they came to 117% and 124%
  of what plain hunting earns, and the tribe lands' patrols were set at about 100%.
- **The captain's cap** comes from Petr with the rest of the reward, since stories pay when
  they're handed in. She says "And I'll send my cap down with it", and Petr says "This came down
  from the Pig and Shield. She says it's yours."
- **The boar really goes** when you sneak, pray or read. He's back later for the next person.
- **The valley's extra line** is shown by `look` to anybody on that part of the story.
  `look skins` isn't a command of its own.
- **No menhir.** Anybody who dies on Keelrest wakes outside the city's West Gate. `help travel` says so.
- **When a trail ends at a task,** the game now says at once what's there. The Shut Door does it too.

Measured, over the ten builds at about the creature's own level (1,000 fights each): seal 90%, skua and pig 89%,
spider 86%, stone spark 92%.
