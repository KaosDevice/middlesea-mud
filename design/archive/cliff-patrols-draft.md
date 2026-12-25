# Patrols on the Fallen Coast cliff top (draft)

**Status: built 3 December 2026** (`design/built.md`, "The Fallen Coast's monsters"), with the scouts at 8 and the roc at 15. After measuring (section 5) the
user picked scouts at level 8 each and the roc tough at level 15, and
ticked all of Claude's additions in section 4. **Approved: "Yes, fresh
chat" (build it in a new chat, with the shore wanderers).** (Sections 1 and 2 still say the first levels, 14 and 17; the
build uses 8 and 15.) The user's request
and picks are in the notes (6.5, "Patrols on the cliff top"). Everything
not marked as the user's pick is Claude's draft for the user to change.

## 1. The rules (the user's picks)

- **Two patrols** walk the four cliff-top rooms, east to west: Gully
  Edge, Wind Top, Scrub Heath, Lighthouse Headland.
  - **The scouts:** three scaled ones, a war band: they attack on sight
    and fight together (attack one and all three join in). Level 14.
  - **The sea roc:** an oversized skua, a single tough monster at level
    17. It swoops: it attacks on sight, and may follow you when you flee.
- **Moving:** each patrol moves one room every 15 minutes, back and
  forth, in opposite directions. The scouts start at Gully Edge (east)
  heading west; the roc starts at Lighthouse Headland (west) heading
  east. A full crossing takes 45 minutes.
- **In a fight:** if its 15 minutes are up mid-fight, it finishes the
  fight, then moves on.
- **Meeting:** when both are in one room they ignore each other.
- **Always walking:** they keep moving whether or not anyone is up there.
- **Killed:** they come back at the area's usual 10-minute refill, at
  their starting room (the roc in the west, the scouts in the east),
  and start walking again. The scouts come back together once none of
  the three is left alive (as war bands do now).

## 2. The monsters (Claude's draft)

| Monster | Level | Fights with | Notes |
|---|---|---|---|
| a scaled scout (x3) | 14 (see section 5) | a bone-tipped spear, leather harness | war band, attacks on sight |
| a sea roc | 17, tough | beak and talons | animal (no coins), attacks on sight, hunter |

- **a scaled scout:** "A lean, scaled figure crouched low against the
  wind, a bone-tipped spear in its webbed hand. Its round eyes sweep the
  heath without blinking, and now and then it lifts its head and tastes
  the air."
- **a sea roc:** "A gray-brown sea bird the size of a fishing boat, with
  a hooked black beak as long as a man's arm and wings that blot out the
  sky when they open. It rides the wind above the cliffs, watching for
  anything small enough to carry off."

**Lines the room sees** (Claude's draft):

- The scouts arriving: "Three scaled scouts come along the cliff top
  from the east, keeping low." (from the west: "...from the west...")
- The scouts leaving: "The scaled scouts move on west, keeping low."
- The roc arriving: "A huge shadow sweeps over the heath, and a sea roc
  drops onto a rock, folding its wings."
- The roc leaving: "The sea roc throws itself into the wind and glides
  away east."
- If fewer than three scouts are left, the lines say "Two scaled
  scouts..." or "A scaled scout...".

## 3. Treasure

- Coins by level and the usual chance of a mastercrafted item for the
  scouts; the roc is an animal, so no coins (as every animal).
- **Trophies** (Claude's draft): each scout sometimes drops "a bone
  fetish" (30%, 2 silver moons, the same as the shore's armed kinds); the
  roc often drops "a sea roc feather" (50%, 4 silver moons: a rare,
  tough monster).

## 4. Claude's additions (need the user's yes)

1. **The path stays on the cliff top.** The patrols never go down to the
   shore or into the lighthouse. If the roc follows a fleeing player off
   the cliff top (down to the Boulder Strand), it flies back to the
   cliff top at its next step. It does not follow anyone into the
   lighthouse.
2. **The band's levels:** whatever the measuring shows is fair (section
   5). The Beast Wastes put band members well below the room's level,
   because three attacking at once is far harder than one.
3. **After a restart** the patrols start again from their starting rooms.
4. **Hidden players** are not seen by either patrol (as now: monsters
   that attack on sight don't see anyone hidden), so a rogue can let them
   pass.
5. **"Where" for a GM:** the GM's room list shows where each patrol is.
6. The names, descriptions, lines and trophies above.
7. **The help:** one line in "help travel" that the cliff top is
   patrolled, so watch the sky and the heath.

## 5. Measuring (before building, the user's yes)

With the simulator, for players at levels 10, 12, 14, 16 and 18 (each
class, the base gear): the three scouts attacking at once, with members
at several levels (14, 12, 10, 8), and the roc alone (tough, 17).
The goal: the roc a hard fight for players in the high teens; the band a
fair fight for players around 14. Run by a subagent on Sonnet (handoff
rule 17), returning one short table.

### Results (3 December 2026, `node sim/cliff-patrols.js 1000 12345`)

Win% across the 10 class rows, "lowest-highest (middle)". On sight, as
in `sim/beast-wastes.js` (start at distance 1, no buffs cast first).
Fingerprint unchanged (77a0b5d6b593).

| Meeting | Player 10 | 12 | 14 | 16 | 18 |
|---|---|---|---|---|---|
| Three scouts at 14 | 0-0 (0) | 0-0 (0) | 0-0 (0) | 0-21 (5) | 0-44 (14) |
| Three scouts at 12 | 0-0 (0) | 0-0 (0) | 0-2 (0) | 0-64 (39) | 1-83 (62) |
| Three scouts at 10 | 0-1 (0) | 0-11 (4) | 0-31 (16) | 14-98 (95) | 44-99 (99) |
| Three scouts at 8 | 0-30 (14) | 5-76 (62) | 25-93 (83) | 91-100 (100) | 98-100 (100) |
| Sea roc, tough 17 | 0-0 (0) | 0-0 (0) | 0-0 (0) | 0-40 (15) | 0-72 (40) |
| Sea roc, tough 14 | 0-0 (0) | 0-7 (3) | 0-36 (20) | 6-95 (81) | 37-99 (90) |
| Sea roc, tough 15 (the user's pick) | 0-0 (0) | 0-0 (0) | 0-9 (3) | 0-85 (59) | 2-94 (77) |
| Sea roc, tough 16 | 0-0 (0) | 0-0 (0) | 0-1 (0) | 0-61 (36) | 1-80 (52) |
| One ordinary at 14 (comparison) | 8-47 (29) | 41-88 (73) | 79-99 (94) | 99-100 (100) | 100-100 (100) |

- Three level 14 scouts together, or the tough level 17 roc, beat almost
  everyone; even a level 18 player wins the roc fight 40% of the time
  (middle).
- Scouts at 8 make the band about as hard as one level 14 monster for a
  level 14 player (83% against 94%).
- Mages do worst against the band and the roc; Krakatal priests best.

## 6. Code (once approved)

- A new area-file line for a monster's patrol, so other areas can use it:

      patrol: gully-edge, wind-top, scrub-heath, lighthouse-headland | every 15 minutes

- `server/patrol.js`: the clock, the step (after a fight ends), the
  turn at each end, the lines, the return after a chase.
- Tests `test/cliff-patrols.test.js` with a fake clock: the steps, the
  turn, finishing a fight first, the refill at the starting rooms, the
  roc's chase and return, and the trophies.
