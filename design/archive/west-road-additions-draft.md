# Western road: three new rooms (draft)

**Status: approved ("Approve, build them (Recommended)") and built, 29 November 2026.** New text uses American spelling, so "grey" in the drafts became "gray". The fangs are worth 4 copper bits, so a shop pays 1 (shops pay a quarter).

(Was: draft, waiting for the user.) The user's request, 29 November
2026, in their words:

> can we get a room to the south west of the cliff path - it will have a
> ruined signal fire shack and a slightly larger ravenous frost burrower
> that always attacks, it will drop burrower fangs that will sell for 1c.
>
> north of wolf hollow I'd like a room the wolf den - a low hill with a
> rock over hang that the wolf mother has turned into a den, she is a
> slightly larger grey wolf that always attacks.
>
> north of wallside shanties is the thieves hide out with footpad
> ringleader, slightly tougher footpad.

The descriptions below are Claude's drafts, for the user to change.
Open questions are asked in the question box; the picks go here.

## 1. Where they go

The game has no diagonal exits (only north, east, south, west, up and
down), so "south west of the cliff path" needs a direction picked.
Nothing is in the way of any of these on the map:

```
  Thieves' Hideout?   (north of the Wallside Shanties)
  The Wolf Den        (north of Wolf Hollow)

            Bandit Gully - Wolf Hollow      Wallside Shanties
                 |              |                  |
 Serpent Stones - Watchtower - Old Waystation - Tundra Road - (city)
                 |              |                  |
            Spider Scree - The Cliff Path    - Frost Fields
                             /
     The Signal Fire (southwest of the Cliff Path)
```

Each is a dead end with one way in and out, like Bandit Gully.

## 2. The rooms (drafts)

- **The Ruined Signal Fire** (southwest of the Cliff Path; sunlit, wild):
  "A shack of grey stones and fallen roof beams stands on the very edge
  of the cliff, where the militia once kept a signal fire to warn the
  city of ships. The fire pit is cold and full of earth. Something has
  dug under the walls from every side."
- **The Wolf Den** (north of Wolf Hollow; normal light, wild): "A low hill
  with a shelf of rock jutting out of its side. Under the overhang, the
  ground is worn bare and littered with bones and tufts of grey fur. It
  smells strongly of wolf."
- **The Thieves' Hideout** (north of the Wallside Shanties; normal light,
  wild): "A hut of driftwood and sailcloth, bigger than the others and
  hidden behind them. Inside are stolen crates, a table of cards and
  coins, and a ladder to a lookout hole in the roof."

## 3. The monsters (drafts)

Each attacks on sight, alone, and comes back 10 minutes after it dies,
like the others on the road.

- **a ravenous frost burrower** (based on the frost burrower, level 5;
  animal): "A frost burrower grown huge and hungry, its pale hide
  stretched tight over its ribs and its flat yellow teeth worn to points.
  It comes out of the ground already biting." Drops **burrower fangs**
  ("a pair of burrower fangs", sells for 1 copper bit).
- **the wolf mother** (based on the grey wolf, level 6; animal, fast,
  hunter, afraid of guns, like the grey wolf): "A grey wolf bigger than
  any in the pack, with a torn ear and teats heavy with milk. She stands
  in front of the den and will not move."
- **the footpad ringleader** (based on the footpad, level 4; fights with
  a weapon, carries coins): "A thin man in a better coat than the rest,
  with rings on every finger and a knife in each boot. The other footpads
  pay him a share."

Pronouns: the wolf mother "she" (from the user's words); the ringleader
"he" (Claude's pick; change it if you like).

## 4. How strong is "slightly"? (measured)

`node sim/west-road-bosses.js 1000`: every class with its full skill
list, 1,000 fights each, the monster attacking on sight. % of fights won,
averaged over all classes (the weakest class in brackets):

| | Ravenous burrower (you at 6) | Wolf mother (you at 7) | Ringleader (you at 5) |
| --- | --- | --- | --- |
| the plain one (for comparison) | 99% (rogue 95%) | 95% (rogue 77%) | 100% |
| 1 level higher | 95% (rogue 76%) | 88% (rogue 57%) | 98% (mage 95%) |
| 2 levels higher | 86% (rogue 50%) | 70% (rogue 29%) | 89% (rogue 60%) |
| same level, "tough" (twice the Hits) | 75% (mage 16%) | 30% (mage 0%) | 85% (mage 52%) |
| 1 level higher, "tough" | 26% | 13% | 57% |

"Tough" (twice the Hits, a quarter more damage) is a big step, not a
slight one, especially for mages.

## 5. Picks

- **Strength:** "1 level higher (Recommended)": the ravenous burrower
  level 6, the wolf mother level 7, the ringleader level 5.
- **Fangs:** "Every time (Recommended)".
- **Other loot:** "Like their kin (Recommended)": the wolf mother a wolf
  pelt 50%; the ringleader coins as usual plus a dagger 25%.
- **Where the signal fire goes:** the user asked "why can't we have
  diagonal exits?", then picked "Diagonals first (Recommended)";
  diagonals are built (design/archive/diagonal-exits-draft.md), so it goes
  **southwest** of the Cliff Path, as asked.
- **The descriptions:** "Approve, build them (Recommended)".
