# Burning: draft

Drafted 29 November 2026 from the user's request (notes 6.5,
"Burning"). **Approved; both halves built** (half A: Kindle, Firebolt
and Frost grip counting weakness and resistance, and Frost Dart; half
B: burning, "roll", the fire imp, orange messages). Measured with
`node sim/burning.js 2000`.

## What the user asked

- "do we have burning damage rules in place?" Claude: only for players
  burning monsters (fire weapons set monsters alight; Kindle adds fire
  to your blows), and "weak to fire" doesn't count for Kindle or
  Firebolt.
- Then: "make kindle and firebolt count weakness, let's have a damage
  over time ticking damage from flame attacks from monsters be ready to
  go and have a burning condition. draft it please."

So, two pieces:

1. **Kindle and Firebolt count fire weakness**, as fire weapons already
   do.
2. **A burning condition for players**, caught from monsters' flame
   attacks: damage every round for a few rounds. "Ready to go": the
   rule and the area-file line exist, so any monster can be given it.

## 1. Kindle and Firebolt counting weakness

Today a fire weapon's extra damage is doubled against a monster `weak:
fire` and lost against one that `resists: fire`. Kindle's +1-3 and
Firebolt ignore both. 22 monsters are weak to fire: every beastman,
the white wolf, both frost spiders, the tundra troll, the fungus
shambler and the frost wisp. One resists it: the hound of the Hunger.

Measured (2,000 fights per line, you at the monster's level, full skill
lists). Only mages (Firebolt) and Krakatal's priests and holy warriors
(Kindle) change; nobody else uses fire this way.

| Monster | Mage: today / ×1.5 / ×2 | Krakatal priest: today / ×1.5 / ×2 | Krakatal holy warrior: today / ×1.5 / ×2 |
|---|---|---|---|
| white wolf (10) | 93 / 99.5 / 100% | 94 / 95 / 97% | 99 / 99 / 99.5% |
| frost-web spider (14) | 78 / 97.5 / 99.8% | 78 / 80.5 / 87% | 92 / 93 / 95% |
| beastman brute (20, tough) | 0.3 / 52 / 93% | 31 / 37 / 47.5% | 28 / 29 / 35% |
| frost spider (23) | 92 / 99.8 / 100% | 88 / 90 / 91% | 83 / 85 / 88% |
| tundra troll (30) | 98.6 / 100 / 100% | 90 / 89 / 91% | 93 / 93 / 93% |
| beastman shaman (38) | 70 / 98 / 99.8% | 87.5 / 89 / 89% | 86.5 / 87 / 87% |

If resistance counted too, against the hound of the Hunger (39):
mages 59% → 0% (Firebolt would do nothing), Krakatal priests 81% →
78%, holy warriors 78% → 76%.

**What it shows:** Kindle is a small change (a few points; most at the
tough brute). Firebolt is a big one. Mages are the weakest class
everywhere today (handoff, "Known gaps"), and with double damage
against weak-to-fire monsters they'd win almost every fight against
beastmen, who fill the old mines and the beast wastes. Even ×1.5 takes
mages from 70% to 98% against the shaman. Counting resistance would
make the one fire-resistant monster impossible for mages alone.

## 2. Burning

**What it does:** a monster with a flame attack sets you alight on some
of its blows that land. While you burn, you lose Hits at the end of
every round: 1 to (2 + the monster's level ÷ 10), the same roll a fire
weapon burns monsters with (level 10: 1-3 a round; level 30: 1-5).

**Like venom:** rounds pass each fight round, or every 6 seconds out of
a fight; running away doesn't put it out; a new flame restarts the
timer (no stacking); it's saved with the character, so logging out
doesn't put it out; dying ends it; "gm heal" clears it. It can kill,
as venom can (Claude's reading of "damage over time ticking damage";
see question 6).

**Unlike poison:** it's a separate condition, so you can be poisoned
and burning at once. The antidote and Cleanse don't touch it.

**Measured** with a made-up flame-attacking monster (none exist yet),
you at its level, 2,000 fights per class (10 class lines). Nobody puts
the fire out (worst case). "Dies after" is how many winners the
leftover fire then kills.

| Option | Level 10: win / dies after | Level 20 | Level 30 |
|---|---|---|---|
| No burning | 96.4% / 0% | 94.7% / 0% | 92.8% / 0% |
| 10% of hits, 3 rounds | 93.2% / 0.1% | 91.4% / 0.1% | 90.1% / 0.2% |
| 20% of hits, 3 rounds | 90.3% / 0.4% | 88.3% / 0.3% | 87.3% / 0.4% |
| 10% of hits, 5 rounds | 91.6% / 0.7% | 89.9% / 0.8% | 88.1% / 0.9% |
| 25% of hits, 2 rounds | 91.1% / 0% | 89.5% / 0% | 88.0% / 0.1% |

**What it shows:** every option costs 3 to 7 points, a little gentler
than venom's "Mild" (5 points at level 8). It rarely kills after a fight.

**What players see** (Claude's proposal):

- When it catches: "You're on fire! Maybe rolling will help!" (the
  user's words, 29 November 2026; it also tells players about "roll").
- Each round: "You burn. (3)", the number with "numbers on".
- When it ends: "The flames die out."
- "Burning (rounds left)" on the status bar, a line in "score", and a
  "help burning" topic.

**The area-file line:** `burns: yes` on a monster (same rules for every
monster, in `server/combat-rules.js`, as poison's are).

**Putting it out:** question 4.

**Which monsters:** question 5. None are fire creatures today.

## 3. Frost Dart (the user's idea)

Asked whether "resists fire" should count for Kindle and Firebolt, the
user answered "maybe another spell called Frost Dart or Frost Barb?",
then picked "Yes, plus a frost spell", "Frost Dart" and "Firebolt in
frost, level 5 (Recommended)":

- **Frost Dart**, a mage spell learned at level 5 with Firebolt (so free
  with the class): 3-8 frost damage plus your Intellect bonus, with the
  mage's +25%, reaches far, takes the round to cast, 4 Power. "cast
  dart" or "cast frost dart".
- Frost weakness and resistance count for it as fire's do: double
  against `weak: frost` (no monster has that today), nothing against
  `resists frost` (10 monsters: the frost spiders, white and frost
  wolves, the tundra bear, both mastodons, the musk ox, the frost wisp,
  the great shore crab; all but the bear, ox, crab and mastodons are
  weak to fire anyway).
- Its point: the hound of the Hunger now shrugs off fire, and Frost
  Dart has Firebolt's numbers, so a mage using it there keeps today's
  59% (Firebolt's measured rate; by design, not a separate run).
- It adds a spell to the approved mage list (`design/classes-draft.md`,
  marked as an addition).

## Answered (29 November 2026)

1. Weakness: "Double, like weapons (Recommended)": Kindle's +1-3 and
   Firebolt double against `weak: fire`.
2. Resistance: (offered again) "Yes, plus a frost spell": Kindle and
   Firebolt do nothing against `resists: fire`; Frost Dart (above).
3. Burning: "10% of hits, 3 rounds (Recommended)", burning 1 to (2 +
   the monster's level ÷ 10) a round.
4. Putting it out: "A 'roll' command (Recommended)": "roll" always puts
   it out; in a fight it uses your action for the round, out of one
   it's instant. The temple's "heal" and "gm heal" put it out too.
5. Which monsters: "None, plus a GM test one (Recommended)": a fire imp
   in the hidden proving ground, spawned by GMs only.

6. Burning can kill: "Yes, like venom (Recommended)".
7. Frost grip: "Yes, damage only (Recommended)": its 2-7 damage follows
   the frost rules; its hold works on anything.
8. "Yes, build half A (Recommended)": half A is the weakness and
   resistance rules and Frost Dart; half B is burning, "roll" and the
   fire imp, after the user sees half A.

9. Burning's color: the user asked "Orange? Do we have orange?", then
   "let's do B and add orange": orange added to the page's colors.

Claude's choices in half B, listed for the user: the temple's "heal"
puts out burning for nothing (no fee was set); the fire imp (level 10)
resists fire and is weak to frost, so it also shows Frost Dart's
double damage.
