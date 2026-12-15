# Unique items, giving, and shared kills: draft for approval

**Status: approved 15 December 2026 ("Yes, approve it"), with all 16 named
items unique. All three pieces are built. Section 7
(healers) is a proposal, not approved.** The user's request, 15 December 2026:

- "Do we have rules for unique items, that is items that a character can
  only carry one of and that can not be sold, or traded."
- "The ability for PCs to give each other items and money."
- "abilities for characters to each get a share of experience and loot
  from a creature they helped kill if more than PC damages a monster
  during a fight, still limited by level."

Everything not in those words is Claude's proposal. Three pieces, each
buildable on its own. Combat numbers don't change.

## 1. What the game does today

| | Today |
|---|---|
| Unique items | **No rules.** "Unique" exists only as a quality word worth +3, and no item uses it. Nothing stops a player carrying two of anything. The closest rule is that shops won't buy class kit items |
| The 16 named items | Marked "rare". They can be sold, dropped, and picked up by anyone |
| Giving | No command. Players can only drop something for someone else to pick up. Coins can't be dropped, so money can't change hands at all |
| Experience | Everyone still in the fight when the monster dies gets the **full** amount each, even if they never landed a blow. Someone who hurt it and then left gets nothing |
| Level limit | Each player's experience depends on their own level against the monster's: 5% for one far below them, up to 160% for one far above |
| Loot | One pile on the corpse. The first player to type "loot" takes all of it |

Two side effects of today's experience rule: two players earn double for
one monster, and a level 5 who only stands in a level 40's fight gets 160%.

## 2. Unique items

An item marked `unique: yes` in its area file. This is separate from its
quality, so a rare item can be unique.

- **One each.** You can't pick up, loot, buy or be given a second while
  you have one, whether it's worn, in your pack or on your own corpse:
  "You already have the storm-blade. There is only one for you."
- **Can't be sold, bartered or given.** "The captain's storm-blade is
  yours alone."
- **Can't be dropped**, since dropping is a way to trade. To be rid of
  one: "discard <item>", then "discard <item> yes". It's gone for good.
- **Knocked from your hand** by a critical miss: only you can pick it up,
  and it doesn't vanish after 20 minutes.
- **Added in the build:** the ground isn't saved, so a unique item lying
  there (knocked from your hand, or a quest reward you had no room for)
  is back in your pack the next time you log in. Only you can pick it up
  until then.
- **Dying** works as now: it stays on your corpse, which only you can loot.
- "examine" says "Unique: one to a character; can't be sold or given."

**Which items:** proposed, all 16 named ones.

- From bosses (8): Ghorrak's bone-toothed axe, the black coral trident,
  the ritualist's tooth necklace, the keeper's brass lens, the captain's
  storm-blade, the ivory charm, the war-leader's cleaver, the warlord's
  bone maul.
- From quests (8): the crab-shell charm, the spirit-post charm, the
  engineer's gloves, Bogdan's foreman's ring, Mirka's bone amulet,
  Toruk's fur cloak, the captain's ring, the wall guard's cloak.

Anyone who already has two keeps both; the rule only stops new ones.

## 3. Giving

- `give <item> to <player>`, `give 10 shot to <player>`
- `give 3 moons to <player>`, `give 2 towers 5 moons to <player>`

Rules:

- Same room, and neither of you in a fight.
- It must be in your pack: take it off first.
- They need room for it. If not, nothing moves and both are told.
- You must have the coins. Nothing below one copper bit.
- Not unique items, and not class kit items (shops already refuse those).
- It happens at once, with no "accept" step. Both see it, and so does the
  room. Onlookers see "some coins", not how many.
- Both characters are saved together, the receiver first. (As built: two
  accounts are two files, written one right after the other. A crash
  exactly between them could leave a copy, but never lose the thing.)
- "give" needs the whole word, like "sell", because it can't be undone.
- Giving brings you out of hiding. You can't give to someone you can't see.
- Not in the grey zone, where "start over" resets a character's things.
- **Added in the build:** a finished "bring me" quest pays only if you
  still have the goods (they could be given away after the step was done,
  so one set could have paid several players). And a bag can't be given
  if your things wouldn't fit without it.

