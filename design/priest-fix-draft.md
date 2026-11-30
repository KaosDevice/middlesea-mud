# Priests: +8 Hits, +2 weapon damage, and Smite's help (draft, 30 November 2026)

**Status: built 30 November 2026** (combat draft section 31; the user: "Yes, build it all"). Before that: approved. The user, 30 November 2026: "Trim early, then approve" (measure the extra Hits growing in; if it holds, approve, to be built together with the Dex gear cap and the 3% level gap once the other classes are done). The trim held (part 8 below).

The user's picks so far (combat draft sections 27-28): class-by-class
work on the base "Dex cap + gap 3%"; "priests"; "Hits + Smite fix
trials"; "+8 Hits, +2 dmg, Smite help".

## The rule

- **Priests have more Hits, growing in to +8** (all three gods): 8 x level / 15, rounded down, at most 8 (+2 at level 5, +5 at 10, +8 from 15). (First drafted as a flat +8; trimmed at the user's pick.) In the
  game: one added term for priests in `pools()` in `server/characters.js`,
  so existing priests get it at once. Stamina and Power unchanged.
- **Priests' weapon blows do 2 more damage** (main blow and Divine
  Inspiration's extra blow). Holy warriors are not included; they come
  later in the class-by-class work.
- **Smite's numbers stay as they are** (6 Power, 4-10 plus Spirit bonus).
  Its description gets a line of advice. Draft wording for its effect
  line in `server/class-data.js`:

  > 4-10 damage plus your Spirit bonus. Reaches close; takes the round
  > to cast. Costly: against a foe already at hand, a blow with Divine
  > Inspiration usually does more. Best for a foe that's close but not
  > yet at hand, or to finish one off.

  (The option said "foes weak to holy power", but the game has no such
  foes yet, so the draft leaves that out.)

## Measured

`node sim/priest-whatif.js 2000 12345 --part=7 --gap=3`, on the base
(Dex cap +2, gap 3%). Win % even / yellow / red (goals about 95 / about
65 / under 20). "Never Smite" is the play base; "Smite keep 13" casts it
while 13 Power is left; "Smite keep 4" is how the test priest casts it
today.

| Priest | Variant | L5 | L10 | L15 | L20 | L25 | L30 | L35 | L40 |
|---|---|---|---|---|---|---|---|---|---|
| Ilomadar | as built | 98/12/0 | 94/28/0 | 89/20/0 | 89/34/2 | 66/8/0 | 69/11/0 | 71/12/0 | 79/21/2 |
| | package, never Smite | 100/62/3 | 100/68/8 | 98/54/4 | 97/65/14 | 97/50/7 | 95/61/13 | 95/57/9 | 96/64/21 |
| | package, Smite keep 13 | same | same | same | same | 89/30/3 | 91/39/5 | 88/35/3 | 90/40/8 |
| | package, Smite keep 4 | same | same | same | same | 81/17/1 | 82/22/1 | 82/24/2 | 87/31/4 |
| Krakatal | as built | 99/37/1 | 98/41/1 | 95/36/2 | 94/46/7 | 66/6/0 | 67/10/0 | 69/15/1 | 76/19/1 |
| | package, never Smite | 100/84/18 | 100/79/16 | 99/67/12 | 99/75/24 | 98/61/14 | 97/70/18 | 96/65/18 | 97/69/28 |
| | package, Smite keep 13 | same | same | same | same | 80/17/1 | 88/38/6 | 90/42/6 | 92/50/11 |
| | package, Smite keep 4 | same | same | same | same | 81/15/1 | 80/23/1 | 81/24/2 | 85/29/3 |
| Praxas | as built | 98/11/0 | 97/35/0 | 91/22/0 | 92/36/3 | 77/12/0 | 79/19/1 | 79/21/2 | 86/30/5 |
| | package, never Smite | 100/67/4 | 100/77/11 | 99/58/5 | 98/66/15 | 97/52/8 | 97/64/15 | 97/57/10 | 98/68/22 |
| | package, Smite keep 13 | same | same | same | same | 94/45/8 | 96/58/9 | 94/49/8 | 96/58/17 |
| | package, Smite keep 4 | same | same | same | same | 88/28/2 | 89/35/4 | 90/36/5 | 93/43/8 |

(Smite comes at level 25, so the three package rows match below it.)

Claude's reading:
- **Played without Smite, the package meets every goal from 15 to 35**
  for all three gods: even 95-99, yellow 50-75, red 4-24. Red at 40
  (21-28) is the general late problem.
- **It overshoots at levels 5-20, most for Krakatal priests** (yellow
  75-84, red 16-24; Kindle's extra fire damage stacks with +2). +8 Hits
  on a level-5 priest's 26 is about a third more.
- **A priest who casts Smite still does clearly worse** from 25: even
  fights 80-94 keeping 13 Power back, 81-93 casting it freely. The help
  line warns players; it doesn't change the numbers.

## Not covered

- Measured on the base "Dex cap + gap 3%", which isn't in the game yet
  (like the rogues' rule, it would be built together with the base).
- The tables above use a flat +8; the approved growing-in Hits differ
  only below level 15 (part 8).
- How real players use Smite hasn't been played. Group fights and named
  monsters aren't simulated.

## The early trim (part 8)

`node sim/priest-whatif.js 2000 12345 --part=8 --gap=3`, never casting
Smite. Win % even / yellow / red:

| Priest | Variant | L5 | L10 | L15 | L20 | L25 |
|---|---|---|---|---|---|---|
| Ilomadar | flat +8 | 100/62/3 | 100/68/8 | 98/54/4 | 97/65/14 | 97/50/7 |
| | **Hits grow in** | 100/46/1 | 99/64/6 | 98/54/4 | 97/65/14 | 97/50/7 |
| | grow in, +1 damage below 15 | 100/31/0 | 98/53/3 | same | same | same |
| Krakatal | flat +8 | 100/84/18 | 100/79/16 | 99/67/12 | 99/75/24 | 98/61/14 |
| | **Hits grow in** | 100/71/11 | 100/76/11 | 99/67/12 | 99/75/24 | 98/61/14 |
| | grow in, +1 damage below 15 | 100/62/5 | 100/67/7 | same | same | same |
| Praxas | flat +8 | 100/67/4 | 100/77/11 | 99/58/5 | 98/66/15 | 97/52/8 |
| | **Hits grow in** | 100/55/2 | 99/71/8 | 99/58/5 | 98/66/15 | 97/52/8 |
| | grow in, +1 damage below 15 | 100/35/0 | 99/59/4 | same | same | same |

Claude's reading: growing the Hits in keeps red at levels 5-10 to 1-11
(flat +8: 3-18); from 15 nothing changes. Krakatal priests stay a little
high on yellow at 5-10 (71-76) and on red at 20 (24). Also measured, not
picked: +1 damage (not +2) below level 15 trims 5-10 further (yellow
31-67, red 0-7).
