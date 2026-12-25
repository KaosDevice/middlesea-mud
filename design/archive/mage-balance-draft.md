# Mages: trimmed and smoothed spell damage, and Blink as an escape (draft, 30 November 2026)

**Status: built 30 November 2026** (combat draft section 31; the user: "Yes, build it all"). Before that: approved. The user, 30 November 2026: "Approve"
(with Claude's additions under rule 3 and the user's help wording). To be built
together with the Dex gear cap and the 3% level gap (like the rogue,
priest and holy warrior fixes). This changes numbers from the mage fix
(`design/archive/mage-fix-draft.md`, approved 28 November 2026): its +25% spell
damage becomes +10%.

The user's picks (combat draft section 30): "mages next"; "Blink first,
then smooth"; "check it then draft" (with the question "does Blink help
with mages trying to flee a combat? I feel like it should."); "Blink
flees by itself".

## The rule

1. **Mage spell damage +10% instead of +25%** (Firebolt, Frost grip,
   Thunderclap; Thunderclap's doubling from the mage fix stays on top).
2. **Mage spell dice grow a little every level** instead of +1 to the
   least and +2 to the most every 5 levels. At each 5-level step the
   dice are as today; in between, a spell gets 0.3 extra damage on
   average for each level past the last step (at 4 levels past: 1, plus
   a 20% chance of 1 more). Done the same way as in the simulator. Mages
   only: priests' and holy warriors' spells (Mend, Smite) are unchanged.
3. **Blink becomes an escape.** Casting it (6 Power, takes the round, as
   now) tries to flee at once, at the chance for having nothing in
   melee: 80% + 3% a Dexterity point over 10, at most 95%. It no longer
   steps back a range band. Claude's additions, for the user's yes:
   - A failed Blink costs the Power and the round, like a failed flee.
   - It follows the flee rules otherwise: a random open exit, not out of
     the grey zone, and hunters (wolves, beastmen) may follow you.
   - Blink's help line: "Blink out of the fight: flee at once and escape
     the peril." (Wording changed by the user, 30 November 2026, from
     Claude's "as if nothing were at hand".) The class list, "help
     skills" and the player guide show it.

Unchanged: every Power cost, Mage Armour, Frost grip, Slow, Haste,
Thunderclap's cost, other classes.

## Measured

On the base (Dex cap +2, gap 3%), `node sim/mage-whatif.js 2000 12345
--part=3`. "Waits" = Mage Armour cast first (as in every balance run);
"on sight" = jumped close, no buffs. The package is rules 1 and 2 with
the test mage never casting Blink (rule 3 is an escape, and the
simulator's fights always go to the end). Win % even / yellow / red
(goals about 95 / about 65 / under 20):

| Variant | L5 | L9 | L10 | L14 | L15 | L19 | L20 | L24 | L25 | L29 | L30 | L34 | L35 | L39 | L40 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| as built, waits | 100/70/13 | 92/17/2 | 100/87/37 | 98/51/14 | 99/86/36 | 96/43/15 | 100/94/62 | 97/62/28 | 100/88/51 | 98/64/30 | 100/94/63 | 97/70/34 | 92/56/17 | 77/20/5 | 90/55/21 |
| **the fix, waits** | 100/47/1 | 91/14/1 | 99/69/11 | 96/41/8 | 98/59/5 | 94/29/6 | 99/75/24 | 94/47/17 | 98/67/19 | 95/46/15 | 99/77/30 | 94/51/16 | 95/65/17 | 90/40/13 | 92/62/21 |
| as built, on sight | 95/20/0 | 60/1/0 | 87/31/1 | 70/5/0 | 92/37/4 | 70/8/0 | 89/44/7 | 66/11/1 | 87/28/4 | 71/12/1 | 86/40/7 | 66/16/2 | 38/4/0 | 20/1/0 | 35/5/0 |
| **the fix, on sight** | 93/8/0 | 58/0/0 | 78/11/0 | 66/2/0 | 80/15/0 | 63/3/0 | 80/25/1 | 59/8/0 | 74/13/1 | 63/7/1 | 76/23/2 | 60/9/0 | 62/12/0 | 46/6/0 | 57/13/1 |

For comparison, a warrior on the same base ("waits"): even 89-99,
yellow 19-80, red 1-37 (section 30, part 1).

Claude's reading:
- **With Mage Armour up, mages come out about where warriors are**:
  even 90-100, yellow 14-77, red 1-30 (over 20 only at the step levels
  20, 30 and 40, as for warriors). Levels 15-30 come down from red 36-63;
  the drop at 35-40 (even 77-92) is gone.
- **Mages still go up in steps** every 5 levels, as every class does
  (the stat raises and gear); smoothing the dice only softens the levels
  in between.
- **Jumped without Mage Armour, mages stay weak** (even 46-93) and the
  trim makes levels 5-30 a few points weaker. Blink as an escape is
  meant for those fights.

## Not covered

- Measured on the base "Dex cap + gap 3%", which isn't in the game yet.
- Blink as an escape isn't simulated (balance fights never flee); its
  effect is the flee chance above. How often a real mage is caught
  without Mage Armour (it lasts 5 minutes) hasn't been played.
- Group fights, war bands and named monsters aren't simulated here.
