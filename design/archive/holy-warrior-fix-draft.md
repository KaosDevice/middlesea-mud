# Holy warriors: +6 Hits and +2 weapon damage, growing in (draft, 30 November 2026)

**Status: built 30 November 2026** (combat draft section 31; the user: "Yes, build it all"). Before that: approved. The user, 30 November 2026: "Approve". To be built
together with the Dex gear cap and the 3% level gap once the other
classes are done (like the rogue and priest fixes).

The user's picks so far (combat draft section 29): "class balance and
fine tuning holy warriors"; "Bless first, then lifts"; "+6 Hits, +2 dmg,
trim early"; "Grow in, +1 dmg below 15".

## The rule

- **Holy warriors have more Hits, growing in to +6** (all three gods):
  6 x level / 15, rounded down, at most 6 (+2 at level 5, +4 at 10, +6
  from 15). In the game: one added term for holy warriors in `pools()`
  in `server/characters.js`, so existing holy warriors get it at once.
  Stamina and Power unchanged.
- **Holy warriors' weapon blows do more damage: +1 below level 15, +2
  from 15.** Every weapon blow, Heavy blow included (the extra is added
  before Heavy blow multiplies the damage, as in the simulator).
- **No change to Blessing.** It can already be cast before a fight. The
  measurements assume a holy warrior does that from level 35, which is
  how a player would use it (the test holy warrior used to cast it only
  mid-fight).

## Measured

On the base (Dex cap +2, gap 3%), blessing first. Win % even / yellow /
red (goals about 95 / about 65 / under 20). Levels 5-10 from `node
sim/priest-whatif.js 2000 12345 --part=10 --gap=3` (the row "grow in,
+1 damage below 15"); levels 15-40 from `--part=9` (the row "+6 Hits, +2
damage", which is the same rule from 15).

| Holy warrior | Variant | L5 | L10 | L15 | L20 | L25 | L30 | L35 | L40 |
|---|---|---|---|---|---|---|---|---|---|
| Ilomadar | as built | 100/27/1 | 98/44/4 | 91/25/1 | 95/42/5 | 92/29/3 | 91/42/5 | 83/25/3 | 90/43/8 |
| | **the fix** | 100/46/4 | 99/65/10 | 98/47/6 | 98/61/15 | 96/44/7 | 96/52/10 | 92/43/8 | 96/62/19 |
| Krakatal | as built | 100/42/2 | 99/53/8 | 92/27/2 | 94/44/8 | 92/31/4 | 92/42/6 | 83/27/2 | 92/40/9 |
| | **the fix** | 100/60/7 | 100/68/15 | 98/49/9 | 98/64/19 | 96/48/10 | 96/56/12 | 94/47/9 | 96/62/22 |
| Praxas | as built | 100/34/1 | 99/52/5 | 92/23/1 | 95/38/5 | 93/31/3 | 93/42/5 | 92/36/5 | 94/54/16 |
| | **the fix** | 100/53/4 | 100/69/11 | 98/49/7 | 98/58/14 | 96/46/7 | 96/54/12 | 93/43/6 | 96/60/18 |

("As built" is the test holy warrior as before: no extra Hits or
damage, Blessing cast mid-fight.)

Claude's reading:
- **Even fights reach the goal from 5 to 30 and at 40** (96-100); at 35
  they're 92-94 (the dip at 35 is mostly gone: 83-92 before).
- **Red stays under 20 from 5 to 35** (4-19). At 40 it's 18-22, the
  general late problem every class has on this base.
- **Yellow is lifted by 15-25 points** at most levels (43-69), but stays
  short of 65 at 15 and 25-35 (43-56). Warriors are short there too on
  this base (yellow 45-77), so this is partly the general yellow
  problem.

## Not covered

- Measured on the base "Dex cap + gap 3%", which isn't in the game yet.
- Blessing first costs no Power in the simulator (the same as for the
  test priest); in the game it costs 3 Power before the fight.
- For Praxas holy warriors, blessing first came out 4 points lower on
  even fights at 35 (92 to 88) with no lifts. Not explained yet.
- Group fights and named monsters aren't simulated. How players really
  use Blessing and Mend hasn't been played.
