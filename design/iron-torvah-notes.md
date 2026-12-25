# Iron Torvah: design notes

Answers from the design interview, in order. Settled points only; open
questions are marked.

## Decided so far

- Rules: similar to classic MUD; Middle Sea mechanics are their own section.
  **EZD6 is not used in this project in any way.**
- Players: mostly me, for now.
- Setting: Iron Torvah, After the Burn (a different place from the tabletop
  campaign in Besarzj).
- Connection: web front end, or telnet if a player wants; whichever is easier.

## 1. The City

### 1.1 Layout and look

- **Site:** a semi-circular, deep-water harbour at the foot of a mountain,
  where the mountain forms a small bowl against the coastline. The mountain is
  part of a range along the northern edge of the Crown; on either side the
  range gives way to tundra-like plains.
- **Underground:** about 80% of the city is underground: mines and forges, but
  also living quarters, shops and everything else a city has.
- **Building:** mostly stone, with timber from the forests east and west of
  the range.
- **Arrival:** the harbour first, with its single airship mooring, then the
  city rising up to the ramparts and gates of the dwarven city.
- **Climate:** like Sweden.
- **Population:** about 40,000: roughly 26,000 dwarves (65%), 8,000 humans
  (20%), 4,000 half-orcs (10%), 2,000 halflings (5%).
- **Above ground vs below:** most humans and halflings live in the
  above-ground lower city between the harbour and the gates; the dwarves live
  behind the gates.

### 1.2 Districts and landmarks

- **Lower city (above ground):** docks, warehouses, markets, inns, the airship
  mooring, temples, walls, and residences.
- **Walls and gates:** a pair of low walls closes the lower city on the west
  and east, with a gate in the west wall. *(Corrected 25 November 2026:
  the user said "there is no gate to the east"; see "The gate" in 5.7.)*
- **The great gates:** the hidden city lies behind massive gates of iron and
  stone, engineered so they can be pulled closed quickly. Towers carved into
  the mountain, reached from inside, look down on the gates.
- **The hidden city (below ground):** great halls, forges, mines, homes,
  markets, vaults and the ruler's seat.
- **The refuge:** a disused emergency section, kept clean, for the people of
  the lower city in case of assault. It dates back to the time of the Serpent
  People, when the dwarves and humans barred the gates and hid inside.
- **Arrangement:** both levels going down and spread sideways through the
  mountain. People get around by stairs and lifts.
- **The Heart of Fire:** a deep lava pool, vented so heat and gas
  escape, which warms the whole hidden city.
- **Names:** wait until culture (1.6).

### 1.3 Government and power

- **Rule:** a king, plus a council of the trades and citizens.
- **The lower city's voice:** its people belong to the guilds, and the
  citizens elect three representatives to the council by popular vote every
  six years.
- **Real power:** split fairly evenly. It's a harsh place, and people have
  learned to cooperate.
- **Mercenary companies:** run by captains holding letters of marque from the
  city.
- **Rivalries:** to be decided; not important for the MUD.
- **Outsiders:** welcomed with caution, as long as they behave and respect
  local customs.

- **The crown:** inherited. Currently held by King Borz Achendrov; his
  daughter Petra is next in line.

### 1.4 Important people

Deferred: come back to this later (after names and culture in 1.6).

- **King Borz Achendrov:** the current king. Mentioned only in the first
  version; players don't meet him.
- **Petra:** his daughter, next in line. Mentioned only.
- **Militia Captain Tyrus Vorta.**
- **Innkeeper Karl.**
- **Sister Hester of Ilomadar.**
- **Fire Master Harg of Krakatal:** high priest.
- **Shopkeeper Ivas,** at Ivas' Goods.
- **The rest of the cast:** Claude drafts it for the user to edit; see
  cast-draft.md. Approved by the user (24 November 2026), with these
  choices: Sister Hester trains priests; Karl's inn is named "The Pig and
  Shield".
- **Clans:** Achendrov is the royal clan. The five others are Hammerfall,
  Mardelve, Broznez, Icebreak and Silvercoin.

### 1.5 The peoples

- **Dwarves:** five clans, divided by a mix of family and trade. Small
  rivalries, few outright conflicts. A sixth clan is the royal family.
- **Humans:** from all over: the northern Churchlands, the human barbarian
  tribes of the western tundra, and a few from the Empire to the east.
- **Half-orcs:** mostly from mixing with the western barbarian tribes. Treated
  like everyone else; orcs aren't automatically seen as villains.
- **Halflings:** they fit in, have families and jobs, do their own thing and
  don't make waves.
- **Getting along:** the ordinary friction of any city.
- **Non-dwarves below ground:** a few, those who can cope with slightly
  cramped quarters. The dwarves are mostly fine with it as long as they
  respect customs.
- **Others (elves, orcs, beastmen, other visitors):** a few.

### 1.6 Culture and flavour

- **Slavic-coded:** mostly in food, dress and outlook, with some similar
  folklore, and in the language.
- **Names:** dwarf and human names are similar. Dwarves usually carry clan
  names; humans carry family names. Other names (places and so on) can be in
  Common.
- **Language:** a patois of Common and dwarvish, with local words mixed in
  that reflect the culture.
- **Customs:** guest-right, the usual laws, sanctuary in deep winter, and so
  on.
- **Food:** lots of fish and fungus; very hardy sheep and chickens; turnips,
  beets, carrots, onions and similar.
- **Festival:** Gate-open, the day the citizens opened the gates after the
  fall of the Serpent Empire.
- **Dress:** always warm and practical: darker colours and heavier fabrics,
  with small colourful accents.
- **Values:** hard work and trustworthiness.

### 1.7 Faith

- **Dwarves:** strongly devoted to Grond (Stone) and Krakatal (Fire), two of
  the Four Lords. The Heart of Fire is tied to Krakatal.
- **Humans:** venerate Ilomadar (Suffering/Healing), Demios (Invention),
  Aran-tor (War) and Praxas (Justice).
- **Elinae (Moon):** a small cult.
- **Temples:** to the gods and lords above.
- **The Divine Flame (Phota):** no church here. They want no part of that
  Western nonsense.
- **Day to day:** faith matters, but people aren't fanatical.
- **Folk beliefs:** lots of them (to be gathered).

### 1.8 Economy and trade

- **Mining:** silver, iron, coal and some gems. Copper and tin from a
  neighbouring mountain, and other, older mines a little further away.
- **Makes and sells:** weapons and armour.
- **Powder works:** deep underground, cultivated peat bogs and bat caves feed
  the city's large black powder and gunpowder operations.
- **Imports:** grain and rice from the Empire; potatoes from the Churchlands.
- **Harbour:** a small fishing fleet and some traders.
- **Airship:** comes twice in summer, once in autumn and once in spring;
  never in winter.
- **Money:** gold towers, silver moons, copper bits.
- **Guilds:** smiths, brewers, tanners, miners, weavers and tailors,
  mushroom harvesters, blast engineers, carpenters.

- **Harbour ice:** it ices over in deep winter, and is patchy for the rest of
  winter.
- **Airship mooring:** run by whichever airship is docked; the city does
  cursory maintenance on it.
- **Minting:** coins are minted in Iron Torvah. (Exchange rate in 5.5.)

### 1.9 Gunpowder and the TNT secret

- **Control:** the royal clan.
- **Who may use it:** soldiers, mercenaries, the militia, and a small group
  of merchants.
- **Firearms:** blunderbusses, arquebuses and cannon, all common in the city.
- **TNT:** the blast engineers' work, and something of an open secret.
- **Who wants it:** everyone except the Empire, which has its own powder
  operation and doesn't sell either.
- **Accidents:** the work is dangerous, but they have a lot of experience.

### 1.10 Law and crime

- **Order:** one militia, split into an upper and an inner force.
- **Courts:** guild magistrates, with appeals to the king.
- **Punishments:** the usual. Murder and theft are the worst crimes.
- **Crime:** no organised crime, just a scattering of gangs.
- **Powder crime:** treated as a major financial crime: fines and jail time.
- **Breaking guest-right or custom:** dealt with harshly.

- **Upper and inner militia:** the upper force guards the above-ground lower
  city; the inner force guards the hidden city.

## 2. After the Burn

### 2.1 How the news arrived

- **When:** the MUD is set five months after the Burn, in early autumn.
- **How word came:** by ship.
- **What people believe:** that someone angered the gods. The talk of demons
  worries people.
- **Seen or felt locally:** nothing; it's too far away.
- **Season:** early autumn.

- **Autumn airship:** still due.

### 2.2 The missing mercenaries

- **How many went:** about 200.
- **Does the city know their fate:** yes.
- **The loss:** a lot of sorrow, but that is the nature of things.
- **Response:** the city is waiting.
- **Voslav and Kamenko (from the Besarzj campaign):** not in the MUD.

### 2.3 Physical effects

- **Trade:** weirdly, it has stayed the same.
- **Refugees:** none.
- **Prices:** nothing unusual.
- **Weather:** a normal autumn.

### 2.4 The main trouble now

- **Shape:** several smaller problems, with hints of a bigger one.
- **Visibility:** players can see them from day one.
- **Serpent-era remnants:** yes, out in the wider game world.
- **Demons:** not in the city.
- **Details:** wait until section 3 (Beyond the Walls).

### 2.5 Mood in the streets

- **Mood:** business as usual.
- **Rumours:** talk of agitation among the beastmen has people worried. The
  tribes speak of something strange out in the deep ice to the north.
- **Outsiders:** no change in attitude.
- **Winter preparation:** bringing in wood; culling the weaker sheep and
  chickens; ships taken care of; last shipments going out. A few of the
  nearer tribes may send their vulnerable members into the city for the
  winter.

## 3. Beyond the Walls

### 3.1 How far the map goes

- **Harbour:** on the Middle Sea.
- **The deep ice:** on land beyond the tundra, and beyond a northern sea.
- **First version covers:** only the parts of the lower city that matter to
  play (merchants, inns, trainers, quest givers and so on), some mine
  sections, the nearby tundra, and the beast wastes to the east. More gets
  added as we build.
- **Travel:** each region is built room by room. Regions are linked by
  journeys that describe the trip but have no encounters.

