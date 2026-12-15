# Below the engine, levels 60 to 70

Claude's draft, 15 December 2026. **Approved by the user on 15 December
2026 ("Yes, approve it"), with all six recommendations in section 9.** It follows the
user's picks (notes, section 7.12): below the engine, what the old cult
called, the Serpent cult and its guards as the enemy, and 25 rooms with one
optional group boss. Every name, line and number is a draft for the user to
change. Measured with `node sim/below.js`.

Section 9 has the six decisions, each with a recommendation.

## 1. Getting there

- **On foot:** down from the Throat, which gets a new way down. Its text
  changes from "All of them are shut, and none of them has a handle on this
  side" to "All of them are shut but one, and that one was opened from the
  inside."
- **By basket:** "travel below" from the Tally House, so nobody has to fight
  past the Long March every time:
  > Grusha moves a shelf. There's a shaft behind it, and a basket, and a
  > great deal of rope. "Plates went down, food came up," she says. "I've
  > greased it. Don't look at the knots." It's a long way, and dark, and you
  > can hear her counting.
- "travel tally" from the Wardens' Post takes you back to the Tally House.
- Nobody is turned away for being too low in level.

## 2. What's going on down there

- **The doors weren't built to keep people out.** When the Serpent cult
  called on its outside god, something answered. The last sane Serpents
  shut the cult in with it and gave the keys to the lizard folk, the only
  people they had never enslaved (decision 4).
- **The cult is still alive, in a way.** They slept on stone shelves in the
  dark. They've changed: too long, too thin, some with skins that don't fit.
  They have no hands of their own, and they want some.
- **What they called started the engine.** It's behind the Last Door's
  diggings, and it needs digging out. A song that brings workers is exactly
  what it wants. Nobody ever sees it. It's never named. Players see only
  what it does: breathing, warmth, dust that lies in rings, and once, a
  knock.
- **A Black Keep party came in and didn't come out**, all but one of them.
- **How it ends:** the tunnel is brought down and the door is watched again.
  What's behind it is still there and knows that somebody heard it. That's
  left for you, for 70 and up.

## 3. The rooms (a new area file, `areas/below.txt`, 25 rooms)

The shut halls (10 rooms), under the Throat:

```
   The Drain ---------- Sleepers' Hall ------ Counting Stair
   : (down)                  |                  : (down)
      |                      |                     |
   THE ROOT ------------ Shed Gallery ------- Lost Camp
                             |                     |
                       Scratched Door ------ Cold Kitchens
                             |
 WARDENS' POST --------- OPEN DOOR (up: the Throat)
```

The cult's halls (15 rooms), one level further down:

```
 High Nest              The Edge            Listening Cell
      |                      |                     |
   The Dig ------------- Last Door ---------- Robing Room
                             |
 Silted Pool -------- Lightless Garden ------ Long Table
      |                      |                     |
 Hall of Hands -------- Quiet Street ------- Teaching Room
      |                      |                     |
 Drain's Foot -------- Mask-Makers' Row ------- Stair's Foot
   : (up: Drain)                              : (up: Counting Stair)
```

There are two ways down: the Counting Stair, past a band, or the Drain, past
one crawler. **By the Drain you can reach the Last Door and the Edge without
meeting a band.** It's there for scouts and anyone else who can't face three
at once.

**The shut halls (levels 61-65)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Open Door | A door as thick as a house, standing open. The bar lies on the floor, inside. | nobody |
| The Wardens' Post (campsite) | A guardroom with chairs, a hearth and a low lintel. It was made for somebody with legs. | Tessik |
| The Scratched Door | The inside of a second door, scratched from floor to ceiling. | a turned guardian |
| The Cold Kitchens | Ovens big enough to walk into, and gray fat a hand deep on the floor. | a larder toad (tough) |
| The Shed Gallery | Shed skins hung up in a row, oldest first. The later ones have too many ribs. | an empty skin |
| The Root (menhir) | A standing stone that comes down through the ceiling and goes on through the floor. | nobody, ever |
| The Lost Camp | Black Keep tents pitched in neat rows on a stone floor. Eleven beds, and only one slept in lately. | Ilse Varga |
| The Sleepers' Hall | Stone shelves from floor to ceiling, with something coiled on most of them. | a band: 2 woken sleepers |
| The Counting Stair | A ramp with a mark cut for every slave who went down it. Nobody cut any for coming up. | a band: 3 stair-guards |
| The Drain | A round stone pipe, dry, with a draft blowing down it, not up. | a drain crawler |

