# Behind the Last Door, levels 90 to 100

Claude's draft, 15 December 2026. **Approved by the user on 15 December 2026
("Yes, approve it"), with all eight recommendations in section 9.** It follows the
user's picks (notes, section 7.15). Every name, line and number is a draft for
the user to change. Measured with `node sim/last-door.js`.
**Half A (the rules) is built (15 December 2026; notes 7.15 has the game's own
numbers, which differ from section 5's for some pairs). Half B (the region) is
built too (15 December 2026).**

What the user picked:
- The place: "Our world, misheard". What the thing wants: "Company". The
  enemies: "Its copies, and the cult".
- Why you go in: "A rescue". The ending: "Home, and the Door shut". You meet the
  thing "Yes, plainly".
- Size: "25 rooms, two bosses". The title at 100: "Warden of Iron Torvah".
- The writing: "no countdowns, no weird number related plot elements, no nodes
  and etc, no AI typical storytelling."

Section 9 has the eight decisions, each with a recommendation.

## 1. Getting there

- **By ship:** "travel door" from Dockside. The families of the missing have
  hired a skipper:
  > Jarek Holub's boat smells of herring and wet dog. There's no dog. He
  > takes you north through the ice as far as it lets him, and a sled takes you
  > the rest. Grusha works the basket. At the bottom Tessik is waiting with his
  > keys. He opens the Last Door just wide enough for you, and locks it again
  > behind you.
- **From the Wardens' Post:** "travel door" there does the same, without the
  boat.
- "travel docks" from the Doorway takes you home.
- It's free and takes no time, like the others. Nobody is turned away for being
  too low in level.
- The room called the Last Door, below the engine, doesn't change. It's still
  shut and locked when you walk up to it, so the level 60 to 70 stories still
  make sense.

## 2. What's going on there

- **Who's missing:** when the engine was singing, people walked north in their
  sleep. Some were stopped on the way. The ones who got all the way in were
  miners, sailors and one whole family, all from Iron Torvah. The cult took
  them through the Door.
- **What's in there:** a huge, soft, blind animal that hears extremely well.
  The cult called it here in the First Age and took it for their god. It isn't
  one (decision 1). People call it the Listener.
- **What it wants:** company. It has lain behind that Door for thousands of
  years listening to the world above, and it likes us. It built a copy of
  everything it could hear, so that people would feel at home.
- **What's wrong with the copy:** it only has what makes a noise. The forge
  rings but isn't hot. The inn roars, and there's no beer. The snow crunches
  and isn't cold. It made wolves from howling and a bear from growling, and had
  to guess the rest. It didn't know people need light, so the cult hung lamps.
- **What's wrong for the people in it:** they're hungry, they're kept awake, and
  they aren't allowed to leave. Nobody has told the Listener, because the cult
  says they're happy.
- **Who's lying to it:** Hessik, the cult's steward. He does all its talking
  to the prisoners, and all their talking to it. As long as it believes him,
  he's the most important person in the place. That's all he wants.
- **How it ends:** you get the prisoners out from under the cult, and you tell
  the Listener the truth. It doesn't like it. It wants them to stay. But the
  guards are dead, the way is open, and people who want to go home walk out. It's
  much too big to come after them. Tessik locks the Door, drops all the keys
  but one down the Drain, and the families go home.
- **One man doesn't come home.** Jan Stanek, a miner, died in there in the first
  month. His friends buried him, and they bring back his cap.

## 3. The rooms (a new area file, `areas/last-door.txt`, 25 rooms)

The copied wilds (9 rooms):

```
 Quiet Fields ------ Bear Wood --------- THE ROOT ---- (east: the Forge)
     |                  |
 THE DOORWAY ------- West Road --------- West Gate --- (east: West Square)
     |                  |                   |
 The Stream -------- Snowfield ------- Mine Mouth ---- (east: the Inn)
```

The copied city (9 rooms):

```
 The Forge --------- The Temple ------- Little House -- (east: Choir Loft)
     |                  |                   |
 WEST SQUARE ------- Long Street ------ The Market ---- (east: Dockside)
     |
 The Inn ----------- Back Lane -------- SICK HOUSE ---- (east: the boat)
```

The cult's end (7 rooms):

```
 Choir Loft -------- Steward's House
     |                  |            \
 Dockside ---------- Guest Hall ------ THE LISTENER
     |                  |
 The Herring Girl -- King's Hall
```

**You can reach 20 of the 25 rooms without meeting a band.** The other five are
the bands' own rooms. One story needs the Guest Hall, and its band holds off
while you're on that step. All of this was checked by script.

**The copied wilds (levels 91-95)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Doorway (campsite) | The frame of the Last Door is as deep as a street. The families have put their tents up in it, with their backs to the locked side. | Marta Rezek, Zofka Dvorak, Jarek Holub |
| The Quiet Fields | Snow that crunches when you step on it and isn't cold. There are no tracks, because tracks don't make a noise. | a wrong wolf |
| The Bear Wood | Trees that creak. They have trunks and branches and no leaves or bark, and some of them don't reach the ground. | a growling bear (tough) |
| The Root (menhir) | The lower end of the same great stone that comes down through the halls above. It's real. The copied city wall stops short of it, and you can walk round the end. | nobody, ever |
| The West Road | Cart ruts and the sound of a cart. There isn't a cart. | nobody |
| The Stream | Running water, by the sound of it. It's a trough of small stones being tipped from one end to the other. | nobody |
| The Snowfield | Open ground where travelers get robbed. It has heard a lot of them being robbed. | a band: 2 copied footpads |
| The Mine Mouth | A way into a hill, propped with real timber. Somebody has been made to dig here, and to fill it in again. | a copied foreman |
| The West Gate | The city's gate, with a very good creak. The towers on each side are flat, like a painted wall. | a band: 3 copied gate guards |

**The copied city (levels 94-98)**

| Room | What it is | Who's there |
| --- | --- | --- |
| West Square | Market-day noise, as loud as you remember it, and an empty square. | nobody |
| The Forge | Hammers ring on three sides of you. There's an anvil, and no fire. | a copied smith |
| The Temple | The singing is beautiful. The altar is a box. Nobody has ever described an altar out loud. | a copied singer |
| The Little House | One room with a real table in it and four real chairs. Somebody has tried hard to make it nice. | a cult housekeeper |
| Long Street | Doors all the way along. They bang. They don't open. | a band: 2 copied watchmen |
| The Market | Stalls with nothing on them, and a great deal of shouting about the price. | a copied haggler |
| The Inn | The Pig and Shield, at its loudest. There's no smell of beer at all, and that's how you can tell. | a copied innkeeper |
| The Back Lane | The lane behind the inn, where the inn's noise goes after closing. | a copied drunk |
| The Sick House | A copied barn with real people in it, lying on sacks. Somebody has stuffed the cracks with rags to keep the noise out. | Anezka Kolar |

**The cult's end (levels 97-100)**

| Room | What it is | Who's there |
| --- | --- | --- |
| Dockside | Gulls, ropes and water, and a quay that stops at a floor of gravel. | a band: 3 cult catchers |
| The Herring Girl | Half a fishing boat. It has the half with the pulleys. | a herring gull (tough) |
| The King's Hall | A hall as big as the songs say it is, with a throne to match. | the King from the Songs (group fight) |
| The Guest Hall | A long room with a bed for each guest, and a bolt on the outside of the door. | a band: 2 cult wardens |
| The Choir Loft | Tiers of stone benches, worn smooth by coils. Most of the choir died a long time ago. | Sessarine, the First Singer (group fight) |
| The Steward's House | Warm, well lit, and stocked with everything the guests haven't got. | Hessik the Steward (named) |
| The Listener's Room | A hollow as big as the harbor. Something gray fills most of it. | the Listener |

## 4. The monsters (18)

| Monster | Level | Kind | Habits | Where | Drops | Weak / resists |
| --- | --- | --- | --- | --- | --- | --- |
| a wrong wolf | 92 | ordinary, animal | waits | Quiet Fields | | weak fire |
| a growling bear | 88 | **tough**, animal | waits | Bear Wood | | weak fire |
| a copied footpad | 85 | ordinary | **on sight**, band of 2 (room 94) | Snowfield | coins | weak lightning |
| a copied foreman | 93 | ordinary | waits | Mine Mouth | coins | weak lightning |
| a copied gate guard | 82 | ordinary | **on sight**, band of 3 (room 96) | West Gate | coins | weak lightning |
| a copied smith | 94 | ordinary | waits | Forge | coins | resists fire |
| a copied singer | 96 | ordinary | waits | Temple | coins | weak lightning |
| a copied innkeeper | 95 | ordinary | waits | Inn | coins | weak fire |
| a copied drunk | 96 | ordinary | waits | Back Lane | coins | weak fire |
| a copied watchman | 88 | ordinary | **on sight**, band of 2 (room 97) | Long Street | coins | weak lightning |
| a cult housekeeper | 97 | ordinary | waits | Little House | coins | weak frost |
| a copied haggler | 98 | ordinary | **on sight** | Market | coins | weak lightning |
| a cult catcher | 84 | ordinary | **on sight**, band of 3 (room 98) | Dockside | coins | weak frost |
| a herring gull | 92 | **tough**, animal | waits | The Herring Girl | | weak fire |
| a cult warden | 90 | ordinary | **on sight**, band of 2 (room 99) | Guest Hall | coins | weak frost |
| Hessik the Steward | 90 | **named** | waits | Steward's House | coins; **the steward's staff** 50% | weak frost |
| the King from the Songs | 100 | **named, huge** (section 5) | waits | King's Hall | coins; **the hammer from the songs** 50% | weak lightning |
| Sessarine, the First Singer | 100 | **named, huge** (section 5) | waits | Choir Loft | coins; **the First Singer's mace** 50% | weak frost |

The cult are Serpents and don't like cold, as below the engine. Named ones come
back an hour after they die.

**The steward's staff** is a rare staff, item level 100, with fire. **The hammer
from the songs** is a rare maul, item level 100, with lightning. **The First
Singer's mace** is a rare mace, item level 100, with frost.

Descriptions:
- **wrong wolf:** The howl is right. The rest is a guess. It's the size of a cow,
  and it has hooves.
- **growling bear:** A great brown heap that growls all the time, breathing in
  and breathing out. It has claws. People do mention the claws.
- **copied footpad:** A man in a hood, with nothing in the hood. "Your money or
  your life," he says. He doesn't know what money is.
- **copied foreman:** A stout figure with a hard hat and a mouth. It shouts the
  things foremen shout, whether or not anybody is working.
- **copied gate guard:** A helmet, a spear and a cough. "Who goes there?" it
  says, and doesn't wait to hear.
- **copied smith:** Two big arms and a hammer on a block of a body. It never
  misses the anvil, and there's never anything on it.
- **copied singer:** A tall robe with a fine voice. Under the robe there's
  only more robe.
- **copied innkeeper:** It has Karl's voice. Karl is a broad man, and somebody
  must have said so, because this one is as wide as the bar.
- **copied drunk:** A coat that falls over things. It knows one song and half of
  another.
- **copied watchman:** A cloak, a rattle and a pair of heavy boots. The boots
  are excellent.
- **cult housekeeper:** A Serpent in an apron, with a ring of keys. She keeps
  the family's house clean, and she keeps the family in it.
- **copied haggler:** All elbows and shouting. It gets hold of your sleeve and
  tells you you're robbing it.
- **cult catcher:** A Serpent with a net over one shoulder and cork on its
  scales to keep it quiet. It brings back people who try to leave.
- **herring gull:** A gull the size of a rowboat, with a voice to match. It wants
  your lunch. They always sounded as if they were bigger.
- **cult warden:** A Serpent in a clean gray robe, with a club. It calls the
  prisoners "guests" and looks at the beds, not at them.
- **Hessik the Steward:** A sleek old Serpent in a good wool coat that belonged to
  a sailor. He has had a long and comfortable life, and he plans to go on having
  it.
- **the King from the Songs:** King Borz, as the taverns sing him: as tall as
  a house, with an iron beard and a hammer that breaks mountains. You've met
  people who have met the king. He's about your height.
- **Sessarine, the First Singer:** An enormous Serpent, white with age. She led
  the choir that called the Listener. She has been singing to it ever since, and
  it has never once told her it's a god.

## 5. The two group fights

Both are optional. No quest needs them, and neither attacks first. Anezka warns
you: *"Don't go into the King's Hall by yourself, and leave the old white one in
the loft alone. I've run out of bandages."*

- **The King from the Songs** is a copy, made out of tavern songs.
- **Sessarine, the First Singer** is the cult's oldest member, and the one who
  still believes.

They use the same "huge" rule as Ymra and the warlords, at level 100: blows of
76-118. I'd give them a little more than the usual Hits, 2,912 instead of 2,496
(decision 2). Neither weakens the other, so it's two separate fights.

| All level 100 | The usual 2,496 Hits | **2,912 Hits (drafted)** | 3,328 Hits |
| --- | --- | --- | --- |
| Alone, priest of Ilomadar | 23% | **10%** | 3% |
| Alone, any other class | 0-1% | **0%** | 0% |
| Warrior and priest of Ilomadar | 99% | **99%** | 97% |
| Rogue and priest of Praxas | 76% | **57%** | 45% |
| Two players without a priest (4 pairs) | 1-59% | **0-36%** | 0-20% |
| Three players without a priest (3 teams) | 88-99% | **67-98%** | 46-93% |
| Three players with a priest (2 teams) | 100% | **100%** | 99-100% |

This model has been kind to warrior and priest every time. For the warlords it
said 98%, and the game's own code said 74-78%. Expect something like that again.
I'll measure it that way in half A.

## 6. People and quests

Three stories and two dailies. The stories come in order, each offered once the
one before is finished, because the last one brings everybody together. It's
longer than usual, and one player can finish it.

### Marta Rezek (the Doorway)

- **Who she is:** a laundress from Net-Menders' Street. Her husband Matej is a
  miner. He and the men on his shift walked north together.
- **Description:** A square-built human woman with red hands and her sleeves
  rolled up. She has brought clean shirts for the whole shift.
- **Room line:** "Marta Rezek is here, folding the same shirts again."
- **Talk:** *"We can hear him from here, some days. He tells jokes. He's telling
  them very badly, and Matej never tells a joke badly, so something's wrong."*

**Daily: Wrong Wolves** (suggested level 92)
- Offer: *"There's a thing out in the fields that howls all night. Zofka hasn't
  slept. Would you see to it?"*
- Accept: *"It isn't a proper wolf. Watch the hooves."*
- Step: kill the wrong wolf.
- Hand in: *"That's better. There'll be another along, but she'll get one
  night."*
- Reward: 300 experience, 6 silver moons.

**Story: The Night Shift** (suggested level 94)
- Offer: *"He went to bed on a Tuesday, and I woke up and the door was open. His
  boots were still there. The whole shift went, all the same night. I
  want him home. I want all of them home, they've got wives as well."*
- Accept: *"They'd have put miners to digging, wouldn't they? Try the mine. He's
  got a gap in his teeth and he'll be talking."*
- Steps:
  1. **The Mine Mouth** (a task). Hint: *"A figure in a hard hat shouts at an
     empty tunnel. The shift board is on a post beside it. You could fight it,
     sneak past, pray, or read the board."*
     - Fight: kill the copied foreman. *(The board is on a post behind it. The
       men's names are on it. 'To the forge' is written beside most of them.)*
     - Sneak: *"You walk in behind it with a shovel on your shoulder. The tunnel
       goes nowhere. They've dug it out and filled it in, over and over. A cap
       hangs on a nail at the end, with 'J. Stanek' inked inside."*
     - Pray: *"You pray. The shouting stops for a moment, and you can hear
       hammers, a good way off, and a man coughing who isn't a copy."*
     - Read (the board): *"It's the shift's own board, in chalk. Most of the
       names say 'to the forge'. One of them, Jan Stanek, has been crossed out
       gently, with the date."*
     - Done: *"(They were here, digging for the sound of it. Most of them
       have been moved to the forge.)"*
  2. **The Forge** (a task). Hint: *"A pair of big arms is hammering on an empty
     anvil. Real miners are lined up on the far side, hammering too. A list of
     orders is pinned to the wall. You could fight it, sneak in, pray, or read
     the orders."*
     - Fight: kill the copied smith. *(The miners go on hammering for a bit. Then
       one of them puts his hammer down, and they all do.)*
     - Sneak: *"You pick up a hammer and join the end of the line. The man next
       to you doesn't look round. 'Are you real?' he says. You tell him Marta
       sent you. He has to wipe his face."*
     - Pray: *"You pray, and the smith lowers its arms and stands there. The
       miners look at it, and at you, and at the door. 'Is that allowed?' one
       says."*
     - Read (the orders): *"'Hammering from waking to sleeping. Coughing is
       permitted.' It's signed by the Steward. You take it down and tell them
       it's been changed. They're miners. They know what to do with a
       cancelled shift."*
     - Done: *"(They're worn out, and they can walk. Matej isn't here. He got
       taken to the inn, for the jokes.)"*
  3. **The Inn** (a task). Hint: *"A very wide innkeeper is roaring at an empty
     room. A thin man with a gap in his teeth is standing on a table. A notice is
     nailed to the table leg. You could fight the innkeeper, sneak in, pray, or
     read the notice."*
     - Fight: kill the copied innkeeper. *(The thin man gets down off the table.
       "I've told the one about the goat till I hate the goat," he says.)*
     - Sneak: *"You sit down in front and laugh in the right place. He stops
       halfway through a word. Nobody has laughed in the right place since he
       got here."*
     - Pray: *"You pray. For the first time since you came in it's quiet. 'Oh,
       thank you,' says the thin man, and sits down on the floor."*
     - Read (the notice): *"'The guest will be amusing. The guest will stop when
       told.' You tell him to stop. 'On whose say-so?' he says. 'Marta's,' you
       say."*
     - Done: *"(You've found Matej. He wants to fetch something from the mine,
       and then he wants to go home.)"*
  4. **Back to Marta.**
