# Talking to shopkeepers: draft for approval

Claude's draft, 26 November 2026. **Approved by the user on 26 November
2026 ("Approve, build it").** It follows the
user's picks (notes, end of section 3, "Talking to Brannoc"): a numbered
menu; every shopkeeper; what they talk about in the user's words, "deep
ice tundra only, in town the delayed air ship, worry about ice in the
bay, etc."; and "trade" as another word for "list". Reworked after the
user's correction: "too much reliance on airship, not everything comes
in on it, there is plenty of regular shipping, early ice/winter storms
delays arrival of regular ships too." Every line is a draft for the user
to change. Facts are from the notes (grain and rice come by sea from the
Empire, potatoes from the Churchlands; traders use the harbour; the
autumn airship is still due; the harbour ices over in deep winter;
winter preparations; talk of the beastmen; powder under royal licence).

## 1. How it works

- **"talk <name>"** in a shop: the shopkeeper greets you and offers a
  numbered menu, for example:
  > Ivas looks up from a tally of socks. "Buying, selling or just
  > listening? I do all three."
  >   1. Ask about the ships
  >   2. Ask about the harbour
  >   3. Ask what people are saying
  >   4. Trade
  > (Type "ask <number>", or "trade".)
- **"ask <number>"** gives that answer. The menu stays open while you're
  in the shop, so you can ask more than one thing.
- **Trade** (the last choice, or typing "trade") shows the shop's list,
  the same as "list". **"trade" works at any shop**, talked to or not.
- **"talk"** on its own in a shop talks to the shopkeeper.
- The shopkeepers' words live in one plain data file,
  `server/shop-talk.js`, like the quest text, keyed by shop room. The
  checker makes sure each one belongs to a real shop.
- Talking never changes prices, stock or anything else.

## 2. The shopkeepers

### Ivas (Ivas' Goods, off Trainers' Row)

Human, sharp-eyed, quick with numbers; trades in rumours as readily as
rope.

- **Greeting:** *Ivas looks up from a tally of socks. "Buying, selling or
  just listening? I do all three."*
- **1. Ask about the ships:** *"Late, all of them. Storms out on the
  Middle Sea, and the grain ships from the Empire a week behind and
  counting. The airship's late too, but that's one ship; it's the
  ordinary traders I'm waiting on. I've put my prices up on the last of
  the tea, and I'm not sorry."*
- **2. Ask about the harbour:** *"The old fishers say the bay will close
  early this year: ice at the edges already, and it's barely autumn. Once
  it's in, nothing sails till the thaw, and whatever's still at sea stays
  there. Buy your lamp oil now."*
- **3. Ask what people are saying:** *"That the beastmen are restless,
  out east. That the mines make noises at night. That someone angered the
  gods, far away, and we'll all pay for it. People say a lot of things.
  I sell rope either way."*
- **4. Trade.**

### Ondra Broznez (the smithy, Harbour Road)

Dwarf smith, picky buyer.

- **Greeting:** *Ondra Broznez works the bellows a moment longer before
  turning. "Speak up. The forge doesn't stop for talk."*
- **1. Ask about the forge:** *"Shoddy, good, mastercrafted: I make all
  three, and I'll tell you which is which. Anyone who sells you shoddy and
  calls it good is no smith. And I don't buy rubbish, so don't bring me
  rubbish."*
- **2. Ask about the winter:** *"The guild wants every blade and mail
  shirt it can get before the snow shuts the roads. The militia, the
  miners, the caravan guards: everyone's arming. Nobody says why."*
- **3. Trade.**

### Zora Pell (the tailor's, Harbour Road)

Halfling, weavers' guild; bags and warm clothes.

- **Greeting:** *Zora Pell doesn't stop sewing. "Wool, canvas or
  leather? Sit, if you can find somewhere. Not on the red braid."*
- **1. Ask about the cold:** *"Everyone wants wool at once. The sheep are
  being culled early for winter, so there's less fleece and more
  customers. If you're going out past the wall, line everything. Twice."*
- **2. Ask about the ships:** *"I'm waiting on a bale of southern dye
  that's sitting in a trader's hold somewhere, riding out a storm. If it
  doesn't come before the bay freezes, it's grey and brown for everyone
  till spring. Again."*
- **3. Trade.**