**The cult's halls (levels 64-70)**

| Room | What it is | Who's there |
| --- | --- | --- |
| The Drain's Foot | Everything the city ever dropped, sorted into heaps by size. | a blind white crab |
| The Stair's Foot | A wide landing with rings worn in the stone, where people waited. | nobody |
| The Mask-Makers' Row | Small workshops, and a wall of masks with human faces. They're very good. | a mask-maker |
| The Hall of Hands | Gloves, gauntlets and carved wooden hands, thousands of them, hung in pairs. | a band: 2 hand-takers |
| The Quiet Street | A street of round doors, all closed. Your own steps come back a moment late. | nobody |
| The Teaching Room | Low benches in rows, a slate, and a pointer worn thin. | a cult teacher |
| The Silted Pool | Warm gray water. Rings spread across it from the middle, over and over. | a pool mother (tough) |
| The Lightless Garden | Beds of pale things as tall as you that lean toward your lamp. | a garden walker |
| The Long Table | A table for two hundred, laid, with the food long since gone to stone. | a band: 3 feasters |
| The Last Door | The thickest door of all. It's shut, and it's warm. | a brass door-warden |
| The Robing Room | Red robes on pegs, all sizes, and one peg with a name over it. | the Speaker (named) |
| The Dig | A tunnel started beside the Last Door by somebody too impatient for keys. | a band: 2 diggers |
| The Listening Cell | A cell with an ear-shaped hole in the wall. | a hollow sailor |
| The High Nest | A dome hung with shed skins, and one great coil that fills it. | the Coiled Saint (the group fight) |
| The Edge | The floor stops. There's no far side that a lamp can find. Dust lies in rings. | nobody |

Nothing that attacks on sight is in, or next to, the campsite or either
arrival. The campsite and the menhir are four rooms apart. All of this was
checked by script.

## 4. The monsters (18)

| Monster | Level | Kind | Habits | Where | Drops | Weak / resists |
| --- | --- | --- | --- | --- | --- | --- |
| a turned guardian | 61 | ordinary | waits | Scratched Door | coins | resists fire |
| an empty skin | 62 | ordinary | waits | Shed Gallery | coins | weak fire |
| a larder toad | 58 | **tough**, animal | waits | Cold Kitchens | | weak frost |
| a drain crawler | 63 | ordinary, animal | **on sight** | Drain | | weak fire |
| a woken sleeper | 54 | ordinary | **on sight**, band of 2 (room 63) | Sleepers' Hall | coins | weak frost |
| a stair-guard | 51 | ordinary | **on sight**, band of 3 (room 65) | Counting Stair | coins | |
| a blind white crab | 64 | ordinary, animal | waits | Drain's Foot | | |
| a mask-maker | 65 | ordinary | waits | Mask-Makers' Row | coins | |
| a hand-taker | 57 | ordinary | **on sight**, band of 2 (room 66) | Hall of Hands | coins | |
| a cult teacher | 66 | ordinary | **on sight** | Teaching Room | coins | |
| a pool mother | 61 | **tough** | waits | Silted Pool | coins | weak lightning |
| a garden walker | 67 | ordinary | waits | Lightless Garden | | weak fire |
| a feaster | 54 | ordinary | **on sight**, band of 3 (room 68) | Long Table | coins | |
| a brass door-warden | 68 | ordinary | waits | Last Door | coins | weak lightning, resists fire |
| a digger | 60 | ordinary | **on sight**, band of 2 (room 69) | The Dig | coins | |
| a hollow sailor | 69 | ordinary, undead | **on sight** | Listening Cell | coins | |
| the Speaker | 63 | **named** | waits | Robing Room | coins; **the Speaker's fang** 50% | weak frost |
| the Coiled Saint | 70 | **named, huge** (section 5) | waits | High Nest | coins; **the Saint's rib** 50% | weak frost |