- Hand in: *Matej is sitting on an upturned bucket in a clean shirt, and Marta is
  holding his hand and not saying much. The rest of the shift are eating. After a
  while he takes a miner's cap out of his jacket. "Jan Stanek," he says. "His
  chest went, the first month. We buried him decently. I'll have to go and
  see his mother." Marta says she'll go with him. He gives you the head of a pick,
  worn down small. "That's from my first job. It was in my pocket when I
  walked. You have it."*
- Reward: 24,000 experience (30% of a level at 94), 42 gold towers, and
  **Matej's lucky pick** (a rare trinket, item level 95, +9 Strength).

### Zofka Dvorak (the Doorway)

- **Who she is:** a grandmother from the lower city. Her son Radek, his wife
  Lenka, and their children Ana and Tomas were all taken. She sleeps badly and
  was up that night. She saw them go and couldn't stop them.
- **Description:** A tiny old human woman in a great many shawls, sitting on a
  trunk. The trunk is full of the children's winter things.
- **Room line:** "Zofka Dvorak is here, on a trunk, knitting something small."
- **Talk:** *"I stood in the door and they walked round me. My own son. He said
  'excuse me'. He was fast asleep, and he said 'excuse me'."*

**Story: A Place at the Table** (suggested level 97)
- Offer: *"The skipper's men have seen them. They're alive, they're in a house,
  and they won't come out. They've been asked, through the door. Lenka said,
  'There's nothing to go back to.' What has somebody told that girl?"*
