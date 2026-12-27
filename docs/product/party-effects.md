# Party and raid effects

What each class brings to its party or to the raid in World of Warcraft: Forever (level 60), and how Raid Night
builds the in-game groups of five from it. The raid page shows the result under **Line-up**, **In-game groups**.

Every entry comes from the game client's spell data, build 1.60.1, and gives its spell id so that anyone can check
it. The table the planner reads is in `apps/api/src/lib/groups/` (`groups.effects.*.ts`); this page is its readable
form.

## What changed from older versions

In Forever most damage effects reach the whole raid: Windfury, Strength of Earth, Grace of Air and Flametongue
totems, Battle Shout, Leader of the Pack, Moonkin Aura, Trueshot Aura and the wolf's Furious Howl. Which party a
warrior or a rogue sits in no longer decides their damage.

What still reaches only the party is mostly mana, healing and defence: Mana Spring and Mana Tide totems, the Shadow
priest's Dark Inspiration and Vampiric Embrace, the paladin's Devotion, Retribution and Concentration auras, and the
Imp's Blood Pact. Those decide who sits with whom.

Several heals land on the party of their target, wherever the healer sits: Prayer of Healing, Wild Growth and
Light's Vigil. Chain Heal stays inside the party when it is cast on a party member. That is why the planner no
longer puts one healer in every party: a healer heals other parties as well as their own, and healers gain more from
sitting with a shaman's mana totems and a Shadow priest.

## The effects, by class

Reach: **Party** is the party of the player who runs it. **Target's party** is a heal on the party of whoever it
is cast on. **Raid** is every raid member in range.

### Shaman

| Effect | Spell | Reach | What it gives | Who gains | Needs | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- |
| Mana Spring Totem | 10497 | Party | Mana regeneration for the shaman's party: 10 mana every 2 sec, 30 yd (+25% with Restorative Totems) | healers, casters, other mana users | nothing | Parties are built around it |
| Mana Tide Totem | 1325256 | Party | A burst of mana for the shaman's party: 363 mana every 3 sec for 12 sec, 5 min cooldown, 30 yd | healers, casters, other mana users | talent Mana Tide Totem (Restoration, row 4) | Parties are built around it |
| Healing Stream Totem | 10463 | Party | A small constant heal on the shaman's party: 11 health every 2 sec, 30 yd (+50% with Restorative Totems) | tanks, melee, everyone | nothing | Parties are built around it |
| Stoneskin Totem | 10408 | Party | Less physical damage per hit for the party: -30 physical damage per hit, 30 yd | tanks, melee | nothing | Depends on the boss: known, not counted |
| Windwall Totem | 15112 | Party | Less ranged damage per hit for the party: -64 ranged damage per hit, 30 yd | everyone | nothing | Depends on the boss: known, not counted |
| Tremor Totem | 8143 | Party | Removes Fear, Charm and Sleep from the party: Pulses while it stands, 30 yd | everyone | nothing | Depends on the boss: known, not counted |
| Grounding Totem | 8177 | Party | Takes one harmful spell aimed at a party member: One spell every 10 sec, lasts 45 sec, 15 sec cooldown | everyone | nothing | Depends on the boss: known, not counted |
| Poison Cleansing Totem | 8166 | Party | Removes poison from the party: 1 poison every 5 sec, 30 yd | everyone | nothing | Depends on the boss: known, not counted |
| Disease Cleansing Totem | 8170 | Party | Removes disease from the party: 1 disease every 5 sec, 30 yd | everyone | nothing | Depends on the boss: known, not counted |
| Chain Heal | 10623 | Target's party | A heal that jumps inside the party when cast on a party member: 474 to 539, two jumps at half strength each | tanks, melee, healers | restoration spec | Players who stand together sit together |
| Windfury Totem | 10614 | Raid | Extra attacks for everyone in melee: 20% chance of an extra attack with +246 attack power, 30 yd | melee, tanks | nothing | Covered once for the raid |
| Strength of Earth Totem | 25361 | Raid | Strength for everyone in range: +53 Strength, 30 yd | melee, tanks | nothing | Covered once for the raid |
| Grace of Air Totem | 25359 | Raid | Agility for everyone in range: +89 Agility, 30 yd | melee, hunters, tanks | nothing | Covered once for the raid |
| Flametongue Totem | 16387 | Raid | Fire damage on melee hits: About 17 to 55 Fire damage per main-hand hit, 30 yd | melee | nothing | Covered once for the raid |
| Fire Resistance Totem | 10538 | Raid | Fire resistance: +60 Fire resistance, 30 yd | everyone | nothing | Depends on the boss: known, not counted |
| Frost Resistance Totem | 10479 | Raid | Frost resistance: +60 Frost resistance, 30 yd | everyone | nothing | Depends on the boss: known, not counted |
| Nature Resistance Totem | 10601 | Raid | Nature resistance: +60 Nature resistance, 30 yd | everyone | nothing | Depends on the boss: known, not counted |

