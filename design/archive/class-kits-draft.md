# Class kits from trainers: draft for approval

**Approved 27 November 2026 ("Approve, build it (Recommended)"), with
"Shops won't buy them (Recommended)" for section 5.** The user: "if we keep
early skills and spells the same we need to look at gearing options for
starting characters or it will be a blood bath", then picked "Trainer
gives a class kit (Recommended)". Decisions so far are in
`iron-torvah-notes.md`, section 7.7 ("Gear for new characters").

## 1. What happens

When you "join" a class, the trainer hands you a kit: a plain level-5
weapon and a full set of level-5 armour in your class's weight, plus a
shield where the class uses one. They are ordinary "sturdy" items from
the gear list (good quality, item level 5), the same ones the shops sell.
You keep them until you find or buy better, about level 10.

The trainer puts the kit on you. Example for a warrior:

> Dobran Hammerfall looks you up and down and shakes his head. "You'll not
> last a week on the road in that. Here." He hands you a sturdy sword, a
> kite shield and a set of plate, and helps you buckle it on.

(Each trainer gets one or two lines like that in their own voice; I'd
write all six for approval with the build.)

## 2. The kits

All items are from `areas/gear.txt` (level 5) and `areas/common.txt`
(shields). The armour totals are exactly what the approved tuning
assumes at level 5.

| Class | Weapon | Armour (weight, total) | Shield | Shop price of the whole kit |
|---|---|---|---|---|
| Warrior | a sturdy sword | heavy: breastplate, greaves, helm, gauntlets, sabatons (9) | a kite shield | 9 towers 8 moons |
| Holy warrior | by god: Praxas a sturdy sword; Krakatal and Ilomadar a sturdy mace | heavy (9) | a kite shield | 9 towers 8 moons |
| Priest | a sturdy mace (all three gods allow it) | medium: mail shirt, leggings, coif, mittens, boots (7) | a buckler | 7 towers 2 moons |
| Scout | a sturdy bow | light: jerkin, breeches, cap, gloves, boots (6) | none | 6 towers 6 moons |
| Rogue | two sturdy daggers (rogues learn Two weapons at level 5) | light (6) | none | 5 towers 1 moon |
| Mage | a sturdy staff | cloth: robe, quilted trousers, hood, wool gloves, felt shoes (2) | none | 2 towers 3 moons |

## 3. The numbers, measured (`node sim/start-gear.js`)

Win % against one monster, 2,000 fights per number, the class's skills
used as in the tuning, simulator only. Western road monsters are levels
4 to 9 and wait to be attacked. The goal for even fights is about 95%.

| Class | Gear | 5 v 4 | 5 v 5 | 6 v 6 | 7 v 7 | 8 v 8 | 9 v 9 |
|---|---|---|---|---|---|---|---|
| Warrior | leaving the zone (now) | 97 | 87 | 77 | 59 | 48 | 33 |
| | **class kit** | 100 | 100 | 99 | 97 | 91 | 87 |
| Holy warrior | leaving the zone | 93 | 72 | 55 | 34 | 21 | 12 |
| | **class kit** | 100 | 100 | 99 | 95 | 89 | 80 |
| Priest | leaving the zone | 92 | 64 | 50 | 29 | 15 | 8 |
| | **class kit** | 100 | 97 | 93 | 83 | 73 | 64 |
| Scout | leaving the zone | 100 | 100 | 97 | 88 | 77 | 69 |
| | **class kit** | 100 | 100 | 100 | 99 | 98 | 96 |
| Rogue | leaving the zone | 85 | 31 | 15 | 6 | 3 | 2 |
| | **class kit** | 100 | 95 | 84 | 66 | 53 | 40 |
| Mage | leaving the zone | 99 | 90 | 79 | 59 | 65 | 49 |
| | **class kit** | 99 | 95 | 88 | 73 | 73 | 59 |

What this shows:
- With the kit, every class starts the road where the tuning says it
  should. The kit slowly falls behind as you level (the tuning assumes
  gear of your own level), which is when the level-10 gear and drops take
  over.
- Rogues and mages are still below the goal from level 6, even in the
  kit. That is the known balance gap (handoff, "Known gaps"), not a gear
  problem, and this draft doesn't touch it.
- Burt's own fight (game combat code, his stats and dagger) went from
  41% to 100% against a footpad with the level-5 sword and heavy armour.

## 4. Claude's additions (each needs your yes)

1. **Once per character.** Joining is once anyway; the kit comes with it.
2. **Characters already in a class** (Burt) get their kit the next time
   they "talk" to their trainer, once.
3. **Fast-start characters** get it too, when they join (they join a
   trainer like everyone else).
4. **Your old gear goes into your pack.** If it doesn't all fit, what's
   left over stays with the trainer and you can collect it by talking to
   them again, rather than landing on the floor (where it would vanish
   after 20 minutes).
5. **The help text** ("Classes and gods" and the player guide) says the
   trainer kits you out when you join.

## 5. Open, for you to decide

- **Can kit items be sold?** As drafted they are ordinary items, so a
  shop pays a quarter of their value (a warrior's kit would sell for
  about 2 and a half towers). Alternatives: shops won't buy kit items, or
  pay only a token amount.