- Accept: *"Find out what they've been told. And if they won't believe you, ask
  Radek who broke the blue jug. He's always let me blame the cat. And here, take
  Ana her mitten."*
- Steps:
  1. **The Temple** (a task). Hint: *"A robe with nobody in it is singing. A real
     man stands beside it, singing the low part with his eyes shut. The order of
     service is on the wall. You could fight the singer, sneak in, pray, or read
     the order of service."*
     - Fight: kill the copied singer. *(The man opens his eyes. "You shouldn't
       have done that," he says. "They'll be angry with Lenka." He hurries off
       home before you can stop him.)*
     - Sneak: *"You stand next to him and hum. 'Is it true?' he says, without
       moving his lips. 'About the city?' You ask him what about the city. He
       looks at you, and then a housekeeper comes to take him home."*
     - Pray: *"You pray, and he joins in. He knows all the words. 'We light one
       for my mother,' he says afterward. 'She'd have been in the house when it
       burned.'"*
     - Read (the order of service): *"It ends with a prayer for the people of
       Iron Torvah, 'who died in the fire'."*
     - Done: *"(Radek thinks Iron Torvah burned down, and that his mother's
       dead.)"*
  2. **The Market** (a task). Hint: *"A thing that's mostly elbows is shouting
     prices at a tired young woman with an empty basket. Letters are stuck on a
     spike on its stall. You could fight it, sneak past, pray, or read the
     letters."*
     - Fight: kill the copied haggler. *(The young woman has gone. She's left her
       basket, and there's a letter in it, to Zofka. It says they're all sorry
       they weren't there.)*
     - Sneak: *"You get to her side of the stall. 'We were told about the fire,'
       Lenka says. 'A man came in from outside. He'd seen it.' You ask what he
       looked like. She thinks about it. 'He had a hood,' she says."*
     - Pray: *"You pray, and the haggler lets go of her sleeve. Lenka is staring
       at your boots. There's harbor mud on them. 'Where did you get that?' she
       says."*
     - Read (the letters): *"They're from Lenka, to her sisters and to Zofka, and
       none of them has been sent. The Steward has written on the top one: 'Let
       her go on writing. It keeps her calm.'"*
     - Done: *"(The cult had a copy play a survivor. Lenka is starting to
       wonder.)"*
  3. **The Little House** (a task). Hint: *"A Serpent in an apron is laying a
     table. The family sit round it with their hands in their laps. A sheet of
     house rules hangs by the door. You could fight her, sneak in, pray, or read
     the rules."*
     - Fight: kill the cult housekeeper. *(The children have gone under the table.
       You ask Radek who broke the blue jug. He goes red up to his ears. "She
       knows?" he says. And then: "She's alive?")*
     - Sneak: *"You get in by the window while she's at the cupboard, and ask
       Radek in his ear who broke the blue jug. He stands up so fast the chair
       goes over. 'Get your coats,' he says."*
     - Pray: *"You pray. The housekeeper puts the plates down and goes and stands
       outside. 'It's Grandma's knitting,' says Ana, who's looking at the mitten
       in your belt. 'It's new. It's got my name in.'"*
     - Read (the rules): *"'The family will talk at meals. The family will laugh
       in the evening. The child may cry.' Radek reads it with you. He's read it
       every day, and it's as if he hasn't seen it before. You tell him about the
       jug."*
     - Done: *"(They know it was a lie. They're coming home.)"*
  4. **Back to Zofka.**
- Hand in: *Tomas has got the trunk open and is wearing all of it. Zofka has Ana
  on her knee and one hand on Radek's sleeve, and she doesn't let go of it the
  whole time you're there. "I knew it wasn't the cat," she tells him. Lenka
  laughs, and then she's crying, and Zofka moves up to make room for her on the
  trunk. She takes off the top shawl and gives it to you. "I've got others," she
  says.*
- Reward: 24,700 experience (30% of a level at 97), 43 gold towers, and
  **Zofka's shawl** (a rare cloak, item level 100, +9 Spirit).

### Jarek Holub (the Doorway)

- **Who he is:** skipper of the *Herring Girl*. His crew got up from their bunks
  one night off the northern ice and walked away over it. He was on watch, and he
  was drunk, and he tells people so.
- **Description:** A big, stooped human in an oilskin, gray in the beard and
  steady on his feet. There's a mug of tea in his hand. He's had nothing else
  since the spring.
- **Room line:** "Jarek Holub is here, coiling rope for a boat with no crew."
- **Talk:** *"I brought the families for nothing. I'd bring them every week. I
  was supposed to be on watch."*

**Story: Everybody Home** (suggested level 99)
- Offer: *"You've been in further than any of us. There's my crew still in there,
  and others, and some who can't walk. There's a midwife looking after them,
  Anezka Kolar. I want to take everyone home in one go, before that lot get wise
  and move them. Will you set it up with her?"*
- Accept: *"I've got sleds, and I've got room. Tell her there's room."*
- Steps:
  1. **The Sick House:** talk to Anezka Kolar. *"Room for all of them? You're
     sure? Then this is what I need. I need hands to carry, and that's the skipper's own
     crew, they're hauling ropes on that silly boat. I need the Guest Hall
     unbolted. And I need Hessik out of the way, because he'll have the catchers
     on us before we reach the gate."*
  2. **The Herring Girl** (a task). Hint: *"Sailors are hauling on ropes that
     aren't tied to anything, under a gull the size of a boat. A page of the log
     is pinned to the mast. You could fight the gull, sneak aboard, pray, or read
     the log."*
     - Fight: kill the herring gull.
     - Sneak: *"You climb the side it isn't on and take hold of a rope. 'Jarek's
       at the Door,' you say. 'Sober?' says the mate. You say yes. They tie off
       the ropes, out of habit, and come."*
     - Pray: *"You pray. The gull folds up its wings and puts its head under one
       of them. The crew climb down past it in their socks."*
     - Read (the log): *"It's the mate's writing. 'Hauled ropes. No fish.' It
       says the same on every page. You write 'Going home' under the last one,
       and show it to him."*
     - Done: *"(The crew have gone to Anezka, to carry the sick.)"*
  3. **The Guest Hall** (a task). Hint: *"Two Serpents in gray robes sit by a
     bolted door. The bed list hangs between them. You could fight them, sneak
     in, pray, or read the list."*
     - Fight: kill the two cult wardens. *(You draw the bolt. Nobody comes out. "It's
       all right," you say. "It's a real person," somebody says inside, and then
       they come.)*
     - Sneak: *"You oil the bolt with lamp oil and draw it while they're eating.
       The people inside are already dressed. They've been ready every night for
       months, in case."*
     - Pray: *"You pray. One of the wardens looks at the bolt for a long time, and
       then draws it and goes away. The other one goes after it, to argue."*
     - Read (the list): *"It gives each guest a bed and a use: 'snores', 'sings',
       'quarrels'. You tell the wardens the Steward wants the lot of them at the
       Sick House, now. They're used to being told."*
     - Done: *"(The hall's empty. They're all going to the Sick House.)"*
  4. **The Steward's House** (a task). Hint: *"A Serpent in a sailor's coat is
     writing at a desk, with a fire behind him and a ham in front of him. His
     report is drying. You could fight him, sneak in, pray, or read the
     report."*
     - Fight: kill Hessik the Steward.
     - Sneak: *"You lock his door from the outside, and then the shutters. It
       takes him some time to notice. You hear him try the handle, and then try
       it again."*
     - Pray: *"You pray. Hessik waits politely for you to finish. Then he sees the
       sailors behind you, and whose coat he's wearing. He takes it off without
       being asked, and they shut him in his own cellar."*
     - Read (the report): *"'The guests are content and ask for nothing.' You read
       it out loud at the window, with the whole Guest Hall going by outside.
       They have a good deal to say about it. Hessik leaves by the back, and he
       doesn't stop at the catchers to give any orders."*
     - Done: *"(Nobody's giving the cult orders now. The way out's clear, except
       that it goes past the Listener, and it has heard you.)"*
  5. **The Listener's Room:** talk to the Listener (below).
  6. **Back to Jarek.**