### Paladin

| Effect | Spell | Reach | What it gives | Who gains | Needs | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- |
| Devotion Aura | 10293 | Party | Armor for the paladin's party: +735 armor, 30 yd | tanks, melee | nothing | Parties are built around it |
| Retribution Aura | 10301 | Party | Damage back at whatever hits a party member: 20 Holy damage per hit taken, 30 yd | tanks | nothing | Parties are built around it |
| Concentration Aura | 19746 | Party | Casts of the party are not pushed back when hit: 35% chance to ignore pushback, 30 yd | healers, casters | nothing | Parties are built around it |
| Fire, Frost or Shadow Resistance Aura | 19900 | Raid | Resistance to one school: +60 resistance, 30 yd (Fire 19900, Frost 19898, Shadow 19896) | everyone | nothing | Depends on the boss: known, not counted |
| Light's Vigil | 1311595 | Target's party | Holy Shock on the marked target also heals that target's party: 700 to 740 to the target's party, 6 sec cooldown | tanks, melee, healers | holy spec; talent Light's Vigil (Holy, row 7) | Players who stand together sit together |
| Greater Blessings | 25898 | Raid | Kings, Might or Wisdom for a whole class: +10% stats, +133 melee attack power or 40 mana per 5 sec, 1 hour | everyone | nothing | Cast before the pull |
| Oath of Light | 1328548 | One player | Bigger heals from this paladin on one sworn player: Holy Light +600, Flash of Light +350, Holy Shock +600 | tanks | holy spec; talent Oath of Light (Holy, row 4) | Assigned by the leader |

### Priest

| Effect | Spell | Reach | What it gives | Who gains | Needs | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- |
| Dark Inspiration | 1326159 | Party | Spirit for the priest's party: +15% Spirit for 10 sec after Mind Blast or a full Mind Flay | priest and druid healers, healers, casters | shadow spec; talent Dark Inspiration (Shadow, row 4) | Parties are built around it |
| Vampiric Embrace | 15286 | Party | Heals the priest's party for a share of the priest's Shadow damage: 10% of Shadow damage to each party member, 30 yd | tanks, melee | shadow spec; talent Vampiric Embrace (Shadow, row 4) | Parties are built around it |
| Holy Nova | 27801 | Party | An instant heal around the priest for the priest's party: 294 to 339 healing, 10 yd | tanks, melee | holy or discipline spec; talent Holy Nova (Holy, row 3) | Depends on the boss: known, not counted |
| Prayer of Healing | 25316 | Target's party | Heals the whole party of a chosen target: 646 to 681 to each, 3 sec cast | tanks, melee, healers | holy or discipline spec | Players who stand together sit together |
| Prayer of Mending | 1240827 | Raid | A heal that bounces between raid members: 5 jumps, 10 sec cooldown | everyone | holy spec; talent Prayer of Mending (Holy, row 7) | Not used in raids |
| Prayers of Fortitude, Spirit and Shadow Protection | 21564 | Raid | Stamina, Spirit and Shadow resistance: +70 Stamina, +40 Spirit, +60 Shadow resistance, 1 hour | everyone | nothing | Cast before the pull |
| Shadow Weaving | 15257 | Self | More Shadow damage from this priest only: Up to +15% of the priest's own Shadow damage | the caster | shadow spec; talent Shadow Weaving (Shadow, row 4) | Not used in raids |
| Power Infusion | 10060 | One player | Spell damage and healing for one player and the priest: +20% for 15 sec, 3 min cooldown | casters, healers | talent Power Infusion (Discipline, row 7) | Assigned by the leader |
| Fear Ward | 6346 | One player | Blocks one Fear on one player: Lasts 3 min | tanks | nothing | Assigned by the leader |

