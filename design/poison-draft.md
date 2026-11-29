# Poison: draft

Drafted 29 November 2026 from the user's idea (notes 6.5, "Poison").
**Both halves approved and built** (half A, venom: "Mild", the antidote
at the apothecary; half B, numbing: "Like chill", and Cleanse). Numbers marked
*to measure* below are the draft's first guesses; see "Answered" for
what was picked.

## What the user decided

- The user's idea, in their words: "various types - a ticking damage
  kind that does X amount of damage over X turns, a disabling kind that
  causes a reduction to hit or damage over x time, one that drains X
  stamina or power over x time. A cure poison could stop the effect
  either as a potion or a spell."
- Then: "let's skip the draining poison then, poison can kill you, no
  stacking but timer restart is reasonable - draft it please".

So: **two kinds** (ticking and disabling), **no draining kind**,
**poison can kill**, and **a new dose restarts the timer** instead of
adding to it.

## The two kinds

| | Venom (ticking) | Numbing poison (disabling) |
|---|---|---|
| What it does | Damage to Hits every round | Less likely to hit (or less damage: open question 4) |
| How much | 1 + (monster level / 6, rounded down) Hits a round (*to measure*): level 8 = 2, level 14 = 3, level 23 = 4 | −15% to hit (*to measure*); frost's chill already gives monsters −20% |
| How long | 5 rounds (*to measure*) | 5 rounds (*to measure*) |
| Total, if it runs out | Level 8: 10 Hits; level 14: 15; level 23: 20 | Nothing lost; you just fight worse |
| Can it kill? | Yes (the user's choice) | No, it does no damage |

For scale: a character's Hits are Strength + Health + level, so about
30 to 35 at level 8 and about 50 to 60 at level 23 before gear.

**How you get poisoned:** a monster with a poison line gives it on 20%
of the blows that land (*to measure*). A new dose while you're still
poisoned restarts that kind's timer (no stacking). You can have one
dose of each kind at once.

**The clock:** one tick per round. In a fight that's the fight's round
(6 seconds alone, 4 in a group); out of a fight, every 6 seconds, as
Mage Armour already counts. Fleeing doesn't stop it. Poison is saved
with the character, so logging out doesn't cure it; it waits, paused,
until you come back (nobody dies while away).

**Dying of poison:** "The spider's venom finishes you. Everything goes
dark..." Then everything happens as in any other death: a corpse with
your gear, a quarter of your Hits at the nearest menhir, and half
experience for 30 minutes. In the grey zone death stays gentle, as
now. Dying clears all poison.

## Which monsters

Only spiders are venomous by nature today:

| Monster | Level | Where | Proposed |
|---|---|---|---|
| tundra spider | 8 | Spider Scree (western road) | venom |
| the web-mother | 8 | the Serpent Stones (The Cold Altar) | venom |
| frost-web spider | 14 | Web Hollow (near tundra) | numbing poison |
| frost spider | 23 | the Whale Bones (tribe lands) | numbing poison |

Why the split: the frost spiders' cold bite numbs (it fits their
look); the plain spiders' venom burns. Open question 1: whether to put
poison on these existing monsters at all. Their numbers were approved
without poison, so a poisoned spider is a slightly tougher fight. The
simulator would show by how much before you choose.

A new area file line, so any monster can be given it later:
`poison: venom` or `poison: numbing` (with the chance and rounds from
the rules, not per monster).

## Cures

- **Waiting it out:** 5 rounds, about 30 seconds.
- **An antidote** (a potion): "a vial of antidote", sold at Ivas'
  Goods. It cures both kinds. Price: open question 3. In a fight
  drinking it costs your attack for the round, like a healing draught;
  "You aren't poisoned." if you aren't.
- **The temple:** Sister Hester cures poison. How: open question 2.
- **A spell** (second half): open questions 5 and 6.
- **GMs:** "gm heal" clears poison (it was built to take new
  conditions).

## What players see

- When it takes hold: "The spider's fangs sink in. Venom burns in your
  blood!" / "The frost spider's bite numbs your arm!"
- Each venom tick: "The venom burns. (2)", the number only with
  "numbers on", as damage is shown now.
- When it wears off: "The venom has run its course." / "The numbness
  fades."
- The status bar shows "Poisoned" (and "Numbed") beside the bars while
  it lasts.
- "score" shows the poison and the rounds left.
- A help topic, "help poison" (also on the /guide page), and a line in
  "help commands" for the antidote.

## Built in two halves

- **Half A:** venom (the ticking kind), the poison line in area files,
  the tundra spider and the web-mother (if you choose existing
  monsters), the antidote, the temple cure, death by poison, the status
  bar, score and help.
- **Half B:** numbing poison, the frost spiders, and the cure spell.

Each half: simulator first (`sim/poison.js`, a new script using the
game's own combat code: win rates and Hits lost against each spider
with and without poison, and how often poison kills after a fight),
then your pick, then the build, tests, every check, a browser check.

## Claude's additions (each needs your yes)

1. Poison messages in green. (Green also marks easy monsters in
   "consider"; yellow is the other free color, used for Mage Armour's
   warnings.)
2. The poison line takes only the two words above; chance and rounds
   stay the same for every monster, in `server/combat-rules.js` (fewer
   numbers to tune).
3. One dose of each kind at once (venom and numbing together is
   possible).

## Measured: venom on the level-8 spiders (half A)

