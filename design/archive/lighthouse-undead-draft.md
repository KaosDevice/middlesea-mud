# The lighthouse, adventure 3: the undead (draft)

**Status: approved 4 December 2026 ("Approve, build in a fresh chat
(Recommended)"), with Claude's additions (section 7). Built 4 December
2026** (`design/built.md`; in the build the door room's words before
the break are written `unbroken:`, since area fields can't hold a
hyphen).
The user's picks after measuring: the keeper "Named 16 (Recommended)",
the wail "Every 3rd round (Recommended)", holy "x1.5, as picked
(Recommended)". Where the text below says "to pick", read those. The user's request and picks are in the notes (6.5, "The
lighthouse adventures" and "Adventure 3, the undead"). Claude's additions
(section 7) need the user's yes. Built on piece 1
(`design/archive/lighthouse-draft.md`, `server/lighthouse.js`): the door at 16,
the 30-minute claim, the warning at 28 and the reset all stay as they
are.

## 1. The rules (the user's picks)

- **A second door check:** players 16+ who try the door find it rotten
  and must break it with a Strength roll. "bash door" and "break door"
  both work; "bash" only means the door when you add "door" and there is
  a door here (otherwise it is still Shield bash). A failed try: "The
  planks groan but hold." Try again after a few seconds, no harm done.
  Chance about 40% + 5% for each point of Strength bonus.
- **Breaking it wakes the undead:** when the door falls, the ground
  floor's undead are already up and facing you, and one attacks at once
  (as on the shore). The rest of the tower is as placed. "Something
  shuffles in the dark beyond."
- **The floors:** as piece 1: 2 a floor, levels 16-18, at most one that
  attacks on sight. Four kinds from the wreck: a drowned sailor and a
  bloated corpse (claw and bite, attack on sight), a drowned deckhand
  with a boathook and a skeletal marine with a rusted cutlass (weapons,
  wait).
- **The lamp room:** the zombie lighthouse keeper, named, **level 16 or
  17 (to pick after measuring)**. His wail: every few rounds, anyone in
  the room who fails a Will roll cowers and loses their next attack.
- **The cellar:** the drowned crew, led by the drowned captain (named).
  A drowned crewman (16) attacks; the captain (named 16) only joins once
  it is down, and can't be attacked past it. The keeper lit false lights
  that wrecked their ship.
- **Undead rules:** Hold doesn't work on them; venom doesn't work on
  them; holy hurts more: priests' and holy warriors' spells (Smite and
  Kindle's fire) do more, **x1.5 or x2 (to pick after measuring)**;
  weapon blows don't count.
- **The bosses** (named, as piece 1): no 1-hour named wait; always a
  mastercrafted item of their tier and a trophy; a 5% chance at a unique
  item.

## 2. The door

The roll happens as in piece 1, when the first player 16+ types "enter".
When it rolls the undead, the door doesn't open:

- **The player who tried** (Claude's draft): "The door won't give:
  something heavy is piled against it inside. But the oak is soft and
  black with rot. You could break it down: type \"bash door\"."
- **The claim and the clock start at that moment** (as piece 1), so
  nobody else can roll the tower meanwhile. **Who goes in:** everyone
  16+ standing on the Headland **when the door breaks** (the user's
  "whoever is in the room" rule, at the break instead of the first
  "enter"). They are the claim list.
- **"bash door" / "break door"** (16+ only; under 16 still get "The door
  is barricaded from the inside."). One try every 3 seconds ("You're
  still catching your breath."). Chance 40% + 5% x Strength bonus, never
  under 20% or over 90%: Strength 8 (bonus -1) 35%, 10-11 40%, 14-15
  50%, 18-19 60%. On average 1.7 to 2.9 tries.
  - Fail (the user's pick): "You throw your weight against the door. The
    planks groan but hold." Others here: "<Name> throws their weight
    against the door. It groans but holds."
  - Success: "With a crack of rotten wood the door bursts inward.
    Something shuffles in the dark beyond." Everyone 16+ here goes in
    together: "<Name> smashes the door in, and you follow them inside."
    Under 16: "<Name> smashes the door in and goes inside, but something
    heaves the broken boards back across the doorway behind them."
- **Once broken**, the claim list goes in and out by "enter" and "out"
  as in piece 1.
- **Nobody breaks it:** if nobody gets it open, the claim still runs
  out after 30 minutes and the door goes back to base.
- **"look door"** (Claude's draft):
  - Rolled, not yet broken: "The door is shut fast, but the oak has
    gone soft and black with rot, and a cold smell like the bottom of
    the sea seeps through the gaps."
  - Broken: "The door lies in splinters across the threshold. Beyond
    it, the dark smells of salt and old death."
- **The Headland's text**: "Its iron-bound door is shut." becomes "Its
  iron-bound door is shut, its planks black with rot." until broken,
  then "Its door lies smashed in the doorway."

## 3. Waking

- When the door breaks, **one of the ground floor's two undead attacks
  at once**, even an armed one (the clawed one if there is one); the
  other stays as on the shore (a clawed one attacks on sight, an armed
  one waits). The middle floor, the keeper and the cellar are as placed.
- This is the only change from piece 1's floors. The measuring treats a
  floor as two fights back to back, so it doesn't change the numbers.

## 4. Adventure 3: the drowned ship

### The story (Claude's draft)

The keeper went mad in his years alone on the headland. On stormy nights
he dimmed the great lamp and lit a false light lower on the cliff, so
ships steered onto the rocks, and he picked over what washed in. The
last ship he drew in was the *Grey Heron*. Its crew came back out of the
sea for him. Now he walks the lamp room, and they stand in his cellar,
waiting.

### The rooms

- **Ground Floor:** "The round room is cold as a cellar. Seawater has
  pooled on the flagstones, though the tide is far below, and the
  keeper's bunk is soaked and black with weed. Wet, bare footprints lead
  in every direction and end nowhere. A stone stair winds up the wall,
  and the trap door in the floor stands open on a smell of drowned
  things."
- **Middle Floor:** "Driftwood is stacked against the walls, and among
  it are a ship's things: a cracked figurehead of a grey heron, sea
  chests with their locks smashed, a coil of good rope gone green. The
  keeper's pickings. The wind moans through the crack in the wall, and
  under it, very faintly, something like singing."
- **The Lamp Room:** "The smashed lamp stands cold. Beside it, a small
  shuttered lantern is fixed to the outer wall, facing down the cliff,
  its glass black with soot: a light set low, where no light should be.
  A logbook lies open on the floor, its pages swollen with damp. The
  wind blows straight through."
- **The Cellar:** "Black seawater stands knee-deep in the cellar. In it,
  in rows, stand the drowned crew of a ship: a dozen sailors, silent and
  swaying, all facing the ladder. Weed hangs from their arms. None of
  them breathes. It is completely dark."
- **The logbook** (Claude's addition): "look logbook" in the lamp room
  (a thing to look at, not take): "Most of the pages are blotted, but
  the last lines are clear, in a hand that shakes: *Storm from the
  northwest. Lit the low light. A two-master, the Grey Heron, coming in
  fast. Good pickings tomorrow.* Below that, smeared: *They are on the
  stair.*"

### The monsters

All undead (a new word in a monster's flags: Hold and venom don't work,
holy spells do more):

| Room | Who | Level | Attacks on sight |
|---|---|---|---|
| Ground Floor | 2 of the four kinds, at most one clawed | each 16-18 | one at once, when the door breaks |
| Middle Floor | 2 of the four kinds, at most one clawed | each 16-18 | the clawed one |
| Lamp Room | **the dead keeper**, named | 16 or 17 (to pick) | no, waits |
| Cellar | **a drowned crewman**, then **the drowned captain**, named | crewman 16, captain 16 | the crewman |

**The four floor kinds** (Claude's draft):

- **a drowned sailor** (claw and bite, attacks on sight): "A sailor who
  drowned weeks ago, swollen and grey, with weed in its hair. Its jaw
  hangs loose, and its fingers end in bare bone where the crabs have
  been at them."
- **a bloated corpse** (claw and bite, attacks on sight): "Something
  that was once a big man, swollen with seawater until its shirt has
  split. It lurches toward you with its arms out, water running from its
  mouth."
- **a drowned deckhand** (weapon, waits): "A thin, grey corpse in a
  sodden canvas smock, a rusted boathook held in both hands. It stands
  very still, head tilted, as if listening for the bosun's call."
- **a skeletal marine** (weapon, waits): "Bones held together by rotten
  leather and barnacles, in the rags of a marine's red coat. It carries
  a cutlass gone red with rust, and its empty eye sockets follow you."

**The keeper:**

- **the dead keeper:** "A tall, gaunt man in a keeper's oilskin coat,
  gone grey and stiff, the skin drawn tight over his skull. His eyes are
  white. He stands by the smashed lamp holding a lantern with no flame,
  staring out to sea." Claw and grip. Arriving: "The keeper turns from
  the lamp, and his mouth opens wider than a mouth should."
- **The wail** (Claude's draft of the details): every 3rd round of his
  fight (**3 or 4, measured**), free (it doesn't use his attack): "The
  keeper wails, a long, hollow sound like wind through a broken wall."
  Every player in the room makes a Will roll (the game's Will roll, 50%
  + 3% a point of Will over 10; **elves +10%**, as their ancestry line
  already promises). Fail: "Terror grips you, and you cower!" (you lose
  your next attack). Pass: "You set your teeth and stand firm."

**The cellar:**

- **a drowned crewman** (weapon, attacks on sight): "A broad drowned
  sailor with an iron belaying pin, wading toward you through the black
  water ahead of the silent rows."
- **the drowned captain** (named, weapon): "The *Grey Heron*'s captain,
  still in his blue coat with its tarnished buttons, water streaming
  from his beard. Barnacles crust one side of his face. He holds a heavy
  sword, and his eyes are fixed on the trap door above." Joins (once the
  crewman is down): "The captain lifts his sword and wades toward you.
  Behind him, the silent crew turn their heads to watch." While the
  crewman stands: "The crewman stands between you and the captain."
- **The silent crew** are part of the room's text, not monsters. When
  the captain falls (Claude's addition): "The captain sinks into the
  black water. One by one, the drowned crew fold and slide down after
  him, until only the water is left."
- The captain has no condition of his own (the keeper's wail is this
  adventure's danger); piece 1's ritualist slowed.

### What the undead rules say in the game (Claude's draft)

- **Hold:** "<The foe> is dead already. There's nothing to hold." (no
  Power spent).
- **Venom:** a coated weapon still hits, but "Your venom does nothing
  to dead flesh." (shown once a fight; the dose isn't used up).
- **Holy:** Smite and Kindle's fire do x1.5 or x2 (to pick) against the
  undead; the messages are as usual.
- **"help travel"**'s lighthouse line is unchanged; **"help conditions"**
  gets one line: "Some foes are undead: Hold and venom don't work on
  them, and priests' and holy warriors' spells hurt them more."; and the
  wail in a line where fear is explained (Will's help line already says
  "standing firm against fear").

### The loot

- **Floor monsters:** as on the shore: coins and experience by level,
  the usual mastercrafted chance, and a trophy 30%: **a drowned man's
  trinket** (2 moons): "A tarnished brass button, a cheap ring or a
  pewter charm, taken from the drowned. A collector in the city pays for
  these, and doesn't ask."
- **The crewman:** as a floor monster, with the trinket at 50%.
- **The keeper:** named coins and experience, always a mastercrafted
  item of his tier, always **a dead keeper's lantern** (4 moons): "A
  small iron lantern with a sooty glass. It has never been lit since you
  took it, and you'd rather not try.", and 5% **the keeper's brass
  lens**: trinket, level 20, rare, Health +2. "A palm-sized lens of
  thick glass from the great lamp, set in brass. Held up, it catches
  light even in the dark."
- **The captain:** named coins and experience, always a mastercrafted
  item of his tier, always **a captain's spyglass** (4 moons): "A brass
  spyglass, dented and full of seawater. The name *Grey Heron* is cut
  into the barrel.", and 5% **the captain's storm-blade**: sword, level
  20, rare, effect lightning. "A heavy cavalry sword with a basket hilt
  green with verdigris. Before a storm, the blade hums."

## 5. Help

- One line in "help conditions" (section 4) for the undead; the
  existing travel line already covers the lighthouse.

## 6. Code (once approved)

- **The area file** gets an "adventure: drowned" block like adventure
  1's ("outside:", "look:", the four "text:" lines, the "monsters:"
  lines), plus a line for the rotten door (its own "look:" and "outside:"
  before it breaks), the six undead monsters, the two trophies and the
  two unique items. The exact layout settled in the build.
- **`server/lighthouse.js`:** the second door check (a claim that waits
  for the door; "bash door" and "break door"; the 3-second wait; the
  claim list made at the break); the ground floor's first monster
  attacking when the door breaks; the crew folding when the captain
  falls; "look logbook".
- **Undead:** a monster flag "undead": Hold refuses, venom does nothing,
  Smite and Kindle multiplied.
- **The wail:** a monster line (for example "wails: every 3 rounds")
  in `server/combat.js` or `server/conditions.js`, with the Will roll and
  the elves' +10%.
- **`sim/fight-skills.js`** already has the two new options used to
  measure (`holy` and `fear`, both off unless asked for; fingerprints
  unchanged), and **`sim/lighthouse-undead.js`** measures it.
- `design/monsters.md` (by `npm run monsters`), `design/built.md`, the
  handoff, `npm run check-areas`.
- **Tests** (in `test/lighthouse.test.js` or a new file), with fixed
  dice: the rotten door and its words; "bash door" and "break door",
  Shield bash still works elsewhere; the 3-second wait; under 16 refused;
  who goes in at the break; the ground floor's first monster attacks;
  the wail (fail, pass, elves); Hold refused, venom doing nothing, Smite
  and Kindle multiplied; the crewman first, then the captain; the crew
  folding; the drops; the reset as piece 1.

## 7. Claude's additions (need the user's yes)

1. **The door's words**: the rotten-door line, the break and fail lines
   for others in the room, "look door" and the Headland's text before
   and after the break.
2. **The claim starts at the first "enter"** (as piece 1), but the claim
   list is everyone 16+ on the Headland **when the door breaks**.
3. **The door check's numbers**: one try every 3 seconds, chance never
   under 20% or over 90%.
4. **When the door breaks, one ground-floor monster attacks at once**,
   even an armed one; the other as on the shore.
5. **The story and the room texts**: the false light, the *Grey Heron*,
   the logbook ("look logbook").
6. **The monsters' names and descriptions**, the keeper's and captain's
   lines, the silent crew as room text, and the crew folding when the
   captain falls.
7. **The wail's details**: free (not his attack), every 3rd round (or
   4th, see section 8), everyone in the room rolls, elves +10%.
8. **The undead rules' words**: Hold costs nothing when refused; a
   coated weapon's dose isn't used up on the undead.
9. **The captain has no condition** (no slow or similar).
10. **Loot**: the drowned man's trinket (30%, crewman 50%), the keeper's
    lantern and the captain's spyglass as sure trophies, and the two
    unique items with their stats (brass lens: trinket, Health +2;
    storm-blade: sword, lightning).
11. **The help line** in "help conditions".

## 8. Measuring

`node sim/lighthouse-undead.js 1000 12345` (run by a subagent on
Sonnet, handoff rule 17): every class with built gear, precast on, player
levels 16, 18, 20, 22 and 25, as piece 1's `--v4` but with the undead
rules: no venom for rogues, no Hold, Smite and Kindle times the holy
multiplier, and the keeper's wail (a Will roll every 3 rounds, or lose
that turn). The wail doesn't use the keeper's attack. Named = x3 Hits,
x1.5 damage.

### Results (4 December 2026, `node sim/lighthouse-undead.js 1000 12345`)

Win% as "lowest-highest (middle)" across the 10 class rows. Holy x1,
wail every 3 rounds unless said.

| Fight | Player 16 | 18 | 20 | 22 | 25 |
|---|---|---|---|---|---|
| A floor, 2 back to back (16-18) | 0-69 (39) | 0-91 (67) | 56-100 (99) | 86-100 (100) | 100 |
| Keeper, named 16, wailing | 0-1 (1) | 0-4 (2) | 0-48 (37) | 1-74 (54) | 31-96 (95) |
| Keeper, named 17, wailing | 0 | 0-2 (1) | 0-36 (26) | 0-65 (41) | 18-94 (92) |
| Keeper, named 17, no wail | 0-1 (1) | 0-8 (3) | 0-61 (42) | 0-84 (61) | 21-98 (97) |
| Keeper 17, wail every 4 rounds | 0 | 0-3 (2) | 0-43 (28) | 0-71 (48) | 21-95 (93) |
| Cellar, crewman 16 then captain 16 | 0-2 (0) | 0-4 (1) | 0-59 (33) | 0-82 (52) | 4-98 (97) |
| Whole tower (keeper 17, holy x1) | 0 | 0 | 0-21 (7) | 0-53 (20) | 1-92 (87) |
| Whole tower (keeper 16, holy x1.5) | 0 | 0 | 0-34 (11) | 0-66 (27) | 1-94 (92) |

Compared with piece 1 as built (`--v4`): floors the same; leader named 17
at level 20 0-61 (43); cellar 0-50 (30); whole tower 0-28 (12), 0-64 (29)
at 22.

- **The wail costs about 15 points** on the keeper at 20-22 (keeper 17:
  26 against 42 middle at 20). Players lose 1-3 turns a fight to it,
  priests most (their fights are longer). Every 4 rounds gives back
  only 3-8 points.
- **The keeper at named 16, wailing, is about the leader at 17:** at 20,
  warriors 37%, rogues 30%, holy warriors 32-38%, priests 45-48%, scouts
  13%, mages 0. That's the named standard (about 4 in 10).
- **The cellar** is a little easier than piece 1's (no slow), except
  for rogues (26% at 20, piece 1 34%: no venom). At 20: priests 51-59%,
  warriors 28%, holy warriors 30-35%, scouts 9%, mages 0.
- **Holy, as picked, only reaches Krakatal below 25.** Ilomadar and
  Praxas priests get Smite at 25 and holy warriors never do, so below 25
  only Kindle (Krakatal's gift) is a holy spell. Krakatal priests on the
  keeper 17 at 20: 36 / 41 / 50% at x1 / x1.5 / x2; Krakatal holy
  warriors 27 / 27 / 32%. Every other row is the same at x1, x1.5 and x2
  (levels 16-22). From 25, Smite counts for all priests.
- **Venom:** rogues lose about 8 points on the cellar and 10 on the
  keeper compared with piece 1.
- **30 minutes is enough:** every clear fits (slowest median 23 minutes).
- **Mages** win nothing here before 25, as in piece 1.

**Claude's recommendation:** keeper named 16, the wail every 3 rounds,
holy x1.5. That makes the tower about as hard as piece 1 (whole tower
11% / 27% middle at 20 / 22 against 12% / 29%).
