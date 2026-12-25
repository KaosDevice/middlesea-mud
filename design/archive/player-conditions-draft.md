# Poisons, Slow, Haste and Holds for players: draft

Drafted 29 November 2026 from the user's request (notes 6.5,
"Paralysis, slow and haste"). **Approved and fully built** (Use Poison,
blade venom and Vesna's stall; Slow, Haste and the swiftness draught;
Hold Person and Hold Monster).
Measured with `node sim/player-conditions.js 2000`.

## What the user asked

After half A of `design/archive/conditions-draft.md` was built (monsters
paralysing and slowing players), the user wrote: "so here's my thoughts
about this stuff for players - only scouts and rogues get poisons, they
are sold via a vendor by the trainer, they'd need to have the Use Poison
skill to use them, Mages would have haste and slow spells slow first
haste late, priests would get Paralyze (Hold Monster, Hold Person, ,etc)".
Then, after Claude's thoughts: "Yes, draft it".

This changes this morning's "Monsters only": players can now poison,
slow and hold monsters. Half A (monsters doing it to players) stays as
built. Half B of the earlier draft (Haste, the swiftness draught) folds
into this draft.

## How the measuring worked

The same simulator as before: 2,000 fights per cell, you against one
monster at your level, at levels 15, 25 and 35, against an ordinary
monster and a tough one (double Hits, +25% damage). Full skill lists
plus the new one. "Save" is the monster's chance to shrug the effect off
(question 2). Each new spell costs your turn when you cast it.

The biggest thing the numbers showed: **casting something costs a
turn, and for mages and priests, Power is what wins fights.** A level-15
mage has 34 Power. Even a Slow that cost nothing and always failed cost
mages 6 points of wins (the lost turn); at 5 Power it cost 15. So a
spell that slows or holds has to last long enough to pay for the turn
and the Power, or it makes things worse.

## 1. Use Poison (rogues and scouts)

**How it would work (Claude's proposal):** "Use Poison" is a skill. With
it you can "apply <poison>" to coat your weapon (or arrows) out of a
fight, or as your action in one. A dose lasts one fight. Each blow that
lands (main or off hand) has a chance to poison the target, unless it
saves. Without the skill, you can't apply poison.

**What it does to monsters:** the same two kinds monsters use on you.
Venom takes 1 to (2 + your level ÷ 10) Hits a round (like burning);
numbing makes the monster 20% less likely to hit you.

**Measured** (win %; "ord" = ordinary monster):

| Rogue | 15 ord | 15 tough | 25 ord | 25 tough | 35 ord | 35 tough |
|---|---|---|---|---|---|---|
| none (today) | 78 | 6 | 91 | 21 | 95 | 44 |
| venom, 25% of hits, 3 rounds | 84 | 11 | 93 | 27 | 97 | 47 |
| venom, 50% of hits, 5 rounds | 88 | 14 | 94 | 32 | 97 | 53 |
| venom, every hit, 5 rounds | 89 | 14 | 94 | 34 | 97 | 52 |
| numbing, 25% of hits, 3 rounds | 90 | 24 | 96 | 51 | 98 | 74 |
| numbing, every hit, 3 rounds | 97 | 41 | 100 | 81 | 100 | 95 |

| Scout | 15 ord | 15 tough | 25 ord | 25 tough | 35 ord | 35 tough |
|---|---|---|---|---|---|---|
| none (today) | 97 | 16 | 99 | 26 | 99 | 40 |
| venom, 25% of hits, 3 rounds | 98 | 21 | 99 | 32 | 99 | 41 |
| venom, 50% of hits, 5 rounds | 98 | 26 | 100 | 39 | 100 | 49 |
| venom, every hit, 5 rounds | 99 | 29 | 100 | 39 | 100 | 51 |
| numbing, 25% of hits, 3 rounds | 98 | 29 | 100 | 46 | 100 | 61 |
| numbing, every hit, 3 rounds | 99 | 57 | 100 | 75 | 100 | 86 |

(Monsters save 25% of the time in every line.)

**What it shows:** venom is a fair boost, mostly against tough monsters
(+5 to +11 points at "50% of hits, 5 rounds"). Numbing is much
stronger: rogues have two blades landing often, and a monster that
misses 20% more is a monster that barely hurts you. Even at 25% of hits
it doubles a rogue's chances against tough monsters at 25 (21% to 51%).
Rogues are the weaker of the two today (78% against an ordinary
level-15 monster), so they gain most.

**Which monsters can't be poisoned (Claude's proposal):** spirits (the
3 with "nothing to hurt": the shape in the fog, the frost wisp, the
cinder-wight).
Nothing else is undead or a construct today.