Named ones come back an hour after they die. **The Speaker's fang** is a
rare dagger, item level 70, with lightning. **The Saint's rib** is a rare
bow, item level 70, with frost. The four rare weapons that drop between 40
and 60 are a sword, a spear, a staff and a mace, so these are for rogues and
scouts.

The cult are cold-blooded and wake slowly, so several are weak to frost.
That gives frost weapons and Frost dart a use after two regions
where much of what you met resisted it.

Descriptions:
- **turned guardian:** A basalt serpent with a stone sword, like the ones
  above. It stands with its back to you. It was put here to watch the other
  way.
- **empty skin:** A shed skin with nobody in it, standing up. It folds where
  it shouldn't when it turns.
- **larder toad:** A gray toad the size of a wagon, sitting in the biggest
  oven. It has eaten everything that was ever left here, and the shelves.
- **drain crawler:** Something long and flat with a great many legs. It
  fits the pipe exactly.
- **woken sleeper:** A thin Serpent in the rags of a red robe, gray with
  dust on one side. Its eyes are open, but it isn't looking with them.
- **stair-guard:** A Serpent in green brass mail, its spear tied to it with
  wire. It counts under its breath when you step on the ramp.
- **blind white crab:** A white crab as wide as a table. It picks things up,
  feels them all over, and puts them on the right heap.
- **mask-maker:** A very old Serpent with a chisel held in its coils. It
  tilts its head at you, and starts on a new piece of wood.
- **hand-taker:** A Serpent with two brass arms strapped to it, and somebody
  else's gloves on the ends of them.
- **cult teacher:** A Serpent in a clean red robe. It speaks slowly and
  kindly, the way people talk to a dog.
- **pool mother:** Something broad and pale just under the water. The rings
  on the surface start where it breathes.
- **garden walker:** A tall white fungus that has got up. It isn't angry. It
  leans over you as if you were the sun.
- **feaster:** A Serpent with a napkin tied round its neck and its jaw
  already unhinged.
- **brass door-warden:** A brass figure with a lizard's head, the lizard
  folk's own work. It stands in front of the Last Door and lets nobody near
  it, friend or not.
- **digger:** A Serpent with a pick wired to each shoulder. Its scales are
  worn off down one side from going through the gap.
- **hollow sailor:** A drowned-looking man in a Black Keep coat, with his
  head on one side, listening. Nothing behind his eyes moves.
- **the Speaker:** A tall Serpent with a gold mask tied over its face. The
  voice comes from lower down than the mouth.
- **the Coiled Saint:** The oldest of them, and the first that was changed:
  a hundred feet of white coils with a small, wise, human face.

## 5. The group fight: the Coiled Saint

It's optional. No quest needs it, and it never attacks first. Tessik warns
you: *"Beyond the digging there is a nest. She was their holy one. My
mothers' mothers could not kill her, and there were forty of them. Take
friends, or leave her her skins."*

It uses the "huge" rule that Grandmother Maw and the First Overseer do: a
level 70 named monster with twice the usual Hits (1,776) and the usual blows
(54-84). It pays twice what a named monster does, shared as usual.

| All level 70 | Win |
| --- | --- |
| Alone, any class | 0% |
| Warrior and priest of Ilomadar | 98% |
| Rogue and priest of Praxas | 79% |
| Two players without a priest (4 pairs) | 3-25% |
| Three players without a priest (3 teams) | 82-98% |
| Three players with a priest (2 teams) | 99-100% |

This model was kind to the First Overseer: warrior and priest measured 98%
here and 60-76% on the game's own code. Expect the same, and I'll measure it
that way in half A.

## 6. People and quests

### Tessik (the Wardens' Post)

- **Who he is:** the last of the door-wardens. He's one of the lizard folk,
  the first seen in the game.
- **Description:** An old lizard man in a cloak of faded green, with a ring
  of keys too big for any lock you've seen. One of the hooks on his belt is
  empty.
- **Room line:** "Tessik is here, sitting where he can see the door."
- **Talk:** *"Sit. There is tea. My people were never slaves here. We were
  asked to hold the keys. My family has sat in this chair since the
  doors were shut, and it is I who was asleep in it."*

