# New kinds of story task

**Status: approved and built, 24 December 2026** ("Approve and build"). The user picked "Varied
story tasks (Recommended)" as the next piece. All new text here is Claude's, approved by the user.

## 1. What's wrong

There are 67 story tasks. 60 of them offer the same four ways: fight, sneak, pray or read.
The stories differ, but what you do in them is one word in a room, over and over. Some of
them already describe something more interesting and then skip it:

- **The Drowned Gallery:** the notes for starting a steam pump are chalked on the wall. You
  type `read notes`, and it starts.
- **The Good Tent:** Aila warns you that Jorn will offer you fish. He never does. He gives up
  the tent as soon as you say hello.
- **The Walkers:** Runa says "Follow the line". The journal tells you every turn instead.

## 2. The proposal

**Three new kinds of task, tried in five of the stories.** The others stay as they are.

| Kind | What you do | Where |
| --- | --- | --- |
| Work it | Do a few things in the right order | The Cold Altar (8), The Drowned Gallery (20) |
| Follow a trail | Look for the next sign, and choose a way | The Walkers (56) |
| Talk them round | Choose what to say, from what you've learned | The Good Tent (42), A Place at the Table (97) |

- **Foes stay.** Where there's one, you still fight, sneak, pray, read or talk to get past it,
  with the same odds and experience. The new part comes after.
- **You never guess at words.** The room lists what you can type.
- **A mistake costs nothing but the try.** You're told what went wrong, and you can go again.
  The risk in these stories is already in the foes.
- **Rewards don't change.**
- **No escorts.** The user ruled those out.

## 3. Work it

### The Cold Altar (level 8), a new last step

The cinder-wight "ate" Dusa's fire. Today, whatever beats it also lights the altar, or, if you
fight it, the altar lights by itself. Now the wight only falls to ash, with Dusa's coal still
red inside it, and you light the altar yourself.

> The wight is a heap of cold ash with one red coal in it. The altar's fire-bowl is full of
> older ash. You could blow on the coal, clear the bowl, or lay the coal in it. Dusa knows the
> rite, and there are pictures cut among the runes.

`talk dusa` tells you the order:

> "Clear the bowl, lay the coal, and blow till it takes," Dusa says. "Harg makes us do it with
> our eyes shut. You needn't."

So does `read runes`:

> Most of the runes are worn smooth, but there are three small pictures between them: two hands
> emptying a bowl, a coal, and a face with its cheeks puffed out.

| You type | You see |
| --- | --- |
| `clear bowl` | You scoop out the old ash with both hands. Under it the stone is black and clean. |
| `lay coal` | You tip the coal into the bowl. It's nearly out. |
| `blow coal` | You blow on it until your head swims. It goes red, then yellow, and then the whole bowl catches. |
| `lay coal` too soon | The coal sinks into the old ash and starts to go dull. You fish it out again. |
| `blow coal` too soon | It glows nicely, on the floor. It isn't the floor that wants lighting. |

Then the approved ending: "The altar burns with a steady red fire. Dusa leans on your arm to
stand."

### The Drowned Gallery (level 20), the pump

Today `pray`, `read notes` or saying anything starts it. The approved advice from Radka
("If it sulks, swear at it and kick it twice") becomes part of the job.

> The old steam pump is cold. Notes are chalked on the wall beside the firebox. You could open
> the valve, prime the pump, light the firebox, or kick it.

`read notes`:

> "Prime her first or she sucks air. Then light her. LEAVE THE VALVE ALONE till she knocks."

| You type | You see |
| --- | --- |
| `prime pump` | You pour water in at the top until it stops gurgling. |
| `light firebox` (or `pray`) | The fire takes. After a while, something inside the pump starts to knock. |
| `cast firebolt firebox` (mages) | You put a firebolt through the firebox door. The coal catches all at once. After a while, something inside the pump starts to knock. |
| `open valve` | Steam goes in. The great beam lifts halfway, and stops, and won't be argued with. |
| `kick pump` | You swear at it and kick it twice. The beam comes down with a thump, and goes up again, and keeps going. |
| `bash pump` (warriors) | You swear at it and put your shoulder into it. Something inside comes loose with a clang. The beam comes down with a thump, and goes up again, and keeps going. |
| `light firebox` too soon | It wheezes and pulls at nothing but air. You rake the fire out. |
| `open valve` too soon | Nothing comes out but a cold drip. You shut it again. |
| `kick pump` too soon | It hurts. The pump hasn't done anything to deserve it yet. |

The mage's fire and the warrior's bash are the user's ideas (24 December 2026). Claude's details:
the firebolt costs its usual 4 Power, and does what `light firebox` does, too soon or not. The
bash needs no shield and costs nothing, like `bash door` at the lighthouse, and works or hurts
just as a kick does. The room only lists each one to somebody who can do it.

## 4. Follow a trail: The Walkers (level 56)

The first task stays: at the Walking Line, you find out they went north. The journal then says:

> Follow the walkers' footprints north from the Walking Line. Look for them wherever you stop.

In each room on their way, you see a sign as well as the usual description:

| Room | The sign | The ways on |
| --- | --- | --- |
| The Black Tooth | The prints turn about here, all ten of them. Then they fall into line again and go toward the hole in the green roof. | north (right), east |
| The Fallen Roof | Snow has been knocked off the broken blocks, one step at a time, all the way down. | down (right) |
| The Dry Canal | It's warm down here, and the snow has melted off them. Wet footprints climb out of the canal by the steps on the east side. Two of them were barefoot. | east (right), north |
| The Basalt Street | The wet prints go up the middle of the street, past every door, to the hall at the north end. | north (right), east, up |

- **If you go wrong,** the Sledge Park, the Statue Walk and the House of Scales each say "There
  are no footprints here but yours."