- **Lie of the land (user's words):** "to the west along the coast and then
  around the shoulders of the mountains and spreading north and east; the
  wastes go in the opposite direction." The first part is the tribe lands
  and tundra. The beast wastes start to the east and spread north and east.
- **Hidden city in the first version:** left out (apart from the mines).

### 3.2 The mines and the deep places

- **Mine sections in the first version:** older workings that tie into the
  beastmen story.
- **Access:** free; anyone can go in.
- **Dangers:** monsters.
- **Creatures:** critters near the surface; monsters get fewer but tougher
  the deeper you go.
- **Crafting:** none for now, so no player mining or crafting.

### 3.3 The coast and the sea

- **First version:** no sea areas.
- **Ship travel:** later.
- **Notable places along the shore:** yes, there are some (details later).

### 3.4 The tribes

- **Tundra in the first version:** both the western tribe lands and the near
  tundra around the city.
- **Number and nature of tribes:** left open; nothing definite.
- **Relations with the city:** good now, but there was tension and violence
  in the past.
- **Player contact:** yes; players can visit camps, trade and take quests.
- **Talk of the deep ice:** vague at first.

### 3.5 The beastmen

- **Appearance:** animal heads on human bodies, sometimes with extra
  features. Roughly human intelligence.
- **What warped them:** the dark, demon spirits from beyond.
- **Attitude:** all of them, always hostile.
- **Behind the agitation:** they are servants of darkness.
- **Link to the old mines:** they are trying to break into the city (through
  the old workings).
- **Demons outside the city:** yes, they appear out in the wider world.
- **Terrain of the beast wastes:** twisted forest, broken hills, frozen
  badlands and ruins.
- **Giant's Rampart:** far to the west and south. Not reachable at the start.
- **Who the beastmen serve:** demon lords and outsider gods.
- **Breaking in:** yes. They are working their way through some abandoned
  mines towards the city.

### 3.6 Wilderness and travel

- **Creatures:** wolves and bears for certain; tundra burrowers, enraged
  mastodons, blood-mad demon-cultist tribes, tundra spiders and so on.
  Bandits closer to town.
- **Weather and day/night:** described only at first. A weather and
  day/night cycle may be added later, after testing.
- **Landmarks:** various Serpent ruins, abandoned tribal camps, ancient
  battlefields and so on.

**Decided before build step 9, the wider world (25 November 2026).** Already
settled: the first version covers some old mine sections (tied to the
beastmen, who are working through abandoned mines towards the city;
critters near the surface, fewer and tougher monsters deeper), the near
tundra and the western tribe lands (camps, trade, quests), and the beast
wastes to the east (twisted forest, broken hills, frozen badlands,
ruins); regions are built room by room and linked by described journeys
with no encounters; creatures as in 3.6; quest givers Bogdan Mardelve
(the mines) and Kesh (the tribes) are approved in the cast; the level cap
is 40. Facts Claude found: the western road (step 8) covers levels 5 to
10; there is no gate in the east wall, so the way to the beast wastes
isn't settled; gear above level 1 had no prices yet. The user's picks (points marked
open here were settled region by region below):
- **Order and size of step 9:** "One region at a time": each region is
  drafted, approved, built, tested and committed before the next.
- **Level ranges:** "Spread to 40": near tundra 10-15, old mines 15-25
  (deeper is tougher), tribe lands 20-30, beast wastes 30-40.
- **How the described journeys work:** "A travel command": at a
  departure point, "travel <place>" shows a few lines describing the
  trip and you arrive; instant and free.
- **How players reach the beast wastes** (user's words): "any of those
  three, or they can take a ladder to the top of the east wall and be
  lowered down the other side, they'd have to call up to the guards to
  get a rope lowered back down for them to return though and the guards
  are kind of testy about it." (The three: a journey round by the
  tundra; through the old mines, the way the beastmen come; by sea.)
  Which of these to build: open, until the wastes are drafted.
- **Which region first:** "Near tundra, 10-15".
- **Where the mines are entered:** "From the lower city": an old adit in
  the lower city (e.g. off Gate Lane), guarded by the miners' guild,
  where Bogdan Mardelve stands.
- **Better gear:** "Gear step first": before the first region, gear
  tiers by level (shops, drops, rare and named items) with prices,
  simulated and shown to the user, then built.
- **Which quest givers and how many quests:** open here; settled in each
  region's picks below.
- **How much of the beastmen storyline goes in:** open here; the old
  mines took "The first chapter" (below).
- **Menhirs and campsites out in the regions** (user's words): "campsites
  and menhirs shouldn't be the same place, people and animals find the
  menhirs unnerving and stay clear of them." How many: "One menhir, one
  campsite" per region, in different rooms, some distance apart.
- **The tribes** (how many camps, trade, who lives there): open here;
  settled with the tribe lands (below).
- **Who writes the rooms, monsters, quests and gear:** "Claude drafts,
  you approve": a draft document per piece, with simulator results,
  before anything is built.
- **The gear step (before the near tundra).** Facts Claude found: the
  approved combat tuning assumes a weapon of your own item level (damage
  +1 low and +2 high per 5 item levels), an armour total that grows with
  level (warrior 4 + level; rogue and scout 4 + level/2; priest 4 +
  3/4 level; mage 1 + level/4), and gear adding +1 to your main stats and
  Health per 5 levels from level 10. Items can't carry stat bonuses yet.
  The user's picks (25 November 2026):
  - **Tiers** (user's words): "every 5 levels but it shouldn't be a
    guarantee, sometimes you just have bad luck and get stuck with old
    gear now and then."
  - **Sources** (user's words): "shop good, drop better: the better gear
    at the shop shouldn't be visible if you aren't of the level to use
    it." (Asked as: shops sell good quality of every tier; mastercrafted
    from drops and quests; rare and unique only from named monsters and
    story quests.)
  - **Stat bonuses:** "Add stat bonuses to gear": some items carry small
    bonuses (e.g. "+1 Strength"), mostly rings, amulets and better armour.
  - **Gear above your level:** "Not above your level": you can't wear or
    wield an item whose level is higher than yours.
  - **Bad luck:** "Shops run short": higher-tier shop items have a small
    daily stock (like the powder shop) and sell out; drops are random too.
  - **Prices:** "About an hour per tier": a tier's weapon plus armour set
    costs roughly an hour of hunting coins at that level; Claude drafts
    each price and shows the simulator's hours.
  - **Bonuses** (user's words): "at higher levels some weapons can get
    bonus or have effects (flaming, frost, electric, etc)". (Asked which
    slots carry stat bonuses; Claude's suggestion was jewellery and better
    armour, weapons plain.)
  - **What a weapon effect does** (user's words): "chance of a special
    plus extra damage, weakness. These sorts of weapons should be a bit
    rare." (Asked as: extra element damage each hit; some monsters weak
    to an element or resisting it; a small chance of a special: fire sets
    alight, frost slows, lightning stuns for a round.)
  - **Who gets bonuses and effects:** "By quality": good is plain;
    mastercrafted may carry a small stat bonus (jewellery and armour);
    rare and unique carry bigger bonuses, and weapons may carry an
    effect; effects only from item level 15 up.
  - **Go-ahead (25 November 2026):** "Yes, go ahead", to Claude's
    description of the gear step: half A (the level limit, shops hiding
    items above your level, stat bonuses, weapon effects with weaknesses
    and resistances, limited daily stock for higher tiers), with the
    effect numbers simulated and shown first; half B (the gear list, as a
    draft document for approval, with prices about an hour of hunting per
    tier, measured). Including Claude's four additions: characters keep
    what they already wear; gear bonuses can lift a stat above 25;
    existing level-1 items stay as they are (the level-5 mail shirt
    becomes level-locked); element weaknesses and resistances are monster
    flags in the area files.
  - **Effect numbers approved (25 November 2026):** "Approve these
    numbers": extra element damage 1 to (2 + item level / 10) per hit,
    ignoring armour (double against a weak foe, none against a resisting
    one); a special on 10% of hits (fire burns 3 rounds; frost chills,
    -20% to hit you, 3 rounds; lightning stuns, the foe loses its next
    attack). Measured in combat-numbers-draft.md, section 22.
  - **Found while drafting the gear list (25 November 2026;** combat
    draft, section 23): shop gear alone (good quality, so no stat
    bonuses) leaves characters far below the tuning: even fights won
    drop from about 90% to 47-75%. The tuning's assumed stat bonuses
    (+1 main stats and Health per 5 levels from level 10) are the
    biggest part of gear. Also: the tuning assumes different armour by
    class, but nothing stops anyone wearing any armour; and the existing
    mail shirt (level 5, 2 gold towers) is dearer than an hour-per-tier
    price would make a level 5 chest piece. The user's picks:
    - **Stat bonuses:** "Mastercrafted bonuses grow": every mastercrafted
      armour piece and jewellery item (from drops and quests) carries a
      bonus that grows with its tier: +1 at levels 10-15, +2 at 20-30, +3
      at 35-40.
    - **Armour by class:** "Limit by class": four armour weights; each
      class may wear its own weight and lighter (warriors and holy
      warriors heavy, priests medium, rogues and scouts light, mages
      cloth).
    - **Prices:** "An hour per main piece": a tier's weapon, and its
      chest piece, each cost about an hour of hunting; smaller pieces
      less; a full set is 2-3 hours. (This replaces "About an hour per
      tier" above.)
  - **Gear list approved (26 November 2026):** "Approve, even out
    drops", to `design/gear-draft.md` as drafted (8 tiers with their
    words; 4 armour weights limited by class; every weapon at every tier;
    prices; shops and stock; mastercrafted drops; Claude's 7 additions),
    with the drop chance scaled by tier so each tier gives about 12 drops
    (about 8% at tier 10 down to 2.7% at 40; tough monsters three times
    that) instead of a flat 5%.
  - **Shop lists (26 November 2026):** found while building that "list"
    ran to about 80 lines at level 20. The user's pick: "Your tier and
    one below": "list" shows level 1 items plus your own tier and the
    one below; "list all" shows everything you can use; buying works for
    anything in "list all".
- **The near tundra (levels 10-15), open before drafting (26 November
  2026).** Settled: levels 10-15; reached by "travel"; one menhir and one
  campsite, apart; creatures and landmarks as in 3.6; Claude drafts and
  the user approves. The user's picks:
  - **Journey:** "From the Old Watchtower": "travel tundra" there;
    "travel city" brings you back to the watchtower.
  - **Size:** "About 15 rooms".
  - **Quest givers:** "Urza Two-Rivers" and "Kesh".
  - **A named monster:** "Yes, one": at a landmark, much tougher, with a
    rare item; simulated so it's a fight for a group or a well-geared
    level 15.
  - **Kesh:** "A winter camp on the tundra": a tribal winter camp where
    families gather before going into the city; it can be the region's
    campsite.
  - **Quests:** "2 hunts + 1 story": two daily hunting jobs from Urza;
    one story from Kesh about the winter camp, aimed at about level 13,
    with more than one way through.
  - **Named monster:** "An enraged mastodon": a maddened bull mastodon on
    an old battlefield, level 15, named, with a rare item.
  - **Danger:** "A few single hunters": some monsters alone in their
    room attack on sight, never two together; one tough monster type;
    simulated first.
  - **Draft approved (26 November 2026):** "Approve, mastodon at 12",
    to `design/archive/near-tundra-draft.md`: 15 rooms, 9 monsters, Urza's two
    hunts (in the city), Kesh's story "The Stolen Post", and Claude's 6
    additions, with the named mastodon at level 12 rather than 15 (at 15
    no single character could win), back an hour after it dies.
- **The old mines (levels 15-25), open before drafting (26 November
  2026).** Settled: levels 15-25, deeper is tougher (critters near the
  surface, fewer and tougher monsters deeper); entered from an old adit
  in the lower city, guarded by the miners' guild, with Bogdan Mardelve
  there; tied to the beastmen working through abandoned mines towards
  the city; one menhir and one campsite, apart; Claude drafts, the user
  approves. Fact Claude found: rooms can be marked dark, and dwarves
  have "Darksight: see in dark rooms without a light", but nothing in
  the game uses darkness yet. The user's picks:
  - **Darkness:** "Yes, you need a light": in a dark room without a
    lantern or torch (or Darksight) you see only "It is pitch dark",
    can't read or examine, and fight at -20% to hit; lanterns from Ivas'
    Goods; torches burn out; simulated first.
  - **The beastmen:** "The first chapter": signs grow deeper down, and at
    the bottom you find their tunnel breaking into the old workings; a
    story quest to discover it and hold it, with a named beastman
    leader; bigger questions left for the beast wastes.
  - **Size:** "About 20 rooms, 3 depths": upper workings (15-18,
    critters), middle galleries (19-22), deep workings (23-25, beastmen),
    by shafts and stairs.
  - **Quest givers:** "Bogdan Mardelve" and "A blast engineer" (a new
    person from the blast engineers' guild: old charges, sealing
    tunnels).
  - **Where darkness applies:** "Everywhere, fog made dim": every dark
    room needs a light, but the grey zone's "In the Fog" becomes dim (new
    players have no lantern); Harg's and Kesh's stories then need a light
    to read, and their quest text will say so.
  - **Lights:** "Carry a lantern": a lantern lights the way while you
    carry it (no slot or hand) and never runs out; torches are cheap and
    burn out after 30 minutes of use; Ivas sells both.
  - **Named monster:** "One, at the breach": a named beastman war-leader
    where their tunnel breaks in, the end of the story quest, with a rare
    weapon (maybe with an effect, level 25); simulated.
  - **The adit:** "Up Gate Lane": at the top of Gate Lane, towards Gate
    Square and the great gates, guild-guarded.
  - **Quests:** "2 dailies + 2 stories": Bogdan's daily clearing job in
    the upper workings and the beastmen story (find the breach, hold it,
    the war-leader); the engineer's daily (recover old charges) and a
    story (a flooded or collapsing gallery); stories aimed at about
    levels 20 and 24.
  - **Danger:** "Like the tundra, harsher deep": up top nothing attacks
    on sight; in the galleries, single hunters; in the deep workings
    beastmen attack on sight, still one at a time; simulated first.
  - **Draft approved (26 November 2026):** "Approve, build it", to
    `design/archive/old-mines-draft.md` as drafted (darkness everywhere; 20 rooms
    in three depths; 11 monsters, the war-leader named at level 21;
    Bogdan's and Radka Icebreak's dailies and stories; Claude's 10
    additions), built in two halves: darkness and lights first, then the
    mines and quests.
- **The tribe lands (levels 20-30), open before drafting (26 November
  2026).** Settled: levels 20-30; the western tribe lands lie "to the west
  along the coast and then around the shoulders of the mountains and
  spreading north and east" (3.1); players can visit camps, trade and take
  quests (3.4); relations with the city are good now, after tension and
  violence in the past (3.4); talk of the deep ice is vague at first
  (3.4); creatures as in 3.6 (including blood-mad demon-cultist tribes);
  reached by "travel"; one menhir and one campsite, apart; Claude drafts,
  the user approves. Facts Claude found: Kesh is the approved quest giver
  for the tribes ("half-orc go-between for the tribes sending people to
  winter in the city") and already stands at the near tundra's Winter
  Camp; no tribe has been named; Orcish is the half-orcs' tribal tongue
  in the game; the near tundra's only journey is "travel city"; the old
  mines' named monster is at 21, so the tribe lands overlap the mines at
  20-25. The user's picks:
  - **Journey:** "From the near tundra": "travel tribes" at the Tundra's
    Edge (or another tundra room); "travel tundra" brings you back.
  - **The tribes:** "Three or more small camps": several small camps
    spread across the land, each a few tents. (Who lives there and
    whether any are named: open.)
  - **Trade:** "Barter for hides": tribal goods bought with hides, tusks
    and other drops instead of coins. (How barter works: open, for the
    draft.)
  - **Quest givers and quests:** "New people only, 2+2": Kesh stays at
    the Winter Camp; two new tribal quest givers, two dailies and two
    stories.
  - **Size:** "About 20 rooms": room for three or four small camps, the
    wild land between them, a menhir and a few landmarks.
  - **Danger:** "Safe camps, harsh wilds": nothing attacks in or beside
    the camps; out in the wild land, single hunters attack on sight,
    never two together; simulated first.
  - **A named monster:** "A blood-cult warlord": leader of a blood-mad
    demon-cultist tribe, at a defiled camp or ruin, around level 28-30
    (set by the simulator), with a rare item; ties to the cultists from
    the near tundra.
  - **The deep ice and the beastmen:** "Deep ice hints only": tribal
    elders and travellers mention the strange thing in the deep ice,
    vaguely; no quests about it yet; beastmen not here.
  Left open for the draft (and settled by the approved draft below): who
  lives in the camps and whether any are named; how barter works.
  - **Draft written (26 November 2026):** `design/archive/tribe-lands-draft.md`,
    measured with `node sim/tribe-lands.js`.
  - **Draft approved (26 November 2026):** "Approve, build it", to
    `design/archive/tribe-lands-draft.md` as drafted (20 rooms, 4 camps with no
    tribe named, 12 monsters, the warlord named at level 26, barter with
    Brannoc Many-Knots, Mirka's and Toruk's dailies and stories, and
    Claude's 11 additions), built in two halves: barter first, then the
    region.
  - **Telling players about travel and barter (26 November 2026).** The
    user asked whether travel is made clear to players. Facts Claude
    found: the room line only named the first journey ("Type travel
    city"); nothing in the world pointed to the tribe lands; help had one
    line on travel and nothing on barter. Claude offered: name every
    journey in the room hint; a line in the Tundra's Edge description;
    Kesh mentioning the tribe lands; a travel explainer in help; a barter
    line in help. The user's pick: "All of them".
  - **Talking to Brannoc (26 November 2026).** The user: "why
    can't you also talk to Brannoc? Have a conversation option and a
    trade option." Fact Claude found: shopkeepers aren't people in the
    game; a shop is a room with a "shop:" line, and only quest givers
    (and mentors) answer "talk". The same is true of every city
    shopkeeper (Ivas, Ondra Broznez, Zora Pell, Taras Icebreak, Milena
    Kos, the quartermaster). The user's picks:
    - **What "talk" does:** "A numbered menu": a greeting and a few
      numbered choices (things to ask about, and Trade, which shows the
      shop's list).
    - **Who:** "Every shopkeeper": Brannoc and the city shopkeepers (Ivas,
      Ondra Broznez, Zora Pell, Taras Icebreak, Milena Kos, the grey
      zone's quartermaster), the same system for all.
    - **What they talk about** (user's words): "deep ice tundra only, in
      town the delayed air ship, worry about ice in the bay, etc."
    - **"trade":** "Yes, "trade" = "list"": at any shop, "trade" shows
      what it sells, the same as "list".
    - **Draft written (26 November 2026):**
      `design/archive/shopkeeper-talk-draft.md` (7 shopkeepers, their menus and
      lines, Claude's 8 additions).
    - **The user's correction to the draft (26 November 2026):** "too much
      reliance on airship, not everything comes in on it, there is plenty
      of regular shipping, early ice/winter storms delays arrival of
      regular ships too." The lines were reworked: late ordinary ships,
      held up by early ice and winter storms; the airship only mentioned
      in passing.
    - **Draft approved (26 November 2026):** "Approve, build it", to
      `design/archive/shopkeeper-talk-draft.md` as reworked, with Claude's 8
      additions.
- **Still open, for the beast wastes' draft:** its quest givers and how
  many quests, how much more of the beastmen storyline, and which ways
  in get built.
- **The beast wastes (levels 30-40), open before drafting (28 November
  2026).** The user's words: "the beast men have strong humanoid bodies
  and the heads of animals. They are bloodthirsty, cunning, and can work
  together. They all speak abyssal and very broken common, as well as
  some low Tennic (the Imperial language). They fight with a mix of crude
  or stolen weapons and teeth and claws, they are carnivores, they
  generally collect into loose tribes based around the worship of the
  same demon lord or outsider god, their numbers are vast and only seem
  to really dwindle when they try to go to war with the Empire to the
  east. The western tribes hate the people of Iron Torvah. Shipwrecks
  dot the shore of the southern edge of the beastlands driven there by a
  quirk of the circular tides of the Middle Sea." Already settled:
  levels 30-40; east of the city, spreading north and east (3.1);
  twisted forest, broken hills, frozen badlands and ruins (3.5); always
  hostile (3.5); four possible ways in (above); one menhir and one
  campsite, apart. Facts Claude found: the game has only Common and the
  ancestry languages, so Abyssal and Tennic don't exist yet (6.3); the
  notes call the Empire "the northern Empire" (1.5); there are no sea
  areas or ship travel yet (3.3); the old mines' Beast Tunnel is a
  rubble dead end kept for this region; out in the tribe lands, monsters
  never attack two together. The user's picks:
  - **Ways in:** "East wall + Beast Tunnel": lowered down the east wall
    (call up to the guards to come back), and through the rubble at the
    end of the old mines' Beast Tunnel. Sea and the tundra route later.
  - **Working together:** "Small war bands": some rooms hold two or
    three beastmen who attack on sight together and help each other,
    others hold one; numbers set by the simulator, shown first.
  - **Story:** "The second chapter": follow the mines' breach to the
    western tribe that hates Iron Torvah, find out which demon lord it
    worships and what it's planning against the city, with a named
    leader at the end; the Empire war and the deep ice left for later.
  - **Size:** "About 25 rooms": the four terrains, the shipwreck shore
    on the south edge, a war camp, a menhir and a campsite.
  - **Languages:** "Flavor only for now": beastmen snarl and shout in
    Abyssal, broken Common and low Tennic in their room and fight lines;
    nobody can learn or speak them yet. How they sound (user's words):
    "Abyssal sounds kind of like the Black Speech from Tolkien if you
    are looking for a model, High and Low Tennic sound vaguely Asian
    (China or Korea for example)".
  - **The Empire:** "East" (the notes said "northern Empire" in 1.5;
    changed to "the Empire to the east"). Checked against the Middle
    Sea World Bible (28 November 2026): the August Empire is the eastern
    arm of the continent, Iron Torvah sits on the Crown with the
    beastmen clans to its east, and the Middle Sea lies south, so the
    beast wastes run between the city and the Empire with the sea along
    their south edge. The Bible also has Abyssal (also called Infernal)
    as the language of demons and devils, and High/Low Tennic as the
    Empire's language. The Bible's "Iron Torvah Speech" (user, 28
    November 2026): "Iron Torvah speech is kind of that pidgin tongue
    we've talked about, not its own language."
  - **Quest givers and quests:** "Two new people, 2+2": a wall-guard
    sergeant at the east wall and a shipwreck survivor on the shore; two
    dailies and two stories (one of them the second chapter).
  - **Shipwrecks:** "Salvage and a survivor": a few wreck rooms with
    things to search for coins and gear, beastmen picking over them, and
    a survivor hiding in one who gives quests.
  Left open for the draft: the named leader and the demon lord, the
  monsters and their numbers, where the menhir and campsite go.
  - **Draft written (28 November 2026):** `design/archive/beast-wastes-draft.md`,
    measured with `node sim/beast-wastes.js`. It found that mages win
    almost no fights here under today's rules (draft section 8).
  - **The user's picks on the draft (28 November 2026):** mages: "Fix
    mages first" (the weak-mage piece first, in the simulator, then
    re-measure the wastes); band pay: "One between them" (members show
    the room's danger color; the band together pays one room-level
    monster's experience and coins); the rest: "Approve, build later"
    (as drafted, with Claude's 12 additions, built in two halves after
    the mage decision).
  - **Built (28 November 2026):** after the mage fix, on the user's
    "start building the beast wastes". Half A: war bands, the east
    wall's rope, "search". Half B: the region, Dorn and Rusk, the four
    quests. Small changes while building are listed at the top of the
    draft. Step 9 is done.

## 4. The Player Character

### 4.1 Who you start as

- **Start:** the player picks their ancestry (race) first, then starts in a
  grey newbie zone for levels 1 to 5 to learn the game's systems. After that
  they go into the city.
- **Class:** chosen at level 5. Choices made in the newbie zone influence
  which classes are offered.
- **Reason for adventuring, and ties (family, clan, guild):** set after
  level 5.
- **Starting strength:** a nobody, barely formed.

**The newbie zone**
- A standard starter zone, nothing too weird. "Grey" is just a label.
- Class-shaping choices: how you solve problems (fight, sneak, talk, pray),
  which mentor you follow, and which items you pick up.
- **Leaving at level 5:** the player walks through a gate into a fog and
  comes out standing in a square with shops and trainers. There they make
  their background and class choices.
- **One way.** In the fog, the player is offered a do-over: reset to level 1
  with no gear and start the newbie zone again.

- **Arrival square:** yes, it's in the lower city. There are three city
  squares:
  - **West Square** (called East Square until 25 November 2026): near the
    west gate. Players arrive here.
  - **Sea Square:** by the docks.
  - **Gate Square:** outside the great gates of the hidden city.

### 4.2 Playable ancestries

- **Choices:** dwarf, human, half-orc, halfling, and the elf types (Dawn,
  Dusk, Sea, Wood). Sea elves are not playable at the start.
- **Differences between ancestries:** yes; details when we design the rules
  (section 5). The MUD will not use EZD6.
- **Ancestry limits on class:** none (see Ancestry design below).
- **Ancestry and newbie-zone choices:** they don't interact.

**Ancestry design (interview started 24 November 2026)**
- **Stat adjustments:** small and balanced. Each ancestry gets +2 spread over
  its strong stats and −2 over its weak ones, so totals stay equal.
- **Traits:** one or two small passive traits each.
- **Class limits:** none. Any ancestry can take any class; stats and traits
  make some pairs better than others.
- **Stat adjustment table:** Claude drafts it for all seven playable
  ancestries; the user edits it.
  - **Half-orc (user's rule):** +1 Strength, −1 Will, then the player puts
    +1 on any one other stat and −1 on a different one. The free +1 and −1
    can't go on the same stat, and can't go on Strength or Will.
  - The other six, Claude's draft approved by the user ("Use them as
    drafted"):

    | Ancestry | +1 | −1 |
    |---|---|---|
    | Dwarf | Health, Will | Dexterity, Intellect |
    | Human | any two (player picks) | any two other (player picks); no stat gets both |
    | Halfling | Dexterity, Will | Strength, Health |
    | Dawn elf | Intellect, Spirit | Strength, Health |
    | Dusk elf | Dexterity, Will | Strength, Health |
    | Wood elf | Dexterity, Health | Intellect, Spirit |
- **Traits (non-elves):**
  - **Dwarves:** Darksight: see in dark rooms (not just dim ones) without a
    light. Steady: +10% on Will rolls against being knocked down or stunned
    by big blows.
  - **Humans:** Quick learners: +10% experience from everything. Well
    travelled: start with one extra language of their choice.
  - **Half-orcs:** Fierce: +10% damage when below half Hits. Night eyes: see
    in dim rooms like elves.
  - **Halflings:** Small and unseen: +15% to hide and sneak anywhere. Lucky:
    once per fight, a hit that would drop you to 0 Hits misses instead.
- **Languages:** one each besides Common: Dwarvish (dwarves), Orcish, the
  tribal tongue (half-orcs), Halfling (halflings), and Elvish, shared by all
  elf types. Humans speak only Common, and get their extra language from
  Well travelled.
- **Patois:** flavour only. NPC speech uses some patois words, but it isn't
  a language you switch to; Dwarvish is the full tongue.
- **Elves:** from the user's "MiddleSea - World - Elves" doc (pasted 24
  November 2026). Lore only; the EZD6 rules in that doc are stripped out and
  not used.
  - **Elf traits in the MUD:** the two shared traits fold into one, "elf
    senses", plus each type's signature, so two traits in all. Elf senses:
    see in dim rooms that others find too dark to read, and +10% on Will
    rolls against fear and mind effects.
  - **Dusk elf drawback in the MUD:** some outdoor rooms are marked sunlit;
    there Dusk elves get −10% to hit and to spot things. Hats, hoods or
    tinted lenses could remove it.
  - **Sea elves:** not a playable sub-ancestry at the start.
  - **Dawn elf signature in the MUD:** a few cosmetic spells any Dawn elf
    can cast, even non-casters (a small light, a brief sound or smell
    illusion, nudging a small object), with no combat effect; plus +2 Power
    for Dawn elves who become casters.
  - **Dusk elf signature in the MUD:** +15% to hide and sneak in rooms
    marked dim or dark.
  - **Wood elf signature in the MUD:** +15% to hide and sneak in wilderness
    rooms, and a "track" command that shows which way monsters or players
    went. Foraging waits until there's a food system.
  - **All elves:** see well in dim light; resist mind-altering magic.
  - **Dawn elves:** city-lovers drawn to magic, at ease in crowds, markets,
    courts and libraries; follow fashion, gossip and arcane trends. Very
    pale with a faint rose or pearl glow in sunlight, blonde, bright blue or
    golden eyes, tall and fine-boned, fashionable dress, sometimes a small
    magic sigil. Signature: small, harmless magic tricks (moving small
    things slowly, brief illusions of sight, sound or smell).
  - **Dusk elves:** quiet, careful, at home in lamplight, dusk and cellars;
    drow-like look but not drow-like behaviour. Slate-grey to near-black
    skin, white or silver hair, large eyes (violet, amber, silver, pale
    red) that narrow and water in bright light, so they wear hoods, veils,
    tinted lenses and wide brims by day. Signature: good at hiding and
    moving unseen in dim light or darkness. Drawback: bright direct
    sunlight hurts their aim and their spotting; shade and overcast are
    fine.
  - **Wood elves:** lean, quiet wanderers of forest and wilds. Warm brown
    skin, often freckled, dark hair with feathers and cord, brown, hazel or
    green eyes, barefoot or soft boots, greens and browns, few ornaments.
    Signature: tracking, foraging and moving unseen in the wilds.
  - **Sea elves:** amphibious, of the coasts and the deep. Glossy pearly
    skin in sea-green, blue, silver-grey or teal, dark heavy hair, large
    dark eyes with an inner eyelid, webbed hands and feet, gill slits,
    low finned ears; graceful but clumsy running; keep their skin damp.
    Signature: breathe air and water, swim as fast as they run, good at
    swimming and diving.

### 4.3 The opening

- **First moment:** undecided; to workshop together. (Decided later; see
  "First moment" under "Opening and newbie zone" below.)
- **The newbie zone as a place:** a guided series of areas.
- **Who's there:** trainer types, practice dummies, a few very weak monsters.
- **Hand-holding:** a lot, though players will probably get through it
  quickly.

**Opening and newbie zone (interview continued 24 November 2026)**
- **What the grey zone is:** never explained. It's just where you start.
- **Unlocking classes:** a tally of approaches. Each task can be solved by
  fighting, sneaking, talking or praying (later: or studying); that tally plus your mentor and
  items decide which classes are offered (e.g. fight + pray opens holy
  warrior). (Items stopped counting on 27 November 2026; see 7.7.)
- **Classes offered at level 5:** at least two: your strongest fit plus at
  least one other, so there's always a real choice.
- **Mentors:** four, one per approach: a fighter, a sneak, a talker and a
  priest. (Since then a fifth approach was added; see below.)
- **First moment:** you wake on a cot in a plain grey hall. Someone says
  "Up you get, there's work." The first lesson is "look" and "stand".
- **A fifth approach: study** (reading, puzzles, magic), so mage doesn't
  hang on items. Five mentors, one per approach: fighter, sneak, talker,
  priest and scholar.
- **Class mapping:** warrior = fight; rogue = sneak + talk; scout = sneak +
  fight; priest = pray + talk; holy warrior = pray + fight; mage = study
  (plus any second approach).
- **Fast track:** accounts that already have a level 5+ character get a
  "fast start" option: a short version of the zone.
  - **What the fast start is:** a questionnaire. A few questions ("how
    would you handle this?") set your tally; you start at level 5 at the
    gate (now The Fog, the zone's last area).
- **Items:** a small nudge to the tally (a prayer book to pray, a lockpick
  to sneak), less than solving tasks. (Changed 27 November 2026: items no
  longer count; see 7.7.)
- **The five areas** (Claude's draft, approved "as drafted"):
  1. The Hall: wake up; look, stand, inventory, say.
  2. The Yard: meet the mentors; practice dummies, first fights.
  3. The Stores: gear, equipping, a shop, money.
  4. The Wilds: very weak monsters, resting, a campfire, a first death and
     menhir lesson.
  5. The Fog (renamed from "The Gate" by the user, 24 November 2026:
     "Rename to The Fog"): a final task solved by your chosen approach;
     then out through the fog, one way.
- **Mentors' names and character:** Claude drafted five (in cast-draft.md);
  the user approved them: "the mentors are fine".
- **Mentor choice:** meet all the mentors (each teaches a short lesson),
  then choose one to follow for the rest of the zone. Their tasks favour
  their approach.
- **Length (user's words):** "45 minutes but an option to move through it
  more quickly if they are getting the hang of things and want to move
  along. Good for people making 2nd+ characters."
- **On length, later (user's words):** "honestly if this whole starting
  thing takes more than 30 minutes I would be amazed." The target is now
  about 30 minutes (the user: "Yes, about 30"), replacing the 45 above.

**Decided before build step 7, part 1 (the zone and the tally; 24
November 2026, the user's picks)**
- **How many tasks feed the tally:** "About 8" (roughly two per area
  after the Hall).
- **Weights:** "Mentor 2, item 1/2": following a mentor counts like two
  tasks in their approach; each nudging item counts half a task.
  (Changed 27 November 2026: items no longer count; see 7.7.)
- **How a task shows its approaches:** "Commands, with hints": ordinary
  commands (kill, sneak, say, pray, read); room text and your mentor hint
  at what might work.
- (Characters made before the zone exists: already decided, see "Decided
  before build step 7" in 5.1.)
- **Experience for tasks:** "Yes, same as a fight": each task gives about
  what fighting through it would, whatever the approach, so every style
  reaches level 5 in about 30 minutes.
- **Dying in the zone:** "Gentler in the zone": you wake at the zone's
  menhir and learn how it works, but keep your gear and get no experience
  penalty.
- **Fast start:** "Later, after classes" (part 2 or after), not part 1.
- **Part 1 go-ahead (24 November 2026):** "yes" to the part 1
  description, including Claude's four additions: you must be level 5 to
  pass through the fog (otherwise your mentor sends you back to the
  Wilds); the mentor you follow is final and their hints appear in later
  areas; the tally is hidden and `score` shows only your mentor; until
  part 3, `sneak`, `pray` and `read` only work on zone tasks.

**Decided before the fast start (the last piece of build step 7; 25
November 2026).** Already settled above: it's a questionnaire for accounts
that already have a level 5+ character; a few "how would you handle this?"
questions set your tally; you start at level 5 in the Fog. The user's
picks:
- **Where it's offered:** "On the cot": when a new character wakes in
  the Grey Hall, a voice offers it; say no and you play the zone as normal.
- **How many questions:** "8, one per task": each question mirrors one
  zone task, so the tally works as in the zone.
- **Choosing a mentor:** "Yes, a last question": "Whose advice would you
  follow?" with the five mentors; it counts 2, as in the zone.
- **Exactly where you start:** "The Fog Gate": you still meet the
  gatekeeper and get the last lesson (the zone's final two tasks), and
  those two count in your tally.
- **How the questions and the two Fog tasks fit together:** "6 questions
  + 2 played": the questions cover the 6 tasks before the Fog; you play
  the gatekeeper and the last lesson for real, 8 in all as in the zone.
  (This replaces "8, one per task" above.)
- **Gear and money you start with:** "What a zone run gives": the starting
  kit plus what a typical player leaves the zone with; Claude lists it for
  the user's approval before building.
- **Level and stat raises:** "Yes, as assumed": you start at the very
  beginning of level 5 (400 experience) and get the usual level-5 raise,
  which waits until you spend it.
- **Go-ahead (25 November 2026):** "Yes, build it", to Claude's
  description: "fast start" offered on waking; 6 questions (Gorm, the
  practice sword, the chits, the grain, the wolf, the herder), five
  numbered answers each, then the mentor question; level 5 at 400
  experience with full pools; gear: the starting kit plus the practice
  sword, a leather cap and one healing draught, no extra money; start at
  the Fog Gate with your mentor. Including Claude's five additions:
  "fast start stop" cancels mid-way and nothing changes until the last
  answer; only offered to a fresh character (not after standing up or a
  task, never to older characters moved into the Hall); GMs can always
  take it; the tally-nudging items aren't handed out; the approaches come
  in a different (fixed) order in each question.

### 4.4 What players mostly do

- **Heart of the game:** fighting monsters.
- **Priorities:**
  - Core: fighting monsters, exploring, gear and loot.
  - Some: quests from NPCs.
  - Later: mercenary contracts, social and faction play, the beastmen and
    deep-ice storyline.
- **Eventually:** the plot, finding secrets and so on.
- **Quests:** a lot of both hand-written story quests and small repeatable
  tasks.
- **Main storyline:** unfolds as players explore, not a fixed step-by-step
  chain.
- **Solo play:** all the early content during testing will be solo.

### 4.5 Growth

- **Level cap:** 40 in the first version, eventually 100.
- **After level 40:** all classes will gain new skills, abilities and spells.
- **Pace:** the first five levels go quickly; after that it's the player's
  own pace.
- **Progress besides levels:** gear, skills, spells, titles, and reputation
  from quests. The rest later.
- **Trainers:** paid in coin. Training is one of the game's money sinks.
- **Gear sources:** monster drops, shops and quests. There will be rare and
  named items.

## 5. Classic MUD Rules

### 5.1 Stats

- **Attributes:** Strength, Dexterity, Health, Intellect, Spirit, Will.
- **Hits:** Strength + Health, plus 1 per level.
- **Power:** for arcane casters, Intellect + 1 per level; for divine casters,
  Spirit + 1 per level.
- **Starting stats:** point buy, with plus and minus adjustments for
  ancestry.
- **Stat growth:** from levels and gear.
- **Ancestry differences:** designed; see "Ancestry design" in 4.2.

- **Stat range:** 1–20 to start, going much higher later on.
- **Will:** resisting fear and mind effects, and staying on your feet after
  losing a huge number of Hits.
- **Stamina (non-casters):** Strength + Health + 1 per level. It regenerates
  at the same speed as Power; Hits regenerate more slowly. Different attacks
  cost different amounts of Stamina, and a few basic attacks cost none.
- **Hits per level:** stays at +1 per level; stats and gear do most of the
  work.
- **Raising stats:** players get chances to increase their stats as they
  level. Every 5 levels, players have the option to raise two stats by 1
  each.
- **Point buy:** every attribute starts at 5, with 30 points to spread, then
  ancestry adjustments.
- **Decided before build step 3 (24 November 2026):**
  - **Cap at creation:** no stat can end above 20 (or below 1) once
    ancestry is added.
  - **Pools at levels 1–4:** Hits and Stamina for everyone; casters swap
    Stamina for Power when they choose their class at level 5.
  - **Prompt line:** a short status line showing Hits, Power and Stamina
    after each reply (can be turned off), until the bars arrive in build
    step 10. (The bars came early, 26 November 2026; see 7.6.)
  - **GM cheats:** accounts marked as GM get commands to set Hits, Power
    and Stamina and to jump to a room, for testing. Players never see them.
- **Decided before build step 4 (24 November 2026):**
  - **Weapons before items exist:** a stand-in. Until step 5, everyone
    fights with a plain club (2–6 damage) and no armour; real weapons,
    shields, firearms and armour plug in at step 5.
  - **0 Hits before death exists:** a simple stand-in. You fall, wake in
    West Square with half your Hits, and see a note that proper death
    comes in step 6. No penalty.
  - **Experience per level:** Claude drafts a curve (levels 1–5 in about
    the 30-minute newbie zone, then slower) and the simulator estimates
    the time per level, for the user to approve.
  - **First monsters:** a hidden GM-only test area (a proving ground)
    reached with "gm goto", not linked to the city, plus "gm spawn".
- **Decided before build step 5 (24 November 2026):**
  - **Carry limit:** 10 items loose; bags add 4 to 12. (Claude's working
    assumption, as in the option chosen: worn gear and coins don't count.)
  - **Firearm slots:** pistol 2; arquebus and blunderbuss 4 each; shot and
    powder 1 slot per 10 shots.
  - **Selling:** a shop pays a quarter of an item's value; picky shops pay
    40% for things they like and 10%, or refuse, for things they don't.
    Reputation adjusts it later.
  - **Monster loot:** Claude drafts coins by level and item chances by
    kind (named monsters drop rare and unique gear) and simulates gold per
    hour, for the user to approve. Approved ("Approve it"): level to 3 x
    level copper bits, x0.5 weak, x2 tough, x5 named; animals carry none;
    items by each monster's loot chances. Table in combat-numbers-draft.md,
    section 16.
  - **Starting kit:** a shoddy club, worn clothes (no armour value), a
    small bag and 5 silver moons.
  - **Where items are defined:** in the area files ("item:" blocks, and
    "shop:" lines on rooms listing what each sells).
  - **Selling out:** the powder shop has a fixed stock that refills once
    a day; when it's gone, it's gone until then.
- **Decided before build step 6 (24 November 2026):**
  - **Left behind at death:** what you carry, coins included, stays on
    your corpse ("carried only"; coins count as carried). What you wear
    comes with you.
  - **Your corpse:** lasts until you collect it; only you can loot it.
  - **Restart for stuck gear:** a "recover" command moves your corpse to
    West Square, once an hour.
  - **Experience after dying:** halved for 30 minutes of real time.
  - **First menhir:** outside the West Gate.
  - **Hits on coming back:** a quarter.
  - **Paid healing and potions:** a Temple of Ilomadar off West Square
    where Sister Hester heals for a fee; Milena Kos sells healing
    draughts anyone can drink. Claude drafts prices for approval.
  - **Experience curve approved** ("Approve the curve"): experience to the
    next level = 10 x level x kills, with 2, 3, 4, 5 kills for levels 1–4
    (about 30 minutes of kills to level 5), then 5 + 2 x level. Table in
    combat-numbers-draft.md, section 15.
  - **Go-ahead for step 6 (24 November 2026):** "Go", in answer to the
    summary that included Claude's addition: if no menhir can be reached
    on foot from where you die (e.g. the GM proving ground), you return at
    the first menhir, outside the West Gate.
  - **Healing prices approved (24 November 2026, "Approve prices"):**
    Sister Hester heals for 1 copper bit per Hit restored; Milena Kos's
    healing draught heals 10 Hits at once, costs 2 silver moons and takes
    one carrying slot.
  - **Draughts in a fight (24 November 2026):** "Yes, costs the attack":
    you can drink one mid-fight, and your basic attack is skipped that
    round.
- **Decided before build step 7 (24 November 2026), user's words:**
  - **Stat raises:** "stat raises are automatic at level, PC chooses how
    to use them."
  - **Characters made before the newbie zone exists:** "parked and can't
    enter play until it does." Once the zone exists, they go "Through
    the zone" (the user's answer), starting in the Hall like a new
    character.
  - **Keeping what they have:** "Keep everything": those characters keep
    their level, experience and gear going through the zone.
  - **The way out (user's words):** "it's really 'the fog' newbies come
    out, once you go out through the fog you can't get back into the
    newbie zone. it's one way only." (Asked whether "the gate" meant the
    East Gate: it doesn't; the exit is the fog.)

### 5.2 Classes or skills

- **Starting classes:** mage, warrior, rogue, priest, scout, holy warrior.
  More later.
- **Newbie-zone choices:** they unlock classes.
- **Skills:** a fixed list per class, learned from trainers.
- **Multi-classing or changing class later:** neither is allowed.
- **Priests choosing a god:** "sort of". The god affects which spells are
  available and which weapons they can use (see 6.2).

**Decided before build step 7, part 2 (classes and trainers; 25 November
2026, the user's picks)**
- **Taking a class:** "At the trainer": after the fog you visit the
  trainer of one of your offered classes and "join"; until then you're
  classless.
- **Skills and spells per class:** "About 5 each": two or three at level
  5, then a new one every 10 levels or so, up to level 40.
- **Weapon skill:** "Grows by itself": half your level, up to 20, as the
  combat simulator assumes. Trainers sell moves and spells.
- **Holy warrior pools:** "Both, smaller Power": full Stamina for
  fighting moves, plus a small Spirit-based Power pool for a few prayers.
- **Gods to choose from:** "Three to start": Ilomadar, Krakatal and
  Praxas (tied to Sister Hester, Fire Master Harg and Mirko Dalan). The
  other gods come later.
- **What a god changes:** "One spell, plus weapons": most spells are
  shared; each god adds one signature spell and sets which weapons you
  may use.
- **Training prices:** "Claude drafts, you approve".
- **Priest self-healing:** "Yes, uses the round" (settles the open point
  in 5.3).

- **Two-weapon fighting:** "In part 2": one of the rogue, scout and
  warrior skills.
- **The skill and spell lists:** "Claude drafts, you approve", from the
  combat draft's examples, shown with the prices before anything is built.
- **Draft approved (25 November 2026):** "Approve the draft": the lists,
  the three gods' gifts and weapons, the trainers' places, joining (level-5
  skills free) and the training prices in `design/classes-draft.md`.
- **Skill fixes after simulating (25 November 2026):** "Yes, apply them",
  to the four fixes Claude found in the simulator (combat draft, section
  19):
  - Rogues' Evade and Dirty trick take your round, and are halved (+10%
    to your Defence; the target -10% to hit).
  - Scouts' Quick shot can be used once per fight.
  - Holy warriors add their Spirit bonus to Defence, as priests do.
  - Krakatal's Kindle doesn't use your round.

**Decided before build step 7, part 3 (stat raises and sneaking; 25
November 2026, the user's picks)**
- **Same stat twice:** "Two different stats": each raise is +1 to two
  different stats.
- **Highest a stat can go:** "25".
- **Saving raises:** "Save them; back-pay owed ones": raises wait until
  you spend them, and characters already at level 5 or more get the
  raises they're owed.
- **Who can hide:** "Rogues and scouts only": those with the Hide skill.
  The ancestry +15% bonuses apply to them.

- **Hide chance:** "Claude drafts, sim-tests": a Dexterity-based chance,
  checked in the simulator and shown to the user before building.
- **What breaks hiding:** attacking, speaking, and walking normally (all
  three picked). Not picked: others noticing you as they come in.
- **Attack-on-sight monsters:** "Yes, they don't see you": they leave a
  hidden player alone.
- **Sneaking:** "A roll each move": each "sneak <direction>" step rolls the
  same chance as hiding; fail and you're seen.
- **Part 3 go-ahead (25 November 2026):** "Yes, build part 3", including
  Claude's hide chance (40% + 3% per Dexterity point over 10 + your
  level, 5% to 95%, +15% with an ancestry bonus where it applies) and
  Claude's five additions: an opening strike starts in melee with a hand
  weapon and at close with a bow or gun; a failed "hide" can be tried
  again; other players don't see you while you're hidden; "start over"
  undoes spent stat raises; in the grey zone a plain "sneak" still
  solves tasks for everyone.

### 5.3 Combat

Interview started 24 November 2026.

- **Pace:** timed rounds, with a longer gap between rounds when the player is
  the only one in the fight.
- **Attacking:** your basic (free) attack happens every round by itself; you
  type commands for Stamina and Power moves, spells, fleeing and potions.
- **Who starts fights:** set per monster. Some attack on sight, most wait to
  be attacked.
- **Hitting:** roll to hit, then damage. The attacker's skill and Dexterity
  against the defender's defence decides hit or miss; then weapon and
  Strength decide damage, minus armour.
- **Round length:** 4 seconds in group fights, 6 seconds when fighting alone.
- **Will in a fight:** both. When one blow takes a large share of your Hits,
  you roll Will; fail and you're knocked down or stunned for a round. And at
  0 Hits, a Will roll lets you keep fighting a few more rounds before you
  fall.
  - **Big blow:** a single blow that takes a third or more of your maximum
    Hits makes you roll Will.
  - **At 0 Hits:** pass the Will roll and you stay up at 0 Hits; the next hit
    that lands drops you. Healing in time saves you.
- **Fleeing:** a "flee" command with a chance based on Dexterity; on success
  you run out a random exit. Some monsters may follow.
- **Several foes:** only a few can attack you at once (two or three); the rest
  wait. Exact number: three.
- **Regeneration in a fight:** Stamina only, slowly. Hits and Power don't come
  back mid-fight.
- **Shields (user's words):** "two handed and some ranged weapons (like bows
  or big blunderbusses preclude using a shield obviously".
  - **Who may use a shield:** anyone, with a one-handed weapon or an empty
    off hand. It may hinder spellcasting for mages.
- **Two weapons:** a trained skill. Some classes (rogue, scout, warrior) can
  learn it from trainers; it adds an off-hand attack each round.
- **Pistols:** one-handed. Arquebuses and big blunderbusses need both hands.
- **Rolls:** percent chance. Each attack works out a hit chance (say 5% to
  95%) from skill, Dexterity and defence, then rolls 1–100.
- **Fight messages:** words, with numbers optional. "You slash the wolf hard."
  A setting can add the numbers: "(12 damage)".
- **Setting the numbers (user's words):** "draft, then simulate. use up to 5
  agents to test, model = haiku for agents unless you suggest otherwise."
  Claude drafts the numbers for the user's approval; then a small test tool
  runs many seeded fights to check balance by measurement.
- **Draft numbers:** in `combat-numbers-draft.md` (Claude's proposal; not yet
  approved as a whole. Parts the user approved are marked there; the user
  paused tuning at level 40 — see its status note and section 14).
- **Mage Armour** (mage spell, the user's idea). The user asked to boost it by
  1 point (Claude read this as +1 armour reduction).
- **Divine Inspiration** (priest): lets priests briefly attack faster; lasts
  5 rounds.
- **Priest changes approved** ("Yes, both"): Blessing can be cast before a
  fight, and casting Divine Inspiration doesn't use the priest's round.
- **Fighting two even monsters at once:** dangerous; keep it that way (the
  user chose "Dangerous, keep it" over weaker "pack" monsters).
- **Priest Defence:** priests add their Spirit bonus to Defence (the user
  chose "Build + Spirit bonus"; the build part is how the test priest raises
  its stats: Spirit, Dexterity, Health).
- **Priests can self heal** (user's words: "priests can self heal").
  Whether self-healing uses the priest's round: yes ("Yes, uses the
  round", 25 November 2026; see 5.2).
- **No "gunner" class.** The user never approved one; it was Claude's label
  for a warrior test build carrying an arquebus, now renamed in the
  simulator.
- **Defence:** dodging and parrying come from Dexterity and weapon skill, plus
  a shield. Armour reduces damage instead of preventing hits.
- **Opening strike from hiding:** yes, for rogues and scouts. If a monster
  hasn't noticed you, your first attack does big extra damage and the fight
  starts at melee or close.
- **Warriors drawing attackers (taunting):** later, for groups; not in the
  first version.
- **Range (user's words):** "range bands - far-close-melee encounters start
  at far and can move one band per turn." The user asked Claude to point out
  any problems with this. Follow-up answers:
  - **Starting band:** depends on the situation. Usually far, but ambushes
    and monsters that attack on sight start at close or melee, and some
    rooms (tunnels) have no far.
  - **Kiting:** both fixes. A round spent moving away is a round you don't
    attack, and some monsters (wolves, beastmen) can move two bands a round.
  - **Melee weapon, target at far:** your automatic attack moves you one band
    towards your target each round until you're in melee, unless you tell it
    otherwise.
  - **Group fights:** each monster has its own distance to you.
  - **Spells:** each spell has a range. Most attack spells reach far; touch
    spells (some healing, some curses) need melee. Casting in melee is
    riskier.
  - **Fleeing:** easiest when nothing is in melee with you, hardest when
    several are.
- **Morale:** when a firearm shakes a creature's morale, it tries to run out
  of the room for a while, then may come back.
- **Experience from kills:** by level difference. Full experience for
  monsters near your level, more for tougher ones, little or none for grey
  (much weaker) ones.
- **Casting in melee:** longer spells take a round to cast; a hit during that
  round may spoil the spell (Will lowers the chance). The Power is still
  spent.
- **Loot:** a killed monster leaves a corpse; "loot corpse" takes its coins
  and items. The corpse rots after a few minutes.
- **Respawn:** each area refills on a reset timer every so many minutes;
  named and rare monsters take much longer.
- **Player-versus-player:** not for now. Players can't attack each other in
  the first version; decide later.
- **Firearm interruption:** any hit you take while reloading starts the reload
  again.
- **Critical hits:** yes, extra damage. A small chance, better with Dexterity
  and some skills.
- **Sizing up monsters:** both. Monster names are coloured by difficulty
  (grey, green, yellow, red), and a "consider" command gives a rough read.

### 5.4 Magic

- **Arcane magic:** accepted. No formal schools: a teacher with a couple of
  apprentices, like learning a trade.
- **Divine magic:** comes from extraplanar beings of all kinds.
- **Spell themes:** themed by the teacher's tradition, the god or being,
  and the element.
- **Learning spells:** from trainers and from scrolls or books.
- **Magic items:** wands, scrolls and potions appear as loot. Use is split:
  potions for anyone, wands and scrolls for casters only (the example the
  user said "split" to).

### 5.5 Items and money

- **Exchange rate:** 10 copper bits = 1 silver moon; 10 silver moons = 1 gold
  tower. (Confirmed.)
- **Equipment slots:** the classic World of Warcraft layout, including the
  ranged slot.
- **Carrying:** limited by number of items, with bags and containers.
- **Quality tiers:** shoddy, good, mastercrafted, rare, unique.
- **Firearms:** any player can use them, but they are slow and take up a lot
  of slots.
- **Selling:** depends on the shop and your reputation. Some shopkeepers are
  picky.
- **Dropped items (27 November 2026, user's words):** "dropped items
  should vanish after 20 minutes". Asked after Claude found that dropped
  items stayed until a restart. The user's picks: "No, only dropped ones
  (Recommended)" (items placed by the area files stay until someone takes
  them) and ""The <item> is gone." (Recommended)" as what the room sees.
  A restart still clears the floor.

### 5.6 Death and healing

- **Where you return:** at the closest mysterious stone menhir. Menhirs are
  scattered around the game world, except in some procedurally generated
  spaces (such as dungeons) and some other areas.
- **Procedurally generated spaces:** some places, like dungeons, are generated
  rather than hand-built. They are fresh each time you enter, with themes
  that suit the region, and final bosses and so on can rotate. Not in the
  first version; they come later.
  (Replaced for the three dungeons of 7.17: "Static dungeons are fine", 22
  December 2026.)
- **Gear:** stays where you fell; you have to run back for it. (Refined
  before build step 6, in 5.1: what you carry stays on your corpse; what
  you wear comes with you.)
- **Stuck or bugged corpses:** both a GM appeal process and an automatic
  "restart in the town square" option.
- **Penalty:** reduced experience earned for the next 30 minutes.
- **Healing:** Hits and Power regenerate over time, faster at designated
  campsites and inns.
- **"Closest" menhir:** the nearest one in distance.
- **Dying in a dungeon (no menhir):** you come back at the dungeon entrance,
  with your gear, and still get the experience penalty.
- **The 30 minutes:** real time, whether you are logged in or not.
- **Paid healing:** yes, from both temples and healers.
- **Bind at death:** you always go to the nearest menhir.
- **Bind rings:** a worn item that has to be found or bought. A separate
  feature, to discuss later.

### 5.7 Quests and contracts

- **Where quests come from:** people, and things such as scrolls or items
  that carry a description.
- **Kinds of quest:** all kinds except escort quests ("those suck").
- **Repeatable quests:** a handful to start, usually patrol-style with small
  rewards. They reset daily.
- **Rewards:** a mix.
- **Quest log:** a quest journal.
- **Mercenary contracts:** later.

**Decided before build step 8, quests (25 November 2026).** Already settled:
the points above; the design doc's step 8 is "quest givers, the journal,
daily patrols"; the approved quest givers are Captain Tyrus Vorta (daily
patrols around the lower city and the near tundra), Fire Master Harg,
Bogdan Mardelve (the mines), Petr Solny (Sea Square docks) and Kesh (the
tribes). A fact Claude found: outside the grey zone and the GM-only
proving ground there are no monsters yet, and the mines, tundra, Sea
Square and tribe lands weren't built yet (step 9). The user's picks:
- **Where step 8's quests take place:** "A small patrol area": step 8
  adds a few rooms just outside the city for Captain Vorta's patrols, with
  a handful of monsters; step 9 grows the world from there.
- **Which quest givers appear in step 8:** "Captain Tyrus Vorta" and "Fire
  Master Harg".
- **Whether quests can be solved in more than one way:** "Some quests,
  not all": story quests often have more than one way through; patrols
  are plain.
- **How many quests in the first batch:** "3 patrols + 1 story".
- **Rewards:** "Coins, XP, items; reputation later": patrols give small
  coins and experience; the story quest more, plus an item. Reputation
  waits for its own step.
- **When daily patrols reset:** "A day after you finish": 24 real hours
  after you last handed it in.
- **Quests from scrolls and described items:** "Later": step 8 sticks to
  quests from people.
- **How quests are taken and tracked:** "Talk, accept, journal": "talk
  <giver>" tells you what's on offer; "accept" takes it; "journal" lists
  your quests and the next step of each; "abandon <quest>" drops one; you
  hand in by talking to the giver again.
- **Who writes the quest text:** "Claude drafts, you approve".
- **What levels the patrol area is for:** "Levels 5 to 10": monsters
  level 4 to 9; Harg's story quest aimed at about level 8.
- **How big the patrol area is:** "About 10 rooms": the lower city's edge
  and the first stretch of tundra outside the city gate.
- **The gate (user's words, 25 November 2026):** "East gate should be West
  gate, that's my mistake and I should have caught it a long time ago,
  there is no gate to the east." The tundra lies west. How far it goes:
  "Move it west too": the West Gate goes on the west side of the square,
  with the menhir beyond it. East Square: "Rename it too", to "West
  Square".
- **Go-ahead (25 November 2026):** "Yes, go ahead", to Claude's
  description: first the West Gate and West Square fix (its own commit;
  Harbour Road and its streets move to the square's east side), then step
  8 half A (talk, accept, journal, abandon; the Temple of Krakatal off
  West Square with Harg; Vorta at the West Gate), then half B (about 10
  rooms beyond the menhir, three patrols, Harg's story), with the rooms,
  monsters, quest text and reward numbers shown for approval before half
  B is built. Including Claude's five additions: internal room names
  change too (old saves moved over); Vorta at the West Gate; an abandoned
  story quest restarts from the beginning and abandoning a patrol doesn't
  start its wait; new monsters use the existing level and kind rules,
  measured in the simulator first; "talk" works on quest givers anywhere.
- **Half B draft approved (25 November 2026):** "Approve, build it", to
  `design/archive/quests-draft.md` as drafted: the 11 rooms west of the menhir,
  the 7 monsters (all waiting to be attacked), Vorta's three patrols (100
  experience and 5, 6 and 7 silver moons), Harg's story "The Cold Altar"
  (500 experience, 3 gold towers, a mail shirt), and Claude's five
  additions listed there. Measured with `node sim/half-b.js`.
- **Shanties' name (25 November 2026):** the user questioned "Wall-Foot"
  and picked "The Wallside Shanties".
- **A master monster reference (25 November 2026):** the user asked for
  one, then asked about "a scheduled task for the MUD that goes and
  compares areas to the monster doc and corrects differences". Claude
  advised against a scheduled task (it uses credits every run and would
  edit files unattended) and suggested generating the document from the
  area files instead, with a check that fails when it's out of date. The
  user: "Yes, build it". `npm run monsters` writes `design/monsters.md`.
- **Where Fire Master Harg is found:** "A new small temple": a Temple of
  Krakatal (a forge-shrine) near West Square, one or two rooms.
- **Karl's daily, "Rats in the Cellar" (29 November 2026).** The user: "I
  want Karl to have a daily quest - rats in the basement are getting into
  the beets. we'll need 2 rooms 1 down from pig and shield next room north
  of it. room 1 will have 1 giant rat, 2nd room 2. quest asks foe 3 total
  with small exp and copper reward, quest won't be offered to pcs over
  level 5, rats won't give victory exp to pcs over level 5." Then, in the
  question box: "make level cap, etc 10, my mistake make challenges
  comperable", "25 bits, 50 exp (Recommended)", "Dim (Recommended)",
  "change level caps to 10"; "tougher rats because of level changes
  please"; "no pc under level 5 will encounter these rats"; "yes 7".
  - Rooms: the Inn Cellar (down from the Pig and Shield) and the Root
    Cellar (north of it), both dim. Rats: level 7, ordinary, animals (a
    fair fight for levels 5 to 9, an easy kill at 10).
  - The quest: kill 3, suggested level 8, not offered above level 10; 25
    bits and 50 experience; again 24 hours after handing it in.
  - No kill experience from the rats above level 10 (a new area-file line,
    `experience: up to level 10`, any monster can use).
  - Not picked by the user, Claude's recommendation: taken at level 10, it
    can still be finished after reaching 11.
  - Claude's wording for the rooms, the rat and Karl's lines, shown in the
    plan before the "yes 7".
- **Ice crabs under the docks (30 November 2026).** The user: "I'd like to
  add a few rooms along the harbor and a quest giver. With the changing of
  the seasons ice crabs have become a problem under the docks, getting
  into nets and a big one even attacking fishermen! The quest and area
  would be aimed at level 5-10 PCs, with ice crabs, and Big hungry ice
  crab as the boss at the end. the first room would be down from the
  harbor to Under the Docks, then east to Under the Warf, to by the Sewer
  Outlet - where the big hungry ice crab lives. 1 crab under the docks, 2
  under the wharfs." And: "The sewer outlet could eventually become the
  entrance, to a sewer dungeon under the city that could have up/down
  entrances into the city and maybe a secret one under the walls outside
  the city to the west. But we can get into all that later. Let's just do
  the crab section."
  - A fact Claude found: there is no harbour room yet. Harbour Road
    "slopes east and down towards the harbour", but its east exit is
    Net-Menders' Street. Sea Square ("by the docks") and Petr Solny
    (dockmaster at Sea Square, an approved quest giver) are in the notes
    but not built.
  - The user's answers (30 November 2026):
    - Harbour room: "A road(and room) called Dockside that could have
      warehouses (in the description), maybe a salty tavern (room) and
      half orc barkeep we could connect to and use later, the barkeep
      could even be our quest giver. We could call the tavern 'The Ice
      Devil's Horn'".
    - Quest giver: "is the dockmaster giving out other quests?" (Claude's
      answer: no; Petr Solny isn't built and has no quests yet.)
    - Quest shape: "Once, plus a daily".
    - The big hungry ice crab: "Tough, level 9 (Recommended)".
  - Then, in the question box: Dockside "North from Net-Menders' Street
    (Recommended)"; the Ice Devil's Horn "West (Recommended)" of
    Dockside; the quest givers "Barkeep story, Petr daily" (the half-orc
    barkeep gives the one-time story, Petr Solny, built now on Dockside,
    gives the daily).
  - Claude drafted the rooms, crabs, the barkeep, Petr, the quest text and
    rewards in `design/archive/ice-crabs-draft.md`, with simulator numbers
    (`sim/ice-crabs.js`): the tough level 9 crab is won by almost nobody
    below level 10.
  - The user's picks after the measurements (30 November 2026): the big
    crab "Ordinary, level 10 (Recommended)" (replaces "Tough, level 9");
    level limits "No limits"; rewards "As drafted (Recommended)"; of
    Claude's additions, "Daily only after the story", "Big crab attacks
    on sight" and "A Dockside line in help" (the fourth, "The Horn isn't
    a resting place", not ticked: the Horn gets no rest line, the
    default, so it heals at normal speed unless the user says otherwise).
  - Go-ahead: "Yes, build it" (30 November 2026). Built; see
    `design/built.md`.

## 6. Middle Sea mechanics

### 6.1 Gunpowder and firearms

- **Ammunition:** firearms use shot and powder. Both are expensive, and
  merchants can run out.
- **Speed:** a firearm fires once every other turn, and attacks can
  interrupt it.
- **Why use one:** big damage, range, and it can affect the morale of some
  creatures.
- **Dangers:** no misfires, no explosions, no weather effects.
- **Balance (user's words, during combat tuning):** "we're going to leave
  firearms alone, I'd like for them to be a trap for lazy uncreative
  players." Firearm numbers stay as drafted, even though a warrior relying on
  an arquebus wins only 24–28% of even fights from level 20.
- **Bombs and blasting:** not at the start.
- **Cannon:** scenery, except when part of a quest.

### 6.2 Prayer and the gods

- **Who can pray:** priests and holy warriors only.
- **Choosing a god:** the god affects which spells are available and which
  weapons the character can use.
- **Favour with a god:** maybe, but not at the start.
- **The Elinae cult:** background at the start.

### 6.3 Languages

- **Who speaks what:** everyone speaks Common, plus their ancestry's language
  if it has one.
- **Speaking:** players can switch which language they speak in. Other
  players who don't know that language see gibberish.
- **Languages in the game:** Common and the ancestry languages.
- **Learning:** you start with your languages and can learn more later.
- **Patois in NPC speech:** some is fine, but not too much.

### 6.4 Factions and standing

- The faction system comes later. Get the basics working first.


### 6.5 Anything else

- **Poison (29 November 2026), built** (`design/archive/poison-draft.md`).
  The user's idea: "various types - a ticking damage kind that does X
  amount of damage over X turns, a disabling kind that causes a
  reduction to hit or damage over x time, one that drains X stamina or
  power over x time. A cure poison could stop the effect either as a
  potion or a spell." After Claude's thoughts: "let's skip the draining
  poison then, poison can kill you, no stacking but timer restart is
  reasonable - draft it please". Decided: two kinds (ticking and
  disabling), no draining kind; poison can kill; a new dose restarts
  the timer instead of stacking. Picked: "Existing spiders
  (Recommended)" (tundra spider and web-mother venom, frost-web spider
  and frost spider numbing, measured first); "'heal' cures, for a fee
  (Recommended)" (1 silver moon on top of the Hits); the antidote "1
  silver moon (Recommended)"; numbing lowers "To hit (Recommended)".
  The cure spell (Cleanse): "Priests and holy warriors" and "Level
  15, 3 Power (Recommended)" (priests at 15, holy warriors at 25;
  instant, on yourself or another player, ends both kinds). Claude's
  additions: picked "Green poison messages" and "Same rules for all";
  "One of each at once" not picked, so one poison at a time (a new
  dose of either kind replaces it and restarts the timer). Picked "Yes,
  measure it (Recommended)" for half A (`sim/poison.js`, results in the
  draft: the draft's 20%, 2 a round, 5 rounds takes the level-8
  spiders from 86% won to 69%; the gentlest options cost about 5
  points). Venom picked: "Mild (Recommended)" (10% of landed bites, 1
  Hit a round, 5 rounds; 81% won). Then "Yes, build half A
  (Recommended)". Building it, Claude found healing draughts are sold
  at Milena Kos's apothecary, not Ivas' Goods; the user picked "The
  apothecary (Recommended)" for the antidote. Half A built. Then "let's
  do half B". Measured (`sim/poison-numbing.js`, in the draft): every
  numbing option costs 1 to 3 points against one frost spider; it only
  touches weapon blows (spells don't roll to hit). Picked: numbing "Like
  chill" (10% of landed bites, −20% to hit for 3 rounds, as frost's
  chill on monsters); Cleanse "You or someone here (Recommended)" ("cast
  cleanse", "cast cleanse me" or "cast cleanse <player here>"; instant,
  uses your action in a fight, also out of one); "Build first, back up
  later". Half B built, so poison is done.
- **Burning (29 November 2026), built** (`design/archive/burning-draft.md`).
  The user asked "do we have burning damage rules in place?" (Claude:
  only players burning monsters, with fire weapons and Kindle; "weak to
  fire" doesn't count for Kindle or Firebolt). Then: "make kindle and
  firebolt count weakness, let's have a damage over time ticking damage
  from flame attacks from monsters be ready to go and have a burning
  condition. draft it please." Measured with `sim/burning.js` (in the
  draft). Picked: weakness "Double, like weapons (Recommended)";
  burning "10% of hits, 3 rounds (Recommended)" (1 to 2 + level/10 a
  round); putting it out "A 'roll' command (Recommended)" (always works;
  uses your action in a fight; plus the temple's "heal" and "gm heal").
  Asked whether "resists fire" counts for Kindle and Firebolt, the user
  answered: "maybe another spell called Frost Dart or Frost Barb?"
  Offered again, the user picked "Yes, plus a frost spell" (resists
  fire counts for Kindle and Firebolt, so they do nothing to the hound
  of the Hunger), "Frost Dart", and "Firebolt in frost, level 5
  (Recommended)" (3-8 frost plus Intellect, takes the round, reaches
  far, 4 Power, learned at 5; frost weakness and resistance count for
  it the same way). Flame attacks now: "None, plus a GM test one
  (Recommended)" (a fire imp in the proving ground). Then: burning "Yes,
  like venom (Recommended)" (it can kill); Frost grip "Yes, damage only
  (Recommended)" (its damage follows the frost rules, its hold still
  works); "Yes, build half A (Recommended)" (half A: Kindle, Firebolt
  and Frost grip counting weakness and resistance, plus Frost Dart;
  half B: burning, "roll", the fire imp). Asked the color for burning,
  the user answered: "Orange? Do we have orange?" (not yet; offered
  again before half B). Half A built. Then "let's do B and add
  orange": half B built, with burning's messages in a new orange color.
  Claude's choices, listed for the user: the temple's "heal" puts out
  burning for nothing (no fee was set); the fire imp resists fire and is
  weak to frost.
  The user's message when it catches: "You're on fire! Maybe rolling
  will help!"
- **Paralysis, slow and haste (29 November 2026), built**
  (`design/archive/conditions-draft.md`). The user asked "do we have paralysis
  rules?" (Claude: no; the nearest are being knocked down, lost turns,
  stunned monsters, Frost grip and numbing, all one round or less).
  Then: "I think paralysis would freeze you (no move/caast/flee) for X
  rounds, conditional of being cured, we could also have a slow effect
  that causes you to attack every other turn and at a minus also could
  be cured or X number of turns. oh and also a speed effect, attack or
  cast twice a turn for X number of turns." After Claude's thoughts:
  "Yes, draft all three". Measured with `sim/conditions.js` (in the
  draft). Picked: paralysis "10%, 2 rounds (Recommended)" (10% of
  landed blows, 2 rounds, a Will roll resists it, 3 safe rounds after);
  slow "5 rounds, no minus" (every other round); monsters "GM test ones
  only (Recommended)"; haste from "Both, call it Haste not speed." (a
  potion and a spell). Then: the spell "Mages at 30 (Recommended)" (8
  Power, yourself or a player here); "3 rounds (Recommended)"; the
  potion "10 moons, apothecary (Recommended)"; ticked "Cures
  (Recommended)", "Haste cancels slow (Recommended)" and "Build in
  halves (Recommended)"; "Players can't freeze monsters" not ticked,
  then asked again: "Monsters only". Half A (monsters paralysing and
  slowing players, two GM test monsters) built and committed.
  Then the player side: "so here's my thoughts about this stuff for
  players - only scouts and rogues get poisons, they are sold via a
  vendor by the trainer, they'd need to have the Use Poison skill to use
  them, Mages would have haste and slow spells slow first haste late,
  priests would get Paralyze (Hold Monster, Hold Person, ,etc)". After
  Claude's thoughts: "Yes, draft it" (`design/archive/player-conditions-draft.md`,
  measured with `sim/player-conditions.js`; haste folds into it).
  Picked: "Venom, 50% of hits (Recommended)"; saves "By level
  (Recommended)"; spells "As recommended (Recommended)" (Slow at 15,
  Hold Person 15, Hold Monster 35, holy warriors Hold Person 25); Haste
  "30, new price", "900 bits (Recommended)"; Use Poison "Rogues 15,
  scouts 25 (Recommended)"; doses "One fight, 2 moons (Recommended)";
  build "Three pieces (Recommended)". Then "Yes, build it": the first
  piece built (Claude's choices: Vesna's stall is a back cellar west of
  Lida Sokol's; "app" stays appeal, "appl" is apply). Then "build
  slow/haste piece please": Slow, Haste and the swiftness draught built
  (Claude's choices: Haste's second turn recasts a damage spell or Mend,
  anything else is a normal attack; a Slowed monster loses its first
  round, as slowed players do). Then "build the hold piece": the holds
  built (Claude's choices: "cast hold <foe>" uses Hold Monster on a
  non-person if you know it; a refused hold, too far or the wrong kind,
  costs nothing).
- **The Fallen Coast (3 December 2026), open.** The user: "Okay, we're
  going to do another region. It's going to be to the west of the
  opening region outside of the city gates. It'll be connected to the
  furthest open area, non-enclosed, in that region with a path that
  goes to the southwest. There'll be an area there that'll be a cliff
  face with a path down. This area is going to be called the Fallen
  Coast. It's going to be a series of an above area and a lower area of
  4 rooms each, so 8 rooms total for this specific region. They're
  going to run east to west, parallel to each other. The lower region
  is going to be rocks, boulders, scree, the ocean. It's going to be
  very bleak. Then about on room 2 or 3, there's going to be a path
  that'll lead up to the upper area, which is going to be the top of
  the cliffs, and it'll be windswept, scrub, a few bushes, very open to
  the sky, and it'll parallel the lower again, 4 rooms. It'll end in
  the last room, or we'll have on the upper level a door leading to a
  broken lighthouse. That lighthouse will have 3 above ground levels
  and a lower level. From that topmost room, it'll be enter, exit, and
  then inside the lighthouse, it'll be up, up, up, down, down, down, and
  then to the lower area, up, down through a trap door. I want to do
  something different, though, with populating the mobs in the area.
  But first, I want to build the zone itself. It's going to be for
  levels roughly 10 through 18-ish, but we're going to handle it
  differently. I want to try maybe setting up a random monster
  generation thing for this area to start working on that piece of our
  puzzle. So let's just generate the area first, and we'll go from
  there."
  - Claude's draft: `design/archive/fallen-coast-draft.md` (rooms only).
  - Facts Claude found: "enter" and "exit" aren't exit words yet (the
    game knows the eight compass directions, up and down).
  - The user's picks (3 December 2026): the path leaves from "Serpent
    Stones (Recommended)"; the lighthouse "3: ground, middle, lamp
    (Recommended)" (plus the cellar); "New 'in' and 'out' exits
    (Recommended)" ("enter"/"in" and "exit"/"out"/"leave"); the cliff
    face "A ninth room (Recommended)".
  - Go-ahead to the draft and Claude's additions (the climb at the
    Boulder Strand, the two dead ends, the room wording, a line on the
    Serpent Stones): "Yes, build it" (3 December 2026). Built; see
    `design/built.md`.
  - **Next:** the monsters, by random generation (the user's idea; not
    designed yet).
  - **Wandering monsters on the shore (3 December 2026), open.** The
    user: "so the wandering monster thing will follow the same monster
    rules everywhere else, numbers, aggression, etc. except there will
    be a percentage chance for one or more monsters to enter a room when
    the players are there, they would stay a maximum of 15 minutes and
    then leave, leaving the room empty. (they would effectively vanish)
    rooms will stay empty unless a PC passes through, which will
    generate a chance for a creature, or if they just stay there it will
    generate a chance for a creature. The wandering monster table will
    only apply to the lower, rocky part of the fallen coast. The
    creatures will be scaled ones (basically H.P. Lovecraft's deep ones)
    who fight with either bite and claw or bone and leather weapons.
    They will range in level from 10-18 and drop treasure and exp. The
    upper part of the coast will have a patrolling mob and we'll get to
    that later."
    - This starts the "wandering monsters" idea on the playtest list
      (27 November 2026).
    - The user's picks (3 December 2026): "25% on entry, then every 2
      min (Recommended)"; "Usually 1, sometimes 2, rarely 3
      (Recommended)" (60/30/10%); "Near the players', kept within 10-18
      (Recommended)"; aggression "A mix, by kind (Recommended)" (clawed
      kinds attack on sight, armed kinds wait).
    - Facts Claude found: every monster already drops coins by its level
      (none for animals), may drop a mastercrafted item of its tier, and
      gives experience; a monster's level is fixed in its area file now.
    - Then picked (3 December 2026): "4: two clawed, two armed
      (Recommended)"; at 15 minutes in a fight "It fights on, leaves
      after (Recommended)"; when the room empties "They stay out their
      15 minutes (Recommended)"; treasure "Usual coins and gear, plus a
      trophy (Recommended)".
    - Claude's draft: `design/archive/scaled-ones-draft.md`. Of Claude's
      additions the user ticked all four (3 December 2026): "Groups a
      level lower each", "No rolls while they're there", "Invisible GMs
      roll nothing", "Mixed groups, names, lines, trophies". Then "Yes,
      measure first (Recommended)".
    - The user: "Measure here". Measured 3 December 2026 (draft section
      5, `sim/scaled-ones.js`): singles about even; two or three
      attacking at once far too hard (nobody over 35% against three).
      The user picked "At most one clawed per group (Recommended)": a
      group has at most one that attacks on sight, the rest are armed
      ones that wait; the -1 level per extra monster stays. Re-measured
      (draft section 5, back to back with no rest): pairs a level below
      median 74-93%, threes two below 36-84%; mages 0-17% on pairs.
      Then "Yes, build it as drafted (Recommended)" (3 December 2026).
      Approved, to be built. **Built 3 December 2026** (`design/built.md`,
      "The Fallen Coast's monsters"; committed 3 December 2026).
    - Held for later (the user): the patrolling monster on the cliff top.
      (Later: designed below, "Patrols on the cliff top".)
  - **Patrols on the cliff top (3 December 2026), open.** The user: "ok
    for the top level, I'd like to have two different mobs patrolling. 1
    would be a group of scaled ones scouting and keeping an eye out and
    the other would be an oversized skua type sea roc kind of bird that
    would swoop down, they'd go back and forth in the rooms along the top
    in opposite directions going from room to room every 15 minutes, if
    killed the bird would spawn at the west most room and the scouts at
    the east most."
    - Facts Claude found: nothing moves between rooms yet (new code);
      areas refill every 10 minutes; war bands (fight together, come back
      together) already exist from the Beast Wastes.
    - The user's picks (3 December 2026): scouts "3, a war band
      (Recommended)" (attack on sight, fight together); levels "Scouts 14,
      bird 17 tough (Recommended)"; the bird "Swoops: attacks on sight
      (Recommended)" (may follow you when you flee); coming back "Usual
      10-minute refill (Recommended)", at their starting rooms.
    - Then: at 15 minutes in a fight "Finishes the fight first
      (Recommended)"; when they meet "They ignore each other
      (Recommended)"; "Yes, always walking (Recommended)" when nobody is
      up there; "Yes, measure first (Recommended)".
    - Claude's draft: `design/archive/cliff-patrols-draft.md`. Measured 3
      December 2026 (draft section 5): three scouts at 14 and a tough 17
      roc beat almost everyone. The user then picked scouts "8 each
      (Recommended)" and the roc "Tough, level 15 (Recommended)" (to be
      measured), and ticked all four of Claude's additions: "Stays on the
      cliff top", "Restart and hidden players", "GM list and help line",
      "Names, lines, trophies".
    - Measured the roc at tough 14, 15 and 16 (draft section 5): at 15
      a level 16 player wins 59% (middle), level 18 77%. Asked whether
      to build in a fresh chat together with the shore wanderers; the
      user: "Yes, fresh chat" (3 December 2026). Approved, to be built.
    - **Built 3 December 2026** with the shore wanderers (`design/built.md`,
      "The Fallen Coast's monsters"; committed 3 December 2026). Claude's choices
      in the build, for the user to change: the scouts' war band counts
      as level 14 (danger color, coins, experience); the GM's "room list"
      is a Patrols box on the GM screen; the roc stays out of any indoor
      room when chasing; off its path, it "heads back the way it came".
  - **The lighthouse adventures (4 December 2026), open.** The user:
    "The door to the lighthouse can only be passed through by a PC that
    is level 16 or higher, other's get a message "The door is barricaded
    from the inside". There is a chance for one of four different
    adventures in the tower, each will be locked for 15 minutes at which
    time the whole lighthouse will reset to base. 1. The lighthouse is
    over run, the insides have been ransancked. It is full of scaled
    one, the top floor has a higher level scaled one expedition boss the
    basement will have a scaled one ritualist and his guard. Boss and
    ritualist will drop better loot. 2. The lighthouse is full of tribal
    blood cultists. The top floor has the hetman (higher level) the
    basement is a sacrificial room with a a person to be rescued from a
    twisted priest (higher level) the rescuded victim could become an
    escort mission back to town. 3. The door to the light house is
    barricaded but can be broken down with force. Inside the lighthouse
    is full of undead. Zombie lighthouse keeper up top, some sort of
    scary scene in the basement. 4. is filled with evils oceanic slimes.
    Oozing and gross, this might need some discussion"
    - Facts Claude found: the lighthouse is 4 rooms (ground, middle, lamp
      room, cellar); the Headland's text says the door "hangs open";
      areas refill every 10 minutes; nothing in the game is undead or an
      ooze yet; nothing follows a player (no escorts) yet.
    - The user's picks (4 December 2026): the lock "Claimed by a group"
      (the first player's group owns it for 15 minutes; others are told
      it's barricaded); at the 15 minutes "Fights finish first" (then
      everyone is pushed out); "Base = empty (Recommended)" (every entry
      rolls one of the four, 25% each); "No top limit (Recommended)".
    - Facts Claude found after: players can't form groups yet ("follow"
      is only for choosing a mentor in the grey zone).
    - Then picked (4 December 2026): the group for now "Whoever is in the
      room (Recommended)" (everyone 16+ on the Headland when the door
      opens gets in); adventure 3 "Second door check (Recommended)" (16+
      players are told the wood is rotten and "bash door" with a
      Strength roll, which wakes the undead); "Keep 4 rooms
      (Recommended)"; the door "Shut, with clues (Recommended)" (looking
      at the door hints at what's inside).
    - Then picked (4 December 2026): levels "Bosses named" (named-monster
      strength; the 1-hour named wait dropped here, since the tower
      resets; floor levels not picked); boss loot "Both" (a sure
      mastercrafted item, plus a chance at a unique item); the rescue
      "Escort to town (Recommended)" (follows you to the West Gate, can
      be attacked, the quest fails if they die); the victim "Rolled each
      time (Recommended)" (3-4 people, Claude to draft).
    - Then picked (4 December 2026): farming "Rare uniques only" (no
      cooldown; a low chance, about 5%); the escort fails on "Victim
      killed (Recommended)", "You die (Recommended)", "You log out
      (Recommended)" (they wait 10 minutes, then give up), no time
      limit; undead "Hold doesn't work (Recommended)", "Holy hurts more"
      (to be measured), "Fear" (the keeper's wail can make a player flee
      a round); the slimes, in the user's words: "acid eats gear AND
      split" (hits can mark worn gear "slime-pitted", only the look,
      cleaned by a smith for a fee, with fire weakness; and big slimes
      split in two when badly hurt).
    - Then picked (4 December 2026): floor monsters "18-20" (guards'
      level not picked); the cultists "A cast-out cult (Recommended)"
      (exiles from the tundra tribes, hated by the barter camps); the
      undead cellar "Drowned crew (Recommended)" (the wreck's crew led by
      the drowned captain as the named boss; the keeper lit false lights);
      building order "Lock + 1 first (Recommended)" (piece 1: the door,
      claim, reset and adventure 1; then 3, 2 and 4, each with its own
      draft, measuring and yes).
    - Still open: the guards' level; the unique items (to draft); the
      victims (to draft); the slimes' details; fear and holy numbers (to
      measure).
    - The user: "Yes, draft it" (4 December 2026), for piece 1. Claude's
      draft: `design/archive/lighthouse-draft.md` (the door, claim, reset and
      adventure 1; additions in its section 7, measuring plan in
      section 8). Not approved yet.
    - The user: "Yes, measure" (4 December 2026). Measured (draft
      section 8): far too hard (nothing winnable at 16; the cellar under
      5% at 22; a full clear 16-24 minutes even at 25). The user then
      picked: "Lower the monsters (Recommended)" (door stays 16; floors
      16-18, 2 a floor, leader named 17, to re-measure); the cellar
      "Guard first (Recommended)" (the ritualist joins once the guard is
      down; slow kept); time "30 minutes (Recommended)" (replaces the
      15 minutes for the claim and reset).
    - Re-measured (draft section 8, `--v2`): floors fit the door (16 a
      real risk, 18 mostly won); leader named 17 about 4 in 10 at 20;
      the cellar still hard (ritualist 16 is 19-26% for melee at 20);
      30 minutes is enough.
    - The user's picks (4 December 2026): the leader "Named 17
      (Recommended)"; the cellar "Guard 16, ritualist 17 (Recommended)";
      "Approve, re-measure first (Recommended)" (the draft and Claude's
      additions in section 7 approved, with 30 minutes and the warning
      at 28; re-measure the cellar, show the numbers, then build piece 1
      in a fresh chat).
    - Re-measured (draft section 8, `--v3`): only a few points better
      than guard 18; at 20 melee 15-23%, priests 30-39%; the ritualist
      straight after the guard is the hard part. Shown to the user; the
      user picked "Ritualist named 16 (Recommended)" (guard 16 stays; to
      measure, then build).
    - Measured (`--v4`): at 20 the cellar is priests 42-50%, the others
      24-34%, scouts 7%, mages 0; at 22 the others 44-50%. Approved and
      measured; **to be built in a fresh chat** from
      `design/archive/lighthouse-draft.md`.
    - The user (4 December 2026): "Let's build the lighthouse, piece 1
      ... Build it in two halves and show me between them." Half A built
      (the door, the claim, the clock, warning and reset, adventure 1's
      rooms and monsters; `server/lighthouse.js`,
      `test/lighthouse.test.js`), not committed. Claude's small calls in
      half A, to confirm: sneaking can't force the door (it says to type
      "enter"); fleeing can't go in through it unless you're on the
      claim; someone who logs in inside with no claim of theirs wakes on
      the Headland.
    - Open for half B (asked 4 December 2026): can the ritualist be
      attacked while the guard stands (the guard "between you and the
      ritualist")? The bosses' "trophy" (always one, which?) and the
      guard's (a 50% bone fetish, or that on top of the floor 30%)? The
      Headland's own text says the door "is shut" even while it "hangs
      crooked on one hinge" (look door): change it while an adventure
      runs?
    - The user: "Yes, build half B" (4 December 2026), to the question
      "build half B with these recommendations and keep the three small
      calls from half A?": the ritualist can't be attacked while the
      guard stands ("The guard stands between you and the ritualist.");
      the leader always drops a scaled hide, the ritualist always a bone
      fetish, the guard a 50% bone fetish as its only trophy; the
      Headland's text says the door "hangs crooked on one hinge" while an
      adventure runs; the three small calls kept.
  - **Adventure 3, the undead (4 December 2026), open.** The user: "Let's
    start the lighthouse adventure 3 (the undead)... work through the open
    points with me first (multiple choice is fine), then write the draft
    with simulator measurements and show it to me before building
    anything."
    - Already decided (above): a second door check ("bash door", a
      Strength roll, which wakes the undead); the zombie keeper up top;
      the drowned crew and the drowned captain (named) in the cellar, the
      keeper lit false lights; Hold doesn't work; holy hurts more (to
      measure); fear (the keeper's wail can make a player flee a round);
      bosses named, sure mastercrafted, 5% unique.
    - Facts Claude found: "bash" is already Shield bash's word (warriors
      at 5, holy warriors at 15); there is no fear in the game yet (only
      the elves' "+10% on Will rolls against fear" and Will's help line);
      nothing is undead yet; "holy" isn't a damage kind (priests' Smite
      and gifts, and their +2 weapon damage, are plain damage); fleeing
      moves you out of the room at random, and a failed try loses your
      next round.
    - Round 1, the user's picks (4 December 2026): the door "bash/break
      door, retry (Recommended)" (both words work, "bash" means the door
      only with "door" and a door here; a failed try "The planks groan but
      hold.", try again after a few seconds, no harm; about 40% + Strength
      bonus x5%); waking "Ground floor waits at the door (Recommended)"
      (when the door falls the ground floor's undead are up and facing
      you, one attacks at once as on the shore; the rest as placed); fear
      "Cower, lose a round (Recommended)" (every few rounds the keeper
      wails; a failed Will roll loses your next attack); holy "Priest/holy
      warrior spells (Recommended)" (Smite and the gods' damage, Kindle's
      fire, count; weapon blows don't; the size measured after).
    - Round 2, the user's picks (4 December 2026): floors "Same as piece 1
      (Recommended)" (2 a floor, 16-18, at most one attacks on sight; a
      drowned sailor and a bloated corpse attack on sight, a drowned
      deckhand with a boathook and a skeletal marine with a rusted
      cutlass wait); the cellar "Crewman 16, then captain 16
      (Recommended)" (the captain named, joins once the crewman is down,
      can't be attacked past it); the keeper "Named 16 and 17
      (Recommended)" (measure both, then pick); venom "Doesn't work,
      measured (Recommended)".
    - Claude's draft: `design/archive/lighthouse-undead-draft.md` (additions in
      its section 7), measured (section 8, `sim/lighthouse-undead.js`;
      `sim/fight-skills.js` got the options `holy` and `fear`, off
      unless asked for, fingerprints unchanged). Found: the wail costs
      about 15 points on the keeper; keeper named 16 wailing is about the
      leader at 17; holy as picked only reaches Krakatal (Kindle) below
      25, and Smite from 25. Not approved.
    - The user's picks (4 December 2026): the keeper "Named 16
      (Recommended)"; the wail "Every 3rd round (Recommended)"; holy
      "x1.5, as picked (Recommended)"; "Approve, build in a fresh chat
      (Recommended)" (the draft and Claude's 11 additions in its section
      7 approved; build in two halves in a new chat). **Approved, to be
      built.**
    - The user: "let's just start building here, there's still room" (4
      December 2026). Half A built, not committed: the area (rooms,
      monsters, items; the door's "rotten:" and "unbroken:" lines), the
      rotten door ("bash door" / "break door"), the undead rules (no
      Hold, no venom, Smite and Kindle x1.5); `test/lighthouse-undead.test.js`.
      Claude's small calls in half A, to confirm: GMs also have to break
      the door; "bas door" (the short form) is still Shield bash, only
      "bash door" and "break door" in full break it; a rotten door nobody
      breaks still holds the claim for its 30 minutes; the one who tries
      first is seen by the room ("Ana puts a shoulder to the door, but it
      won't give."); a venom coat goes back on the blade at the first blow
      on an undead foe, so it is off for the rest of that fight.
    - **Adventure 2, the cast-outs (23 December 2026).** The user: "Commit then work on the
      next area draft". Claude's draft: `design/archive/lighthouse-cultists-draft.md`. The user's
      picks: the priest "Alone (Recommended)"; the captives "Names change (Recommended)";
      the walk "60 Hits (Recommended)"; the reward "Every time (Recommended)". Then: "Build
      it". Built the same day; Claude's small calls are in the draft's section 9.
    - **Adventure 4, the slimes (23 December 2026).** The user: "Draft the slimes". Claude's
      draft: `design/archive/lighthouse-slimes-draft.md`. The user's picks: the bosses "They know
      (Recommended)"; fire on the bosses "Stops splitting (Recommended)"; the Glut "Twice,
      up to four (Recommended)"; the acid "10%, 2 moons (Recommended)". Then: "Build it".
      Built the same day; Claude's small calls are in the draft's section 9.
    - The user: "Yes, build half B" (4 December 2026). Half B built, not
      committed: the keeper's wail (`wails: every 3 rounds`), the crew
      folding (`dies:`), "look logbook" (`detail:`), the help line (also
      "help undead", "help wail", "help fear"). Claude's small calls in
      half B, to confirm: the wail is counted in each player's own fight
      rounds (two players fighting him each hear it on their own 3rd
      rounds); the cellar's text still shows the silent crew after the
      captain falls. Checked in the browser by Claude (the door, the
      break, the logbook, the wail, the crewman and captain).
    - Found in the browser check (piece 1, not changed): a player's
      corpse left inside the tower stays there after a server restart
      (a restart ends the claim, but only the reset moves corpses out),
      so it can only be reached by claiming the tower again. Open.

## 7. Running it

**Rule: tell the user before starting to build anything.**

### 7.1 Where it runs

- **For now:** on the user's Windows PC, played in the browser.
- **Later:** two browser front ends, one for players and one for the GM. It
  will eventually run on an Ubuntu machine.
- **Reaching it from outside:** probably hosted at home with port forwarding.
- **Always on:** it can keep running when nobody is logged in.
- **Timers:** clock-based. The game records real times and checks them
  against the clock, so resets and penalties work even if the server was off.
- **Backups:** to a folder on Google Drive, "Iron Torvah MUD backups"
  (it exists now; the backup routine is in the handoff).
- **GitHub (4 December 2026):** the user: "go ahead and set it up and
  triple check that there is nothing personal or private in any of it".
  A scan of all 102 commits found only the PC's name and two Google
  Drive folder ids (in the handoff, now and in older versions). The
  user's picks: "Rewrite history (Recommended)", the name
  "middlesea-mud", "Public". The folder id stays in Claude's memory
  only. Claude's addition while rewriting: the commits' old author
  email (on Apple's mail domain, maybe a real person's) became the
  GitHub account's private noreply address, also set for this
  repository's future commits; the name stays "MiddleSea MUD".
- **The README (4 December 2026):** the user: "can you make a README
  talking about in general terms what the mission and goals of this
  project are and post it there? Feel free to ask me questions." Open:
  who it's for; whether it says the game is built with Claude; the
  world's rights (all rights reserved or a license); whether it says
  how to run the game.
  - The user's picks (4 December 2026): "Curious visitors
    (Recommended)"; "Yes, briefly (Recommended)" (one short paragraph
    on building it with Claude); "All rights reserved (Recommended)"
    (no license file); "A short section (Recommended)" on running it.
  - The user asked "can people download and play the game?"; Claude
    pointed out the rights line didn't fit the "Running it yourself"
    section. The user picked "Allow personal play": downloading and
    running it for personal, non-commercial play is allowed; everything
    else stays all rights reserved.
- **Other PCs at home (26 November 2026):** the user asked "can I connect
  to the MUD from another PC on this LAN?" Claude explained it listened
  on this PC only and offered a start option for the home network
  (normal start stays local-only; the user allows it through Windows
  Firewall, private networks only; plain http, so passwords aren't
  encrypted on the network; anyone on the network can make an account;
  not the same as reaching it from outside). The user: "Yes, add it".

### 7.2 Web front end and telnet

- **Player screen:** a small map, health and power, exits on hotkeys, and
  maybe a tab for a character management screen.
- **GM screen:** watch players, edit rooms, spawn monsters and items, answer
  appeals, broadcast messages, plus tools to add new areas on the fly in an
  emergency.
- **Telnet:** later.
- **Phones:** maybe later, not at the start.
- **The map (step 10), 28 November 2026.** The user picked "Step 10: the
  map". Rooms have only exits (north, east, south, west, up, down), no
  map positions. The user's picks:
  - Which rooms: "Rooms you've been to".
  - Where: "Box and a map command".
  - Markings: "You are here", "Up and down exits", "People and shops"
    (not "Monster danger").
  - Darkness: "Rooms you lit stay".
  Draft: design/archive/map-draft.md. Picks on its open questions: "Only your
  floor", "About 7x5 around you", clicking a room "Nothing for now",
  existing characters "Just their current room". Then "Yes, build it":
  built the same day (server/map.js; the draft lists small differences).
- **The GM screen (step 10), 28 November 2026.** The user picked "Step 10:
  the GM screen". The user's picks:
  - Where: "I like it's own page, have it be able to pop out." (Its own
    page, which can open in a window of its own.)
  - First version: "Watch and broadcast", "Spawn, give, move",
    "Appeals" and "Edit rooms" (all four).
  - What players see of GM actions: "Seen as the world" (what happens,
    never a GM's name).
  Then: "maybe we have a separate room editing piece and we can get back
  to that, maybe a whole room and area module. go ahead and work on the
  rest of the gm stuff though." So editing rooms moves to a later piece of
  its own (rooms and areas); this GM screen is the other three. Draft:
  design/archive/gm-screen-draft.md. Picks on it: broadcast "A voice of the
  world", spawned monsters "Stays until killed", appeal answers
  "Unsigned". Then "Yes, build it": built the same day (server/gm.js,
  /gm; the draft lists small differences).

- **Gear list under the map, 28 November 2026.** The user: "on the player
  facing piece, under the map could we have a little listing of equipped
  gear for the player? Starting head on top down to feet, abbreviations
  or clickable would be fine. What are your thoughts, too busy, not
  enough room there?" Claude: room on a desktop screen if it's compact.
  The user's picks: "Only what you wear", "Armor, then rings, then
  weapons", clicking "Examine it". Built the same day (`gearList` in
  server/inventory.js, `showGear` in public/client.js; hover shows the
  full name and armor or damage; "help gear" mentions it).

- **Rooms and areas (editing from the GM screen), 28 November 2026.** The
  user picked "Rooms and areas", then "carry on with rooms and areas".
  The user's picks:
  - Edit what: "Name, text, exits, settings" (name, description, exits,
    and light, terrain, rest, menhir, sign, search; shops, trainers,
    healers, ropes and journeys stay in the files for now).
  - New things: "New rooms" (not new areas, monsters or items yet).
  - Exits: "Yes, with a tick box" (the way back added too, ticked by
    default).
  - Saving: "Check, back up, then save".
  Draft: design/archive/rooms-areas-draft.md. Picks on it: players see "A hint"
  ("The world shifts subtly around you."); room picker "Area first, then
  room". Then "Yes, build it": built the same day (server/room-editor.js,
  the Rooms section of /gm; the draft lists small differences).

### 7.3 Building and editing

- **Who writes:** a mix; the user and Claude work on it together.
- **How:** both plain text files (one per area) and the GM screen's tools,
  sharing the same files underneath.
- **Live changes:** edits show up in the running game straight away.
- **Description length:** depends on the area.

### 7.4 Saving and testing

- **Saving:** autosave.
- **Accounts:** one login per person, up to 10 characters.
- **Automatic tests:** run only for the section being changed, not the whole
  MUD. Before testing, give the user a clear description of what is being
  done. (Later, 27 November 2026, the user's pick "Run all tests; add a
  note": the whole set takes about 2 seconds, so all tests run every
  time.)
- **Test characters:** two. One has GM cheats turned on; the other plays by
  the rules, to find limits and bugs.

### 7.5 Help for players

**Open before the player help (26 November 2026).** The user asked
whether there is a player-facing help document or system. Facts Claude
found: the only help is the in-game "help" command, one flat list of
about 35 command lines (server/game.js, HELP), plus hints where they're
needed (the cot, shop rooms, travel lines, quest offers) and the grey
zone's mentors; "help <topic>" doesn't exist (it prints the whole list);
ideas such as classes and gods, stats and raises, death and menhirs,
darkness, gear levels and quality, money, regions and barter are never
explained; there is no page or document outside the game, and the web
page has no help link; a few lines are out of date (drink names only the
healing draught). The handoff says the grey zone itself is never
explained. The user said to start ("Yes, start"). The user's picks:
- **What form:** "Both, from one text": in-game "help <topic>" pages and
  a readable player guide, both built from the same source file so they
  never drift apart.
- **Where the guide lives:** "Served by the game": a page at /guide on
  the game's own web server, with a link on the login page.
- **How much it reveals:** "Rules + where to go": commands and rules
  (classes, gods, stats, death, darkness, gear, money, barter), plus the
  regions, their levels and how to reach them; no quest or monster
  details; the grey zone stays unexplained.
- **Voice:** "Plain, a little flavour": plain English friends can follow,
  with a few Iron Torvah touches where they fit.
- **Which topics, and who writes them:** "Yes, draft it", to Claude's
  offer of a draft for approval (`design/archive/player-help-draft.md`: the topic
  list, each topic's text, how one file feeds both, Claude's additions
  listed separately).
- **Draft written (26 November 2026):** `design/archive/player-help-draft.md`
  (15 topics, how one file feeds both, Claude's 8 additions).
- **Draft approved (26 November 2026):** "Approve, build it", to
  `design/archive/player-help-draft.md` as drafted, with Claude's 8 additions.
- **The user's addition (26 November 2026, asked in a side session and
  passed on):** "Yes, add ?": "?" is a shortcut for "help" from any
  prompt ("?" = help, "? barter" = help barter), mentioned in the help
  text and topic 1, and covered by the help tests.
- **Where the guide link sits (26 November 2026):** the user: "Player's
  Guide should be under all the login in stuff on the front page not
  above it". Moved to the bottom of the page: under the login form, and
  under the command box while playing.

### 7.6 The game screen (status bar and buttons)

The user asked (26 November 2026): "do we want to at least have a
rudimentary player facing html front end to look at or is that too much
do you thing, honest options please." Claude gave three options: leave
it for now (Claude's recommendation), small additions to the game
screen, or a full panel client (Claude advised against it for now). The
user said "Describe option 2", then "Yes, ask me".

Option 2 as Claude described it (approved below): a status bar above
the command box (name, level, Hits/Stamina/Power, xp toward the next
level, bits, room name); a button per exit; a few quick buttons that
type a command; and, as Claude's addition, up/down arrow command
history. Typing still works for everything; no rules change; the status
data goes to the browser only, so telnet later is unaffected.

The user's picks (26 November 2026, in the question box):
- **The text status line:** "Drop it (Recommended)": the bar replaces it
  on the web page; "prompt on" still brings it back, and telnet keeps it.
- **How the pools look:** "Bars and numbers (Recommended)": a thin
  coloured bar for each, with the numbers beside it.
- **Quick buttons:** "Look", "Inventory and Equipment", "Help" (Score
  and Quests not picked).
- **Up/down command history:** "Yes (Recommended)".
- **Approved (26 November 2026):** "Yes, build it", to the plan as
  summed up with these picks.
- **Built (26 November 2026).** One change found in the browser check
  (Claude's, not asked about): the bar shows money the way "inventory"
  writes it ("5 silver moons"), not as a number of bits.

### 7.7 Fixes from the user's walk-around (26 and 27 November 2026)

The user played the start zone and reported, in their words:
- "in ancestry selection human is the only one that says common the
  others just list thier ancestral-should be common, (ancestral
  language)". Fixed: "Languages: Common, Dwarvish." and so on.
- Start zone: Bora "watching your guard" bad phrasing; quartermaster
  "tired enough to be talked round" makes no sense; "what is a crate
  thief"; "what is all this kit business none of this makes sense";
  "gatekeeper encounter could be clarified". Claude rewrote these
  (Bora "keeping an eye on you"; "persuaded"; "a chit thief", the thief
  who stole the chits; the quartermaster's task is about a leather cap;
  the gatekeeper's hint lists every way through and says "There's no
  wrong answer").
- "when you attack it should say what weapon, spell,skill,etc you are
  using". Now "with your knotted club", "with your fists", "Your
  Firebolt strikes", and moves named in brackets.
- "why do none of the creatures have descriptions when you look at
  them", and "when it involves a mob consider look examine should all
  produce the same result": all three show the description, then how
  tough it is.
- "weapons don't show as equipped in inventory": the inventory now
  shows what's in your hands and what you wear.
- Selling in the start zone: "maybe just have vendor say "I'm not
  buying anything today"". The quartermaster does ("buys: nothing", a
  new shop line).
- "when in last fog room pc should have a thought like "you should find
  a trainer and choose a path for good. a sign in the city outside of
  fog should indicate direction of trainers." Both added; "read sign" in
  West Square (a new "sign:" room line).
- "trainer dobran isn't responding", then "there is nothing anywhere
  that explains how you are supposed to interact with trainers, why
  would burt get scout or holy warrior he never snuck or prayed".
  Cause: the class offer added up both approaches of scout (sneak +
  fight) and holy warrior (pray + fight), so the half points from
  picking up the lockpick and the prayer item put both above warrior.
  The user answered Claude's questions with that message, so Claude's
  recommended choices were used (easy to change):
  - **Two-approach classes score the average of their two approaches.**
    Measured: an all-fight player who picks up every item now gets
    warrior + scout (was scout + holy warrior); Burt gets warrior +
    scout; all-sneak, all-talk and all-pray players get the same offers
    as before. Claude's addition, found in the tests: averages tie more
    often, so a tie now goes to the class containing your strongest
    single approach (a Nix player with sneak 3, fight 2, talk 1 is
    offered scout and rogue, not scout and warrior), then to the list
    order. A study and fight tie offers both warrior and mage, as
    before, but names warrior first.
  - **Characters with no class yet have their offer worked out again**
    when they log in, with a line saying so.
  - **Trainers answer "talk"**: they say whether you'd make one of
    their class and how to join, or which two classes you could take
    and where those trainers are. Looking at a trainer's room says the
    same. "help classes" ("help trainers") explains the two classes and
    "talk" then "join".
- Then the user: "pcs will always pick up items with an eye for resale,
  that might be a bad metric". Claude measured ten kinds of player: with
  averaging, counting items changed no one's offer. The user picked
  "Stop counting them (Recommended)": start-zone items no longer count
  toward classes (they were half a point each; see "Items" in section
  4.3). They are still recorded, and only tasks and your mentor decide
  your classes.
- "npcs need to have descriptions that can be looked at". The user
  picked "Draft file first (Recommended)", gave notes on five drafts
  (Oska, Teodor, Harg, Bogdan, Ondra; recorded in the draft file), said
  "pronoun selections are fine", then "approved". The descriptions and
  how they work are in `design/archive/npc-descriptions-draft.md`: "look",
  "look at" and "examine" <name> show them for the 28 NPCs (5 mentors,
  11 quest people, 7 shopkeepers, 6 trainers; Urza is both), and the
  area checker makes sure every NPC has one.
- Colors, approved with the same draft. The user: "should NPC names be
  in a color like blue to make them stand out?", then "sky blue is good,
  maybe also white for interactable items and gray for dead mobs", and
  in the question box "Bold bright white (Recommended)" and "Anything
  you can use (Recommended)": NPC names sky blue (not inside room
  descriptions or place names like "Ivas' Goods"); items you can carry,
  buy or pick up, and the words for things you can read where they
  stand, bold bright white; dead monsters gray.
- Seen in the browser check: bold white items looked like the white of
  "fair fight" monsters, and a readable spot colored every word "read"
  takes ("slate", "board", "names"). The user: "what color changes and
  multiword item fixes do you suggest", then picked "Even monsters plain
  (Recommended)" (an even-match monster shows in plain text; the other
  danger colors stay) and "One phrase each (Recommended)" (each readable
  spot has a "shows" phrase, such as "slate board" or "notice on the
  gatepost", colored at its first mention; "read" still takes all the
  old words; the area checker makes sure the phrase is in the hint).
- "help needs a using skills and spells section I assume it gets added
  to the player guide too" (it does: one text). Claude drafted the topic
  (design/archive/player-help-draft.md, section 5). Then the user: "can we use 3
  letter abbreviations of skills and spells like hea rat or cas mag
  self", and "yes please" to Claude's plan with the help topic: "cas"
  for "cast"; a move you know by the first three letters or more of its
  word ("hea rat"), except letters that could start "stand", "start" or
  "quit" (so "stance" and "quickshot" need more letters; "hea" is Heavy
  blow, and "heal" is typed in full); the word self, me or myself as a
  target for spells and moves that work on you (others say they can't be
  aimed at yourself). "help skills" (also spells, cast, moves, learn)
  explains it all, with the short forms; "Classes and gods" points to it.
- The user is American: game text and notes are to move from British to
  American spelling. The user: "please, but just note it for now".

- "att and kil (target) not working" (27 November 2026): only "kill",
  "attack" and "k" were known. The user picked "Any command, 3+ letters
  (Recommended)": every command works by its first three letters or more
  when only one command starts that way; moves you know are matched
  first ("hea" is still Heavy blow); when two commands share the start
  ("loo": look or loot; "tra": trade or travel) the game asks for a few
  more letters; quit, start over, abandon, join, raise and sell need the
  whole word.
- **Critical hits and misses, open (27 November 2026).** The user asked
  "do we have a critical hit and miss system?" Facts Claude found:
  players only get critical hits (5% plus 1% per 2 Dexterity over 10,
  more for rogues with daggers, off-hand blows and Precise strike; 1.5x
  damage); monsters never crit; every attack has at least a 5% chance to
  miss, but a miss does nothing more; spells never miss (they can only
  be spoiled by a hit while casting). The user's words: "a crit miss
  should cause a missed next turn and a very small chance for a dropped
  weapon or a spell misfire (spell power spent but no spell effect).
  monsters should get crit hit/miss with weapon drops/spell misfires/or
  slight self injury (for monsters that use tooth/claw/etc)". Not yet
  decided (open): how often a critical miss happens; how spells (which
  never miss) can misfire; what happens to a dropped weapon; how strong
  monster critical hits are; how much self-injury; which monsters use
  weapons. Measured in the simulator before a draft. The user's picks
  (27 November 2026, in the question box):
  - **How often:** "5% of misses (Recommended)": a critical miss loses
    your next turn.
  - **Spells:** "Misfire only, no lost turn": a small chance per cast that
    the spell misfires (Power spent, no effect).
  - **A dropped weapon:** "Pick it up, costs a turn (Recommended)": it
    falls at your feet; fists until you "get" it, which uses your turn in
    a fight; 1 in 10 critical misses.
  - **Monster critical hits:** "Weaker: 3%, 1.5x".
  Left open for the draft: the misfire chance; monster critical misses,
  weapon drops and self-injury amounts; which monsters use weapons.
  - **Draft approved (27 November 2026):** "Approve, build it
    (Recommended)", to `design/archive/critical-misses-draft.md` as drafted (2%
    misfires; monster critical misses with weapon drops, self-injury of
    1 to 3 Hits, or just the lost attack for spirits; Claude's monster
    list and five additions). Measured with `node sim/crit-miss.js`.
- **Gear for new characters, open (27 November 2026).** After a close
  fight between Burt and the footpads, the user: "heavy blow isn't
  great", picked "Too weak for the cost", asked to "run burt vs a footpad
  using heavy blow every attack in a simulation", then: "if we keep early
  skills and spells the same we need to look at gearing options for
  starting characters or it will be a blood bath." Facts Claude found
  (`sim/start-gear.js`, simulator only): leaving the zone with a plain
  weapon and armour 2, even fights at levels 5 to 7 are won 64-87% at
  level 5 down to 29-59% at level 7 for most classes (rogues 31% down to
  6%; scouts 100% down to 88%); a cheap shop kit (leather and a buckler,
  about 7 moons) helps a little; the tuned gear (level-5 weapon and
  armour) meets the goals, but costs about 8 and a half towers and new
  characters have about 5 moons. The user's pick: "Trainer gives a class
  kit (Recommended)": when you join a class, the trainer hands you a
  plain level-5 weapon and armour (and a shield where the class uses
  one) that suit the class. Claude drafts it with simulator numbers for
  approval first (`design/archive/class-kits-draft.md`).
  - **Draft approved (27 November 2026):** "Approve, build it
    (Recommended)", to `design/archive/class-kits-draft.md` as drafted (the six
    kits and Claude's five additions). On selling: "Shops won't buy them
    (Recommended)": kit items are trainer's issue and shopkeepers refuse
    them.
- **Waiting and attacking monsters on the western road (27 November
  2026).** The user: "are tundra bandits or spiders supposed to be
  aggro" (no: the approved western-road plan has them wait, because two
  attacking at once were nearly unbeatable), "why have waiting multiple
  mobs instead of aggro singles?", then "maybe a mix? chance of aggro
  single, waiting multiples, one aggro one wait multiples?". Picked
  "Measure, equal odds"; measured with `node sim/west-road-mix.js`
  (resting between fights, about as safe as today, except mages caught
  before casting Mage Armour: 25% against a bandit, 12% against a
  spider). Then "Build mix, look at mages next (Recommended)".
  - **Draft approved (27 November 2026):** "Approve, build it
    (Recommended)", to `design/archive/west-road-mix-draft.md`, with "Wait until
    empty (Recommended)" (nothing refills while one of a pair lives),
    "Keep the counts (Recommended)" (patrols unchanged) and "No
    difference (Recommended)" (an attacker looks like a waiting one).
  - **Next, separately:** measure fixes for the weak mage.
  - **The weak mage (28 November 2026).** The user: "start work on
    mages please". Measured with `node sim/mage-fixes.js` (why mages
    lose, and twelve fixes and combinations). The user picked
    "A+B+F+I": Mage Armour lasts 5 minutes and makes monsters 10% less
    likely to hit you, mage spells +25% damage, Thunderclap double on
    top. The user left the chance-failing test in
    `test/skill-shortcuts.test.js` as it is ("Leave it"). Draft:
    `design/archive/mage-fix-draft.md`, approved ("Approve, build it", with
    Claude's 3 additions) and built: Mage Armour 50 rounds and -10% to
    hit you, mage spells +25% (after the Intellect bonus, before armor),
    Thunderclap twice that again; the skills fingerprint is now
    f19072e1237b. Mages still win almost nothing against named monsters
    (noted in the draft, not changed).
  - **Attacking back in a mixed pair (28 November 2026).** The user:
    "when one mob attacks but the other doesn't when you attack back you
    always hit the static one and then you are fighting 2 mobs". Picked
    "Fighting you first (Recommended)": if a monster with that name is
    already fighting you, "kill <name>" hits that one; otherwise it
    picks the first, as before. Then, to Claude's question about moves
    and spells aimed by name mid-fight ("firebolt burrower" said "You
    aren't fighting" when the waiting one came first): "yes please",
    so they pick the same way.
  - **The runes under the Serpent Stones (29 November 2026).** The user:
    "can we have the runes under the serpent stones say something?"
    Picked "Worn away": Most of the runes are worn smooth. You make out:
    "...KRAKATAL... fire... the road... never let it..." And "Dwarvish
    speakers": others see the quoted words as a jumble, plus "(It's in
    Dwarvish.)". During the Cold Altar step, "read runes" still does the
    quest's rite.
  - **The ancestor post back in the Winter Camp (29 November 2026).**
    The user asked "what's the hole in the middle of the winter camp
    about?"; Claude pointed out the room still shows the empty hole
    after "The Stolen Post" is done and suggested a line for those who
    finished it. The user: "I like that gap fix, implement it if you
    can". Built: for players who've finished the quest, the hole reads
    "The ancestor post stands in the middle of the camp again.", and
    Kesh "stands by the ancestor post in the middle of the camp".
  - **The enraged mastodon attacks on sight (29 November 2026).** The
    user: "enraged mastodon should always attack" (the approved plan
    had it waiting), then "yes" to Claude's plan. Its numbers are
    unchanged; the beast wastes' mastodon still waits.
  - **Fleeing a little easier (29 November 2026).** The user: "fleeing
    needs to be a little easier". Measured with `node sim/flee.js` (game
    combat code, Burt's build, 600 fights a line): dying while trying to
    flee was 8% (enraged mastodon), 10% (web-mother) and 38% (two
    bandits). Picked "A: base 60% (Recommended)" (4%, 5%, 25%), then
    "yup" to build: the flee chance's base is 60%, not 50%; the rest of
    the rule is unchanged.
  - **Karl at the Pig and Shield (29 November 2026).** The user: "karl
    isn't in the pig and shield" (named in the cast, never placed).
    Claude drafted his lines from the approved cast; the user picked
    "Yes, build him (Recommended)". He stands behind the long table and
    can be looked at and talked to; no quests.
  - **Diagonal exits (29 November 2026).** Asked for a room "south west
    of the cliff path", the user asked "why can't we have diagonal
    exits?", then picked "Diagonals first (Recommended)". Draft
    `design/archive/diagonal-exits-draft.md`, approved ("Approve, build it
    (Recommended)"), with "Still north (Recommended)" ("nor" means north)
    and "Short (NE, SW)" for the buttons. Built: northeast, northwest,
    southeast, southwest (ne, nw, se, sw) everywhere the four directions
    work, slanted lines on the map, the area checker and room editor.
    Today's map layouts are unchanged (checked against the last commit).
  - **Three new western-road rooms (29 November 2026).** The user's
    request is in `design/archive/west-road-additions-draft.md` in their words.
    Measured with `node sim/west-road-bosses.js`; picked "1 level higher
    (Recommended)", fangs "Every time (Recommended)", other loot "Like
    their kin (Recommended)"; the descriptions "Approve, build them
    (Recommended)". Built: the Ruined Signal Fire (southwest of the Cliff
    Path, a ravenous frost burrower, level 6, burrower fangs every time,
    1 copper bit), the Wolf Den (north of Wolf Hollow, the wolf mother,
    level 7) and the Thieves' Hideout (north of the Wallside Shanties,
    the footpad ringleader, level 5); each attacks on sight.
  - **GM invisible and GM kill (29 November 2026), open.** The user:
    "need gm invis (so gms can walk around invisible)" and "gm kill
    instantly kills monster or mob". Picked: invisible "Fully unseen
    (Recommended)" (not in rooms, arrive/leave lines or "who"; monsters
    that attack on sight ignore you; speaking or fighting doesn't give
    you away, speech shows as "A voice says..."; on until "gm invis"
    again, even after logging out); the kill "Counts as a real kill"
    (corpse, loot, experience and quest kill credit); "One, or 'all'
    (Recommended)" ("gm kill all" kills every monster in the room);
    additions "Reminder line (Recommended)", "GM screen shows it", "Help
    gm lists both". The user added: "gm revive that brings a player or
    mob back to full health/power/stamina/life". Revive, for players:
    "Full, end penalty (Recommended)" (Hits, Stamina and Power full, the
    half experience ended; the corpse stays) and "Anyone, by name
    (Recommended)" ("gm revive me" for yourself; they see "A warmth
    washes over you. You are fully restored."). Asked what it does for
    monsters, the user answered with a new command: "gm heal would
    clear all flags from a living player (like exp minuses, poisoned,
    paralyzed, etc.)" (there is no poison or paralysis yet; today's
    conditions are the half experience, stunned or knocked down, and
    lost turns after a critical miss). Then picked: revive for monsters
    "Heal or bring back (Recommended)" (a living one here healed to
    full; if none with that name is alive here, a dead one from this
    room comes back now; "gm revive all" for the whole room); "gm heal"
    "Every condition (Recommended)" (today's three, and later ones as
    they're built; Hits, Stamina and Power left alone) and "Like revive
    (Recommended)" (anyone by name, "gm heal me"; they see "A calm
    settles over you. Whatever ailed you is gone."). Then "Yes, build it
    (Recommended)": built. Making yourself invisible or seen again shows
    "<name> vanishes." / "<name> appears." to the room, as "gm goto"
    does; a monster fighting an invisible GM shows as "fighting
    something you can't see"; other GMs see "<name> (invisible)" in
    "who".
  - **Invisible GMs, blocks and NPCs (29 November 2026), open.** The
    user: "NPCs shouldn't react to invisible GMs things that block
    visible pcs should block invisible gms", then "shouldn't block".
    Blocks today: lying on the cot, grey-zone tasks in a doorway, the
    level-5 fog edge, quest steps that block an exit. Asked which to walk
    through, the user wrote: "as well l as every way blockGM Invis should
    take you out of a fight immediately too." NPC reactions: picked
    "Spoken words only (Recommended)" (an invisible GM's "say" doesn't
    solve say-tasks and the rope guards don't hear "say rope"; "talk",
    shops, trainers and healers still answer). Then picked: "Every way
    block (Recommended)" (gear level limits stay); when "gm invis" ends
    the fight, "Like you left (Recommended)" (each monster turns on
    anyone else fighting it, or stops and heals; no experience); and
    "Yes, any exit (Recommended)" (an invisible GM walks out of a fight
    they started, no flee roll). Then "Yes, build it (Recommended)":
    built. Walking off the cot while invisible counts as standing up.
    "up" or the exit word at the rope still calls the guards.

### 7.8 How we work (27 November 2026)

- **Cleaning up the notes:** the user asked to "clean up duplications,
  contradictions, nonsensical statements, or repetition" in the project's
  .md files, and picked "Yes, make them (Recommended)" to Claude's list
  (the user's own words kept as they are). On tests: "Run all tests; add
  a note (Recommended)".
- **The handoff:** "yes" to keeping it current rather than a diary, and to
  it no longer naming the latest backup (handoff, rule 14).
- **Process tools:** the user asked "any othe process refinement
  suggestions?", then picked "Check-all + backup scripts (Recommended)",
  "Playtest list file (Recommended)" and "Restart command", then "Yes,
  build them (Recommended)". The user asked "what constitutes a sitting?"
  and, once told, picked "Once per sitting (Recommended)" for backups.
- **Password reset (29 November 2026):** the user asked "what's the
  password on the [GM login] account"; only a salted hash is kept, so it
  can't be read back. The user: "add a reset", then "build it": `npm run
  set-password -- <login name>` (typed twice, hidden; it stops and
  restarts the running game). The user types the password.

### 7.9 Map, levels to 100, unique items, giving and shared kills (15 December 2026), open

- The user asked for five things: "A flowchart style map of the MUD with
  areas color coded by level."; "Plans for every character up to level
  100."; "Do we have rules for unique items, that is items that a
  character can only carry one of and that can not be sold, or traded.";
  "The ability for PCs to give each other items and money."; "abilities
  for characters to each get a share of experience and loot from a
  creature they helped kill if more than PC damages a monster during a
  fight, still limited by level."
- Facts Claude found: there are no unique-item rules ("unique" is only a
  quality word, and no item uses it); there is no way to hand over items
  or coins; everyone in a fight when the monster dies gets the full
  experience, hit or no hit, and the first to loot takes everything;
  Mend and Blessing only work on yourself; under today's growth rules
  every class wins 0-6% of even fights at level 100.
- Made: the map (`design/world-map.html`, drawn from the area files on
  this date; it doesn't update itself). Drafted:
  `design/archive/classes-to-100-draft.md` (not approved) and
  `design/archive/sharing-draft.md`.
- The user: "Yes, approve it", to the question "Do you approve the
  sharing draft as written, with all 16 named items becoming unique, so I
  can start on unique items?" Unique items built the same day. Claude's
  addition in the build: a unique item left on the ground is back in its
  owner's pack at the next login (the ground isn't saved).
- The user: "Yes, start giving". Giving built the same day. Claude's
  addition: "bring" quests check at hand-in that you still have the goods.
- The user: "Yes, commit and start shared kills". Built the same day.
  Where the draft didn't say: "experience: up to level N" is checked for
  each helper by their own level, so one helper above it doesn't cost the
  others their share.
- Classes to 100, the user's picks the same day: weapon skill "+1 every 3
  levels" past 40; "85 kills a level"; the skill lists and second gifts
  "Approve as written"; Mend and Blessing on friends "Yes, from level 5",
  built the same day. Claude's addition: from outside a fight, one Mend a
  round on someone who is fighting.
- How healers share in kills (`design/archive/sharing-draft.md`, section 7): the
  user: "Yes, build it". Built the same day.

### 7.10 Levels 40 to 50 (15 December 2026)

- The user: "draft levels 40 to 50". Already settled: the growth rules and
  the level 45 skills (`design/archive/classes-to-100-draft.md`); the cap rises to
  50 with this step.
- What the notes and the World Bible say lies further out: the deep ice,
  "on land beyond the tundra, and beyond a northern sea", with "something
  strange" in it that the tribes talk about (3.1, 2.5); the beast wastes
  spreading north and east towards the Empire, with Vorrhak and the Empire
  war left for later (3.5); a sewer dungeon under the city (the user's
  idea, held); the hidden city, left out of the first version.
- The user's picks (15 December 2026):
  - **Region:** "The northern sea": past the tundra to the frozen sea
    before the deep ice (sea ice, stranded ships, ice caves, a far
    shore), ending in sight of the deep ice.
  - **Size:** "About 25 rooms".
  - **Players:** "Solo, with one group fight": all of it can be done alone
    except one optional boss, measured for two or three players.
  - **Enemy:** "A Black Keep ship": one of its slave-taking ships, frozen
    in and searching for whatever lies in the deep ice; its crew raid the
    ice hunters for slaves to dig.
  - **Way in:** "By sled from the tribe lands", with a tribal guide.
  - **The secret:** "Signs, no answer": it's real, someone is looking for
    it, and which way it lies. What it is stays for 50 and up, for the
    user to decide.
- The draft: `design/archive/northern-sea-draft.md`, measured with
  `sim/northern-sea.js`. **Approved** (the user: "Yes, approve it",
  15 December 2026), asked as "with my three recommendations, so I can
  start on the first half": Pinning shot once a fight, Arcane focus +15%
  as approved before, and a new ship, the *Sorrow*.
- **Half A, the rules, is built** (15 December 2026). Challenge and Guard
  are measured (section 8 of the draft) and kept as approved.
- **Half B, the region, is built** (15 December 2026; the user: "build
  half B of the northern sea").
- **Quest rooms whose monsters attack on sight.** Found in the
  browser walk. The task says "fight, sneak, pray, or read", but a
  monster that attacks on sight starts the fight as you walk in, and the
  other three don't work in a fight. Only a hidden rogue or scout can use
  them. Three rooms here (the Empty Camp, the Slave Diggings, the Black
  Chapel) and four older ones (the mines' Claw Gallery; the beast wastes'
  Outer Wreck, Tunnel Mouth and Altar of the Hunger). Claude's
  recommendation: monsters in a quest's room hold off while you're on
  that step, until you attack or the step is done. **The user: "Yes, hold
  off"** (15 December 2026). Built: anyone else who walks in is attacked
  as usual, and so are you the next time you come in after the step is
  done (`heldOff` in `combat.js`, `test/quest-hold-off.test.js`).

### 7.11 Levels 50 to 60 (15 December 2026)

- The user: "draft levels 50 to 60". Already settled: the growth rules and
  the level 55 skills (`design/archive/classes-to-100-draft.md`: Second wind,
  Vanish, Steady hand, Chain lightning, the gods' second gifts for
  priests, Oath strike); two gear tiers, 55 and 60; the cap rises to 60.
- What the northern sea left open: the thing in the deep ice is real, the
  Black Keep wants it, it lies due north of the last cairn, it sings, and
  a green Serpent stair points at it. What it is was kept "for 50 and up,
  for the user to decide" (7.10). Captain Vane's orders say "until we
  come", so more of the Black Keep may be on the way.
- What the World Bible says that fits: the Serpent folk built "green
  basalt cities, arcane engines", enslaved everyone but the lizard folk,
  and fell when a cult sought power from an outside god (First Age). It
  says nothing about what's in the deep ice.
- The user's picks (15 December 2026):
  - **Region:** "The deep ice": north from the Last Cairn, following the
    singing.
  - **The secret:** "A Serpent city, waking": a green basalt city from the
    First Age, frozen whole; the singing is its great engine starting up
    again after thousands of years.
  - **Enemy:** "Black Keep and Serpent guards": the Black Keep's main
    expedition, as Captain Vane's orders promised, and the old place's own
    brass and stone guardians.
  - **Size:** "25 rooms, one group boss": all of it can be done alone
    except one optional boss for two or three players.

- **Drafted (15 December 2026), waiting for the user:**
  `design/archive/deep-ice-draft.md`, measured with `node sim/deep-ice.js`. Open
  questions, with Claude's recommendation: 1. the gods' second gifts don't
  take your round (yes; as approved they measure as no help); 2.
  mastercrafted pieces at 55 and 60 give +5 (yes); 3. the song is a summons
  that makes people walk north and obey (yes); 4. the Black Keep's ship is
  the *Wrack* (yes); 5. Chain lightning stays as approved, though
  Thunderclap is better against bands (yes).
- **Approved (15 December 2026):** asked whether they approve the draft with
  the five recommendations, so half A can start, the user said "Yes,
  approve it".
- **Half A measured on the game's own code** (`node sim/group-skills.js 400
  --60`, level 60 against the First Overseer, without -> with the skill; 400
  fights a line, so a few points either way is chance):
  - Vanish helps: holy warrior + scout + rogue 64 -> 79%, warrior + rogue +
    scout 68 -> 88%, rogue + priest 49 -> 66%.
  - Bear the wound is no clear help as the test priest plays it: warrior +
    priest 71 -> 60%, rogue + priest 62 -> 67%, warrior + mage + priest 91 ->
    95%, holy warrior + mage + priest 97 -> 91%. The cause is below.
  - Chain lightning does worse than Firebolt in this long fight: warrior +
    mage + scout 66 -> 49%, holy warrior + mage + priest 97 -> 89%. The cause
    is below.
  - The boss itself: nobody alone; warrior + priest 60%, against 98% in the
    draft's simpler model.
- **Claude's choices in half A, for the user to see:** Bear the wound works
  once a round, in or out of a fight; Forgefire burns like a fire weapon of
  your level; with Haste, striking on the second turn ends Vanish's cover;
  Oath strike can misfire like other things paid for with Power.
- **Why those two did poorly: how the test players used them, not the skills**
  (`node sim/group-skills.js 1000 --60 --play`; Chain with 1,500 a line):
  - Bear the wound, used whenever the friend was under 60% Hits, wore the
    priest down too. Kept for a friend under 35%, warrior + priest win 76%
    (72% without it, 62% used early) and the other teams are level or a
    little better.
  - Chain lightning costs 9 Power to Firebolt's 4. Cast every round, the
    mage was out of Power for 30-53% of the rounds. Cast only while above
    50 Power, two of three teams are level with Firebolt alone (65 and 63%,
    98 and 99%) and one is behind (94 and 98%).
  - Claude's advice: leave both as approved. Chain lightning's description
    now says it's costly and best in a short fight.
- **Tried in the browser** (15 December 2026, desktop size, throwaway
  characters): all eight skills learned; seven used in fights, Steady hand
  only looked up. Verdict was cast, but the boss missed every blow, so its
  damage back is only checked by the tests.
- **Half B built** (15 December 2026; the user: "commit, then build half
  B"). Claude's additions while building, for the user to see or change:
  - The full room texts, grown from the draft's one-line descriptions, and
    the descriptions of the four rare items.
  - A third dog team at the Sled Landing, and the ride back ("travel sea").
  - Grusha's whisper and Runa's pulled-out wool around their approved
    words; Runa's "nothing today" line, which points at the black stone.
  - After The Walkers: Runa sews a very small hat and has nothing tied to
    her spike; the newest footprints have filled with snow; ten collars lie
    open in the Hall. After The Long Song: the wheels stand still, the
    Throat only hums, and Grusha says she's staying until she's sure.
  - The journal lines, which say where each step is.
- **Walked in the browser** (15 December 2026, desktop size, a throwaway
  character): the sled out (the ride back is checked by the tests); The
  Walkers from start to finish; The
  Long Song up to the engine (the hand-in is checked by the tests); a fight
  at the Fallen Roof; a death in the Long March, waking at the Black Tooth.
- **Seen on the way, not changed:** "look" at a monster judges it by level
  only, so the First Overseer "would be a fair fight" at 60, and so do
  other named ones, though nobody beats it alone.

### 7.12 Levels 60 to 70 (15 December 2026)

- The user: "draft levels 60 to 70". Already settled: the growth rules and
  the level 65 skills (`design/archive/classes-to-100-draft.md`: Shield wall,
  Hamstring, Snare, Ward, Healing circle, and the gods' second gifts for
  holy warriors); two gear tiers, 65 and 70; the cap rises to 70.
- What the deep ice left open: who or what started the engine, what is
  behind the shut doors down the Throat, and that the Black Keep still
  knows the place. "For 60 and up, for the user to decide" (7.11).
- What the World Bible says that fits: a Serpent cult sought power from an
  outside god (it names Nyarlathotep), which brought madness, civil war and
  the cataclysm; the Serpents enslaved everyone but the lizard folk. Also
  open: which demon lord drives the beastmen, and the Black Keep's other
  ship, the *Ruin*.
- **The user's picks (15 December 2026)**, each the one Claude recommended:
  - **Region:** "Below the engine": down the Throat and through the shut
    doors, the old Serpent city's lowest levels. (Not picked: east of the
    beast wastes; the *Ruin* and its fleet.)
  - **The secret:** "What the cult called": something of the outside god
    the old cult called on is still down there and wants workers again.
    Players see its effects; it's never named or fully seen.
  - **Enemy:** "Serpent cult and guards": Serpent cultists changed by what
    they worship, and older, stranger guards. The Black Keep only as a lost
    party that went too deep.
  - **Size:** "25 rooms, one boss": alone except one optional boss for two
    or three players.
- **Drafted (15 December 2026), waiting for the user:**
  `design/archive/below-draft.md`, measured with `node sim/below.js`. Open
  questions, with Claude's recommendation: 1. Hamstring slows for 4 rounds
  with one try on each foe, not the rest of the fight (yes; as approved
  rogues win 94-96% against monsters 3 levels above); 2. Snare also works
  when attacked on sight, on every foe once, for 3 rounds (yes; as approved
  it doesn't help scouts against bands); 3. mastercrafted pieces at 65 and 70
  give +6 (yes); 4. the lizard folk were given the keys and still watch the
  doors (yes); 5. it ends with a knock, unseen and unnamed (yes); 6. "look"
  at a huge monster says it's a fight for a whole party (yes).
- **Approved (15 December 2026):** asked whether they approve the draft with
  all six recommendations, the user said "Yes, approve it".
- **Half A built (15 December 2026; "commit, then build half A").**
- **Claude's choices in half A, for the user to see:**
  - Ward and Healing circle only work in a fight. A ward ends with the
    fight, soaks blows only (not poison or burning), and a blow it soaks
    whole can't spoil a spell. Like a healer, whoever warded a friend
    shares the kill.
  - Hamstring needs a melee blow, and a miss costs nothing.
  - A snare stays set until a foe springs it, even through logging out, and
    catches foes that close on you, not ones you walk up to.
  - Shield wall covers the friends who are in the fight when it's called.
    Two walls don't add up.
  - Haste doesn't cast Healing circle or Ward a second time.
  - "look" says "a fight for a whole party" until you're more than 12
    levels above a huge monster (at 70 against a huge 58, only
    priests win more than half the time alone). Far above you
    it still says madness.
- **Measured on the game's own code** (`node sim/group-skills.js 400 --70`,
  level 70, plain shop gear):
  - The Coiled Saint's numbers: alone 0-1%; warrior and priest 65%, rogue
    and priest about 70%; pairs without a priest 0-25%; threes without a
    priest 76-96%, with one 95-100%. Close to the draft.
  - Alone, without -> with: Shield wall 72 -> 83% against one 3 levels
    above; Hamstring 84 -> 92%; Snare 68 -> 89% against two 9 below and
    62 -> 80% against three 14 below; Ward 25 -> 64% against two 9 below
    (the test mage there never uses Thunderclap, so both are low).
  - For friends: warrior and mage against three of their level 63 -> 73%
    with Shield wall, 61 -> 74% with Ward; scout and mage 38 -> 84% with
    Snare.
  - **Healing circle made no difference that can be measured**, in teams of
    two to five: Mend on whoever is worst off did as well every time.
  - **The holy warriors' second gifts are small:** Verdict 51 -> 57% alone
    against one 3 above, about the same against bands, and a little worse
    against the Saint (28 -> 23% with a rogue), where the Power is better
    kept for Mend. Bear the wound: no measurable change.
- **Half B built** (15 December 2026; the user: "commit, then build half
  B"). Claude's additions while building, for the user to see or change:
  - The full room texts, grown from the draft's one-line descriptions, and
    the descriptions of the four rare items.
  - The basket ride back up ("travel tally").
  - Issa can be looked at and talked to once The Shut Door is finished. She
    says: "I lifted the bar. They held my wrist, but it was my hand. I will
    tell you about it some day. Not today." The draft only had her sitting
    there.
  - What Tessik says after The Shut Door and Ilse after What They Dig, and
    Ilse's "nothing today" line.
  - "says Tessik" and "watches your mouth" around their approved words.
  - The journal lines, which say where each step is.
  - Values of the rare items: the two weapons 70 gold towers each, the ring
    33, the compass 35, carrying on from the deep ice's.
  - In the two steps the draft wrote as "kill the two", both must fall. The
    Hall of Collars in the deep ice still needs only one, as built.
- **Walked in the browser** (15 December 2026, desktop size, a throwaway
  character with far more Hits than a real one): the basket down; The Shut
  Door from start to finish, reading at each step; What They Dig up to the
  knock (the hand-in is checked by the tests); a fight in the Drain; a look
  at the Coiled Saint; the diggers attacking once the step was done. So it
  says nothing about how hard the region is: that's from the measurements.

### 7.13 Levels 70 to 80 (15 December 2026)

- The user: "draft levels 70 to 80". Already settled: the growth rules and
  the level 75 skills (`design/archive/classes-to-100-draft.md`: Sunder, Riposte,
  Rapid fire, Deep frost, Banish, and Divine Inspiration for holy
  warriors); two gear tiers, 75 and 80; the cap rises to 80.
- Open threads: what's behind the Last Door, which knocked (7.12, "for 70
  and up, for the user to decide"); the Black Keep's other ship, the *Ruin*;
  the beastmen's war with the Empire, seen only as watchfires from the
  Eastward Lookout (`beast-wastes-draft.md`); other tribes and demon lords
  than the Red Jaw's Vorrhak; the Giant's Rampart, far to the west and south.
- What the World Bible says that fits: the wastes spread north and east
  towards the August Empire; the beastmen's numbers only dwindle when they
  go to war with it; the Empire has a young emperor, animal-kin instead of
  halflings, hoards its powder, and speaks High and Low Tennic.
- **Questions for the user, asked 15 December 2026** (Claude's recommendation
  first): 1. where (the Empire's border, east of the wastes; behind the Last
  Door; the *Ruin* and its fleet; the Giant's Rampart); 2. if it isn't behind
  the Last Door, what happens to that thread (signs of it only, and keep the
  Door for 90 to 100; leave it out entirely; open it at 80 to 90); 3. size
  (25 rooms and one optional group boss; 25 and two; 35 and one).
- **The user's picks (15 December 2026):**
  - **Region:** "The Giant's Rampart": the great mountains far to the west
    and south. (Claude had recommended the Empire's border.)
  - **The Last Door:** "Signs only": one or two hints that the knock was
    heard elsewhere too; the Door is kept for 90 to 100, as the ending.
  - **Size:** "25 rooms, one boss".
  The notes and World Bible only say where the Rampart lies, not what it
  is; "great mountains" in the question was Claude's guess.
- **Second set of questions, asked 15 December 2026** (Claude's
  recommendation first): 1. what it is (a wall built by giants across the
  mountains; a mountain range that only looks like a wall; the body of one
  enormous giant, lying down); 2. the main enemy (giants gone wrong, with
  some friendly; the blood-cult tribes; the Black Keep); 3. the story (the
  wall's gate is being opened from this side; the giants are waking after a
  long sleep; the giants are at war with each other); 4. the way there (a
  long trek from the tribe lands; by ship along the coast; by airship).
- **The user's answers (15 December 2026), in their words:**
  - **What it is:** "A mix of mountains that has been re-enforced with
    massive wall sections."
  - **Enemy:** "Former giant slaves of the serpent empire who have been
    slowly building their forces to become a new group of conquerors, a few
    small tribes of unaligned or formerly enslaved giants opposed to them or
    in hiding from them."
  - **Story:** "none of the giants want to be enslaved, but some want to
    rule and will not allow themselves to be dominated by returning
    tyrants."
  - **The way there:** "By ship from the docks".
- **Drafted (15 December 2026), waiting for the user:**
  `design/archive/rampart-draft.md`, measured with `node sim/rampart.js`. Open
  questions, with Claude's recommendation: 1. Rapid fire gives a 50% chance
  of a second shot at another foe, not 35% at anyone (yes; as approved scouts
  win 98% against monsters 3 levels above); 2. Deep frost's dice are doubled
  like Thunderclap's (yes; as approved it's worse than Thunderclap); 3.
  mastercrafted pieces at 75 and 80 give +7 (yes); 4. the "returning
  tyrants" are the Serpents, whose engine the giants heard (yes; this is
  Claude's reading of the user's words); 5. the Unbowed are secretly making
  collars for lowlanders (yes); 6. they aren't beaten at the end (yes); 7.
  what the wall was for is never said (yes). Claude's additions are in
  section 12 of the draft.
- **Approved (15 December 2026):** asked whether they approve the draft with
  all seven recommendations, the user said "Yes, approve it".
- **Half A built (15 December 2026; "Yes, build half A").**
- **Claude's choices in half A, for the user to see:**
  - Sunder works with any weapon. A miss costs nothing, two don't add up, and
    a second one waits until the first wears off.
  - Riposte uses the main weapon or fists, never a bow. It can miss and
    fumble like any blow, doesn't happen while you're knocked down or
    paralyzed, and doesn't use up a strike from hiding.
  - Rapid fire picks the nearest other foe. Bows only, not guns.
  - Deep frost holds back even foes that resist frost, as Frost grip does.
  - Banish reaches as far as Smite does (close).
  - Haste casts Deep frost and Banish a second time.
- **Measured on the game's own code** (`node sim/group-skills.js 400 --80`,
  level 80, plain shop gear):
  - Ymra Never-Knelt's numbers: alone 0-6%; warrior and priest 67-70%, rogue
    and priest about 80%; pairs without a priest 0-29%; threes without a
    priest 78-96%, with one 98-100%. Close to the draft, except warrior and
    priest (97% there), as expected.
  - Without -> with: Sunder 71 -> 78% alone against one 3 levels above, and
    48 -> 67% for warrior and priest against Ymra; Rapid fire 83 -> 94%
    against two 9 below, 60 -> 88% against three 14 below; Divine Inspiration
    51 -> 69% alone against one 3 above. Riposte: no clear change.
    Deep frost: 91 -> 94% against three 14 below, within chance.
  - **Banish as first approved made no difference, even against the undead**
    (90% without it, 85-90% with it, however the priest plays it). The draft
    said it pays against the undead; that was wrong. It took a whole round, a
    hit could spoil it, and two blows with Divine Inspiration did about as much.
- **Banish changed (15 December 2026; the user: "Yes, both changes"):** a hit
  can't spoil it, and it does double damage to the undead, not half as much
  again. Now 95-96% against one undead 3 levels above. Against the living
  nothing that can be measured changes.
- **Half B built** (15 December 2026; the user: "Yes, build half B").
  Claude's additions while building, for the user to see or change:
  - The full room texts, grown from the draft's one-line descriptions, and
    the descriptions of the four rare items.
  - The landing is in a narrow inlet. The approved map goes north from it and
    the wall runs south, so the Wall's Crown says the mountains go off "to the
    south, beyond the inlet".
  - A line on Dockside: "A squat ship with iron on its bows is tied up at the
    end of the quay."
  - Oskel's sack. The draft had him give one without saying when; the journal
    now says he gave it to you, and that the smith's collars are in it.
  - What Gritha and Oskel say and how Oskel looks once their stories are
    finished, and Gritha's "nothing today" line.
  - "says Gritha" and the like around their approved words, and the journal
    lines, which say where each step is.
  - Values of the rare items: the two weapons 80 gold towers each, the
    bracelet 38, the cloak 40, carrying on from below the engine's. Any class
    can wear the bracelet and the cloak.
  - All three fold-guards must fall if you fight for the Fold.
- **Walked in the browser** (15 December 2026, desktop size, a throwaway
  warrior with over three times a real one's Hits): the ship; both stories
  from start to finish, with reading, sneaking and praying; fights with the
  rime bat, the brass foreman and the war hound; both rewards worn. Fighting
  for a quest step, the bands, Skarn and Ymra weren't fought in the browser.
- **The region's own monsters, measured on the game's code** (300 fights a
  line, one player alone in plain shop gear, with a scratch copy of
  `sim/group-skills.js`):
  - One ordinary monster: 89-100% for every class, at 75 (monsters 71-76) and
    at 80 (74-78).
  - Bands at 75: two haulers 97-100%, mage 64%; three fold-guards 89-99%,
    scout 73%, **mage 5%**. At 80: gate-spears 99-100%, mage 85%; champions
    95-100%, mage 59%; drum-runners 95-100%, mage 44%.
  - Quarry snail at 75: 93-100%, scout 77%. Pit cook at 80: 95-99%, scout
    81%, mage 33%. Skarn at 80: warrior 57%, holy warrior 64%, rogue 62%,
    priest 99%, scout 14%, mage 0%.
  - Mages do worse against bands than the draft said (it had scouts lowest).
    How the test mage plays may be part of it. *It was all of it (15 December
    2026): the test mage never cast Thunderclap or Deep frost. With them it
    wins 87% against the fold-guards, 97% against the drum-runners and 96%
    against the champions (`border-draft.md`, section 8). Mages aren't weak
    against bands.* Nothing was changed. The Fold's
    quest step can also be done by sneaking, praying or reading.
  - A warrior who only swings and never uses a skill wins 39% against the
    brass foreman at 75 and 90% at 80.

### 7.14 Levels 80 to 90 (15 December 2026)

- The user asked for ideas for 81 to 100. Already settled: the growth rules
  and the level 85 skills (`design/archive/classes-to-100-draft.md`); the Last Door is
  kept for 90 to 100, as the ending (7.13).
- **The Black Keep's home is out of scope** (the user): "the Black Keep is
  very, very far away from iron Torvah. Way beyond the scope of the mud so
  actually going there isn't going to happen." Its ships and crews can still
  turn up.
- **The user's pick for 81 to 90:** "Empire's border", east of the beast
  wastes. (Claude had recommended sealed halls under Iron Torvah.)
- Ideas Claude raised that the user hasn't answered, so not settled: for 91
  to 100, the menhirs as nails holding the Last Door shut, and "Warden" as the
  level 100 title; more story quests from here on, because 70 to 80 measured
  about 105 hours alone; a look at mages against bands of three (5% at 75)
  before more bands are built.
- **Questions for the user, asked 15 December 2026** (Claude's recommendation
  first): 1. what the border is (a line of forts and watchfires with one fort
  cut off; a great wall; a lost province behind the beastmen's lines); 2. the
  main enemy (a beastman horde under several demon lords; the demons
  themselves; the Empire's own troops gone wrong); 3. the story (the Empire is
  losing and hiding it; the beastmen are running from something; somebody in
  the Empire is feeding the war); 4. size (25 rooms and one optional group
  boss; 25 and two; 35 and one). Still to ask: the way there, and what signs
  of the Last Door there are, if any.
- **The user's picks (15 December 2026):**
  - **The place:** "A chain of forts": signal towers and forts, each lighting
    a fire at night to say it still stands. One has gone dark.
  - **Enemy:** "A great horde": many beastman tribes under several demon
    lords, Vorrhak among them, far stronger than the Red Jaw and barely
    holding together.
  - **Story:** "The Empire hides a defeat": the border is failing, and the
    officers keep reporting that all is well to their young emperor.
  - **Size:** "25 rooms, two bosses": two optional group fights. (Claude had
    recommended one.)
- **Second set of questions, asked 15 December 2026** (Claude's recommendation
  first): 1. the way there (on foot from the Eastward Lookout, with a "travel"
  shortcut; by Imperial ship from the docks; by airship); 2. the Last Door
  (one or two signs only; a bigger clue; nothing); 3. how it ends (the truth
  gets out and the line holds for now; the line falls; the player chooses who
  hears the truth); 4. the second group fight (one boss from each side of the
  horde's quarrel; one horde boss and one Imperial; one horde boss and one
  beast).
- **The user's picks, second set (15 December 2026):**
  - **The way there:** "On foot, then travel": east from the Eastward Lookout,
    plus a "travel" shortcut.
  - **The Last Door:** "Signs only": one or two hints.
  - **Ending:** "The truth gets out": word reaches the emperor, help is on its
    way, and the line holds for now. The horde is still out there.
  - **The two bosses:** "Two rival warlords": leaders of the horde who serve
    different demon lords and hate each other.
- **Drafted (15 December 2026; the user: "Yes, write the draft"), waiting for
  the user:** `design/archive/border-draft.md`, measured with `node sim/border.js`.
  Open questions, with Claude's recommendation: 1. when one warlord dies, the
  other has a quarter fewer Hits until it comes back (yes; a new rule for these
  two); 2. Black venom also does double damage (yes; as approved it makes no
  difference); 3. mastercrafted pieces at 85 and 90 give +8 (yes); 4. Sorai
  writes the false reports and the general is never met (yes); 5. the truth gets
  out by putting every fire out for a night (a dark fort means "send help"), and
  the horde keeps the last one (yes); 6. a second demon lord, Ulmaz, the Still (yes); 7. the animal-kin Benka
  and Ruu as the first seen (yes). Claude's additions are in section 12.
- **Rewritten (15 December 2026).** The user: "why are so many of the plots about
  count downs and numbers of knocks, etc." It was Claude's habit, not anything
  the user asked for. Claude offered to take the counting and knocks out of this
  draft, with Benka's son found alive; the user: "Yes, rewrite it". The watchfires
  now mean "we're holding" (lit) or "send help" (dark), Benka's story is about her
  son Tamo, and the Last Door's one sign is the picket watching the ice. Levels,
  monsters' numbers and rewards are unchanged. Below the engine and the
  Rampart, already built, stay as they are unless the user says otherwise.
- **Approved (15 December 2026):** asked whether they approve the rewritten
  draft with all seven recommendations, the user said "Yes, approve it".
  Half A (the rules) comes first.
- **Half A built (15 December 2026; "Build half A of levels 80 to 90").**
- **Claude's choices in half A, for the user to see:**
  - Battle rhythm rolls once a round, even with haste. The blow goes to
    another foe at hand if the first one fell, and doesn't come after a
    critical miss.
  - Volley needs a bow, not a gun, and works with foes at hand too, even with
    a hand weapon out. It shoots the target first, and a dropped bow ends it.
  - Quicken can only be cast in a fight. A 2% misfire still uses it up.
  - Sanctuary's 2 rounds are the one it's cast in and the next. Whoever is
    under it holds back their usual attack, so it isn't thrown away: "kill", or
    a move or spell at a foe, ends it. Foes may still walk up, but they don't
    turn on somebody else. Venom and burning carry on.
  - Unshaken from two holy warriors doesn't add up.
  - A warlord's missing quarter is settled when a fight starts. As it works
    both ways, the first one back is the weaker one until the second is back.
  - Gear prices stay at the last two tiers', as the draft says.
- **Measured on the game's own code** (`node sim/group-skills.js 400 --90`,
  level 90, plain shop gear; first warlord / second, a quarter weaker):
  - Alone: priest of Ilomadar 3 / 23%, everybody else 0-1%.
  - Pairs: warrior and priest 74 / 93%, rogue and priest 85 / 89%; without a
    priest 0-23 / 10-56%.
  - Threes: without a priest 76-95 / 96-100%, with one 96-99 / 99-100%.
  - The draft's model said 98% for warrior and priest, 70% for rogue and
    priest, and 1-34% for pairs without a priest.
- **The skills, without -> with** (one monster 3 above, alone, then bands):
  - Battle rhythm 76 -> 85%; warrior and priest against a warlord 66 -> 78%.
  - Volley: three 14 below 74 -> 97%, a pair 9 below 85 -> 90%.
  - Sanctuary, alone, 87 -> 93% (3,000 fights). In a group it depends who it
    shelters: rogue and priest against a warlord 77 -> 85%, warrior and priest
    80 -> 75%, as the warrior stops hitting for those rounds. Waiting until
    they're worse hurt doesn't help (74-78%; `--90 --play`).
  - Black venom 88 -> 91% alone, 0 to 3 points in groups (3,000 fights).
  - Quicken 92 -> 93% alone, up to 3 points against bands (3,000 fights).
  - Unshaken 61 -> 62% alone; 2 to 4 points for a group against a warlord,
    which 400 fights can't tell from chance.
- **An old bug, fixed (15 December 2026; the user: "Yes, fix venom"):** a
  rogue's or scout's venom took nothing, and didn't count down, while the
  monster was after somebody else. Now it burns and wears off whoever the
  monster is after (`combat.elementsTick`); alone, nothing changes.
  - Win %, before -> after, 2,000 fights a line, eight teams at levels 50, 60
    and 90 against a named monster and three ordinary ones of their level:
    mostly 0 to 5 points more, 8 at most (warrior and scout against three at
    level 60, 51 -> 59%); warrior and rogue against a warlord 40 -> 45%; rogue
    and priest no real change. A 2-point difference can be chance. Not
    measured below level 50.
  - The figures above were measured before the fix.
  - **Burning fixed too (15 December 2026; the user: "fix the fire and frost
    weapons like venom"):** a monster set alight by a fire weapon now burns,
    and burns out, whoever it's after.
  - **Chill needed no fix.** It's one count on the monster, and goes down when
    the monster strikes, so it covers three strikes whoever it's after.
    Dropping its check as for venom would end it two or three times sooner in
    a group. Tests in `test/shared-kills.test.js` cover both.
  - Measured, 2,000 fights a line, warriors and holy warriors with a fire
    weapon, nine teams at levels 80 and 90 against a named monster and three
    ordinary ones: no change beyond 1 point either way, which is chance.
- **Half B built** (15 December 2026; the user: "Build Half B").
  Claude's additions while building, for the user to see or change:
  - The full room texts, grown from the draft's one-line descriptions, and the
    descriptions of the six rare items.
  - What people say and how they look once their stories are finished. Tamo is
    somebody you can talk to at the Way-House after Nobody Rode Out.
  - After All Is Well, the Eleventh Fire is cold, and the Twelfth is lit again
    but fools nobody. The draft only said the fires left are true ones.
  - The Eastward Lookout says there's a way down its far side.
  - Dorn's new lines come after the old ones about the rope.
  - "says Benka" and the like around the approved words, and the journal
    lines, which say where each step is.
  - Values of the rare items: the three weapons 90 gold towers each, the key
    43, the belt and the brush case 45. Any class can wear those three.
  - All three gnawers must fall if you fight for the Tenth Fire.
  - The in-game map drew the border bent, since its three ways up to the ridge
    don't line up. Now an area that would be drawn bent is also tried one floor
    at a time, and the straighter one is used. No other area's map changes.
- **Walked in the browser** (15 December 2026, desktop size, a throwaway level
  90 warrior): the ponies both ways, all three stories from start to finish by
  reading, sneaking and praying, the three rewards worn, the changed rooms, and
  the map. A fight with the paddy heron was started and fled from, as the test
  character had only a starting club. No quest step was fought for there, and
  no band, Ozrek or warlord fought: those are covered by tests and the sim.
- **The region's own monsters, measured on the game's code** (400 fights a
  line, plain shop gear, with a scratch copy of `sim/group-skills.js`, after
  the venom fix):
  - One ordinary monster, alone: 88-100% for every class, at 85 (monsters
    82-86) and at 90 (87-88).
  - Bands at 85: two reavers 96-100%; three gnawers 91-100%, mage 81%; two
    shield-breakers 92-99%, mage 83%. At 90: tent-guards 91-100%, butchers
    95-100%.
  - Granary worm at 85: 94-100%, scout 77%, mage 60%. Siege-beast at 90:
    93-100%, scout 75%. Ozrek at 90: warrior 59%, holy warrior 51%, rogue 58%,
    priest 98%, scout 12%, mage 0%.
  - Khorvun / Yaghra at full strength: alone, priest 4%, everybody else 0%;
    warrior and priest 74 / 78%, rogue and priest 87 / 87%, warrior and rogue
    39 / 40%, warrior and mage 9 / 10%; warrior, mage and scout 81 / 81%;
    warrior, mage and priest 100 / 100%.

### 7.15 Levels 90 to 100 (15 December 2026)

- The user: "let's look at 90-100". Already settled: the Last Door is the
  ending (7.13); the growth rules, the level 95 skills (Last stand, Finishing
  blow, Heartseeker, Skyfall, Call back, Judgment) and a title at 100 with no
  new skill (`design/archive/classes-to-100-draft.md`); two gear tiers, 95 and 100; no
  counting, countdowns or knocks as plot devices (handoff rule 18).
- What is already built about it (`below-draft.md`): the Serpent cult called
  it; the last sane Serpents shut the cult in with it and gave the keys to the
  lizard folk; it started the engine to get workers; it's never named or seen.
  Ilse calls it "polite". It answered for the Speaker in the player's own
  voice. The cult's roll says "It has never seen us."
- **Questions for the user, asked 15 December 2026, still open** (Claude's
  recommendation first): 1. what's behind the Door (our world, copied by
  something that has only ever heard it; the last Serpent city, whole and still
  lived in; somewhere else entirely, the outside god's own place); 2. what it
  wants (company, not understanding the harm it does; to go home; to rule); 3.
  the main enemy (its copies, and the cult; the Serpents who shut themselves in;
  everybody who wants the Door open: the Black Keep, the horde and the
  Unbowed); 4. size (25 rooms and one optional group boss, with an ending one
  player can finish alone; 25 and two; 35 and one).
- Still to ask after those: how it ends, how the Door gets opened and the way
  there, whether it's ever seen or named, the menhirs' part, and the title at
  100.
- **The user's picks (15 December 2026):**
  - **The place:** "Our world, misheard": it has never seen our world, only
    heard it, and has built a copy from sound.
  - **What it wants:** "Company": to be among people, not understanding that
    what it does to them is harm.
  - **Enemy:** "Its copies, and the cult".
  - **Size:** "25 rooms, two bosses" (Claude had recommended one). Both are
    optional group fights; the story's ending can be finished alone.
- **How it's to be written, in the user's words:** "no countdowns, no weird
  number related plot elements, no nodes and etc, no AI typical storytelling."
  (Claude reads "nodes" as the knocks; not confirmed.)
- **Second set of questions, asked 15 December 2026, still open** (Claude's
  recommendation first): 1. why you go in (a rescue; the cult gets out first;
  the king sends you); 2. how it ends (people brought home and the Door shut for
  good; the thing is killed; it's sent back where it came from); 3. whether the
  thing is met (yes, plainly, at the end; never, only what it does); 4. the
  title at 100 (Warden of Iron Torvah; one for each class; no shared title,
  the player picks from a few).
- **The user's picks, second set (15 December 2026)**, each the one Claude
  recommended:
  - **Why you go in:** "A rescue": the cult has been taking people to keep the
    thing company; their relatives in Iron Torvah want them back; Tessik has
    the keys and lets you in.
  - **Ending:** "Home, and the Door shut": the missing people brought out, the
    cult broken, the Door shut for good. The thing keeps its copy and loses its
    captives.
  - **Meeting it:** "Yes, plainly": seen near the end, described like any other
    creature, and it can be talked to. This replaces "never named or fully
    seen" (7.12).
  - **Title at 100:** "Warden of Iron Torvah", for everyone.
- **Drafted (15 December 2026; the user: "Yes, write the draft"), waiting for
  the user:** `design/archive/last-door-draft.md`, measured with `node
  sim/last-door.js`. Open questions, with Claude's recommendation: 1. the thing
  behind the Door is a lonely animal the cult took for their god (yes); 2. the
  two bosses have 2,912 Hits, not the usual 2,496 (yes); 3. mastercrafted pieces
  at 95 and 100 give +9 (yes); 4. Skyfall does full damage to every foe (yes; as
  approved it's worse than Thunderclap against bands); 5. Call back can also
  fetch your own corpse (yes); 6. the family was told Iron Torvah burned (yes);
  7. one of the missing has died (yes); 8. Tessik still lets you in after the
  ending (yes). Claude's additions are in section 12.
- **Approved (15 December 2026):** asked whether they approve the draft with all
  eight recommendations, the user said "Yes, approve it". Half A (the rules)
  comes first.
- **Half A is built (15 December 2026; the user: "Build half A of levels 90 to
  100").** Level cap 100; gear tiers 95 (true-cast) and 100 (Torvah-made) with
  +9 drops; the six level 95 skills for 63 gold towers; the Warden title;
  "return" for Call back. Claude's choices while building, for the user to
  change:
  - **Call back** works only out of a fight. The priest stands where the friend
    fell and stays there; the friend has a minute to type "return". They come
    back with half their Hits and without the experience penalty. The Power is
    spent even if nobody answers; the hour starts only when somebody (or a
    corpse) comes back. Calling your own corpse shares its hour with "recover"
    and doesn't lift the experience penalty.
  - **Last stand** also holds off venom and fire, and keeps you at 1 Hit.
  - **Finishing blow** waits until the foe is low enough, and works with any
    main weapon. **Heartseeker** works with guns too.
  - A spoiled **Skyfall** or a misfired **Judgment** is still used up for the
    fight.
  - The title also shows in "score". Looking at another player now works at any
    level (it didn't before). A level set by a GM gives the title without the
    announcement.
  - A monster can have its own Hits ("hits:" in an area file), for the two
    bosses.
- **Measured on the game's own code** (`node sim/group-skills.js --100`, level
  100 in shop gear, 1,000 fights, three seeds), winning against a boss with
  2,912 Hits:
  - Alone: priest of Ilomadar 10-11%, everyone else 0%.
  - Pairs: rogue and priest 90-91%; warrior and priest 66-70%; holy warrior and
    rogue 33-34%; warrior and scout 7-10%; warrior and mage 4-5%; scout and mage
    0%.
  - Threes: warrior, mage and priest 99-100%; warrior, rogue and scout 98-99%;
    holy warrior, scout and rogue 96-97%; holy warrior, mage and priest 94-96%;
    warrior, mage and scout 70-74%.
  - The draft's model had said 99% for warrior and priest and 57% for rogue and
    priest.
  - One foe three levels above, alone, without and with the skill: Last stand
    85 to 94%; Finishing blow 92 to 94%; Heartseeker 90 to 94%; Judgment 62 to
    88%; Skyfall 94 to 96% (cast once Frost grip holds the foe; cast first, from
    afar, it's spoiled too often and drops to 83%).
- **Skyfall doubled (15 December 2026; the user: "make skyfall stronger").** The
  amount was Claude's pick, for the user to change (`SKYFALL_MULT` in
  `server/combat-rules.js`): its dice and Intellect bonus count twice, as
  Thunderclap's and Deep frost's dice do. At level 100 it does about 196 to each foe after
  armor, instead of 88. Power, casting time and once a fight are unchanged.
  Measured with `node sim/group-skills.js --100 1000 <seed> sky --sky-mult=1`
  (or 2), two seeds, a mage alone at 100 (the foe 5 above: one seed):
  - Two, 9 below: 83-86% without it, 81-82% as it was, 94% now. Three, 14
    below: 75-79%, 74-75%, 91-93%. Cast with Quicken as the fight starts.
  - One foe 3 above: 93-95%, 96-97%, 99%. One 5 above: 89%, 90%, 98%. An even
    fight takes about 9 rounds instead of 13.
  - Half as much again gave 88% and 85% against the bands; two and a half times
    gave 97% and 96%. The boss fights hardly change at any of them.
  - The simulator's mage hardly ever cast Skyfall against bands before this,
    so its earlier "with Skyfall" band lines said nothing about the spell. The
    "first" tactic was added for that.
- **Was open until then: Skyfall adds little.** At level 100 Thunderclap (8
  Power) does about 85 to every foe after armor and Skyfall (20 Power, once a
  fight) about 88. A mage using Thunderclap wins 98% without Skyfall and 99%
  with it. Skyfall is only clearly better against foes weak to fire. Built as
  approved; nothing changed.
- **Half B built** (15 December 2026; the user: "build part B"). Claude's
  additions while building, for the user to see or change:
  - The full room texts, grown from the draft's one-line descriptions, and the
    descriptions of the six rare items.
  - Matej and Lenka can be talked to in the Doorway once their stories are
    finished. What everybody says and how they look afterward.
  - Why the families are still in the Doorway after the ending: a few people are
    too sick for a sled, and nobody is leaving before they do.
  - What you see if you fight the gull or Hessik (the draft had no words for
    those two), and what Tessik says on the way in and out.
  - Zofka and Jarek talk about what happened to them before their stories are on
    offer; the draft has the stories come in order.
  - "says Marta" and the like around the approved words, and the journal lines,
    which give the quiet way to each step.
  - Values of the rare items: the three weapons 100 gold towers each, the pick
    48, the shawl and the ring 50. Any class can wear those three. The shawl and
    the ring are item level 100, so they can't be worn before 100.
  - Both wardens must fall if you fight for the Guest Hall.
  - After the Listener, going straight back through the Guest Hall gets you
    attacked by the wardens; the journal gives the quiet way round.
  - Small engine pieces: a person can have other words for "nothing today" once
    a quest is finished, and can stand somewhere else after one (Anezka).
- **Walked in the browser** (15 December 2026, desktop size, a throwaway level
  100 warrior): both ways in and the way home, all three stories from start to
  finish by reading, sneaking and praying, the rewards worn, the changed rooms
  and people, the map and the help. The copied drunk was fought and killed for
  the daily. The wardens attacked once, and were removed with a GM command. No
  other band, Hessik or either boss was fought there: those are covered by tests
  and the measurements below.
- **The region's own monsters, measured on the game's code** (1,000 fights a
  line, plain shop gear, buffs up, with a scratch copy of
  `sim/group-skills.js`; weaknesses count, and differences of 2 or 3 points can
  be chance):
  - One ordinary monster, alone: 97-100% for every class, at 95 (monsters
    92-96) and at 100 (96-98).
  - Bands at 95: footpads 92-100%; gate guards 94-100%, rogue 84%, mage 76%;
    watchmen 90-99%, scout 83%, mage 73%. At 100 every band is 95-100%.
  - Growling bear at 95: 95-99%, mage 77%, scout 70%. Herring gull at 100:
    97-99%, scout 78%, mage 75%. Hessik at 100: priest 99%, warrior 87%, rogue
    85%, holy warrior 84%, scout 35%, mage 1%.
  - The King / Sessarine, all level 100: alone, priest 11 / 13%, everybody else
    0%; warrior and priest 68 / 70%; rogue and priest 91 / 91%; holy warrior and
    rogue 33 / 33%; warrior and mage 43 / 5%; scout and mage 19 / 0%; warrior
    and scout 9 / 7%; warrior, mage and scout 97 / 76%; the other threes
    96-100%. The King is easier for a group with a mage, because he's weak to
    lightning, which is what mages mostly cast.

### 7.16 Plot review (22 December 2026)

- The user asked for a review of every plot, for "unnecessary countdowns, weird
  plot holes, or things that just don't make a lot of sense narratively", and
  picked "All definite ones" of the 27 found. The matters of taste were left
  alone. Where these differ from the approved drafts, this is newer.
- **The tribe lands' blood-cult serves the demon lord Zerech, lord of old bones**
  (the user's answer, 22 December 2026). Every way through the Skull Ring gives
  the name.
- **The answers Claude picked, for the user to see or change:**
  - **The Listener started the engine,** because it hoped people would come. It
    says so at the end. It doesn't knock any more, below or on the Rampart.
  - **How people got behind the Last Door:** the cult took the keys off Tessik
    while he slept, in the spring, and walked them in. Then he locked it again,
    which shut that half of the cult in. The other half has been digging since.
    Anezka tells you.
  - **The ending:** Tessik locks the Door for good after the last sled. He keeps
    a master key, and Jarek drops the rest in the sea. Issa isn't in the scene,
    because you may not have freed her.
  - **The song has reached Iron Torvah since the spring,** faintly.
  - **The Black Keep** sent the Wrack's people ahead to the engine. Captain Vane
    is to dig and hold the road, and hasn't been told what they're after.
  - **Bera** (the silent drum) is one of the ten walkers, and gets home.
  - **Rusk** won't leave without the captain's chest, and then waits for his arm.
  - **The people in the Work Pens** go home when the engine stops.
- **After a quest:** fifteen more rooms change when their story is over, and
  Halka, Runa, Radka, Rusk and Mirka have something new to say.
- **Small engine piece:** "onlySteps" lets a person be there for only the first
  steps of a quest (the chained herder, who is now set free).
- Tests: `test/plot-fixes.test.js` looks at every room that changes, before and
  after its quest.

### 7.17 Dungeons and the white dragon (22 December 2026)

The user asked for three dungeons and a dragon: "25 - a 12 room one with 2
minibosses and a big boss; 50 -18 rooms, 3 minibosses, a big boss with a
henchman; 75- 20 rooms, 3 minibosses, a lieutenant, and a big bad boss. also
for the post 100s I want a lair and a white dragon out there."

Settled by the user:

- **Players:** "a max of 4 players with scaled encounters inside".
- **Story:** "while the dungeons can reference the greater story outside, they
  should be pretty self contained and not be necessary to anything exterior to
  the dungeon."
- **Maps:** "Static dungeons are fine."
- **No demons** in any of them. Zerech belongs to the blood-cult only (7.16).
- **Level 25:** picked "Robbers' hill fort (Recommended)": a gang in an old
  fort in the tribe lands, robbing the sledge trade. The gate captain, the
  beast-keeper, the robber chief.
- **Level 50:** picked "Black Keep ship (Recommended)": the slaver ship *Ruin*,
  frozen into the ice, with crew quarters dug round her. The slave-master, the
  gunner and the ship's beast; the captain, with the first mate as henchman.
- **Level 75:** picked "Exiled giant's keep (Recommended)": a giant thrown out
  by the other giants, who takes in anyone dangerous. Three hired champions, a
  loyal daughter as lieutenant, the exile.
- **The white dragon:** "100 level characters can fight it, it exists to give
  characters that have hit level 100 something to do." The level cap stays 100.
- **The sewer dungeon** comes "another time after all this".

**Level 25 is approved** (`design/archive/hill-fort-draft.md`; the user: "Build it", 22
December 2026), with its three recommendations: one player alone can finish it;
an hour between visits for each character; the fort was built by one of the
camps in an old war between them.

- **Half A, the rules all three share, is built:** `server/dungeon.js`; in area
  files "dungeon:", "each:", "lair:" and "fits:" (explained at the top of
  `server/areas.js`); tests in `test/dungeon-rules.test.js`.
- **Half B, the fort itself, is built** (the user: "Build the fort"):
  `areas/hill-fort.txt`, east from the Windward Slope; Olen in
  `quest-script.js`; "help dungeons"; tests in `test/hill-fort.test.js`. What
  Claude added while building, and the measured whole visits, are in the draft,
  sections 4 and 5.

**Level 50 is approved and built** (`design/archive/ruin-draft.md`; the user: "Build
it", 22 December 2026), with its three recommendations: a brother and sister
run the *Ruin* on borrowed money; she can be beaten again and again, like
Grell; and the fights stay as they are for groups without a priest, in both
dungeons, until real groups have tried them. `areas/ruin.txt`, east from the
Pressure Ridge; Eyla in `quest-script.js`; tests in `test/ruin.test.js`.

**Level 75 is approved and built** (`design/archive/keep-draft.md`, 22 December 2026).
The user: "Asta gives up, Vigmar's story jibes with the giants having internal
squabbles, that priest thing seems like something for some testing." Tested:
harder bosses hurt groups without a priest far more than groups with one, so
the fights stay as drafted. `areas/keep.txt`, south from the Stone Landing;
Halvar in `quest-script.js`; tests in `test/keep.test.js`.

**The white dragon is approved and built** (`design/archive/dragon-draft.md`; the user:
"Build it", 22 December 2026): `areas/north-pass.txt`, tests in
`test/dragon.test.js`. With its three recommendations: Kethis gives up instead of
dying; everyone who fought her gets one item each time, never a repeat; and the
Serpents set her to watch their road, and she stayed because she liked it. New
rules, in area files: "up to 10" on a "dungeon:" line, "pass:", "breathes:",
"hoard:" and "gives:". **How often players should win** (agreed by the user the
same day; table in the draft, section 5): about 50-60% against her with a priest,
35-50% without, 20-40% alone, 65-75% for a dungeon's last boss, 80-90% for a
miniboss. Kethis and the three dungeons' bosses are tuned to it; the bosses
outside them followed (7.20). The minibosses in the
Ruin and the keep were then eased to about 90% ("Ease them a little"), because
whole visits were too hard without a priest. "shuts:" keeps anyone who fell or fled out of a boss's fight until
it's over. Settled by the user before that:

- **Where:** "far to the north", with "entrances both from the beastlands and
  from the ice, so if you were level 100 you could have a short cut between the
  two regions that would let you skip going back to town. It would be on the
  backside of the mountains that Iron Torvah is on the south side of."
- **Why she's there:** "She's always been there, since the Serpent Empire."
- **The fight:** it "should scale up to 10 people, with unique dragon and frost
  themed items."

### 7.18 Abyssal across the whole game (22 December 2026)

- **The user:** "People from that Black Keep speak Abyssal which sounds kind of
  like the Black Speech from the lord of the rings, the names, etc. should
  reflect that, in fact through out the whole MUD should reflect that where ever
  the Black Keep is involved and there are names, clues, or any writing.
  Additionally all demons speak the same same language and demon lords. The
  Beastmen speak a mix of it and Low Tennec from the Empire."
- **The rules, the word list and every old and new name** are in
  `design/abyssal.md`. Read it before writing anything for the Black Keep, a
  demon, a demon lord's cult or a beastman.
- **Done:** twelve names changed; Abyssal, or Abyssal and Low Tennic, in the
  ships' names, orders, tallies, altars, spells, letters and shouts. Every clue
  still gives its meaning in Common. No fight, reward or room changed.
- **Claude's choices, for the user to change:** the words themselves; the three
  ships' Abyssal names; Ozrek, Khorvun and Yaghra take half Tennic names because
  they live beside the Empire, while Ghorrak keeps his; Dov and Eyla keep theirs
  because they aren't Black Keep people.
- Sections above this one, and the older drafts, still use the old names.

### 7.19 The smugglers' den, the sewer dungeon (23 December 2026)

- **The user:** "the sewer dungeon should be for levels 15-20, 6 rooms, and
  basically be a thief and smugglers den. One boss who maybe has some sort of
  attack animal with him. There should be stuff for scouts here equipment-wise."
  The draft (`design/archive/sewer-draft.md`) was approved with its three
  recommendations ("Build it"):
  1. The den matches the group's average level, rounded up, from 15 to 20. One
     fixed strength was won about 5% of the time at 17 and 90% at 20.
  2. A back way out: once Krupa is dead, a ladder to the menhir outside the west
     gate, out only.
  3. Krupa's gang steals the city's powder, which is why Taras Icebreak's kegs
     often come up short.
- **Claude's choices, for the user to change:** Havel Krupa, a fur trapper turned
  thief; Button, his wolverine; the three rare pieces for scouts.

### 7.20 Bosses outside the dungeons fit the fight (23 December 2026)

- **The user:** "now extend the win-rate targets to fights outside the dungeons".
  Asked how, the user picked "Fit the group" (a boss gets stronger as more players
  join, never weaker during the fight) and, for one player alone, "20-40%, like
  Kethis".
- **Built** for all 22 named monsters outside the dungeons
  (`design/archive/boss-odds-draft.md`): main bosses are won 65-75% of the time, lesser
  ones 80-90%, about 30% alone.
- **Claude's choices, for the user to change:** which bosses count as lesser;
  healers count as joining; what a boss pays doesn't change; and if you fall or
  flee you can't go back until the fight is over, as in the dungeons.

### 7.21 Groups and chat (23 December 2026)

- **The user** picked "Groups and chat" from five suggested improvements, added
  "you'll also need a 'leave' command to leave a group", then "Build it", which
  accepts the draft's three recommendations: chat reaches everybody playing (with
  "chat off"); tells and group talk stay private from GMs, and nothing is saved;
  and "enter" takes only your group when you have one. The lighthouse does the
  same, which replaces "Whoever is in the room" for people in a group.
- **Built** (`server/groups.js`, `design/archive/groups-draft.md`): tell, reply, chat,
  ignore, groups of up to ten, following, and the Group box on the page.
- **Claude's choices, for the user to change:** "leave" means "out" only when
  you're not in a group; "quit" gives up your place at once, while a dropped
  connection keeps it for ten minutes; a GM who turns invisible leaves their
  group; an ignored player isn't told; ignoring somebody doesn't hide what they
  say to a group you're both in.
- **Doesn't change:** experience, coins, loot and fights.

### 7.22 The fight panel (23 December 2026)

- **The user:** "draft the fight panel", then "Build it", which accepts the draft's
  three recommendations: words and a five-step bar for monsters, not exact Hits;
  the skill buttons stay when you're not fighting; and Flee works on one click.
- **Built** (`server/fight-panel.js`, `design/archive/fight-panel-draft.md`): the Foes box,
  foe numbers ("kill 2"), "fight", the skill buttons, the Help row, Flee and Drink.
- **Claude's choices, for the user to change:** foe numbers are the same for
  everybody fighting in the room; "fight rat" means "kill rat"; the two holds share
  one button, as "cast hold" already picks between them; Call back's button only
  starts the command, as it needs a name; clicking a grey button prints its reason;
  and on a short window the map shrinks during a fight.
- **Doesn't change:** any fight rule.

### 7.23 Better dungeon loot (23 December 2026)

- **The user:** "draft the better dungeon loot", then "Build it", which accepts the
  draft's three recommendations: each player rolls for themselves; 35% at a
  miniboss and 50% at the last boss; and Asta still leaves nothing.
- **Built** (`design/archive/dungeon-loot-draft.md`): fourteen new rare pieces in the hill
  fort, the *Ruin* and Shut-Gate Keep, and a second bonus on the three that were
  there. Krazhul's call is now Strength +4 and Dexterity +2.
- **Open, for the user:** the bosses were set against plain gear. With two or three
  good pieces, these or mastercrafted, players win more often than the targets say.
  Should the bosses be set against better gear?
- **Doesn't change:** the bosses, coins, experience, the smugglers' den and Kethis.

### 7.24 Bosses for players with good gear (23 December 2026)

- **The user:** "Draft it", then "Build it", which accepts the draft's three
  recommendations: bosses expect the gear a player finds at 6 mastercrafted drops in
  each five levels; Kethis goes up too; and dungeon bosses pay more, as their pay
  follows their Hits.
- **Built** (`design/archive/boss-gear-draft.md`): all 36 bosses have more Hits, and the
  same damage. The targets haven't changed.
- **Claude's choice, for the user to change:** the keep's minibosses are won about
  90% of the time, like the *Ruin*'s, because longer fights wore out groups with a
  mage.
- **This answers the open question in 7.23.** The strengths and win rates in the
  older drafts are from before this change.

### 7.25 Faster leveling past 40 (23 December 2026)

- **The user:** "draft the faster leveling after 40", then "Build it", which accepts
  the draft's three recommendations: rest speeds up to four times at level 100; 85
  kills a level stays; daily patrols past 40 pay 5% of a level.
- **Why rest and not kills:** 77 to 86% of the time a kill takes past 40 was waiting
  for Hits. Alone, using camps, 40 to 100 goes from about 359 hours of hunting to
  251 (simulated).
- **Claude's addition, for the user to change:** below a patrol's level, you get the
  same share of your own level.

### 7.26 Factions (23 December 2026)

- **The user:** "draft the factions", then "Build it", which accepts the draft's four
  recommendations: the city, the camps and the free giants; the ice hunters count as
  part of the camps; standing never goes down; and both choices as written.
- **Built** (`design/archive/factions-draft.md`, `server/standing.js`): points for stories,
  patrols, choices and one enemy each; "standing" and a line in "score"; two warmer
  greetings for each person; up to 10% off in the city, and one good less from
  Brannoc; one gift from each group.
- **Claude's choices, for the user to change:** the three gifts (the gate guard's
  belt, the cord of the camps, Gritha's thimble) and all the greetings; warmer
  greetings are said even when somebody has no work for you; where a story has changed
  what somebody says, the warmer greeting comes after it; and shot is priced by the
  ten for people with a discount.
- **Doesn't change:** any fight, and nothing is locked.

### 7.27 The Short Count, the first quest for friends (23 December 2026)

- **The user:** "draft the first quest for friends of the city", then "Build it", which
  accepts the draft's five recommendations: only after The Noises Below; the same
  reward for both endings; Jasko's brother Ignac died in the mines; Stevko is Taras's
  nephew; and "he" for Taras and Bogdan.
- **Built** (`design/archive/short-count-draft.md`): four steps (the draft's three, and
  crawling back out before the roof comes down) and what goes in Taras's book. New: Stevko Icebreak, Jasko Mardelve, a ram-headed digger who doesn't attack
  first, and Taras's blasting whistle.
- **New for quests:** `friends: 'city'` keeps a quest for a group's friends, and a
  shopkeeper can give quests (`keeper: true`).

### 7.28 Washed Hands, the first quest for friends of the camps (23 December 2026)

- **The user:** "draft the first quest for friends of the camps", then "Build it",
  which accepts the draft's five recommendations: the hunters' camp was burned because
  it took Arvo in; the choice is where he lives; level 48 on the sea ice; the tracker
  can be talked round by a prayer; and Arvo is Toruk's brother.
- **Built** (`design/archive/washed-hands-draft.md`): four steps and the choice, which gives no
  points. New: Arvo Far-Spear, a red-handed tracker on the Shore Ice who doesn't attack
  first, and Arvo's mittens. No new rules.
- **Small change:** anybody with a choice for you now asks it as soon as you hand in
  their quest (Oskel too), and not the next time you talk.

### 7.29 The Big Pot, the first quest for friends of the free giants (23 December 2026)

- **The user:** "draft the first quest for friends of the giants", then "Build it",
  which accepts the draft's five recommendations: a lighter story; the choice is what
  happens to the pot; the pit cook stays in the camp; the camp's young ones go hungry
  without it; and "she" for the drum-runner at the door and the war hound.
- **Built** (`design/archive/big-pot-draft.md`): three steps and the choice, which gives no
  points. New: only the copper rivet. The pit cook and the war hound were there already.

### 7.30 Ready-made test characters and a daily copy of the saves (23 December 2026)

- **The user:** "Draft it", to the first of five suggested improvements (test
  characters, with the saves backup included), then "Build it", which accepts the
  draft's three recommendations: they live in the real game on your GM account; stories
  more than ten levels below count as finished; and 14 days of saves are kept.
- **Built** (`design/archive/test-characters-draft.md`, section 12): a box on the GM screen to
  make and delete them, "gm remake", and a copy of the saves each day with
  "restore-saves" to put one back.
- **Doesn't change:** any fight rule, monster, price or drop.
- **Found:** the boss simulator counted gear twice, so the bosses were much harder than
  their targets (7.31).

### 7.31 Bosses set with the stats players really have (23 December 2026)

- **The user:** "Fix bosses first", before committing 7.30.
- **Built** (`design/archive/boss-stats-draft.md`): the simulator uses the stats the game allows,
  and all 36 bosses have fewer Hits, by about 15-45%. Same targets, same damage.
- **Replaces** the Hits in 7.24.

### 7.32 Boss moves (23 December 2026), built

- **The user:** "draft the boss moves", the second of five suggested improvements.
- **Draft:** `design/archive/boss-moves-draft.md`. The last boss of each of the four dungeons gets
  one move, with a warning two rounds before and an answer, "dodge" or "brace".
- **The user:** "Build it", asked with all three recommendations: the warning shows only
  what the boss does, with no hint of the answer; 8 seconds; these four bosses first.
- **Built:** section 9 of the draft has the code, the small choices and the measured odds.
- **Later:** moves for the other bosses, once the user has played these.

### 7.33 Ready for friends: logins and scrolling (23 December 2026), built

- **The user:** "Start on it", the last of the small ones in the five suggested
  improvements. The numbers and choices below are Claude's, and easy to change.
- **Logins:** after 5 wrong passwords in a row for a name, the next try waits 30 seconds,
  then 1, 2, 4 and at most 5 minutes. The right password clears it, and so do 15 minutes
  without a wrong one, or restarting the game. It counts each PC (address) separately, so
  somebody guessing at a friend's name from another PC doesn't lock the friend out. 20
  wrong ones from one PC over all names wait too.
- **Measured before:** 25 wrong passwords a second, without limit, and the game stood
  still for up to 0.8 seconds. After: 5 were checked and the rest refused at once.
- **Scrolling:** new text moves the page down only if you're at the bottom. If you've
  scrolled up it stays put, and a "New text" button takes you down. Sending a command, typed
  or clicked, also takes you down.
- **For the hosting step:** everybody behind a tunnel or proxy would look like one address,
  so the limits need its real-address header then. There's still no limit on new accounts,
  and passwords aren't encrypted on the network.

### 7.34 High-level balance (23 December 2026), built

- **The user:** "draft the high-level balance", then, asked the draft's three questions:
  "1 0.12 2 agreed 3 let's go 1.5 then".
- **Built** (`design/archive/high-level-draft.md`): past level 50, each level a monster is above
  you counts for more, up to 9% at 100. Holy warriors gain +1 Hit a level and +1 weapon
  damage every five levels, from 40 to 80.
- **Replaces:** Arcane focus's growth (it stays at 15%), and the doubled Skyfall (now 1.5
  times its first strength).
- **Kethis** came out too hard for five or more players. The user: "Lower his Hits". Down
  1 to 4% for those groups, and back on target (section 8 of the draft).

### 7.35 Side stories past level 40 (23 December 2026), all six built

- Claude suggested this, as one of three things to do next: "short side stories with an
  unusual item at the end".
- Facts Claude found: the stories that exist from 40 to 100 all sit in the second half of
  their region (46, 48, 49; 56, 59; 66, 69; 76, 79, 80; 85, 88, 89; 94, 97, 99), so the
  first few levels of each region have only patrols. Every story reward so far is a plain
  stat bonus. Of the lighthouse's four adventures, the cultists and the slimes are agreed
  but not drafted, and they're for about levels 16 to 20.
- **The user's picks:** "Six (Recommended)", which is one near the start of each ten levels,
  built two at a time; "A mix" for the items, mostly useful ones with one or two small fight
  tricks for the weak classes; "Side stories first (Recommended)", with the lighthouse's
  cultists and slimes next; and "Existing places plus a few rooms (Recommended)", one to
  three new rooms a story.
- The draft is `design/archive/side-stories-draft.md`. Every story, name, line and item in it is
  Claude's proposal.
- **The user on the first version:** "that door thing makes zero sense, go back over those and
  check for coherency and quality." So the level 82 story, The Blue Door, was thrown out and
  replaced with The Smith's Hammer, and the other five were checked against the map and
  tightened. The items and their strengths are unchanged, except that the door-board became
  Sumi's arm guard, with the same trick.
- **The user's answers:** keep all six; the dwarf history fits; count the first four "for half"
  toward standing (5 points each); the arm guard is "fine as it is", bosses included; half pay;
  the tent and whistle once an hour; the bell sets a foe back one step. All in the draft's section 12.
- The user asked for questions as click-through choices.
- **"Build them":** the first pair, The Good Tent (42) and The Trial Run (52), is built with the
  draft's words. Small choices Claude made while building, for the user to change:
  - The tent can't be pitched with a monster there, in a dungeon, beside a menhir, or where
    there's already a place to rest. It comes down if its owner leaves the room, and it still
    needs the full hour.
  - The whistle takes everyone in your group who is in the room and not fighting. It doesn't
    work on the ships, in the caves or in the city under the ice.
  - Osku says he has borrowed some other dogs, because Inka has his team during the story.
  - Once Inka has the team, the words of "travel ice" change too.
  - The White Plain's description now mentions the line of red flags to the east.
- **"Build the next two":** The Good Plates (62) and Half the Water (72) are built with the
  draft's words. Small choices Claude made while building, for the user to change:
  - The glass can't hear into a dungeon you haven't entered, or past a foe that bars the way.
    It works past everything else, and doesn't bring you out of hiding.
  - Several of the same monster are said once, with how many there are.
  - The New Pond is west of the High Terraces, and Orvar's house is beside it.
  - The Cold Kitchens' description now mentions a low door and the sound of scrubbing.
  - Dorotka and Signe have a line for someone the city or the giants trust, and one for a friend.
- **"Build the last two side stories":** The Smith's Hammer (82) and What the Carter Said (92)
  are built with the draft's words. Small choices Claude made while building, for the user to change:
  - The arm guard stops ordinary blows only, which is what was measured: not a boss's big move,
    a dragon's breath, venom or fire. It's hammered straight as soon as the fight ends.
  - The bell works for any class with a bow or a loaded gun. The user: "equipped", so one in
    your pack doesn't count. Only scouts were measured.
  - Sumi says where Hanjo goes in the mornings before she offers the work, so that players know
    where to look for him. He waits at the Way-House until you've talked to her.
  - "follow the sound" works on the West Road, and does the same as "sneak".
  - The copied horse counts as an animal, like the wrong wolf.
  - The Shrine Grove and the Quiet Fields now mention what can be heard next door.
  - The numbers as built are in the draft's section 13. Told that the arm guard now helps more
    on bosses than the draft said, the user: "yeah it's good."

### 7.36 More of the docks (23 December 2026), built

- The user: "work on the next area draft". No next area was on the plan, so Claude asked. The
  user picked "The docks (Recommended)" over the hidden city and a level 35 to 40 dungeon.
- **The user's picks:** the story "Both, linked" (the last ships before the ice as everyday
  work, and the horn's story once); the ice devil "A sea beast (Recommended)"; levels "8 to 12
  (Recommended)"; size "About 8 rooms (Recommended)".
- The draft is `design/archive/docks-draft.md`. Every name, line, foe and item in it is Claude's
  proposal, except Vesna Morak, the Gull's Rest and Sea Square, which were approved in
  November 2026.
- **The user's answers to the draft:** Morak killed the ice devil and Brakka never owned up,
  "Keep it (Recommended)"; the ship "Stuck till spring (Recommended)"; the ice devil "Level 13
  (Recommended)"; the Gull's Rest a place to rest, "Yes (Recommended)". Then: "Build it".
- **Built** the same day. The ice devil came out harder than the draft's numbers (52 to 91%
  alone at level 12), and the draft's section 10 has those and Claude's small calls.

### 7.37 The Prefect's Park, a dungeon for levels 35 to 40 (23 December 2026), built

- The user asked "what's your idea for a level 35-40 dungeon?" Claude pitched a hunting lodge
  with a "Margrave". The user: "he wouldn't be a margrave, the Empire has kind of a Song/Yuan
  era China vibe, so the title and name would reflect that." So it became an imperial hunting
  park with a prefect, and the World Bible now says "in the Song and Yuan eras".
- **The user's picks:** "The calf (Recommended)", let out so that the mastodon leaves; "He
  gives up (Recommended)"; prisoners "Freed at the end (Recommended)", with no quest; "15
  rooms (Recommended)". Then: "Build it", with the draft's three recommendations.
- The draft is `design/archive/park-draft.md`; section 9 is what was built and measured. Every name,
  line, foe and item in it is Claude's proposal.

### 7.38 A lighter page, and faults kept apart (24 December 2026), built

- The user asked for "5 improvements" and "two things you would remove to improve
  performance". Then: "Build those three", the two removals and the third improvement. The
  other four are only suggestions so far: risk in the quests' sneak, pray and read; playing
  what's built; movement keys; and the class balance at the top. The numbers below are
  Claude's, and easy to change.
- **Old text goes.** The page keeps its newest 1,000 messages. While you're scrolled up
  reading, nothing goes until there are 5,000. Before, a new line took 9 ms with 5,000
  messages on the page and 39 ms with 20,000.
- **Only what changed is sent.** The map, the gear list and the skill buttons go to the page
  when they change, not with every status update. Five minutes of resting at level 100 went
  from 1.8 MB to 0.1 MB, and 300 walked rooms from 1.8 MB to 0.7 MB.
- **A fault stays in its own part.** One error in, say, the patrols used to stop everything
  after it in that second, so nobody healed. Now each part of the once-a-second tick, each
  fight and each player's rest is kept apart, and each part's errors are logged on their own.
- No game rule changed, and the three fingerprints are the same.

### 7.39 Risk in the quests' other ways (24 December 2026), built

- **The user's picks:** "Quest risk (Recommended)" as the next piece, then "Start at 50%
  (Recommended)", "One line per way (Recommended)", "Yes, in words (Recommended)" and "Build
  it (Recommended)". The details are Claude's, from the draft the user approved
  (`design/archive/quest-risk-draft.md`).
- **The rule.** Sneaking, praying, reading or talking at a quest task with a foe is a roll:
  50%, 3% for each point of your own Dexterity, Spirit, Intellect or Will over or under 10
  (gear doesn't count), less 5% for each level the foe is above you, 10% if it's tough, 20%
  if it's named, 5 to 95%. Sneaking adds the ancestry bonus for hiding.
- **A failure** brings the foe down on you, and shuts that way for 10 minutes. The other ways
  stay open. Beating the foe still does the task. The experience for success is unchanged.
- **Nothing rolls** when the task has no foe, or its foe is dead or fighting somebody else.
  The grey zone is unchanged.
- **"look" gives the odds:** easy (80% and up), fair (60%), risky (40%), hard.
- **At the quest's own level** a class's best way works 73 to 84% of the time.
- **Known gap:** abandoning a story and taking it again forgets the 10 minutes, though it
  means going back to the giver and starting over.
- **Not measured:** groups, and real players.

### 7.40 Class balance at the top (24 December 2026), built

- **The user's picks:** "Class balance at the top (Recommended)", then "2.1% less a level
  (Recommended)", "+6 Attack, trim Judgment (Recommended)", "Up to +8 damage (Recommended)"
  and "Build it (Recommended)". The numbers and the reasons are in
  `design/archive/top-balance-draft.md`.
- **Mages:** spells never miss, so past level 50 they do less to a monster above you: 0.4% a
  level at 60, up to 2.1% at 100. Skyfall is unchanged.
- **Holy warriors:** +6 Attack, growing in from 80 to 90. Judgment does half as much again,
  not double.
- **Scouts:** Steady hand does up to 8 more, growing in from 70 to 100.
- **Kethis** has 3 to 5% more Hits for six to ten players.
- **Kethis against five players** is won 58% of the time (target 48). The user: "Leave five
  alone".
- **Seen:** priests win 80 to 95% alone against five of the top bosses, where the others win
  0 to 46%. (Changed the same day: 7.41.)
- **Not measured:** real players, Ilomadar's and Krakatal's holy warriors, plain shop gear,
  and groups of ordinary monsters.

### 7.41 Priests' Defence (24 December 2026), built

- **The user's picks:** "Priests against bosses", then "Half", "At every level" and "Build it
  (Recommended)". Claude had recommended two thirds, fading in from level 40 to 60. The
  numbers are in `design/archive/priest-defence-draft.md`.
- **Why:** gear's Spirit added to a priest's Defence without limit, so at 100 bosses landed
  only 6 to 7% of their blows, and priests beat them alone 78 to 94% of the time.
- **The rule:** for a priest's Defence, half the Spirit from gear counts, rounded down. Healing,
  spells and Power still use all of it. Holy warriors are unchanged.
- **Now** they win 37 to 70% alone against the same five bosses. No boss needed new Hits.
- **The class skills fingerprint** is now fa3e1aec4762 (it was bbc65eda2884).
- **Not measured:** real players, plain shop gear, whole dungeon visits, and priests of Praxas
  and Krakatal past level 50.

### 7.42 Strengths and weaknesses for the top bosses (24 December 2026), built

- **The user's rule for balance:** "some bosses and creatures should be harder for some classes
  and easier for others, that's just games in general. If they are all 100% equally balanced
  for all classes it would be boring and un-strategic."
- **The user's picks:** "All eight", ""consider" says it too", "Build it", and "Use them" for the
  new lines. The traits, lines and numbers are in `design/archive/boss-traits-draft.md`.
- **What it does:** scouts win 42 to 47% alone against four of the eight, where their best was
  24%. Each boss is as hard overall as before, by changing its Hits.
- **A correction:** mages did not lack a good top boss. The simulator's test mage ignored element
  weaknesses and never cast Slow. It does both now in the --dungeon, --visit, --boss and
  --named runs (--old-mage for the old way), so `sim/tune-bosses.js` uses the better mage.
- **Seen, not changed:** with that mage, teams beat these eight bosses 72 to 97% of the time,
  where the targets are 70 or 85%. Other bosses weren't checked with it.
- **Not measured:** real players, five or more players, priests of Praxas and Krakatal, guns, and
  warriors who change weapons to suit the boss.

### 7.43 Slow on bosses (24 December 2026), built

- **The user's picks:** "Bosses against good mages", then "6 rounds, once a fight", "Keep her Hits"
  (Kethis) and "Build it". Claude had recommended 4 rounds, and more Hits for Kethis. The numbers
  are in `design/archive/boss-slow-draft.md`.
- **Why:** Slow cost 3 Power and halved a boss's attacks for the whole fight, for everybody. Four
  players won about 12 points more often than the targets; with no Slow, about 1.
- **The rule:** with two or more people fighting it, a boss shakes Slow off after 6 rounds, and it
  won't take twice in a fight. One on one it still lasts the fight. Ordinary monsters are as before.
- **Now** three and four players win about 8 points over target.
- **Kethis stays easy for good mages, on the user's word:** she is weak to fire, and five or more
  players win 93 to 98% (targets 48 to 51%).
- **Not measured:** real players, ordinary monsters with the better mage, and whole dungeon visits.

### 7.44 The keep without a priest (24 December 2026), built

- **The user's picks:** "The keep without a priest", then "Fix it" and "Leave them" (the keep's
  bosses don't change). The numbers are in `design/archive/keep-no-priest-draft.md`.
- **A bug in every group fight:** when a friend landed the killing blow, your own fight never
  ended, so your next one began with your once-a-fight skills used up. Now it ends within a
  second, with "The fight is over."
- **The visit test had two faults:** test players never picked up a weapon they fumbled, and
  scouts set one snare a visit. Every whole-visit number from before this is too low for groups.
- **Now** four without a priest finish 82 to 86% of keep visits (65% with the bug), and teams with
  a priest 93 to 100%. The lowest is a scout and a mage, about 70%.
- **Not measured:** real players, and whole visits to the other dungeons.

### 7.45 Walking saves less, and quicker checks (24 December 2026), built

- The user asked again for three improvements, two removals "to improve performance" and two
  additions, then: "Build the two removals". The numbers below are Claude's, and easy to change.
- **Walking and sneaking** no longer write the save file at every step. The room is saved within
  5 seconds, in a fight or out of one. Everything else saves at once, as before: fights, items,
  quests, deaths, journeys, dungeon doors and leaving the game.
- **The cost:** if the game is force-stopped, up to 5 seconds of walking are lost. Checked on a
  running server.
- **Measured:** a walked room takes the server 0.3 ms, down from 1.3 ms.
- **The checks** (`npm run check-all`) take 16 to 30 seconds, down from 60, depending on what
  else the PC is doing. The tests' made-up passwords are scrambled the quick way, the combat
  fingerprints are worked out once instead of twice, and the parts run side by side. Every test
  still runs. Real passwords are scrambled as slowly as ever, and a test checks that.
- No game rule changed, and the three fingerprints are the same.
- **Suggested:** the journal says who near your level has work and where (built, 7.46); story
  tasks that work differently from fight, sneak, pray or read, which 60 of 67 offer (built for
  five stories, 7.47). Not picked: a private log
  of real fights, to balance from; the hidden city as a place to live, not a hunting ground; and
  stories of what you've done that spread from the Pig and Shield, a bit wrong each time.

### 7.46 The journal says who has work (24 December 2026), built

- The user: "Draft the journal", then "Build it". The draft is `design/archive/journal-draft.md`.
- **The user's picks:** it shows by itself when you have no quests, and any time with
  `journal work`; a region you haven't been to is named without the person; stories you passed
  by are counted in one line, and `journal work` says who has them.
- **Claude's, and easy to change:** work from 5 levels below you to 3 above, three people at most,
  stories first, and "Later on" when no story is near. The grey zone keeps its plain journal.
- **Behind the Last Door** is never named until a character has been there. So from level 92 to
  100 the journal has nobody to name until then.
- No quest, reward or fight changed, and the three fingerprints are the same.

### 7.47 New kinds of story task (24 December 2026), built

- The user picked "Varied story tasks", then "Approve and build". The draft, with every line of
  text, is `design/archive/story-tasks-draft.md`.
- **The user's picks:** all five stories at once; a mistake costs nothing; and at the pump, "for
  light fire box a mage could start it with a fire spell too. kick pump a warrior can bash it as
  well".
- **Work it out:** The Cold Altar (8) and The Drowned Gallery (20). You do a few things in order,
  and something in the room says which order.
- **Follow a trail:** The Walkers (56). There's a sign in each room on the way, and none the wrong
  ways. The journal keeps the last one. Reaching the hall by any road will do.
- **Talk them round:** The Good Tent (42) and A Place at the Table (97). You choose what to say.
- Foes, odds, experience and rewards are the same, and so are the three fingerprints.

### 7.48 Six more stories with the new tasks (24 December 2026), built

- The user picked "More varied story tasks", then "Build all six". Every line of text is in
  `design/archive/story-tasks-2-draft.md`.
- **Work it out:** The Short Count (36), where you set the charge, and The Long Song (59), where
  you turn the great wheel to the word for "sleep" and get rid of its pin.
- **Follow a trail:** The Shut Door (66), after Issa's footprints.
- **Talk them round:** Washed Hands (48), Half the Water (72) and The Smith's Hammer (82).
- Eleven stories have the new tasks now. The other 20 with tasks keep the old four ways on
  purpose, so that the new ones stay a surprise. What the Carter Said and The Burnt Camp were
  looked at as trails, and their routes have almost no choices.
- Foes, odds, experience and rewards are the same, and so are the three fingerprints.

### 7.49 Keelrest and the late airship (24 December 2026), built

- The user asked what had happened to the delayed airship. Nothing had: it was one line of
  Ivas's. Of three ideas from Claude they picked the third, that the crew had taken her.
- **The user's design:** "a small island out on the sea to the south outside of Torvah's harbor
  that has a tribe of whalers and fisher folk that bunker down in the deep winter. The crew bribed
  them with luxury goods to lie for them and the airship is down and hidden in a valley in a wooded
  part of the island", under green-painted whale skins, with "the flight bags deflated and the
  elemental rings in a dormant state". The islanders brought the crew into town after dark.
- **Picks:** Petr Solny asks; levels 25 to 30; about 12 rooms; Kalymnos families.
- **The name:** the user didn't like "The Thumb". Claude's second name, Keelrest, was built.
- The story is Overdue (27), with a choice at the end about what Petr tells the owners' agent. Two patrols.
- Everything is in `design/archive/airship-draft.md`; section 10 says what changed while building.
- The three fingerprints are the same.