**Daily: Back to Bed** (suggested level 63)
- Offer: *"The sleepers are waking two at a time. Put two of them back. Not
  gently."*
- Accept: *"Do not let them talk to you. They have had a long time to think
  about what to say."*
- Step: kill the 2 woken sleepers.
- Hand in: *"Good. Two more will wake tomorrow. There are a great many
  shelves."*
- Reward: 300 experience, 6 silver moons.

**Story: The Shut Door** (suggested level 66)
- Offer: *"That door was barred on this side, and only a warden's hand can
  lift the bar. Mine did not. My sister Issa had the watch before mine, and
  she is not here. Find out whose hand it was."*
- Accept: *"Look at the second door. They tried that one first."*
- Steps:
  1. **The Scratched Door** (a task). Hint: *"A stone guardian stands with
     its back to you, facing a door covered in scratches. You could fight
     it, sneak past, pray, or read the scratches."*
     - Fight: kill the turned guardian.
     - Sneak: *"You go round it on the side it isn't watching. On the floor
       by the door there's a lizard's claw mark in the dust, and beside it a
       long smooth track, close, like somebody holding an arm."*
     - Pray: *"You pray. The dust lifts off the floor and settles again, and
       for a moment there are tracks in it: two clawed feet, walking, and
       something long on each side of them."*
     - Read (the scratches): *"Thousands of them, low down, made by teeth.
       They had no hands to work the bar with. Then, at the height of a
       shoulder, there's one clean print of a palm with four claws."*
     - Done: *"(The cult had no hands, so they took a warden. Issa was led
       away, deeper in.)"*
  2. **The Hall of Hands** (a task). Hint: *"Two hand-takers move along the
     wall of gloves. At the far end a lizard woman is chained to a hook by
     one wrist. A price list is nailed up beside her. You could fight them,
     sneak in, pray, or read the price list."*
     - Fight: kill the two hand-takers. *(The key is on the second one's
       belt. Issa takes it from you and does the lock herself.)*
     - Sneak: *"You hang your gloves on a hook and walk along the wall as if
       you'd always worked there. Issa doesn't even look surprised. She
       holds out her wrist."*
     - Pray: *"You pray, and every glove on the wall makes a fist. The
       hand-takers bolt. Issa laughs until she has to sit down."*
     - Read (the price list): *"It says what each hand is good for, and who
       may borrow it. You read out, loudly, that this one is wanted at the
       door. They unchain her and give her to you."*
     - Done: *"(Issa is free. She knows the way home.)"*
  3. **Back to Tessik.**
- Hand in: *Issa is in the other chair. She has her hand round a cup and is
  not saying anything, and neither is he. After a while Tessik takes the
  ring off his own finger. "I was asleep in the chair," he says. "You were
  not. Take this, and wake me if you see me nodding."*
- Reward: 16,800 experience (30% of a level at 66), 29 gold towers, and **the
  warden's ring** (rare ring, item level 65, +6 Spirit).

### Ilse Varga (the Lost Camp)

- **Who she is:** the surgeon of a Black Keep party from the *Wrack*, and the
  only one left. She isn't asking to be forgiven.
- **Description:** A thin woman with cropped gray hair and a Black Keep coat
  worn inside out. She has wool in her ears and candle wax over the wool.