- **The journal keeps the last sign you found,** so you can stop and come back another day.
- **It can't trap you.** Reaching the Hall of Collars by any road ends the trail.
- **Where it's dark,** you need a light to see a sign, as you do for reading.

It leads to the quiet way in, which the journal gives away today.

## 5. Talk them round

`talk` to the person, and you get a short list of things to say. `ask 1` picks one,
as in the game's other choices. Nothing is used up: the wrong things only get you an answer.

### The Good Tent (level 42): Jorn

> Jorn gets up quickly, sees who it is, and sits down again. "She didn't come, then." He looks
> behind you anyway. "Have a fish."
>
> 1. "The tent's hers, and she wants it back."
> 2. "She misses you."
> 3. "She can't get the corners right without it."
> 4. Take the fish.

1. "I know it's hers," says Jorn. "She can have it any day she likes. I told her. Come and see
   it, I said." He moves the second stool a bit nearer the fishing hole.
2. "Did she say that?" says Jorn. You have to tell him she didn't. "No," he says. "It didn't
   sound like her."
3. "Her mother's corners," says Jorn. "She'll be up all night with them." He looks at the tent
   for a while. "I thought if I had it she'd come and shout at me. You can talk to somebody
   who's shouting." He starts pulling up the pegs. "It's no good to me. It leaks when I put it
   up. It never leaked when she did. You go on. I'll bring it."
4. It's a good fish, if you cut round the teeth marks. He tells you how he caught it. Then he
   tells you how he caught the one before. It's some time before you can get a word in.

Only 3 moves him. It's the reason Aila gave you, and it's the one thing that isn't about him.
The rest of his speech in 3 is the approved one.

### A Place at the Table (level 97): the family

First the housekeeper, by any of the four ways, as now. Then:

> The housekeeper's out of the way, and not one of them gets up. "I think you've got the wrong
> house," says Radek. You could talk to Radek, Lenka or Ana.

For each of them you can bring up the blue jug, the mitten, or the man in the hood. All three
come from earlier in the story: Zofka gives you the first two, and the Market the third.

| | The blue jug | The mitten | The man in the hood |
| --- | --- | --- | --- |
| **Radek** | **He goes red up to his ears. "She knows?" he says. And then: "She's alive?"** | "That's Ana's," he says. "Did she drop it?" | "He'd walked all that way to tell us," says Radek. "I won't hear a word against him." |
| **Lenka** | "What about the jug?" says Lenka. She looks at Radek. Radek looks at the table. | "She made dozens of those," says Lenka. "They were in the trunk. It'll have burned." | **You tell her he was a copy. "I gave him Radek's good coat," she says. "He said he'd lost everything." She stands up.** |
| **Ana** | "The cat did it," says Ana. | **"It's Grandma's knitting," says Ana. "It's new. It's got my name in."** | Ana gets under the table, and won't come out till you talk about something else. |

When all three have come round, in any order: *"Get your coats," says Radek.* Then the approved
ending: "(They know it was a lie. They're coming home.)"

The four ways past the housekeeper keep their openings and lose the part about the jug or the
mitten, which now belongs to you.

## 6. Checked for sense

- **The coal:** Dusa says the thing "ate my fire", so finding the coal in its ashes follows.
- **The runes** are mostly worn away in the area file, so the order is in pictures, not words.
- **The pump:** the order is how a steam pump is really started: water in, fire lit, steam last.
- **The walkers:** the approved room text already has bare feet in the line, prints that turn
  about at the Black Tooth, and warm air in the city. Every direction was read from the area
  file. The Taken was tried first and dropped: on the Ice Road the chained footprints already go
  plainly north, so there was nothing to work out.
- **The family:** the man in the hood comes up whichever way you do the Market. The trunk of
  children's winter things is Zofka's, and Lenka thinks it burned.
- **Class:** none of the new parts goes by a stat. Mages and warriors get a way of their own at
  the pump, but everybody can finish it.

## 7. How it would be built

- Three new step types in `server/quests.js`, with the words and lines in
  `server/quest-script.js`, so more stories can use them later without new code. The area checker
  tests them like the others.
- Words such as `prime`, `clear` and `kick` only work while that task is waiting in that room.
- **Characters part-way through one of the five** carry on. Somebody who has just finished the
  altar, but not handed it in, lights the bowl first.
- Tests: each story done right, each mistake, the trail left half way and picked up again, the
  trail skipped, saving and coming back, and that the experience and rewards are the same.
- No fight changes, so the three fingerprints should not move.

## 8. Decided (the user's picks, 24 December 2026)

1. **How many stories to start with:** all five.
2. **What a mistake costs:** nothing.
3. **At the pump,** a mage can light the firebox with a fire spell, and a warrior can bash the
   pump instead of kicking it.

4. **The text of all five stories:** approved ("Approve and build").

## 9. As built

- The code is `server/story-tasks.js`; the words are in `server/quest-script.js`.
- **Added while building, Claude's and easy to change:**
  - Prayed, read or talked to ash, the cinder-wight is really gone from the room, until it comes
    back like any other monster. Before, it stayed there on the altar you were lighting. The
    others in the room read "The cinder-wight falls into ash."
  - If a new wight has come, the room's line says "The last wight is a heap of cold ash". If the
    housekeeper is in the room, it leaves out "The housekeeper's out of the way".
  - Doing a part twice says "You've already done that."
  - Radek's and Ana's names have the color people's names have, in this scene only.
  - Two sentences in the help, under "Talking, people and quests".
- **Characters part-way:** step numbers moved, so somebody who had woken the walkers, but not
  told Runa, would do the hall again. When it was built, none of the user's characters was
  part-way through any of the five.