**The Listener**
- **Description:** An animal as big as a warehouse, gray and smooth and soft, like
  a seal without a head. It has no eyes. One whole side of it is folded into an
  ear, taller than you are, and the ear is turned toward you. It has a mouth low
  down, and it speaks slowly, in a Net-Menders' Street accent.
- **Room line:** "The Listener is here. It fills most of the room."
- **Talk, before you're on that step:** *"'Come in,' it says. 'Are you one of the
  guests? Hessik says the guests are happy.'"*
- **Talk, on that step:** *"'They're leaving,' says the Listener. 'I can hear
  shoes. Hessik said they were happy.'*

  *You tell it that Hessik lied. You tell it they were hungry, and locked in, and
  that Jan Stanek died of it.*

  *It doesn't say anything for a while. 'I didn't know they ate,' it says. 'I
  heard plates. I made plates.' Then it says, 'I'd like them to stay.'*

  *'No,' says a woman behind you. It's Lenka. She's brought the children out
  this way because it's the shortest. 'We're going home. You should have asked
  us, and we'd have said no then, too.'*

  *The great ear turns and follows her all the way out. It could lie down across
  the way, and it doesn't. 'I should have asked,' it says. 'I don't think I
  wanted to hear it.'"*
- **Talk, once the story's done:** *"'It's quiet,' it says. 'Sessarine still
  sings. I've asked her to stop.'"*