- **Room line:** "Ilse Varga is here, with her back against the last tent."
- **Talk** (she watches your mouth, because she can't hear you): *"Say it
  slowly. I was their surgeon. I sewed collars on people, and I told myself
  somebody worse would do it if I didn't. Ten of us walked into that wall of
  robes, one after another, smiling. I'd put wax in."*

**Daily: Rest, Bosun** (suggested level 69)
- Offer: *"Joss was our bosun. He's in a cell past the robes, and he's still
  standing up. He gets up again every time. Put him down for me."*
- Accept: *"He used to whistle. If he's whistling, don't listen to the
  tune."*
- Step: kill the hollow sailor.
- Hand in: *"Thank you. He'll be up tomorrow. I'd like him to have the
  night."*
- Reward: 700 experience, 14 silver moons.

**Story: What They Dig** (suggested level 69)
- Offer: *"They wake people up and walk them down here, and then you hear
  picks. I want to know what they're digging for, and I want it stopped. I
  know how that sounds, from me."*
- Accept: *"Start at the school. They teach everybody the same lesson."*
- Steps:
  1. **The Teaching Room** (a task). Hint: *"A teacher in a red robe points
     at a slate, and at empty benches. You could fight it, sneak in, pray,
     or read the slate."*
     - Fight: kill the cult teacher.
     - Sneak: *"You sit down on the back bench. The teacher nods, pleased,
       and goes through the whole lesson again for you."*
     - Pray: *"You pray. The teacher stops, and looks at the slate as if it
       had never read it before. Then it wipes it clean, very carefully, and
       goes on wiping. You'd already seen enough."*
     - Read (the slate): *"There are five pictures. A door. A wall beside
       the door. A pick. A hole. The last one isn't a picture. Somebody has
       rubbed it out with a thumb, again and again, every day."*
     - Done: *"(They're being taught to dig round the Last Door.)"*
  2. **The Robing Room** (a task). Hint: *"The Speaker is dressing for
     something. A roll of days hangs by the door with most of them crossed
     off. You could fight it, sneak in, pray, or read the roll."*
     - Fight: kill the Speaker.
     - Sneak: *"You put on a red robe and stand in the row with the others.
       The Speaker counts you, twice, and gets a different number."*
     - Pray: *"You pray. The Speaker answers you, in your own voice, half a
       word ahead. You stop. It can't. It's still praying when you leave."*
     - Read (the roll): *"Every day is crossed off but two. Beside the last
       one, in a small neat hand, it says: 'Open. Bring lamps. It has never
       seen us.'"*
     - Done: *"(They'll be through in two days.)"*
  3. **The Dig** (a task). Hint: *"Two diggers swing their picks at the end
     of a low tunnel. Black Keep powder kegs, taken from the camp, are
     stacked by a prop. A label is tied to the top one. You could fight
     them, sneak in, pray, or read the label."*
     - Fight: kill the two diggers. *(You light what Ilse gave you and walk,
       not run. The tunnel comes down behind you.)*
     - Sneak: *"You crawl in behind the kegs and set the fuse in the dark by
       feel. The picks never miss a stroke."*
     - Pray: *"You pray. The diggers put their picks down and go home, in
       step. The prop you were leaning on begins to creak."*
     - Read (the label): *"In Ilse's writing: 'Wet. Do not use.' The diggers
       can't read it. You look underneath, where the dry ones are."*
     - Done: *"(The tunnel is down. On the far side of it, something stops.
       Then it knocks, once.)"*
  4. **Back to Ilse.**
- Hand in: *Ilse watches your mouth the whole way through. At the knock she
  shuts her eyes. "It's polite," she says. "I hadn't expected it to be
  polite." She gives you a compass. "Ours. It stopped pointing north the day
  we came in. You'll want to know which way that is."*
- Reward: 17,600 experience (30% of a level at 69), 31 gold towers, and **a
  compass that points down** (rare trinket, item level 70, +6 Health).

Once you've finished **The Shut Door**, the Wardens' Post has Issa in the
second chair, the Open Door is wedged so that you can get out, and one hook
in the Hall of Hands is empty. Once you've finished **What They Dig**, the
Dig is a heap of stone and the Edge is quiet: the dust has stopped moving.
The monsters stay, as everywhere.

In every one of these rooms the monsters hold off while you're on that
step, as elsewhere.

## 7. Gear, tiers 65 and 70

Made by the approved formulas (`design/gear-draft.md`).

| Tier | Name | Line on each item |
| --- | --- | --- |
| 65 | warden-cut | Made to a pattern the lizard folk have kept since the doors were shut. |
| 70 | hush-quenched | Quenched in water that has never heard a sound. |

| Tier | Dagger | Sword | Greataxe | Staff | Bow | Arquebus |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 14-30 | 15-32 | 16-36 | 14-31 | 15-32 | 19-42 |
| 70 | 15-32 | 16-34 | 17-38 | 15-33 | 16-34 | 20-44 |

Whole-set armor at 65 and 70: heavy 69 and 74, medium 52 and 56, light 36
and 39, cloth 17 and 18.

