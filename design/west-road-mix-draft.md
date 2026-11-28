# Draft: a mix of waiting and attacking monsters on the western road

Status: **approved 27 November 2026** ("Approve, build it (Recommended)"), with the recommended answer to all three open questions. Built.

## Where this came from

The user, 27 November 2026: "are tundra bandits or spiders supposed to be
aggro", then "why have waiting multiple mobs instead of aggro singles?",
then "maybe a mix? chance of aggro single, waiting multiples, one aggro
one wait multiples?". Picked "Measure, equal odds", then, after the
numbers, "Build mix, look at mages next".

## What changes

The five western-road rooms that hold a pair today:

| Room | Monster |
|---|---|
| The Frost Fields | frost burrowers |
| The Cliff Path | frost burrowers |
| Wolf Hollow | grey wolves |
| Bandit Gully | tundra bandits |
| Spider Scree | tundra spiders |

Each time one of these rooms fills (when the game starts, and at the
10-minute refill), it rolls one of three set-ups, one chance in three each:

1. **One monster that attacks on sight.**
2. **A waiting pair** (as today).
3. **A pair: one attacks on sight, one waits.**

A waiting monster still doesn't join its partner's fight. Nothing else on
the road changes: the web-mother and the cinder-wight still wait, and the
level, strength and loot of every monster stay the same.

## How it's written in the area file

A word on the spawn line, so any future zone can use it:

    spawn: bandit-gully x2 mixed

Only spawn lines of two can be "mixed"; the area checker refuses
anything else.

## Questions the user decided (27 November 2026)

1. **When one of a pair is still alive at the refill.**
   Recommended: leave the room alone until it's empty, then roll again.
   (Otherwise a waiting survivor plus a new attacker could make three in
   a room, or a pair that's always half-filled.)
2. **The patrol jobs.** Vorta's burrower patrol asks for 4 kills and the
   wolf patrol for 2. With the mix, a refill averages 3.3 burrowers
   instead of 4 and 1.7 wolves instead of 2, so a patrol sometimes means
   waiting for the next refill.
   Recommended: keep the counts as they are.
3. **Telling them apart.** Recommended: no difference in how they look;
   you find out when it attacks (it waits a moment first, as attackers
   already do, so you can flee).

## What the measuring showed (sim/west-road-mix.js)

Coming out of the room alive, averaged over all ten class lines, 1,000
tries each (resting between the two fights of a pair):

| Set-up | Burrower (L6) | Grey wolf (L7) | Bandit (L7) | Spider (L8) |
|---|---|---|---|---|
| 1 attacks on sight | 97% | 92% | 84% | 80% |
| Waiting pair (today) | 99% | 94% | 83% | 81% |
| 1 attacks + 1 waits | 97% | 90% | 78% | 74% |

Mages caught by an attacker before casting Mage Armour do worst (25%
against a bandit, 12% against a spider). The user chose to build the mix
and look at mages as the next, separate piece.

## Checks planned

- New tests: each set-up appears; the attacker attacks on arrival and the
  waiting one doesn't; a room with a survivor isn't refilled; the checker
  refuses "mixed" on anything but a pair.
- check-all (both fingerprints unchanged), a soak of the refill rolls in
  the real game code, and a browser check walking into Bandit Gully.
- The monster reference shows "attacks on sight: sometimes (mixed)".