**The vendor:** a poisoner's stall on Trainers' Row, near Lida Sokol
(rogues) and Urza Two-Rivers (scouts). It sells only to those with Use
Poison. Price per dose: question 5.

## 2. Slow (mages, early)

**How it would work:** "cast slow" on your target. Unless it saves, it
acts every other round (moving and attacking), as slow does to you.

**Measured** (mage, win %):

| Option | 15 ord | 15 tough | 25 ord | 25 tough | 35 ord | 35 tough |
|---|---|---|---|---|---|---|
| none (today) | 97 | 0 | 98 | 0 | 80 | 1 |
| 5 Power, 5 rounds | 85 | 0 | 96 | 0 | 80 | 0 |
| 5 Power, 8 rounds | 88 | 0 | 97 | 0 | 84 | 1 |
| 5 Power, the whole fight | 95 | 1 | 97 | 6 | 86 | 15 |
| 3 Power, 10 rounds | 95 | 0 | 96 | 0 | 84 | 3 |
| **3 Power, the whole fight** | 96 | 4 | 96 | 6 | 85 | 19 |

**What it shows:** a short Slow hurts mages (the turn and the Power
are worth more than 5 slowed rounds). Slow is only worth casting if it
lasts the whole fight and is cheap. Then it's about even against
ordinary monsters and a real help against tough ones at 35 (1% to 19%).
Mages against tough monsters are a known gap (handoff, "Known gaps");
Slow nibbles at it but doesn't fix it. In a group it's better than this
shows: one Slow protects everyone the monster would hit.

## 3. Haste (mages, late)

Measured in the earlier draft: very strong. Two turns a round for 3
rounds took a mage at 35 from 80% to 100% against an ordinary monster;
against tough ones it helps warriors and rogues more than mages (Power
again). The earlier picks stand: 3 rounds, on yourself or a player here,
8 Power, plus a swiftness draught (10 moons at the apothecary). Haste
and slow cancel out.

**One problem with the earlier pick:** "Mages at 30". Skills are only
learned at 5, 15, 25 and 35, and the trainers' prices only cover those
levels. So Haste goes to 35 (with Blink), or 30 gets its own price
(question 7).

## 4. Hold Person and Hold Monster (priests)

**How it would work:** "cast hold <target>" when it's next to you. Unless
it saves, it can't move or attack for a few rounds. Once a fight.

- **Hold Person:** only people-like monsters. Today the nearest thing
  to a list is "fights with a weapon": 31 monsters (beastmen, cultists,
  bandits, wreckers and so on).
- **Hold Monster:** anything, at a higher level.

**Measured** (priests of each god; holy warriors in the simulator's
output):

| Option | 15 ord | 15 tough | 25 ord | 25 tough | 35 ord | 35 tough |
|---|---|---|---|---|---|---|
| Ilomadar priest, none | 86 | 10 | 82 | 3 | 88 | 15 |
| Ilomadar, 5 Power, 2 rounds | 85 | 7 | 82 | 3 | 89 | 13 |
| Ilomadar, 5 Power, 4 rounds | 91 | 12 | 89 | 5 | 92 | 16 |
| **Ilomadar, 3 Power, 4 rounds** | 90 | 12 | 89 | 6 | 94 | 27 |
| Krakatal priest, none | 89 | 17 | 81 | 3 | 88 | 9 |
| **Krakatal, 3 Power, 4 rounds** | 93 | 22 | 89 | 4 | 92 | 12 |
| Praxas priest, none | 95 | 14 | 80 | 4 | 88 | 14 |
| **Praxas, 3 Power, 4 rounds** | 97 | 13 | 84 | 3 | 91 | 15 |