**Prices:** an hour of hunting measures 11t 4m at 65 and 11t 9m at 70, so both
would be priced at 11t 6m an hour: a sword 11t 5m, a greataxe 29t, an
arquebus 116t. The same four city shops sell them, one of each a day.

**Mastercrafted pieces give +6 to a stat** (decision 3). Even fight / a
monster 3 levels above, average of the ten builds:

| Gear | Level 65 | Level 70 |
| --- | --- | --- |
| What the tuning assumes | 98 / 73 | 97 / 77 |
| Shop gear only | 70 / 25 | 69 / 27 |
| 6 mastercrafted pieces at +5 | 96 / 68 | 95 / 69 |
| **6 mastercrafted pieces at +6 (drafted)** | 98 / 75 | 97 / 76 |
| 9 mastercrafted pieces at +6 | 99 / 90 | 99 / 90 |

So far it has gone +3 at 35 and 40, +4 at 45 and 50, +5 at 55 and 60.

## 8. The level 65 skills, measured

Win % against an even monster / one 3 levels above / one 5 above, buffs cast
first. The goals are about 95 / 65 / under 20. "Without" means without the
level 65 skill.

| Class | Skill | Level 65 without | with | Level 70 without | with |
| --- | --- | --- | --- | --- | --- |
| Warrior | Shield wall | 98/63/23 | 99/77/35 | 98/70/28 | 99/82/43 |
| Rogue | Hamstring, as drafted | 98/77/45 | 99/86/57 | 97/80/50 | 99/89/66 |
| Scout | Snare, as drafted | 98/86/58 | 99/93/74 | 97/86/58 | 99/93/75 |
| Mage | Ward (for bands and friends) | 99/91/72 | same | 98/90/72 | same |
| Priests | Healing circle (needs friends) | 97-99 / 71-81 / 33-47 | | 98-99 / 78-86 / 37-52 | |
| Holy warrior, Krakatal | Forgefire | 92/50/15 | 94/54/19 | 93/52/17 | 95/62/24 |
| Holy warrior, Praxas | Verdict | 93/48/10 | 94/52/16 | 94/54/16 | 95/57/21 |
| Holy warrior, Ilomadar | Bear the wound (needs a friend) | 94/45/13 | | 93/54/16 | |

- **Hamstring is far too strong as approved.** It slows for the rest of the
  fight and can be tried again after a save, so a rogue wins 94-96% against
  monsters 3 levels above and 78-82% at 5. Drafted instead: 4 rounds, one try
  on each foe (decision 1).
- **Snare as approved does almost nothing where scouts need it.** It only
  works if the fight waits for you, and bands don't. Drafted instead: it's
  set ahead and stays set until a fight springs it, it works when you're
  attacked on sight, and it holds each foe that reaches you, once, for 3
  rounds (decision 2):

  | Scout against | Without | As approved | As drafted |
  | --- | --- | --- | --- |
  | A pair 8 below, room 66 / 69 | 46 / 26% | 45 / 27% | 76 / 59% |
  | Three 13 below, room 66 / 69 | 37 / 16% | 38 / 13% | 62 / 35% |

- **Ward stays as approved**, taking your round like the mage's other quick
  spells. Cast again and again against a single strong foe it makes a mage
  worse (91% down to 74-76% at level 65, +3), but against bands it's very
  good: at room 69 a pair goes from 76 to 93% and three from 77 to 93%. If it
  didn't take the round, a mage would win 97-100% against monsters 3 levels
  above. Its description will say it's for crowds and for friends.
- **Shield wall** is a little above the goals alone. It's meant for friends,
  so I'd leave it. It needs a shield.
- **Healing circle, Shield wall for friends, Ward on a friend and Bear the
  wound** can only be measured on the game's own code, once built.
- **Holy warriors are still the weakest alone**, at 45-62% against monsters 3
  levels above. The gods' gifts are quick for them too, as decided for
  priests.

**Price: 33 gold towers**, the class plan's figure, about 3 hours of hunting
at 65.

## 9. Decisions

1. **Hamstring: 4 rounds and one try on each foe, instead of the rest of the
   fight?** This changes an approved skill. Recommended: yes.