- Hand in: *They come through the Doorway in twos and threes, the sick on
  blankets with a sailor at each corner. Jarek shakes hands with his crew one at
  a time. The mate doesn't let go of his. "You look terrible," the mate says.
  "Tea," says Jarek. When the last of them is through, Tessik and Issa push the
  Door shut between them, and he turns the lock. He takes the ring of keys, pulls
  one off it, and gives the rest to Issa, who goes and drops them down the Drain.
  "One," he says, "for the cult is still in there and somebody must hunt it. You
  I will let through. Nobody else, and nobody out." Jarek gives you his ring. "I
  used to swear by it," he says. "Better you have it than I start again."*
- Reward: 25,200 experience (30% of a level at 99), 44 gold towers, and **the
  skipper's ring** (a rare ring, item level 100, +9 Health).

### Anezka Kolar (the Sick House)

- **Who she is:** a midwife. She could have slipped out months ago, and stayed
  because of the people who can't walk.
- **Description:** A thin human woman with a good straight back, a torn apron and
  somebody else's boots. She looks you over the way she'd look over a patient.
- **Room line:** "Anezka Kolar is here, tearing a sheet into strips."
- **Talk:** *"If you've any food, it goes there. If you've any bandages, I'll kiss
  you. Mind the man by the door, he's only just got off to sleep."*