`node sim/poison.js 2000` (29 November 2026): the simulator's fight
(the same formulas as the game, `sim/fight-skills.js`, with a poison
option that's off unless asked for; both fingerprints unchanged), you
at level 8, every class's full skill list, 2,000 fights per class (10
class lines). The simulated fighters never drink potions or cast
Cleanse, so these are the worst case. "Dies after" assumes no antidote
and no temple, with Hits coming back at the game's rate meanwhile.

One tundra spider or the web-mother, you attack:

| Option | Win | Hits lost (wins) | Dies after a win | Venom's killing blow | Worst class |
|---|---|---|---|---|---|
| No poison (as today) | 86% | 49% | 0% | 0% | mage 65% |
| Draft: 20%, 2 a round, 5 rounds | 69% | 53% | 3.3% | 18% | rogue 40% |
| Lighter: 20%, 1 a round, 5 rounds | 77% | 51% | 0.8% | 11% | rogue 48% |
| Rarer: 10%, 2 a round, 5 rounds | 76% | 51% | 1.5% | 10% | mage 52% |
| Mild: 10%, 1 a round, 5 rounds | 81% | 51% | 0.3% | 6% | mage 58% |
| Short: 10%, 2 a round, 3 rounds | 80% | 51% | 0.3% | 6% | rogue 54% |
| Faint: 5%, 2 a round, 5 rounds | 81% | 50% | 0.7% | 6% | mage 56% |
| Longer: 20%, 2 a round, 8 rounds | 65% | 52% | 10% | 23% | rogue 37% |
| Heavier: 20%, 3 a round, 5 rounds | 61% | 52% | 6% | 26% | rogue 32% |

One tundra spider attacking on sight comes out 1 to 3 points lower in
every line. Two tundra spiders at once are already won only 6% of the
time without poison (as the approved plan measured); poison takes that
to 2-5%.

**What it shows:** the draft numbers are much too strong (86% down to
69%, rogues to 40%). A level-8 fight is long (you lose about half your
Hits), so you're bitten many times and stay poisoned most of the fight.
Even the gentlest options cost about 5 points. Venom after a won fight
rarely kills (under 1% for the gentle options), so the antidote and the
temple matter less than expected.

## Measured: numbing on the frost spiders (half B)

`node sim/poison-numbing.js 2000` (29 November 2026): the simulator's
fight with a numbing option (off unless asked for; both fingerprints
unchanged), you at the spider's level, you attack, every class's full
skill list, 2,000 fights per class. Nobody cures it (worst case).
Numbing only lowers weapon blows: spells don't roll to hit, in the game
or the simulator, so mages aren't touched.

| Option | One frost-web spider (14) | One frost spider (23) | Worst class (14 / 23) |
|---|---|---|---|
| No poison (as today) | 84% | 87% | rogue 62% / 80% |
| Draft: 10% of bites, −15% to hit, 5 rounds | 82% | 86% | rogue 60% / 77% |
| Softer: 10%, −10%, 5 rounds | 83% | 86% | rogue 59% / 79% |
| Like chill: 10%, −20%, 3 rounds | 83% | 86% | rogue 61% / 78% |
| Harder: 10%, −20%, 5 rounds | 82% | 85% | rogue 56% / 75% |
| Often: 20%, −15%, 5 rounds | 81% | 85% | rogue 58% / 77% |

Two at once (as they spawn: Web Hollow x2, the Whale Bones x2) are won
3-4% of the time today, and 2-4% with any option.

**What it shows:** numbing is much gentler than venom. Every option
costs 1 to 3 points. It's a nuisance more than a danger, which suits a
"disabling" poison: the fight goes worse for a while, but it never
kills on its own.

## Answered (29 November 2026)

1. Existing monsters: "Existing spiders (Recommended)", the split
   above, measured in the simulator first.
2. The temple: "'heal' cures, for a fee (Recommended)": "heal" also
   cures poison for 1 silver moon on top of the Hits.
3. The antidote: "1 silver moon (Recommended)".
4. Numbing: "To hit (Recommended)", −15% to start, to measure.

5. Cleanse: "Priests and holy warriors"; "Level 15, 3 Power
   (Recommended)" (holy warriors at 25), instant, on yourself or
   another player, ends both kinds.
6. Claude's additions: "Green poison messages" and "Same rules for
   all" picked; "One of each at once" not picked, so one poison at a
   time (a new dose of either kind replaces it and restarts the timer).

7. Venom: "Mild (Recommended)": 10% of the bites that land, 1 Hit a
   round, 5 rounds (81% won against a level-8 spider, against 86%
   today). This replaces the draft's 20%, 1 + level/6 a round. Stronger
   venomous monsters later get their own measurement.

8. Half A: "Yes, build half A (Recommended)". The antidote is sold at
   Milena Kos's apothecary, not Ivas' Goods (the draft's mistake:
   healing draughts are sold there): "The apothecary (Recommended)".

9. Half B: "let's do half B". Numbing: "Like chill": 10% of the bites
   that land, −20% to hit for 3 rounds (the same as frost's chill on
   monsters); 84% → 83% won against one frost-web spider, 87% → 86%
   against one frost spider.
10. Cleanse: "You or someone here (Recommended)": "cast cleanse" (or
    "cast cleanse me") on yourself, "cast cleanse <name>" on a player in
    the same room; instant, uses your action in a fight, also works out
    of one.