2. **Snare: also when attacked on sight, every foe once, 3 rounds?** This
   changes an approved skill too. Recommended: yes. It's the first thing
   that has helped scouts against bands since 40.
3. **Mastercrafted pieces at 65 and 70: +6 or +5?** Recommended: +6. It keeps
   6 pieces level with what the fights are tuned for.
4. **The lizard folk as door-wardens?** Your World Bible says only that the
   Serpents never enslaved them. This adds that they were given the keys,
   and that at least two of them are still at the post. Recommended: yes.
5. **The ending: a knock from the other side, and nothing more?** It stays
   unseen and unnamed. Recommended: yes.
6. **"look" at a huge monster:** it says "would be a fair fight" at your
   level, though nobody beats one alone. Change it to "would be a fight for
   a whole party"? It would cover Grandmother Maw and the First Overseer
   too. Recommended: yes.

## 10. How the fights measure

All with the gear the tuning assumes and the skills as drafted, ten builds,
1,500 fights a line.

| Fight | Average win | Lowest |
| --- | --- | --- |
| One monster at your level, waits (61-70) | 93-98% | holy warriors 87% (69) |
| One monster at your level, on sight | 91-97% | scout 87% (63) |
| A pair, 9 below the room (63 / 66 / 69) | 88 / 96 / 91% | scout 39 / 84 / 68% |
| A band of three, 14 below the room (65 / 68) | 97 / 95% | scout 77 / 68% |
| Larder toad, tough 58, at 64 | 77% | mage 11% |
| Pool mother, tough 61, at 67 | 81% | mage 36% |
| The Speaker, named 63, at 70 | 54% | **mage 0%, scout 25%** |

None of these count a weakness to fire, frost or lightning.

- Snare comes at 65, so the first band (room 63) is still hard for a scout.
  There's a way round it.
- **Mages still can't beat named monsters alone.** Both stories can be done
  without a fight in any quest room.

| Quest | Time | Reward | Against hunting, per hour |
| --- | --- | --- | --- |
| Back to Bed (63) | about 12 min | 300 xp, 60 bits | 98%, 98% |
| Rest, Bosun (69) | about 16 min | 700 xp, 140 bits | 99%, 99% |
| The Shut Door (66) | about 21 min | 16,800 xp, 29t, rare ring | a one-off |
| What They Dig (69) | about 46 min | 17,600 xp, 31t, rare trinket | a one-off |

**How long 60 to 70 takes:** 850 kills at about 7 minutes each, so about 100
hours alone. The two stories save about 6 of those.

## 11. What gets built

- **Half A, the rules:** the level cap to 70; gear tiers 65 and 70 with +6
  drops; the level 65 skills at the trainers; the group skills and the group
  boss measured on the game's own code; the "look" line for huge monsters;
  tests.
- **Half B, the region:** the Throat's way down and Grusha's basket; the 25
  rooms, 18 monsters and four rare items; Tessik and Ilse with their four
  quests; the help, the area map and the "Journeys so far" line; tests, the
  checker, and a browser walk at desktop size.

## 12. Claude's additions (each needs the user's yes)

1. **The people:** Tessik ("he") and Issa ("she"), his sister, both lizard
   folk; Ilse Varga ("she"), a Black Keep surgeon who wants out; Joss
   ("he"), the bosun. With their descriptions and lines.
2. **The lizard folk's part in shutting the doors**, and Tessik's
   family in the chair ever since.
3. **What the cult is now:** alive but changed, with no hands, so it takes
   other people's.
4. **What's behind the Last Door** wants to be dug out, started the engine to
   get workers, breathes, and knocks.
5. **The Root:** a menhir that comes down through the ceiling and goes on
   through the floor. Nothing says why, or how long it is.
6. **All the rooms, monsters, levels and descriptions**, and what each is
   weak to or resists.
7. **Bands** at 9 and 14 levels below the room (8 and 13 in the deep ice).
   The gap has to grow to keep the odds about the same.
8. **The gear names** (warden-cut, hush-quenched) and their prices.
9. **The four rare items:** the Speaker's fang, the Saint's rib, the warden's
   ring (+6 Spirit), the compass that points down (+6 Health).
10. **A way through that avoids every band**, and no salvage here.
