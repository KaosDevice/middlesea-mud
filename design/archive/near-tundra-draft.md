# The near tundra (step 9, first region): draft for approval

Claude's draft, 26 November 2026. **Approved by the user on 26 November
2026 ("Approve, mastodon at 12")**, with the mastodon at level 12. It
follows the user's picks (notes, "The near tundra"): levels 10 to 15;
reached by "travel tundra" from the Old Watchtower; about 15 rooms; one
menhir and one campsite, apart (people and animals keep clear of
menhirs); quests from Urza Two-Rivers (two daily hunts) and Kesh (one
story, at a tribal winter camp that is also the campsite); one named
monster, an enraged mastodon on an old battlefield; a few single
monsters that attack on sight, never two together, and one tough kind.
Every name, line and number is a draft for the user to change.
Measured with `node sim/near-tundra.js`.

## 1. Getting there: the journey

At the Old Watchtower (end of the western road), **"travel tundra"**:

> You leave the road where it fades out and strike west across open
> country. For half a day there is nothing but grey grass, black rock
> and wind; a herd of musk oxen watches you pass. Towards evening the
> smoke of a camp shows on the horizon, and the land opens out into the
> near tundra.

From the Tundra's Edge, **"travel city"** brings you back:

> You walk east until the ground hardens into a track and the track into
> a road. By the time the light fails, the brazier of the old watchtower
> is in sight.

## 2. The rooms (a new area file, `areas/near-tundra.txt`, 15 rooms)

```
Old Battlefield --- Bone Field --- Frozen Lake --- Musk Ox Pasture --- Wolf Ridge
      |                 |               |                |                 |
 Serpent Ruin ---- Web Hollow ---- WINTER CAMP ---- Frozen Creek ---- Tundra's Edge  <- journey
   (down: the           |               |                |                 |
    Sunken Hall)  Abandoned Camp --- Lone Hollow       GREY STONE ---- Burrow Flats
                                                      (the menhir)
```