### Taras Icebreak (the powder shop, Gate Lane)

Dwarf; shot and powder under royal licence; often sold out.

- **Greeting:** *Taras Icebreak keeps both hands flat on the counter,
  well away from the kegs. "Licence first, questions second. What is
  it?"*
- **1. Ask about the powder:** *"Royal powder, royal licence, royal count.
  Every keg is chalked and every shot is counted. When I'm out, I'm out:
  the stock comes up from below once a day and not a grain sooner."*
- **2. Ask about the harbour:** *"If the bay ices early the last powder
  ships can't go out, and the crown will want them gone. So the guild is
  working double shifts below, and I'm short every morning. That's the
  whole of it."*
- **3. Trade.**

### Milena Kos (the apothecary, Net-Menders' Street)

Halfling; healing draughts; buys pelts and herbs.

- **Greeting:** *Milena Kos peers at you over a jar of something green.
  "You look whole. Mostly. What can I do?"*
- **1. Ask about the herbs:** *"Half of what I use comes in by sea, and
  the ships are late: storms, and ice coming early. The other half comes
  from the tundra, which is why I'll buy pelts and herbs from anyone who
  brings them back alive."*
- **2. Ask about the winter:** *"Every winter, coughs and frostbite. This
  winter, the nearer tribes are sending their old ones and their little
  ones into the city early. That means more coughs, and more mouths, and
  fewer draughts to go round. Buy yours now."*
- **3. Trade.**

### The quartermaster (the stores, in the grey zone)

The grey zone stays unexplained, so this one is short, and doesn't touch
the zone's tasks.

- **Greeting:** *The quartermaster looks at you over spectacles on a
  string. "Name? No, don't tell me. You'll be in the ledger already."*
- **1. Ask about the stores:** *"Everything here is counted. Everything.
  If you take something, it's written down. If you buy something, that's
  written down too. Nothing in this room goes missing. Nearly nothing."*
- **2. Trade.**

### Brannoc Many-Knots (the Crossing Camp, tribe lands)

Old trader of the tribes; counts on knotted cords; the deep ice is talked
of out here only, and only vaguely.

- **Greeting:** *Brannoc looks up from a string of knotted cords and
  pats the sledge beside the fire. "Sit. Warm your hands. Then we'll talk
  about what's in your pack."*
- **1. Ask about the camps:** *"Fishers on the shore, hunters behind the
  antlers, herders up north with the reindeer, and me here where the
  tracks cross. We don't all agree, but we all trade. Since the burning
  in the north, the camps keep closer than they used to."*
- **2. Ask about the north:** *Brannoc's fingers stop on the cords. "The
  herders won't take the reindeer near the ice this year. They say it
  sings at night. I've lived a long time and never heard ice sing. I
  don't want to start now."*
- **3. Ask how trading works:** *"I don't want your coins. What would I
  do with coins out here? Bring me hides, pelts, tusks: one for one, it
  doesn't matter which. Five for a good spear or a good coat. Fewer for
  the small things. 'Examine' anything you're unsure of."*
- **4. Trade.**

## 3. What gets built

- `server/shop-talk.js` (the words above), "talk" and "talk <name>" in a
  shop, "ask <number>", "trade" at any shop, the checker making sure each
  entry is a real shop, the help text ("help money", "help barter" and
  "help commands" mention talking to shopkeepers and "trade"), tests, and
  a browser check at desktop size.

## 4. Claude's additions (each needs the user's yes)

1. **"ask <number>"** picks from the menu (the quest menus use "accept
   <number>"; this keeps the two apart). The menu stays open until you
   leave the shop.
2. **"talk" on its own** in a shop talks to its shopkeeper.
3. **Two or three things to ask** per shopkeeper, plus Trade; the
   quartermaster only one.
4. **The topics above:** late ships held up by storms and early ice (the
   airship only in passing, from Ivas), the bay icing early, winter
   preparations, the tribes sending people in, and the beastmen rumours in
   town; the deep ice only from Brannoc, and vaguely.
5. **Brannoc's "how trading works"**, so the barter rules are told in the
   world as well as in help.
6. **The quartermaster** says nothing about the grey zone's tasks.
7. **Talking never changes anything** (no prices, no stock, no
   reputation yet).
8. **Help text** updated to mention talking to shopkeepers and "trade".
