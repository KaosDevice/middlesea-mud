# The fight panel: draft for approval

**Status: approved and built (23 December 2026), with all three recommendations
in section 7.** The user asked:
"draft the fight panel". It was the second of five suggested improvements.
Everything here is Claude's proposal, for the user to change.

It adds to what the user approved for the page on 26 November (notes 7.6). The
same rules hold: buttons only type commands, typing still works for everything,
and no fight rule changes.

## 1. What a fight shows today

| | Today |
| --- | --- |
| How hurt a monster is | Its name turns red at a quarter of its Hits or less. Before that, nothing |
| How far away it is | Said once, when it moves ("closes to melee with you") |
| Who it's fighting | Only if you type "look" |
| What you can use | Type "skills", then remember the word and the cost |
| Picking between three rats | You can't. "kill rat" always takes the first one, or one already fighting you |
| Your friends' Hits | The Group box, if you're in a group |

At the highest levels a priest has 14 skills to remember and use, a mage 13, a holy
warrior 12, and the other three 8 or 9.

## 2. The Foes box

Under the map, above the Group box. On a short window the map shrinks to make room. It's there only while you're in a fight.

```
Foes
> 1 giant tunnel rat    melee
    [######----]  hurt
  2 giant tunnel rat    close
    [##--------]  nearly dead · slowed
  3 giant tunnel rat    melee, on Bram
    [##########]  unhurt
```

- **The arrow** marks the one you're attacking. Click another to turn on it.
- **The distance** is far, close or melee, which decides what your weapons and
  spells can reach.
- **"on Bram"** shows who it's attacking, when that isn't you.
- **How hurt** is a bar in five steps, with a word:

| Word | Hits left |
| --- | --- |
| unhurt | all |
| scratched | more than three quarters |
| hurt | more than half |
| badly hurt | more than a quarter |
| nearly dead | a quarter or less (red, as now) |

- **What's on it** follows: stunned, held, slowed, poisoned or burning.

**Numbers.** Each foe keeps its number until the fight ends, even when others die,
so a click never hits the wrong one. They're the same for everybody in the fight, so
"all on 2" works. You can type them too: "kill 2", "bash 3" or
"cast firebolt 2".

**"fight"** is a new command that prints the same list as text. It costs nothing.

## 3. The skill buttons

A row in the bar at the bottom, above the exits:

```
Skills  [Heavy blow 4] [Shield bash 3] [Cleave 5] [Iron stance 6] ...
```

- **One for each skill you know that you can use,** in the order you learned them,
  with its cost in Stamina or Power. Holding the mouse over one shows what it does.
- **A click types the command,** aimed at the foe with the arrow.
- **Grey** means it won't work now, and the mouse shows why: not enough Power,
  used already this fight, or only for the middle of a fight.
- **Lit up** means it's ready for your next turn, or still working on you, with the
  rounds left ("Iron stance 3").
- **Skills that are always on** have no button.

**Helping friends.** If you know a spell that works on friends, such as Mend, a
short row shows who it goes to:

```
Help  (You)  Bram  Cora
```

It lists those of your group in the room. Click Bram, and Mend, Blessing and the
others go to Bram until you change it. It goes back to you when the fight ends.

## 4. Two more buttons

At the end of the skill row, only in a fight:

- **Flee.**
- **Drink,** with how many healing draughts you carry. It drinks the weakest
  first. As now, that costs you your attack that round.

## 5. What it doesn't do

- **No fighting for you.** Nothing is picked or used without a click.
- **No exact Hits for monsters,** and no levels or weaknesses. "consider" and
  trying things are still how you learn those.
- **No list of monsters to attack** when you're not in a fight.
- **Nothing for phones yet.**

## 6. Build and test

- **Half A:** the Foes box, foe numbers and the "fight" command.
- **Half B:** the skill buttons, the Help row, Flee and Drink.

Each half is a commit of its own, when the user says so.

The server already sends the page an update every round, so no new connection is
needed. A button is redrawn only when it changes, or clicks could be lost.

Tests cover the numbers staying put as foes die, every reason a button is grey, and
that a grey button's reason matches what the command itself says. The three fight
fingerprints must not change. It will be tried in the browser as a warrior alone,
a mage with every spell, and a priest in a group, at 1024 by 768 and larger, to
check it all fits.

**The risk is room.** A high-level mage or priest has a dozen or more buttons, which
means two or three rows and less space for the text. If it's too much in the
browser, the buttons get smaller before anything is left out.

## 7. Questions for the user

1. **Words or exact Hits for monsters?** Recommended: words and a five-step bar.
   Exact Hits would make every fight simple arithmetic. The other way is to show
   them to players who have typed "numbers on".
2. **Should the skill buttons stay when you're not fighting?** Recommended: yes,
   with most of them grey. The page doesn't jump when a fight starts, and spells
   cast beforehand, such as Mage Armour, are there. The other way is only in fights,
   which leaves more room for the text.
3. **Should Flee work on one click?** Recommended: yes, because you need it in a
   hurry. The other way is a second click to confirm.