| Room | What it is | Who's there |
| --- | --- | --- |
| The Tundra's Edge | Where the journey from the watchtower arrives: open grass, the road's last cairn. | nobody |
| Wolf Ridge | A bare ridge with a view of the whole plain; tracks everywhere. | a white wolf (attacks on sight) |
| Burrow Flats | Soft ground pocked with huge burrow mouths. | 2 great burrowers |
| The Frozen Creek | A shallow creek, iced at the edges; a ford of flat stones. | nobody |
| Musk Ox Pasture | A long slope of grazing, trampled and dunged. | 2 musk oxen |
| The Grey Stone (menhir) | A bleak flat of frost-cracked earth round a lone standing stone. Nothing grazes here; no tracks come near. | nobody, ever |
| The Winter Camp (campsite) | Hide tents round a big fire, dogs, drying racks; families gathering before the city. An empty hole where the ancestor post stood. | Kesh |
| The Frozen Lake | A wide lake, frozen at the margins, black in the middle. | a white wolf (attacks on sight) |
| The Lone Hollow | A sheltered hollow with a cold, hidden fire pit. | a cultist scout (attacks on sight) |
| The Abandoned Camp | A tribal camp left years ago: fallen tent poles, a broken drying rack. | 2 blood-cultists (and, for Kesh's story, a chained herder) |
| The Bone Field | Old bones half-sunk in the turf, picked clean. | a tundra bear (tough) |
| Web Hollow | A stony hollow strung with frosted web. | 2 frost-web spiders |
| The Old Battlefield | A plain of rusted spearheads and cairns, where tribes and city once fought. | the enraged mastodon (named) |
| The Serpent Ruin | Leaning carved stones and a stair going down. | nobody |
| The Sunken Hall | A low, cold hall under the ruin, with a Serpent altar. | a cult priest (Kesh's story) |

The Grey Stone sits between the creek and the burrow flats, away from
the camp, with no monster in it.

## 3. The monsters (9, all by the existing level-and-kind rules)

| Monster | Level | Kind | Habits | Where | Weak / resists | Loot |
| --- | --- | --- | --- | --- | --- | --- |
| a white wolf | 10 | ordinary, animal | **attacks on sight**, fast, hunts, gun-shy | Wolf Ridge, Frozen Lake (one each) | weak fire, resists frost | wolf pelt 50% |
| a great burrower | 11 | ordinary, animal | waits | Burrow Flats x2 | | |
| a musk ox | 12 | ordinary, animal | waits | Musk Ox Pasture x2 | resists frost | musk ox hide 60% (new item, worth 1 moon) |
| a cultist scout | 12 | ordinary | **attacks on sight** | Lone Hollow (one) | | |
| a blood-cultist | 13 | ordinary | waits | Abandoned Camp x2 | | |
| a cult priest | 13 | ordinary | waits | Sunken Hall | | |
| a frost-web spider | 14 | ordinary, animal | waits | Web Hollow x2 | weak fire, resists frost | |
| a tundra bear | 10 | **tough**, animal | waits | Bone Field | resists frost | |
| the enraged mastodon | see 5 | **named**, animal | attacks on sight (changed 29 Nov 2026 at the user's word; it waited) | Old Battlefield | resists frost | a rare ivory charm 50% |

Mastercrafted drops (from the gear step) apply as usual: tier 10 items
from the level 10-14 monsters.

## 4. Quests

### Urza Two-Rivers' daily hunts (at the Butts Yard, in the city)

**Hunt 1: Wolves on the Ridge** (suggested level 11)
- Offer: *"White wolves have come down early from the north, and they're
  taking the winter camp's dogs. One prowls the ridge above the road's
  end; one hunts the frozen lake. Kill two."*
- Accept: *"Travel from the old watchtower. Watch the skyline: they come
  at you, not the other way round."*
- Step: kill 2 white wolves.
- Hand in: *"Two fewer. The camp will sleep." Urza counts coins into your
  hand.*
- Reward: 400 experience, 1 gold tower 2 moons.

**Hunt 2: Hides for the Winter** (suggested level 12)
- Offer: *"The winter camp needs musk ox hides for the long cold, and I
  promised Kesh three. The herd grazes north of the frozen creek."*
- Accept: *"Big beasts, slow to anger, hard to stop once they are. Mind
  the horns."*
- Step: bring 3 musk ox hides.
- Hand in: *"Good hides. Kesh will be pleased; so am I."*
- Reward: 450 experience, 2 gold towers.

### Kesh's story: The Stolen Post (suggested level 13)

**The idea (Claude's, for the user to change):** every family that
winters at the camp has carved a mark on its ancestor post. Blood-
cultists squatting in an old abandoned camp have dug it up, to defile it
in a rite at the Serpent ruin. No tribe is named.

- **Offer** (Kesh, by an empty hole in the frozen ground): *"Our ancestor
  post. Every family that winters here has carved a mark on it, for
  longer than anyone remembers. Two nights ago the blood-cultists who
  squat in the old camp to the south-west dug it up and carried it off.
  If they do what I think they mean to do with it, no family will come
  here again. Find it. Bring it home."*
- **Accept:** *"The old camp is past the hollow, south and west of here.
  Be careful: they are not all mad, and the mad ones are worse."*

Steps:
1. **Where did they take it?** (a task at the Abandoned Camp). Hint:
   *"Two blood-cultists squat by a fire of broken tent poles, and a
   herder sits chained to a stake nearby. Daubed marks on the stones
   point west."*
   - Fight: kill a blood-cultist.
   - Sneak: *"You creep close enough to hear them over the fire: the post
     has gone to the Serpent ruin, for the priest's rite."*
   - Talk: *"You whisper to the chained herder, who whispers back: "The
     ruin. They took it to the ruin, west, below the stones.""*
   - Pray: *"You pray, and a cold wind blows the fire's smoke west,
     towards the old ruin, and holds it there."*
   - Read (the marks): *"The daubed marks are the cult's road signs:
     west, to the Serpent ruin, and down."*
2. **Take it back** (a task in the Sunken Hall). Hint: *"The ancestor
   post lies across a Serpent altar, and a cult priest paints it with
   blood, chanting."*
   - Fight: kill the cult priest.
   - Sneak: *"While the priest's eyes are closed in the chant, you lift
     the post off the altar and back away into the dark."*
   - Talk: *"You speak the words Kesh's people say over the dead. The
     priest's chant stumbles and stops, and the post is only wood again.
     You take it."*
   - Pray: *"You pray over the post. The blood on it dries and flakes
     away, and the priest, shaking, lets you take it."*
   - Read (the rite on the wall): *"You read the rite aloud, backwards.
     The priest screams and flees up the stair, and you take the post."*
3. **Back to Kesh.** *Kesh runs a hand over the marks, sets the post back
   in its hole and stamps the earth down round it. "Every family will hear
   of this. Take this: it was carved from the old post's heartwood, the
   last time it was mended."*

- **Reward:** 1,200 experience (30% of a level at 13), 6 gold towers, and
  **the spirit-post charm** (rare charm, item level 13, +2 Health).

## 5. The enraged mastodon (the first named monster)

*"A bull mastodon twice the height of a man, one tusk snapped to a jagged
stump, blood-red eyes rolling. It tramples the old battlefield's cairns
flat, over and over."*

Named monsters use the approved rule: three times the Hits, half again
the damage. Measured alone (every class build, 800 fights each):

| Mastodon level | A level 15 in the gear the tuning assumes | A level 15 with all 9 slots mastercrafted |
| --- | --- | --- |
| 15 (as picked) | 0% | 2% |
| 13 | 10% | 30% |
| 12 | (not run) | 41% (mages 0%) |

So at level 15 it's beyond any single character, however well geared.
Groups can't be simulated yet. The user asked for "a fight for a group
or a well-geared level 15"; **level 12** comes closest (about 4 in 10 for
a well-geared level 15 alone; a group of two or three should manage it).
It comes back an hour after it dies (others: 10 minutes), and drops **the
ivory charm** half the time (rare charm, item level 12, +2 Strength).

## 6. The numbers (`node sim/near-tundra.js`)

| Fight (character level) | Average win | Lowest |
| --- | --- | --- |
| white wolf (10), at 11 | 98% | mage 94% |
| great burrower (11), at 11 | 94% | rogue 84% |
| musk ox (12), at 12 | 93% | rogue 78% |
| cultist scout (12), at 12 | 92% | rogue 79% |
| blood-cultist (13), at 13 | 89% | rogue 69% |
| cult priest (13), at 13 | 88% | rogue 68% |
| frost-web spider (14), at 14 | 84% | rogue 62% |
| tundra bear, tough (10), at 13 | 67% | mage 1% |
| tundra bear, tough (10), at 15 | 93% | mage 50% |
| blood-cultist (13), at 13 in shop gear only | 75% | mage 43% |

(A tough bear at level 11 was too much: 43% at level 13. A cult priest
at 14 was 74%; both lowered in the draft.)

| Quest | Time | Reward | Against hunting, per hour |
| --- | --- | --- | --- |
| Wolves on the Ridge (level 11) | about 18 min (the walk to and from the city included) | 400 xp, 1 tower 2 moons | xp 102%, coins 102% |
| Hides for the Winter (level 12) | about 30 min | 450 xp, 2 towers | xp 104%, coins 99% |
| The Stolen Post (level 13) | about 15 min | 1,200 xp, 6 towers, a rare charm | xp 293% (a one-off) |

(The first draft's hunt rewards, 250 and 300 xp, came to 76% and 89% of
hunting because of the walk to the city and back; raised.)

## 7. What gets built

- **"travel <place>"**: rooms can have journeys to rooms in other areas
  (written in the area file with their text); the Old Watchtower gets
  "travel tundra", the Tundra's Edge "travel city".
- **A respawn time per monster** ("respawn: 60" minutes), for the
  mastodon.
- The area file, the new items (musk ox hide, the two rare charms), Urza
  and Kesh as quest people, the three quests, tests, the checker, the
  monster reference, and a browser check.

## 8. Claude's additions (each needs the user's yes)

1. Urza gives the hunts in the city (at the Butts Yard, where Urza
   trains scouts), so hunts mean a walk and a journey each way; rewards
   are set to make up for it.
2. The menhir room (the Grey Stone) never has monsters, and is a step away
   from the camp, not next to it.
3. The mastodon at level 12 (named), not 15 (see section 5), and back an
   hour after it dies.
4. White wolves, musk oxen, frost-web spiders, the bear and the mastodon
   resist frost; wolves and spiders are weak to fire.
5. The new rare items: the spirit-post charm (+2 Health, from the story)
   and the ivory charm (+2 Strength, from the mastodon, half the time).
6. A chained herder at the Abandoned Camp, only there for Kesh's story
   (like Dusa on the western road).
