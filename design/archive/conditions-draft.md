# Paralysis, slow and haste: draft

Drafted 29 November 2026 from the user's request (notes 6.5,
"Paralysis, slow and haste"). **Approved; half A built** (paralysis,
slow and the two test monsters). Half B (haste) moved to
`design/archive/player-conditions-draft.md` and is built there.
Measured with `node sim/conditions.js 2000`.

## What the user asked

- "do we have paralysis rules?" Claude: no. The nearest things are
  being knocked off your feet (one lost round), lost turns from critical
  misses, stunned monsters, Frost grip and numbing poison, all one round
  or less, or only a minus.
- Then: "I think paralysis would freeze you (no move/caast/flee) for X
  rounds, conditional of being cured, we could also have a slow effect
  that causes you to attack every other turn and at a minus also could
  be cured or X number of turns. oh and also a speed effect, attack or
  cast twice a turn for X number of turns."
- After Claude's thoughts: "Yes, draft all three".

So, three pieces:

1. **Paralysis**, from monsters: you can't act at all for a few rounds.
2. **Slow**, from monsters: you act every other round, maybe at a minus.
3. **Haste** (the user's name for speed: "call it Haste not speed"), for you: two turns a round for a few rounds.

## How the measuring worked

The simulator is the same one used for poison and burning: 2,000
fights per class line (10 lines: the four plain classes, and priests and
holy warriors of each god), you against one monster at your level, at
levels 10, 20 and 30. Full skill lists. Nobody cures you (the worst
case). "Win" is the share of fights won over all class lines; "turns
lost" is the average number of turns per fight you lose to the
condition.

One thing the numbers can't show: the test characters never run away,
so they never feel "can't flee". And the averages hide the bad moments.
A freeze when you're already low on Hits is much worse than the
average suggests.

## 1. Paralysis

**What it does (Claude's proposal):** a monster that paralyses freezes
you on some of its blows that land. While frozen you can't attack,
cast, drink, flee, move or put out fire. You can still talk and look.
Monsters keep hitting you as normal.

**Fair-play rules (Claude's proposal):**

- **A Will roll resists it**, the same roll as being knocked off your
  feet (dwarves get their +10%). That gives Will a new use.
- **No new freeze while frozen**, and **a safe spell of 3 rounds** after
  it ends, so one monster can't keep you frozen for the whole fight.
- Rounds pass each fight round, or every 6 seconds out of a fight, as
  for poison. It's saved with the character; dying ends it.

**Measured:**

| Option | Level 10 | Level 20 | Level 30 | Turns lost |
|---|---|---|---|---|
| None | 96.4% | 94.7% | 92.7% | 0 |
| 5% of hits, 1 round, Will roll, safe 3 | 95.9% | 94.2% | 92.4% | 0.07 |
| 10% of hits, 1 round, Will roll, safe 3 | 95.8% | 93.8% | 92.1% | 0.13 |
| 10% of hits, 2 rounds, Will roll, safe 3 | 94.7% | 92.7% | 90.5% | 0.25 |
| 10% of hits, 3 rounds, Will roll, safe 3 | 93.8% | 92.2% | 89.8% | 0.38 |
| 10% of hits, 2 rounds, no Will roll, safe 3 | 93.1% | 91.0% | 89.4% | 0.55 |
| 10% of hits, 2 rounds, Will roll, no safe spell | 94.7% | 92.8% | 91.0% | 0.27 |

The weakest class line throughout is the Ilomadar priest (88% at level
10 with none; 84% with "10%, 2 rounds, Will roll").

**What it shows:** gentler than Claude expected. Fights last about 8 to
11 rounds, monsters land some of their blows, and the Will roll stops
about half the freezes. So even 3 rounds costs only about 3 points, much
like burning. The Will roll matters more than the safe spell here
(without the Will roll, frozen turns double). The safe spell hardly
shows in one-to-one fights, but it stops the worst case: several
monsters freezing you one after another.

**Curing it:** you can't cure yourself while frozen, so it takes
someone else. Claude's proposal: Cleanse ends it (a priest or holy
warrior casting it on you), and so do "gm heal" and dying. Mostly it
just wears off, since it's short. The temple's "heal" could end it too,
but a freeze is over long before you'd walk there.

## 2. Slow

**What it does:** a monster that slows you does it on some of its blows
that land. While slowed you act only every other round (the first round
after it lands is lost): attacks, spells and potions alike. You can
still walk away out of a fight. A new slow restarts the timer.

**Measured** (10% of landed blows in every line):

| Option | Level 10 | Level 20 | Level 30 | Turns lost |
|---|---|---|---|---|
| None | 96.4% | 94.7% | 92.7% | 0 |
| 3 rounds, no minus | 94.7% | 93.0% | 90.7% | 0.30 |
| 5 rounds, no minus | 92.9% | 91.2% | 89.4% | 0.56 |
| 5 rounds, −10 to hit | 92.4% | 90.8% | 89.2% | 0.56 |
| 5 rounds, −20 to hit | 91.8% | 90.4% | 88.9% | 0.57 |
| (numbing poison today: 3 rounds, −20, no lost turns) | 95.8% | 94.0% | 92.6% | 0 |

**What it shows:** the lost turns do the harm. The minus on top adds
only half a point at most, because while slowed you only swing every
other round, and the minus doesn't touch spells. So the user's "at a
minus" can stay without making it much harsher. Slow is clearly
different from numbing: numbing costs almost nothing, slow costs 2 to 5
points.

**Curing it:** Claude's proposal: Cleanse, the temple's "heal", "gm
heal" and dying end it, or it wears off. An antidote doesn't, since it
isn't poison.

## 3. Haste

**What it does:** for a few rounds you take two turns a round: two
attacks (with all their extras, such as a second weapon), two spells, or
one of each. Each costs its Stamina or Power as usual, so casters burn
through Power twice as fast. Out of a fight it does nothing, and its
rounds don't pass.

**Measured** at level 20, starting with haste already on (as if you'd
drunk a potion just before). Win %, and the average fight length in
rounds:

| Class | None | 3 rounds | 5 rounds | 10 rounds |
|---|---|---|---|---|
| **Ordinary monster** | | | | |
| warrior | 98.8%, 8.5 | 99.6%, 6.5 | 100%, 5.1 | 100%, 5.0 |
| rogue | 92.4%, 8.6 | 96.9%, 6.7 | 99.2%, 5.2 | 99.7%, 5.1 |
| scout | 96.8%, 7.8 | 100%, 4.8 | 100%, 4.2 | 100%, 4.2 |
| mage | 97.2%, 8.6 | 100%, 5.0 | 100%, 4.1 | 100%, 4.1 |
| priest (Ilomadar) | 90.1%, 11.0 | 97.2%, 6.2 | 100%, 4.7 | 100%, 4.6 |
| holy warrior (Ilomadar) | 95.2%, 10.2 | 97.2%, 8.1 | 98.7%, 6.3 | 99.8%, 5.7 |
| **Tough monster** (double Hits, +25% damage) | | | | |
| warrior | 48.2%, 12.4 | 55.1%, 11.0 | 75.1%, 9.8 | 92.6%, 7.9 |
| rogue | 23.0%, 11.4 | 28.6%, 10.1 | 45.5%, 9.5 | 73.5%, 7.9 |
| scout | 21.3%, 11.4 | 44.8%, 10.5 | 63.4%, 9.5 | 88.0%, 7.9 |
| mage | 0.1%, 13.5 | 1.1%, 13.5 | 2.0%, 13.5 | 10.6%, 13.3 |
| priest (Krakatal) | 30.3%, 14.8 | 60.5%, 11.8 | 73.8%, 9.9 | 89.4%, 7.7 |
| holy warrior (Praxas) | 21.7%, 13.6 | 42.0%, 12.7 | 60.2%, 11.7 | 87.0%, 9.4 |

(Every class line is in the simulator's output; these are a sample.
Haste for the whole fight is the same as 10 rounds: fights rarely last
longer.)

**What it shows:** haste is very strong. Fights at your level were
already won 90% or more; haste makes them quicker. Against a tough
monster, 3 rounds of haste adds 5 to 30 points, and 10 rounds roughly
triples most classes' chances. Mages gain least: two Firebolts a round
empty their Power in a few rounds. So haste needs to be short, or
costly, or rare.

**Where it comes from:** question 7.

## Things that apply to all three

- **Haste and slow cancel each other** (Claude's proposal): if you have
  both, you act once a round as normal until one runs out.
- **Monsters only do paralysis and slow to players** for now, as with
  poison. A player freezing a monster would be far stronger than being
  frozen (most fights are one monster).
- **What players see** (Claude's proposal): "You can't move!" when a
  freeze lands, "You resist." when the Will roll saves you, and "You
  can move again." when it ends. For slow: "Your limbs turn heavy and
  slow." and "You feel quick again." Haste: "The world seems to slow
  around you." and "You come back up to speed." No new colors.
- **The status bar** shows "Paralyzed (n)", "Slowed (n)" or "Hasted (n)",
  with a line each in "score" and a "help conditions" topic.
- **Area-file lines:** `paralyses: yes` and `slows: yes` on a monster
  (the same rules for every monster, in `server/combat-rules.js`, as
  for poison and burning).

## Questions

1. **Paralysis strength:** "10% of hits, 2 rounds, Will roll, safe 3
   (Recommended)" (about 2 points), "10% of hits, 1 round", or "10% of
   hits, 3 rounds".
2. **Paralysis cure:** "Cleanse, gm heal, or wait (Recommended)", or
   add the temple's "heal" too.
3. **Slow:** "5 rounds, −10 to hit (Recommended)" (keeps the user's
   minus; about 4 points), "5 rounds, no minus", or "3 rounds, no
   minus" (about 2 points).
4. **Slow cure:** "Cleanse, temple heal, gm heal, or wait
   (Recommended)".
5. **Which monsters:** "None, plus GM test ones (Recommended)" (a
   paralysing ghoul and a slowing mud-lurker in the proving ground,
   like the fire imp), or real monsters now (which ones?).
6. **Haste and slow cancel out:** "Yes (Recommended)", or "No, they
   add up".
7. **Where haste comes from:** "A potion (Recommended)" (a swiftness
   draught; drinking it uses your turn in a fight), "A spell" (which
   class, and at what level?), or both.
8. **How long haste lasts:** "3 rounds (Recommended)", or "5 rounds".
9. **If a potion, its price and where:** "10 moons at the apothecary
   (Recommended)" (five healing draughts' worth), "5 moons", or "Found
   only, never sold".
10. **Build order:** "Half A: paralysis and slow; half B: haste
    (Recommended)", or all at once.

## Answered (29 November 2026)

1. Paralysis: "10%, 2 rounds (Recommended)": 10% of landed blows, 2
   frozen rounds, a Will roll resists it, 3 safe rounds after.
3. Slow: "5 rounds, no minus": every other round for 5 rounds, no
   minus to hit.
5. Which monsters: "GM test ones only (Recommended)".
7. Where haste comes from: "Both, call it Haste not speed." A potion
   and a spell.
   - The spell: "Mages at 30 (Recommended)": 8 Power, takes your turn,
     on yourself or a player in the room; its rounds pass every 6
     seconds out of a fight.
8. How long: "3 rounds (Recommended)", for the potion and the spell.
9. The potion: "10 moons, apothecary (Recommended)" (a swiftness
   draught; drinking it uses your turn in a fight).
2, 4, 6, 10. Ticked: "Cures (Recommended)" (Cleanse and "gm heal" end
   paralysis and slow, the temple's "heal" ends slow, both wear off and
   end when you die), "Haste cancels slow (Recommended)", "Build in
   halves (Recommended)" (half A: paralysis and slow with the two GM
   test monsters; half B: haste, the potion and the spell).
   Not ticked: "Players can't freeze monsters" (for now only monsters
   paralyse and slow). Asked again, the user answered "Monsters only".