### Druid

| Effect | Spell | Reach | What it gives | Who gains | Needs | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- |
| Leader of the Pack | 17007 | Raid | Critical strike chance for everyone in range: +3% critical strike chance of every kind, 45 yd | everyone | feral or bear spec; talent Leader of the Pack (Feral Combat, row 5) | Covered once for the raid |
| Moonkin Aura | 24858 | Raid | Critical strike chance for everyone in range: +3% critical strike chance of every kind, 45 yd | everyone | balance spec; talent Moonkin Form (Balance, row 7) | Covered once for the raid |
| Tranquility | 9863 | Party | A channelled heal on the druid's own party: 291 every 2 sec for 10 sec, 5 min cooldown, 20 yd | tanks, melee, everyone | restoration or balance spec | Depends on the boss: known, not counted |
| Wild Growth | 1238215 | Target's party | A heal over time on the whole party of a chosen target: 769 over 7 sec to each, 6 sec cooldown | tanks, melee, healers | restoration spec; talent Wild Growth (Restoration, row 7) | Players who stand together sit together |
| Gift of the Wild | 21850 | Raid | Armor, stats and resistances: +385 armor, +16 all stats, +27 resistances, 1 hour | everyone | nothing | Cast before the pull |
| Innervate | 29166 | One player | Mana regeneration for one player: 400% regeneration for 20 sec, 6 min cooldown | healers, other mana users | nothing | Assigned by the leader |

### Hunter

| Effect | Spell | Reach | What it gives | Who gains | Needs | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- |
| Trueshot Aura | 20906 | Raid | Ranged attack power, so for hunters only: +90 ranged attack power, 45 yd | hunters | talent Trueshot Aura (Marksmanship, row 4) | Covered once for the raid |
| Furious Howl | 24597 | Raid | Melee attack power around the hunter's wolf: +84 melee attack power, 15 yd around the wolf | melee, tanks | wolf pet | Covered once for the raid |
| Aspect of the Pack | 13159 | Party | Run speed for the party, dazed when hit: for travel only: +30% speed | everyone | nothing | Not used in raids |
| Aspect of the Wild | 20190 | Raid | Nature resistance: +60 Nature resistance, 30 yd | everyone | nothing | Depends on the boss: known, not counted |

### Warrior

| Effect | Spell | Reach | What it gives | Who gains | Needs | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- |
| Battle Shout | 25289 | Raid | Melee attack power: +140 melee attack power, 20 yd (30 with Booming Voice) | melee, tanks | nothing | Covered once for the raid |

### Warlock

| Effect | Spell | Reach | What it gives | Who gains | Needs | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- |
| Blood Pact | 11767 | Party | Stamina for the warlock's party while the Imp is out: +54 Stamina, 30 yd around the Imp | tanks | Imp out | Parties are built around it |
| Paranoia | 19480 | Party | Stealth detection from the Felhunter: As if 6 levels higher | everyone | nothing | Not used in raids |
| Fire Shield (not verified) | 11771 | One player | The Imp's damage shield on one player of the warlock's party: 13 Fire damage per hit taken, 3 min | tanks | nothing | Assigned by the leader |

### Mage

| Effect | Spell | Reach | What it gives | Who gains | Needs | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- |
| Arcane Brilliance | 23028 | Raid | Intellect: +31 Intellect, 1 hour | other mana users | nothing | Cast before the pull |

Rogues bring no effect for a party or the raid.

### One at a time

A player runs one effect per slot, so two effects of one slot need two players:

- A shaman has one totem of each element. Air: Windfury, Grace of Air, Windwall, Grounding, Nature Resistance.
  Earth: Strength of Earth, Stoneskin, Tremor. Water: Mana Spring, Healing Stream, the cleansing totems, Fire
  Resistance. Fire: Flametongue, Frost Resistance. Mana Tide stands in for the Water totem for 12 seconds.
- A paladin has one aura. Different auras from different paladins in one party both apply.
- A druid is in one form, a hunter has one aspect and one pet, a warlock one demon.

## Effects of older versions that Forever does not have

The planner knows none of these, because no character can have them:

- Shaman: Tranquil Air Totem, Totem of Wrath, Wrath of Air Totem, Bloodlust and Heroism, Unleashed Rage, and the
  talents Enhancing Totems, Improved Weapon Totems and Totemic Mastery.
- Paladin: Sanctity Aura, the improved Devotion, Retribution and Concentration auras, and the blessings of
  Salvation, Light and Sanctuary.
- Priest: Vampiric Touch, Misery, Lightwell, Improved Vampiric Embrace, Improved Prayer of Healing. Shadow Weaving
  now raises only the priest's own damage.
- Druid: Tree of Life.
- Hunter: Ferocious Inspiration, Expose Weakness.
- Warrior: Commanding Shout, Improved Battle Shout.

## What could not be verified

- **Two of the same.** Nothing in the game's data says whether two of the same totem or aura in one party add up.
  The planner takes it that they do not, as in every older version, and gives the second provider something else
  to run.
- **Leader of the Pack with Moonkin Aura**, both +3% critical strike chance, and **Battle Shout with Furious Howl**,
  both melee attack power: whether they add up is not known. Nothing the planner decides depends on it, because
  different players run them.
- **Windfury Weapon and Flametongue Totem beside Windfury Totem.** A shaman's own Windfury Weapon is said to switch
  the totem off for that shaman, and the two weapon totems are said not to apply together. Neither is confirmed.
- **Heals on the target's party** (Prayer of Healing, Wild Growth, Light's Vigil) cast on a player of another party:
  the spell text says "the target and their party"; it has not been tried in the game.
- **The Imp's Fire Shield** can, by the spell data alone, only be put on a member of the warlock's own party.
- **Which talents a spec usually takes** is judgement from the tree, not from counting builds.
- Racial abilities and relics are not in the table.

## How the planner knows what a player brings

From the class and the spec the player plays on that boss (the main spec, or the second spec when they play their
second role), and from the talents the game reports for the character once its owner has verified it with
Battle.net.

The game reports the points spent in each talent tree, not the single talents. So:

- Too few points for the talent's row (a row 4 talent needs 15 points in its tree): the player does not have it.
- Enough points: the player is taken to have it, when it is a talent the spec usually takes.
- No talent data: a talent the spec usually takes is assumed, and the raid page marks it with a star.

Two things the planner cannot see are named beside the effect: Furious Howl needs a wolf pet, and Blood Pact needs
the warlock to keep the Imp out.

## How the groups are built

Two decisions, in this order.

**1. Raid-wide effects: who runs what.** Each raid-wide effect is worth the sum, over the players of this boss's
line-up who gain from it, of the numbers below. The planner covers the set of effects with the highest total value,
given that a player runs one effect per slot. With one shaman and a raid of warriors and rogues the Air totem is
Windfury; with hunters and no melee it is Grace of Air; with two shamans both are covered. A provider who gains from
the effect is asked first (a melee shaman drops the melee totems), then one whose talent is known, then one who
gives up the least for their own party. An effect nobody in the line-up gains from is left out. What cannot be
covered is listed with the reason: "No Grace of Air Totem: no shaman free for an Air totem".

| Effect | Worth, per player who gains |
| --- | --- |
| Windfury Totem | melee 5, tanks 3 |
| Battle Shout | melee 3, tanks 2 |
| Strength of Earth Totem | melee 2, tanks 2 |
| Grace of Air Totem | melee 2, hunters 2, tanks 1.5 |
| Leader of the Pack | everyone 1.5 |
| Moonkin Aura | everyone 1.5 |
| Trueshot Aura | hunters 2 |
| Furious Howl | melee 1.5, tanks 1 |
| Flametongue Totem | melee 1 |