**Daily: Closing Time** (suggested level 96)
- Offer: *"Listen to that. It's the drunk out in the lane. It isn't even a person,
  it's a coat that sings. I've people in here who need to sleep to live."*
- Accept: *"Shut it up, however you like."*
- Step: kill the copied drunk.
- Hand in: *"Oh, that's lovely. Sit down for a minute, if you want. It'll be back
  tomorrow."*
- Reward: 310 experience, 6 silver moons.

### What changes afterward

- **The Night Shift:** Matej is in the Doorway with Marta, telling a joke
  properly. The forge has only one hammer going. Jan Stanek's cap is gone from
  its nail.
- **A Place at the Table:** the family are in the Doorway, with the children
  asleep on the trunk. The Little House has its chairs pushed back and nobody in
  it.
- **Everybody Home:** the Guest Hall stands open and empty. Anezka is in the
  Doorway, asleep sitting up, and the Sick House is empty. *Her daily moves to the
  Doorway with her: there are still people there too sick to travel.* Back below
  the engine, Tessik wears one key.
- As everywhere, the monsters stay, and each player sees their own version.
- In every quest room the monsters hold off while you're on that step.

### At level 100

Reaching 100 gives you the title, with a line to you and one to everybody playing:
- To you: *"A letter catches up with you. It has the city's seal on it and
  Captain Vorta's handwriting. The council has voted, and the king has signed
  it. You are a Warden of Iron Torvah. There's no money in it. You can walk
  through any gate in the city, at any hour, and people will get up to let you
  in."*
- To everybody: *"Iron Torvah has a new Warden: <name>."*

The title shows after your name in "who" and when somebody looks at you. It
doesn't change any rule.

## 7. Gear, tiers 95 and 100

Made by the approved formulas (`design/gear-draft.md`).