Gear above your level still can't be used, so a gift can't outfit a new
character beyond their level. Coins have no limit.

## 4. Shared kills

**Who counts:** everyone who damaged the monster in that fight, and is
alive in the room when it dies. Venom and burning count for whoever
caused them. If the monster gets its Hits back because everyone left, the
list starts again. With only one such player, nothing changes from today.

**Experience:** today's full amount, shared out, with a bonus for company:

| Players who hurt it | Each gets |
|---|---|
| 1 | 100% |
| 2 | 75% |
| 3 | 60% |
| 4 or more | 50% |

**Still limited by level:** each share is worked out from your own level,
as now. One addition: if the monster is worth less to the highest-level
helper, everyone uses that lower rate. So a level 40 can't carry a level 5
through high-level kills.

| Example: an ordinary level 10 monster | Today, each | Proposed, each |
|---|---|---|
| Levels 10 and 10 | 100 and 100 | 75 and 75 |
| Levels 8 and 10 | 100 and 100 | 75 and 75 |
| Levels 7 and 10 | 130 and 100 | 75 and 75 |
| Levels 5 and 15 | 160 and 5 | 4 and 4 |

"Experience: up to level N" on a monster (the cellar rats) still applies.
(As built: to each player by their own level. A helper above N gets
nothing, and the others still get their share.)

**Coins:** split evenly. The odd bits go to whoever struck the last blow.

**Items:** each item on the corpse is set aside for one helper, picked at
random, taking turns so nobody gets a second before everyone has one.

- "loot" takes your coins and your items, and says whose the rest are.
- After 2 minutes anything left is free to anyone, as now. Corpses still
  rot after 5.
- A unique item is never set aside for someone who already has it.
- A mastercrafted drop's bonus suits the class of the player it's for.
- A helper for whom the monster is gray (5 or more levels below them)
  gets coins but no items, unless every helper is in that position.

**Quests:** every helper gets the kill, as now.

**Healers:** "damages a monster" is your wording, so a player who only
heals gets nothing. Today Cleanse and Haste are the only spells that can
help a friend. This should be looked at again if Mend ever works on others
(`classes-to-100-draft.md`).

**War bands:** each member of the band pays its own helpers, from the
smaller amounts they already carry.

## 5. Tests before it's called done

- Unique: every way of getting a second one, and every way of passing one
  on, is refused; death, recovery and critical misses never lose one.
- Giving: the total of all items and coins is the same before and after;
  full packs, fights, hidden players and bags are handled.
- Sharing: the tables above; a helper who left; a helper who died; a
  monster that healed; items taking turns; the 2-minute wait.
- Both combat fingerprints unchanged, all existing tests passing, and two
  characters playing it through in the browser.
- Help topics updated for each piece.

## 6. Decided

The user approved the draft as written, so: all 16 named items; 75/60/50%
each; items take turns; unique items, then giving, then shared kills. The
questions as they were asked:

1. Unique items: all 16 named items, only the 8 from bosses, or none yet?
2. Experience: 75/60/50% each, an even split with no bonus, or the full
   amount each as today?
3. Items: taking turns, or one shared pile as today?
4. Build order. Recommended: unique items, then giving, then shared kills,
   because giving has to respect unique items.

## 7. Healers and shared kills: proposal, not approved, not built

Mend now works on friends (15 December 2026), but someone who only heals
still earns nothing from a kill. Proposed:

- A Mend that gives back at least 1 Hit to a player who is fighting makes
  the healer a helper in every monster that player is fighting just then.
- From there the rules are section 4's: alive in the room when it dies,
  the same shares (a fighter and a healer get 75% each), the same level
  limits, coins and items. The list still starts again if the monster gets
  its Hits back.
- Only healing counts. Blessing, Cleanse and Haste don't: one cheap spell
  shouldn't earn a full share.
- The cost: a stranger can heal you once and take a share, as they already
  can by hitting your monster once.
