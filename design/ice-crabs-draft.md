# Ice crabs under the docks (draft)

**Status: approved ("Yes, build it") and built, 30 November 2026.** The user's request and picks are in the notes (5.7, "Ice crabs
under the docks"). Everything below is Claude's draft wording for the user
to change. New text uses American spelling ("harbor"); the old room id
`harbour-road` stays as it is.

## 1. Where it goes

Six new rooms in `areas/west-square.txt` (the lower city's file):

```
   The Ice Devil's Horn --west-- Dockside (Petr Solny)
                                    |  south: Net-Menders' Street
                                    |  down
                              Under the Docks (1 ice crab)
                                    | east
                              Under the Wharf (2 ice crabs)
                                    | east
                              By the Sewer Outlet (the big hungry ice crab)
```

Dockside is north of Net-Menders' Street (the user's pick). The tavern is
west of Dockside (the user's pick). Every exit leads back the way it
came. Dockside's east is left free for more waterfront later, and the
sewer outlet has a barred grate in its description, ready to become the
way into the sewer dungeon later; it isn't an exit yet.

## 2. The rooms

- **Dockside** (sunlit, city): "A cobbled road along the top of the quay,
  with stone warehouses on the landward side, their wide doors open on
  barrels of salt fish and bales of hides. Below the quay the fishing
  boats knock together on the cold water of the harbor. Tarred ladders
  lead down between the pilings. To the west, a lantern hangs over the
  door of a tavern; Net-Menders' Street runs south."
- **The Ice Devil's Horn** (normal light, indoors): "A low, smoky tavern
  that smells of beer, wet wool and fish stew. A long, twisted horn,
  pale as ice and longer than a man is tall, is nailed above the bar.
  Fishers sit along the walls with their boots steaming by the stove,
  arguing about the weather."
- **Under the Docks** (dim, city): "A narrow walkway of slick planks
  under the quay, between rows of pilings crusted with ice and
  barnacles. Gray light comes down through the gaps overhead, along with
  the thump of boots. Torn nets hang from the beams, cut clean through."
- **Under the Wharf** (dim, city): "The pilings stand closer here, under
  the wide wharf where the bigger boats tie up. The water slops over the
  planks at every swell, and the cold bites through your boots. Bits of
  shell and fish bones are scattered everywhere."
- **By the Sewer Outlet** (dim, city): "The walkway ends at the
  seawall, where a round stone tunnel as tall as a dwarf pours the city's
  waste into the harbor. A rusted grate bars the tunnel. The stink is
  terrible, and the rocks around the outlet are piled with cracked shells,
  ripped netting and a fisher's lost boot."

Light: dim under the docks, so nobody needs a torch (darkness is for the
mines). Terrain "city" everywhere, as on the other streets.

## 3. The monsters

Both use the existing level-and-kind rules; nothing new. They come back
10 minutes after they die, like every monster.

- **an ice crab** (`west-square/ice-crab`): level 7, ordinary, animal (no
  coins), resists frost, waits to be attacked. One Under the Docks, two
  Under the Wharf (the user's numbers). "A crab as wide as a shield, its
  blue-white shell coated in a crust of ice. It picks at a torn net with
  one claw and watches you with the other raised."
- **the big hungry ice crab** (`west-square/big-ice-crab`): level 10,
  ordinary (the user's pick after the measurements, "Ordinary, level 10";
  was tough level 9), animal, resists frost, **attacks on sight** (the
  user's yes; alone in its room, as hunters must be). "An ice crab the size of a rowboat,
  its shell thick with ice and old fishhooks. One claw is far bigger
  than the other, and it clacks it open and shut as it comes for you."

"Resists frost" is the same as the great shore crab in the beast wastes:
frost spells do less to them.

Numbers (from `design/monsters.md`'s rules): an ice crab has 44 Hits,
deals 4-9, Attack/Defence 15/14, 70 experience at level 7 (like Karl's
rats). The big hungry ice crab (ordinary 10) has 56 Hits, deals 6-11,
Attack/Defence 18/17.

## 4. The people

- **The barkeep of the Ice Devil's Horn: Brakka Ironfin** (half-orc,
  the user's idea; the name is Claude's). Stands in the Horn.
  - Description: "A broad half-orc with a shaved head, a gold ring
    through one tusk, and forearms covered in old net scars. Brakka
    fished these waters for twenty years before buying the tavern, and
    still checks the sky through the window every few minutes."
  - In the room: "Brakka Ironfin is behind the bar, pouring a beer and
    listening to the fishers complain."
  - Nothing to offer: "\"Sit down, warm up, buy something,\" says Brakka
    Ironfin. \"The horn? An ice devil's. No, I won't say who killed it.\""
  - Pronouns: Claude's draft uses "Brakka" and avoids pronouns; change
    if you like.
- **Petr Solny, dockmaster** (the approved cast: "human dockmaster at Sea
  Square"; here he stands on Dockside, since Sea Square isn't built).
  - Description: "A lean, gray-bearded human in an oilskin coat, with a
    ledger under one arm and a pencil behind each ear. He counts every
    barrel that comes off a boat and frowns at the ones that are short."
  - On Dockside: "Petr Solny, the dockmaster, is here, checking a list of
    barrels against his ledger."
  - Nothing to offer (before the story is done, and between dailies):
    "\"Busy,\" says Petr Solny, without looking up. \"Come back when
    I'm not.\""
  - Pronouns: "he" (Claude's pick; change it if you like).

## 5. The quests

**Brakka's story, "Crabs Under the Docks"** (once; suggested level 9):
- Offer: "\"You've seen the nets drying on Net-Menders' Street? Half of
  them are cut to pieces. Ice crabs. Every autumn when the water turns
  cold they come up under the docks, but never this many. And a big one,
  hungry, has started going for the fishers themselves. It took a bite
  out of old Yarek's leg yesterday. Clear them out from under there.\""
- Accept: "\"Down the ladders on Dockside. Watch your footing, the planks
  are icy.\""
- Steps:
  1. Kill 3 ice crabs. Journal: "Kill 3 ice crabs under the docks (down
     from Dockside) and under the wharf (east of there)."
  2. Kill the big hungry ice crab. Journal: "Kill the big hungry ice crab
     by the sewer outlet, east of Under the Wharf."
- Hand in: "\"Dead? Good. Yarek will want a claw for his mantel.\" Brakka
  slides a pouch across the bar, and a little charm made from a piece of
  the big crab's shell. \"For luck. You'll need it, the way you live.\""
- Reward (the user: "As drafted"; compare Harg's story at level 8: 300 bits, 500
  experience and a mail shirt): **250 copper bits, 450 experience and
  the crab-shell charm.**
- The order matters: crabs first, then the big one. Killing the big crab
  before the 3 small ones doesn't count; it comes back in 10 minutes.

**The crab-shell charm** (new item, the reward): trinket, level 9, rare,
+1 Health, worth 3 gold towers. "A disk of blue-white shell from the big
hungry ice crab, drilled and hung on a cord. It's always cold to the
touch." (The lowest bonus items so far are the near tundra's +2 charms at
level 12-13.)

**Petr's daily, "Clear the Nets"** (daily; suggested level 7; offered
only once Brakka's story is done; no level limits, the user's pick):
- Offer: "\"The ice crabs keep coming up the outlet. Three of them a day
  is about what the nets can stand. Kill three and I'll pay for it out
  of the harbor dues.\""
- Accept: "\"Under the docks. You know the way.\""
- Step: kill 3 ice crabs. Journal: "Kill 3 ice crabs under the docks or
  under the wharf."
- Hand in: "\"Three. Good.\" Petr Solny writes it in the ledger and counts
  out the coins."
- Reward: **50 copper bits and 100 experience** (the same as Vorta's
  first patrol; Karl's rats give 25 and 50).

## 6. Claude's additions (the user ticked 1, 2 and 3; 4 was left out)

1. **Petr's daily is only offered once Brakka's story is done** ("the
   crabs keep coming"). This needs a small new quest field, `after:
   <quest id>`, in `server/quests.js` (not offered until that quest is
   finished), with a test.
2. **The big hungry ice crab attacks on sight.**
3. **The help "travel" topic** gets one line about Dockside (it's not a
   new region, so no "Journeys so far" line).
4. (Not ticked.) **The Ice Devil's Horn is not a resting place** (the Pig and Shield
   stays the place to heal fast), until the user wants more from it.

## 7. Answered questions

- Level limits: "No limits" (not like Karl's rats).
- Rewards and the charm: "As drafted (Recommended)".

## 8. Simulator results

`node sim/ice-crabs.js 1000 12345` (30 November 2026; the game as built,
via `sim/built.js`; 1000 fights a cell; win %). Frost resistance isn't
in the simulator, so mages' numbers are a little high. The fingerprint
`node sim/run.js --precast` is unchanged (77a0b5d6b593).

**One ice crab (ordinary 7).** From level 7 every class wins 85% or more.
At level 5, rogues win 44% and the rest 78-97%; at 6, rogues 73%, the
rest 88-100%. Two crabs at once only matters for war bands: plain crabs
that wait are fought one at a time, so this is the fight players get.

**The big hungry ice crab, alone** (win % at player levels 7 / 8 / 9 / 10):

| Class | Tough 9 (picked) | Ordinary 10 | Ordinary 9 | Tough 8 | Tough 7 |
| --- | --- | --- | --- | --- | --- |
| warrior | 1 / 8 / 16 / 89 | 17 / 47 / 62 / 99 | 58 / 92 / 94 / 100 | 4 / 25 / 31 / 95 | 25 / 60 / 63 / 100 |
| rogue | 0 / 1 / 2 / 85 | 1 / 5 / 11 / 99 | 23 / 69 / 83 / 100 | 0 / 5 / 7 / 92 | 4 / 21 / 27 / 99 |
| scout | 2 / 10 / 16 / 87 | 30 / 68 / 78 / 100 | 81 / 98 / 99 / 100 | 5 / 25 / 30 / 93 | 30 / 55 / 60 / 99 |
| mage | 0 / 0 / 0 / 43 | 9 / 40 / 55 / 98 | 55 / 85 / 92 / 100 | 0 / 0 / 0 / 64 | 0 / 3 / 5 / 91 |
| priest (3 gods) | 6-10 / 23-30 / 37-43 / 90-96 | 28-54 / 60-81 / 70-88 / 99-100 | 81-93 / 93-98 / 96-99 / 100 | 17-28 / 48-62 / 48-60 / 95-98 | 62-74 / 78-88 / 81-88 / 99-100 |
| holy warrior (3 gods) | 1-2 / 10-20 / 20-31 / 91-93 | 18-30 / 54-69 / 66-80 / 99-100 | 61-72 / 93-96 / 97-99 / 100 | 5-13 / 33-45 / 35-45 / 96-98 | 29-43 / 65-76 / 70-79 / 100 |

What stands out: every option jumps at level 10 (characters get a step
stronger there). The tough level 9 crab is beaten by almost nobody below
10 (the user's pick, to be looked at again). Ordinary 10 is a real boss
at 8-9 (about half to four in five for most classes) and a sure win at
10; rogues struggle below 10 whatever the option (a known weak spot at
low levels). Ordinary 9 is comfortable from level 8 for everyone but
rogues.