| Tier | Name | Line on each item |
| --- | --- | --- |
| 95 | true-cast | Poured, cooled and finished by a smith who could see what he was doing. |
| 100 | Torvah-made | The best work the city can do, and it's stamped with the city's own mark. |

| Tier | Dagger | Sword | Greataxe | Staff | Bow | Arquebus |
| --- | --- | --- | --- | --- | --- | --- |
| 95 | 20-42 | 21-44 | 22-48 | 20-43 | 21-44 | 25-54 |
| 100 | 21-44 | 22-46 | 23-50 | 21-45 | 22-46 | 26-56 |

Whole-set armor at 95 and 100: heavy 99 and 104, medium 75 and 79, light 51 and
54, cloth 24 and 26. (Rounding piece by piece may move these by one.)

**Prices:** an hour of hunting measures 14t 8m at 95 and 15t 9m at 100, more than
before because the level 95 skills make fights shorter. Both would be priced at
15t 3m an hour: a sword about 15t 5m, a greataxe about 38t, an arquebus 153t. The
same four city shops sell them, one of each a day.

**Mastercrafted pieces give +9 to a stat** (decision 3). Even fight / a monster 3
levels above, average of the ten builds:

| Gear | Level 95 | Level 100 |
| --- | --- | --- |
| What the tuning assumes | 99 / 88 | 99 / 92 |
| Shop gear only | 73 / 29 | 76 / 33 |
| 6 mastercrafted pieces at +8 | 99 / 86 | 99 / 87 |
| **6 mastercrafted pieces at +9 (drafted)** | 99 / 89 | 99 / 90 |
| 6 mastercrafted pieces at +10 | 100 / 92 | 99 / 92 |
| 9 mastercrafted pieces at +9 | 100 / 98 | 100 / 97 |

So far it has gone up by one every two tiers: +8 at 85 and 90.

## 8. The level 95 skills, measured

Win % against an even monster / one 3 levels above / one 5 above, buffs cast
first, 1,500 fights a number. The goals are about 95 / 65 / under 20. "Without"
means without the level 95 skill. Two or three points either way can be chance.

| Class | Skill | Level 95 without | with | Level 100 without | with |
| --- | --- | --- | --- | --- | --- |
| Warrior | Last stand | 99/81/45 | 100/92/66 | 100/85/55 | 100/93/75 |
| Rogue | Finishing blow | 97/80/46 | 99/84/54 | 98/81/48 | 99/86/61 |
| Scout | Heartseeker | 96/78/38 | 98/86/50 | 96/77/40 | 98/84/51 |
| Mage | Skyfall | 98/93/83 | 99/96/89 | 98/93/83 | 99/95/89 |
| Priest, Ilomadar | Call back | 99/83/48 | same | 100/89/62 | same |
| Priest, Krakatal | Call back | 100/90/62 | same | 100/93/74 | same |
| Priest, Praxas | Call back | 100/94/67 | same | 100/95/80 | same |
| Holy warrior, Ilomadar | Judgment | 93/53/15 | 98/82/46 | 96/69/27 | 99/89/63 |
| Holy warrior, Krakatal | Judgment | 95/61/23 | 100/88/65 | 98/75/36 | 100/95/76 |
| Holy warrior, Praxas | Judgment | 96/61/19 | 99/87/56 | 98/71/33 | 100/91/67 |

- **Last stand is right as approved.** It's free to use, like Iron stance. For
  bands it takes a warrior from 92-98% to 95-99%.
- **Finishing blow is right as approved.** It's worth 4 to 5 points against one
  foe 3 above, 3 to 5 against a pair, and up to 5 against three. A foe has to be under a quarter
  of its Hits, and it costs 10 Stamina each time.
- **Heartseeker is right as approved,** worth 7 to 8 points against one foe 3
  above. Doubling its damage would put scouts at 97-98%, which is too much.
- **Skyfall does nothing for a mage against a band as approved,** and can cost
  you. A mage against a band would rather have cast Thunderclap (decision 4):

  | Mage against, level 96 / 99 | No Skyfall | As approved, half to the rest | Full damage to all, as drafted |
  | --- | --- | --- | --- |
  | A pair, 9 below | 96 / 88% | 91 / 84% | 94 / 86% |
  | Three, 14 below | 90 / 82% | 82 / 72% | 89 / 82% |

  At full damage to all it costs nothing against a band and helps by 2 to 6
  points against one strong foe. It's still not the spell for a crowd. Making
  it stronger as well isn't an option: with half as much damage again, a mage
  won 97-98% against a foe 5 levels above (a small run of 200 fights).
- **Judgment is the biggest of the six,** worth 20 to 29 points against one foe 3
  above. Holy warriors were the weakest alone at every step since 55, and this
  brings them level with everybody else, so I'd leave it as approved.
- **Call back can't be measured in fights.** It brings back a player who has
  died. It'll be tested on the game's own code in half A. It's no use to somebody
  playing alone (decision 5).

**Everybody ends up well above the goal** of 65% against a foe 3 above, at 82 to
96%. It was 83 to 93% at 85 and 90 for every class but the holy warriors, and
they've now caught up. I haven't tried to fix that here. It would mean changing
how monsters grow, which touches every region.

**Price: 63 gold towers**, the class plan's figure, about 4 hours of hunting at
95.

## 9. Decisions

1. **What the Listener is:** a lonely animal that hears very well, which the cult
   took for their god. Your World Bible has the cult calling on an outside god, so
   this says they got something else. Recommended: yes. It can be met and talked to
   without making a god ordinary. The other way is to make it a servant of that
   god.