(All once a fight, the monster saving 25% of the time. Two tries a fight
was worse than one: the second try's turn and Power rarely pay.)

**What it shows:** as with Slow, a 2-round hold doesn't pay for itself.
At 4 rounds for 3 Power it adds up to 12 points (most for Ilomadar's
priests, least for Praxas's, who already have Rebuke). Holy warriors
gain 3 to 14 points from the same hold (they have more Hits and fewer
spells to spend Power on).

## Monsters' saves (question 2)

Claude's proposal: a monster saves 25% of the time against a monster of
your level, 5% more for each level it's above you and 5% less for each
level below (never under 5% or over 95%). Named monsters (the bosses: Ghorrak
Torvah-Bane, the beastman war-leader, the blood-cult warlord, the
enraged mastodon) save 25% more on top.
The same roll for poison, Slow and the holds.

## Questions

1. **Poison strength:** "Venom: 50% of hits, 5 rounds (Recommended)"
   (+2 to +11 points), "Venom and numbing" (numbing much stronger; at
   25% of hits, 3 rounds), or "Venom: every hit, 5 rounds".
2. **Monsters' saves:** "25%, by level, bosses +25% (Recommended)", or
   a flat 25% for everything.
3. **Use Poison level:** "Rogues 15, scouts 25 (Recommended)" (the
   rogue's 15 is beside Dirty trick; scouts' 15 is Two weapons, 25 Quick
   shot), or both at 15.
4. **A dose lasts:** "One fight (Recommended)", or a number of hits.
5. **Poison price:** "2 moons a dose (Recommended)" (a healing
   draught's price), or 1 moon.
6. **Slow:** "Mages at 15, 3 Power, the whole fight (Recommended)"
   (beside Frost grip), or at 5.
7. **Haste level:** "35, with Blink (Recommended)", or 30 with a new
   price.
8. **Holds:** "Hold Person at 15, Hold Monster at 35 (Recommended)" (4
   rounds, 3 Power, once a fight; priests have nothing at 35 today), or
   one Hold for anything. (Measured as 4 rounds, 3 Power, once a fight:
   up to 12 points for priests.)
9. **Holy warriors:** "Hold Person at 25 (Recommended)", or no holds.
10. **"People-like" for Hold Person:** "Monsters that fight with a
    weapon (Recommended)" (31 today; a new area line can add others
    later), or a new "person" line on each monster.
11. **Build order:** "Half B: poisons and the vendor; half C: Slow,
    Haste and the draught; half D: the holds (Recommended)", or fewer,
    bigger pieces.

## Answered (29 November 2026)

1. Poison: "Venom, 50% of hits (Recommended)": each landed blow, 50%
   to poison (unless it saves); 1 to (2 + your level / 10) a round for
   5 rounds. Venom only for now; no numbing poison for players.
2. Saves: "By level (Recommended)": 25% at your level, 5% more per
   level above you and 5% less per level below (5% to 95%); the four
   named bosses 25% more; spirits can't be poisoned.
3. Use Poison: "Rogues 15, scouts 25 (Recommended)".
4, 5. Doses: "One fight, 2 moons (Recommended)": "apply" out of a fight
   or as your action in one; sold at a poisoner's stall on Trainers'
   Row, only to those with Use Poison.
6, 8, 9, 10. Spells: "As recommended (Recommended)": Slow for mages at
   15, 3 Power, the whole fight; Hold Person at 15 (monsters that fight
   with a weapon) and Hold Monster at 35 (anything), 4 rounds, 3 Power,
   once a fight; holy warriors get Hold Person at 25.
7. Haste: "30, new price", then "900 bits (Recommended)": a new
   training level, 30, for 900 bits.
11. Build order: "Three pieces (Recommended)": first Use Poison, the
   poisons and the stall; then Slow, Haste and the swiftness draught;
   then the holds.