**2. Party-only effects: who sits with whom.** A party is worth the sum of the party effects running in it, each
counted for the members who gain from it, once per party. A player who can run several effects of one slot runs the
one that makes the party worth the most, so a paladin with the tanks runs Devotion Aura and a paladin with casters
runs Concentration Aura, and of two shamans in a party one runs Mana Spring and the other something else. A slot
already used for the raid is not used again for the party.

| Effect | Worth, per player who gains |
| --- | --- |
| Mana Spring Totem | healers 4, casters 2, other mana users 1 |
| Mana Tide Totem | healers 3, casters 1.5, other mana users 0.5 |
| Healing Stream Totem | tanks 0.5, melee 0.5 |
| Dark Inspiration | priest and druid healers 4, healers 0.5, casters 0.5 |
| Vampiric Embrace | tanks 1.5, melee 1 |
| Devotion Aura | tanks 5, melee 0.5 |
| Retribution Aura | tanks 1 |
| Concentration Aura | healers 2, casters 1.5 |
| Blood Pact | tanks 4 |

A player who is in several of these groups counts once, with the highest number. Healers whose mana comes back with
Spirit are priests and druids; paladins and shamans who heal count as healers only.

Three smaller things shape a party:

- **Reach.** A totem or an aura reaches 30 yards from where its owner stands. A member who stands elsewhere (a
  healer at range in a melee shaman's party) counts for three quarters. Tanks and melee stand at the boss; ranged
  players and healers stand back.
- **Standing together.** Every pair of party members who stand in the same place adds 0.15, plus 0.05 for each
  healer in the line-up with a heal on the target's party, up to three of them. It is weaker than any effect above:
  it keeps tanks with melee and casters with casters when nothing else decides, so that those heals land on players
  who take damage together.
- **Full parties.** A party is filled before the next one starts, as before.

**What a leader chooses is kept.** A player a leader put in a group stays there, and the other players are seated
around them; a choice for a group that does not exist is ignored. Once a leader has moved someone on a boss, every
player of that boss keeps their group, and only the effects are worked out again for who sits where.

**How the best seating is found.** The players are first seated in line-up order. Then two parties exchange one
player each, or two each, for as long as an exchange makes the two parties worth more. Then the seating is shaken
48 times (two random swaps, then exchanges until none improves it) and the best result is kept. The random swaps
are drawn from a number worked out from the line-up itself, so the same players always get the same groups. For ten
players the exchanges alone try every seating there is. The tests compare the result with the best of all seatings
for 10, 15 and 20 players, and for 20, 25 and 40 players check that no swap of two players improves it. Forty
players take a few milliseconds.

Players the planner cannot tell apart (two warriors in melee) are seated in line-up order, and groups nobody was
pinned to are numbered so that the tanks' group comes first.

## What is known but not counted

Tremor, Grounding, Windwall, Stoneskin and the cleansing totems, the resistance totems, auras and aspect, Tranquility
and Holy Nova depend on the boss. They are in the table so that the planner knows them, and they are not counted
when groups are built. A leader who needs a Tremor Totem in the tanks' group moves a shaman there; the move is kept.

The effects for one player (Power Infusion, Innervate, Fear Ward, Oath of Light) are for the leader to assign.

## When the game changes

1. Change the entry in `apps/api/src/lib/groups/groups.effects.<class>.ts`: its reach, slot, talent, who gains, and
   the spell id it was checked against. A new effect is a new entry; an effect that left the game is removed and
   added to the list above.
2. If the effect is one parties are built around, or one covered for the raid, give it its numbers in
   `groups.weights.constants.ts`, with the reason in the comment. A test fails when an effect of those two kinds has
   no numbers, or when numbers are left for an effect that is gone.
3. Update the tables on this page.
4. Run the server tests (`bun run --cwd apps/api validate`). The tests in `apps/api/tests/lib/groups/` show the
   groups the change gives for a raid of 20, 25 and 40.

Nothing is stored: the groups are worked out from the line-up every time, so a change takes effect for every raid
at once.