2. **The two bosses: 2,912 Hits instead of the usual 2,496?** Recommended: yes.
   They're the last and hardest fights in the game, and at the usual Hits a lone
   priest of Ilomadar wins 23% of the time.
3. **Mastercrafted pieces at 95 and 100: +9 or +8?** Recommended: +9. It keeps 6
   pieces about level with what the fights are tuned for.
4. **Skyfall: full damage to every foe, instead of half to the rest?** This
   changes an approved spell. Recommended: yes. *Doubled since, at the user's
   request, 15 December 2026 (notes 7.15).*
5. **Call back: also useful alone?** As approved, it only helps another player who
   has died, and you mostly play alone. It could also bring your own corpse to
   you, once an hour, sharing its hour with "recover". This changes an approved
   spell. Recommended: yes.
6. **The people in the Little House were told Iron Torvah burned,** like the west
   did. It's the only use of the Burn here, and it's a lie. Recommended: yes.
7. **One of the missing has died,** Jan Stanek, before you get there. Recommended:
   yes. A rescue where nobody was really harmed would let the Listener off too
   easily.
8. **After the ending, Tessik still lets you in,** because the cult is still in
   there, so you can go on hunting at 100. Recommended: yes. The Door is shut to
   everybody else for good.

## 10. How the fights measure

All with the gear the tuning assumes, ten builds, 1,500 fights a line.

| Fight | Average win | Lowest |
| --- | --- | --- |
| One monster at your level, waits (91-100) | 97-99% | holy warriors 93% (93) |
| One monster at your level, on sight | 95-98% | mage 87% (91) |
| A pair, 9 below the room (94 / 97 / 99) | 94 / 95 / 91% | scout 78 / 81 / 69% |
| A band of three, 14 below the room (96 / 98) | 93 / 92% | rogue 72 / 70% |
| Growling bear, tough 88, at 94 | 77% | mage 12% |
| Herring gull, tough 92, at 99 | 80% | mage 19% |
| Hessik, named 90, at 97 | 51% | mage 0%, scout 2% |
| Hessik, named 90, at 100 | 71% | **mage 0%, scout 9%** |

None of these count a weakness to fire, frost or lightning.

- **Mages and scouts still can't beat a named monster alone,** and a mage will
  struggle with the gull. Both steps can be done without a fight, like every other
  one, so every class can finish the last story alone.
- Rogues are now the weakest against bands of three. There's a way round every
  band.

| Quest | Time | Reward | Against hunting, per hour (xp, coins) |
| --- | --- | --- | --- |
| Wrong Wolves (92) | about 12 min | 300 xp, 60 bits | 99%, 99% |
| Closing Time (96) | about 11 min | 310 xp, 60 bits | 96%, 95% |
| The Night Shift (94) | about 33 min | 24,000 xp, 42t, rare trinket | a one-off |
| A Place at the Table (97) | about 31 min | 24,700 xp, 43t, rare cloak | a one-off |
| Everybody Home (99) | about 71 min | 25,200 xp, 44t, rare ring | a one-off |

**How long 90 to 100 takes:** 850 kills at about 8 minutes each, so about 115
hours alone, the same as 80 to 90. The three stories are worth about 10 hours of
hunting and take a little over 2.

## 11. What gets built

- **Half A, the rules:** the level cap to 100; gear tiers 95 and 100 with +9
  drops; the level 95 skills at the trainers; the Warden title; both group bosses
  and the skills that need friends measured on the game's own code; tests.
- **Half B, the region:** the ways in from Dockside and the Wardens' Post; the 25
  rooms, 18 monsters and six rare items; Marta, Zofka, Jarek, Anezka and the
  Listener with their five quests; the changes afterward; the help, the area map
  and the "Journeys so far" line; tests, the checker, and a browser walk at
  desktop size.

## 12. Claude's additions (each needs the user's yes)

1. **The people:** Marta Rezek ("she") and Matej ("he"); Zofka Dvorak ("she"),
   Radek ("he"), Lenka ("she"), and the children Ana ("she") and Tomas ("he");
   Jarek Holub ("he") and his mate; Anezka Kolar ("she"); Jan Stanek ("he"),
   dead; Hessik ("he") and Sessarine ("she"). All human except the last two, who are
   Serpents. The Listener is "it". With their descriptions and lines.
2. **How people got there:** they're sleepwalkers from when the engine sang, who
   got all the way in. You picked that the cult takes people. Here the song
   brought them and the cult took them through the Door.
3. **Hessik's lies,** to the Listener and to the prisoners.
4. **The King from the Songs,** a copy of King Borz as taverns sing about him.
5. **The copied city uses real places:** West Square, the West Gate, the Temple,
   Dockside and the Pig and Shield, with Karl's voice.
6. **Tessik and Issa shut the Door** at the end, and the spare keys go down the
   Drain.
7. **The Root goes down this far,** and the Listener can't hear it.
8. **All the rooms, monsters, levels and descriptions,** and what each is weak to
   or resists.
9. **The gear names** (true-cast, Torvah-made).
10. **The six rare items:** the steward's staff, the hammer from the songs, the
    First Singer's mace, Matej's lucky pick (+9 Strength), Zofka's shawl (+9
    Spirit) and the skipper's ring (+9 Health).
11. **The letter at level 100,** and the line everybody sees.
12. **No salvage here.**
