# Party and raid effects

What each class brings to its party or to the raid in World of Warcraft: Forever (level 60), and how Raid Night
builds the in-game groups of five from it. The raid page shows the result under **Line-up**, **In-game groups**.

Every entry comes from the game client's spell data, build 1.60.1, and gives its spell id so that anyone can check
it; where Blizzard's hotfix notes settle a point, the note is named. The table the planner reads is in `apps/api/src/lib/groups/` (`groups.effects.*.ts`); this page is its readable
form.

## What changed from older versions

In Forever most damage effects reach the whole raid: Windfury, Strength of Earth, Grace of Air and Flametongue
totems, Battle Shout, Leader of the Pack, Moonkin Aura, Trueshot Aura and the wolf's Furious Howl. Which party a
warrior or a rogue sits in no longer decides their damage.

What still reaches only the party is mostly mana, healing and defence: Mana Spring and Mana Tide totems, the Shadow
priest's Dark Inspiration and Vampiric Embrace, the paladin's Devotion, Retribution and Concentration auras, and the
Imp's Blood Pact. Those decide who sits with whom.

Three heals are cast on a chosen target and heal around it, wherever the healer sits: Prayer of Healing, Wild
Growth and Light's Vigil. That much is in the client data. Their text says "the target and their party", but the
data shows no party limit, so whether only the target's party is healed is not settled. Either way the healer's own
party does not matter for them, which is why the planner no longer puts one healer in every party: healers gain
more from sitting with a shaman's mana totems and a Shadow priest. Tranquility, Holy Nova and Vampiric Embrace do
heal the caster's own party.

Chain Heal is no reason to seat a shaman anywhere: cast on a member of the shaman's own party it jumps only inside
that party, cast on anyone else it can jump to any raid member. A shaman's party is decided by Mana Spring and Mana
Tide alone.

## The effects, by class

Reach: **Party** is the party of the player who runs it. **Target's party** is a heal around whoever it is cast on.
**Raid** is every raid member in range. The yards are the radius in the client data and what it is measured from.

Two in one party: whether two of the same effect from two players add up. **verified** means the client data or
Blizzard's notes say so; **inferred** means the entry is unchanged from Classic in the client data, where the two do
not add up, and nobody has tested it in Forever.

### Shaman

| Effect | Spell | Reach | What it gives | Who gains | Needs | Two in one party | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mana Spring Totem | 10497 | Party, 30 yd from the totem | Mana regeneration for the shaman's party: 10 mana every 2 sec, 30 yd (+25% with Restorative Totems) | healers, casters, other mana users | nothing | count once (inferred) | Parties are built around it |
| Mana Tide Totem | 1325256 | Party, 30 yd from the totem | A burst of mana for the shaman's party: 363 mana every 3 sec for 12 sec in the client data (+25% since the hotfix of 15 December 2026), 5 min cooldown, 30 yd | healers, casters, other mana users | talent Mana Tide Totem (Restoration, row 4) | count once (inferred) | Parties are built around it |
| Healing Stream Totem | 10463 | Party, 30 yd from the totem | A small constant heal on the shaman's party: 11 health every 2 sec, 30 yd (+50% with Restorative Totems) | tanks, melee, everyone | nothing | count once (inferred) | Parties are built around it |
| Stoneskin Totem | 10408 | Party, 30 yd from the totem | Less physical damage per hit for the party: -30 physical damage per hit, 30 yd | tanks, melee | nothing | count once (inferred) | Depends on the boss: known, not counted |
| Windwall Totem | 15112 | Party, 30 yd from the totem | Less ranged damage per hit for the party: -64 ranged damage per hit, 30 yd | everyone | nothing | count once (inferred) | Depends on the boss: known, not counted |
| Tremor Totem | 8143 | Party, 30 yd from the totem | Removes Fear, Charm and Sleep from the party: Pulses while it stands, 30 yd | everyone | nothing | count once (inferred) | Depends on the boss: known, not counted |
| Grounding Totem | 8177 | Party, 30 yd from the totem | Takes one harmful spell aimed at a party member: One spell every 10 sec, lasts 45 sec, 15 sec cooldown | everyone | nothing | count once (inferred) | Depends on the boss: known, not counted |
| Poison Cleansing Totem | 8166 | Party, 30 yd from the totem | Removes poison from the party: 1 poison every 5 sec, 30 yd | everyone | nothing | count once (inferred) | Depends on the boss: known, not counted |
| Disease Cleansing Totem | 8170 | Party, 30 yd from the totem | Removes disease from the party: 1 disease every 5 sec, 30 yd | everyone | nothing | count once (inferred) | Depends on the boss: known, not counted |
| Chain Heal | 10623 | Target's party | A heal that jumps to any raid member, or only inside the shaman's own party when cast on one of its members: 474 to 539, two jumps at half strength each | tanks, melee, healers | restoration spec | both count (verified) | Not used in raids |
| Windfury Totem | 10614 | Raid, 30 yd from the totem | Extra attacks for everyone in melee: 20% chance of an extra attack with +246 attack power, 30 yd | melee, tanks | nothing | - | Covered once for the raid |
| Strength of Earth Totem | 25361 | Raid, 30 yd from the totem | Strength for everyone in range: +53 Strength, 30 yd | melee, tanks | nothing | - | Covered once for the raid |
| Grace of Air Totem | 25359 | Raid, 30 yd from the totem | Agility for everyone in range: +89 Agility, 30 yd | melee, hunters, tanks | nothing | - | Covered once for the raid |
| Flametongue Totem | 16387 | Raid, 30 yd from the totem | Fire damage on melee hits: About 17 to 55 Fire damage per main-hand hit, 30 yd | melee | nothing | - | Covered once for the raid |
| Fire Resistance Totem | 10538 | Raid, 30 yd from the totem | Fire resistance: +60 Fire resistance, 30 yd | everyone | nothing | - | Depends on the boss: known, not counted |
| Frost Resistance Totem | 10479 | Raid, 30 yd from the totem | Frost resistance: +60 Frost resistance, 30 yd | everyone | nothing | - | Depends on the boss: known, not counted |
| Nature Resistance Totem | 10601 | Raid, 30 yd from the totem | Nature resistance: +60 Nature resistance, 30 yd | everyone | nothing | - | Depends on the boss: known, not counted |

### Paladin

| Effect | Spell | Reach | What it gives | Who gains | Needs | Two in one party | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Devotion Aura | 10293 | Party, 30 yd from the caster | Armor for the paladin's party: +735 armor, 30 yd | tanks, melee | nothing | count once (inferred) | Parties are built around it |
| Retribution Aura | 10301 | Party, 30 yd from the caster | Damage back at whatever hits a party member: 20 Holy damage per hit taken, 30 yd | tanks | nothing | count once (inferred) | Parties are built around it |
| Concentration Aura | 19746 | Party, 30 yd from the caster | Casts of the party are not pushed back when hit: 35% chance to ignore pushback, 30 yd | healers, casters | nothing | count once (inferred) | Parties are built around it |
| Fire, Frost or Shadow Resistance Aura | 19900 | Raid, 30 yd from the caster | Resistance to one school: +60 resistance, 30 yd (Fire 19900, Frost 19898, Shadow 19896) | everyone | nothing | - | Depends on the boss: known, not counted |
| Light's Vigil | 1311595 | Target's party, 40 yd from the target | Holy Shock on the marked target also heals that target's party: 700 to 740 to the target's party, 6 sec cooldown | tanks, melee, healers | holy spec; talent Light's Vigil (Holy, row 7) | both count (verified) | A small reason to seat players who stand together |
| Greater Blessings | 25898 | Raid | Kings, Might or Wisdom for a whole class: +10% stats, +133 melee attack power or 40 mana per 5 sec, 1 hour | everyone | nothing | - | Cast before the pull |
| Oath of Light | 1328548 | One player | Bigger heals from this paladin on one sworn player: Holy Light +600, Flash of Light +350, Holy Shock +600 | tanks | holy spec; talent Oath of Light (Holy, row 4) | - | Assigned by the leader |

### Priest

| Effect | Spell | Reach | What it gives | Who gains | Needs | Two in one party | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Dark Inspiration | 1326159 | Party, 100 yd from the caster | Spirit for the priest's party: +15% Spirit for 10 sec after Mind Blast or a full Mind Flay | priest and druid healers, shaman healers, healers, casters | shadow spec; talent Dark Inspiration (Shadow, row 4) | count once (verified) | Parties are built around it |
| Vampiric Embrace | 15286 | Party, 30 yd from the caster | Heals the priest's party for a share of the priest's Shadow damage: 10% of Shadow damage to each party member, 30 yd | tanks, melee | shadow spec; talent Vampiric Embrace (Shadow, row 4) | both count (verified) | Parties are built around it |
| Holy Nova | 27801 | Party, 10 yd from the caster | An instant heal around the priest for the priest's party: 294 to 339 healing, 10 yd | tanks, melee | holy or discipline spec; talent Holy Nova (Holy, row 3) | both count (inferred) | Depends on the boss: known, not counted |
| Prayer of Healing | 25316 | Target's party, 40 yd from the target | Heals the whole party of a chosen target: 646 to 681 to each, 3 sec cast | tanks, melee, healers | holy or discipline spec | both count (verified) | A small reason to seat players who stand together |
| Prayer of Mending | 1240827 | Raid | A heal that bounces between raid members: 5 jumps, 10 sec cooldown | everyone | holy spec; talent Prayer of Mending (Holy, row 7) | - | Not used in raids |
| Prayers of Fortitude, Spirit and Shadow Protection | 21564 | Raid | Stamina, Spirit and Shadow resistance: +70 Stamina, +40 Spirit, +60 Shadow resistance, 1 hour | everyone | nothing | - | Cast before the pull |
| Shadow Weaving | 15257 | Self | More Shadow damage from this priest only: Up to +15% of the priest's own Shadow damage | the caster | shadow spec; talent Shadow Weaving (Shadow, row 4) | - | Not used in raids |
| Power Infusion | 10060 | One player | Spell damage and healing for one player and the priest: +20% for 15 sec, 3 min cooldown | casters, healers | talent Power Infusion (Discipline, row 7) | - | Assigned by the leader |
| Fear Ward | 6346 | One player | Blocks one Fear on one player: Lasts 3 min | tanks | nothing | - | Assigned by the leader |

### Druid

| Effect | Spell | Reach | What it gives | Who gains | Needs | Two in one party | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Leader of the Pack | 17007 | Raid, 45 yd from the caster | Critical strike chance for everyone in range: +3% critical strike chance of every kind, 45 yd | everyone | feral or bear spec; talent Leader of the Pack (Feral Combat, row 5) | - | Covered once for the raid |
| Moonkin Aura | 24858 | Raid, 45 yd from the caster | Critical strike chance for everyone in range: +3% critical strike chance of every kind, 45 yd | everyone | balance spec; talent Moonkin Form (Balance, row 7) | - | Covered once for the raid |
| Tranquility | 9863 | Party, 20 yd from the caster | A channelled heal on the druid's own party: 291 every 2 sec for 10 sec, 5 min cooldown, 20 yd | tanks, melee, everyone | restoration or balance spec | both count (inferred) | Depends on the boss: known, not counted |
| Wild Growth | 1238215 | Target's party, 43.5 yd from the target | A heal over time on the whole party of a chosen target: 769 over 7 sec to each, 6 sec cooldown | tanks, melee, healers | restoration spec; talent Wild Growth (Restoration, row 7) | both count (verified) | A small reason to seat players who stand together |
| Gift of the Wild | 21850 | Raid | Armor, stats and resistances: +385 armor, +16 all stats, +27 resistances, 1 hour | everyone | nothing | - | Cast before the pull |
| Innervate | 29166 | One player | Mana regeneration for one player: 400% regeneration for 20 sec, 6 min cooldown | healers, other mana users | nothing | - | Assigned by the leader |

### Hunter

| Effect | Spell | Reach | What it gives | Who gains | Needs | Two in one party | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Trueshot Aura | 20906 | Raid, 45 yd from the caster | Ranged attack power, so for hunters only: +90 ranged attack power, 45 yd | hunters | talent Trueshot Aura (Marksmanship, row 4) | - | Covered once for the raid |
| Furious Howl | 24597 | Raid, 15 yd from the pet | Melee attack power around the hunter's wolf: +84 melee attack power, 15 yd around the wolf | melee, tanks | the player has a wolf that knows it | - | Covered once for the raid |
| Aspect of the Pack | 13159 | Party, 30 yd from the caster | Run speed for the party, dazed when hit: for travel only: +30% speed | everyone | nothing | count once (inferred) | Not used in raids |
| Aspect of the Wild | 20190 | Raid, 30 yd from the caster | Nature resistance: +60 Nature resistance, 30 yd | everyone | nothing | - | Depends on the boss: known, not counted |

### Warrior

| Effect | Spell | Reach | What it gives | Who gains | Needs | Two in one party | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Battle Shout | 25289 | Raid, 20 yd from the caster | Melee attack power: +140 melee attack power, 20 yd (30 with Booming Voice) | melee, tanks | nothing | - | Covered once for the raid |

### Warlock

| Effect | Spell | Reach | What it gives | Who gains | Needs | Two in one party | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Blood Pact | 11767 | Party, 30 yd from the pet | Stamina for the warlock's party while the Imp is out: +54 Stamina, 30 yd around the Imp | tanks | the player has the Imp out near the tanks | count once (inferred) | Parties are built around it |
| Paranoia | 19480 | Party, 30 yd from the pet | Stealth detection from the Felhunter: As if 6 levels higher | everyone | nothing | count once (inferred) | Not used in raids |
| Fire Shield (not verified) | 11771 | One player | The Imp's damage shield on one player of the warlock's party: 13 Fire damage per hit taken, 3 min | tanks | nothing | - | Assigned by the leader |

### Mage

| Effect | Spell | Reach | What it gives | Who gains | Needs | Two in one party | What the planner does with it |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Arcane Brilliance | 23028 | Raid | Intellect: +31 Intellect, 1 hour | other mana users | nothing | - | Cast before the pull |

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

## What is verified, what is inferred, and what is not settled

Verified, from the client data or Blizzard's notes:

- The reach and radius of every effect in the tables.
- Two Shadow priests in one party: Dark Inspiration counts once (Blizzard's hotfix notes of 16 November 2026), and
  each priest's Vampiric Embrace heals on its own (the client data).
- A shaman's own Windfury Weapon works beside Windfury Totem (Blizzard's hotfix notes of 10 November 2026: weapon
  imbues and weapon totems can be used at the same time). An Enhancement shaman gains fully from the totem.
- Prayer of Healing, Wild Growth and Light's Vigil do not need the healer in the healed party. Tranquility, Holy
  Nova and Vampiric Embrace heal the caster's own party.
- Furious Howl is an ability a wolf has to be taught, and Blood Pact needs a living Imp and no talent.
- Spirit gives mana only while not casting, unless a talent says otherwise. No damage spec turns Spirit into damage.

Inferred, and used as written:

- Two Mana Spring totems, two Devotion or Concentration auras, or two Imps in one party count once. The client data
  for them is the same as in Classic, where they do not add up.
- Flametongue Totem and Windfury Totem do not both apply to the same melee player. The client data shows nothing
  that excludes them; reports of Blizzard's beta notes say they exclude each other. The planner covers Windfury
  Totem and counts Flametongue Totem only where Windfury is not covered.
- Leader of the Pack and Moonkin Aura are the same +3% critical strike aura in the client data and are reported not
  to add up. The planner counts that crit once for the raid when both are there, and says so.
- A Restoration shaman gains about half of what a priest gains from Dark Inspiration. Their Mindfulness talent is
  listed as 17, 33 and 50% mana regeneration while casting, but the client data says 5%.
- Which talents a spec usually takes is judgement from the tree, not from counting builds.

Not verified: the Imp's Fire Shield can, by the spell data alone, only be put on a member of the warlock's party.
Racial abilities and relics are not in the table.

## What only an in-game test can settle

1. Two Mana Spring totems, two Devotion or Concentration auras, two Imps in one party: one buff or two.
2. Prayer of Healing, Wild Growth or Light's Vigil cast on a clump of players from different parties: who is healed.
3. Chain Heal cast on a member of the shaman's own party, and on a member of another: where it jumps.
4. Flametongue Totem and Windfury Totem on one melee player: whether both work.
5. Mindfulness with all three points: 50% or 5% regeneration while casting.
6. Leader of the Pack with Moonkin Aura: 3% or 6%. Battle Shout with Furious Howl: whether both show.
7. How a hunter gets the ranks of Furious Howl in Forever.

When one of these is tested, change the entry or the weight it touches as described at the end of this page.

## How the planner knows what a player brings

From the class and the spec the player plays on that boss (the main spec, or the second spec when they play their
second role), and from the talents the game reports for the character once its owner has verified it with
Battle.net.

The game reports the points spent in each talent tree, not the single talents. So:

- Too few points for the talent's row (a row 4 talent needs 15 points in its tree): the player does not have it.
- Enough points: the player is taken to have it, when it is a talent the spec usually takes.
- No talent data: a talent the spec usually takes is assumed, and the raid page marks it with a star.

Two things the planner cannot see, and so never takes for granted:

- **Furious Howl** needs a wolf that was taught it, and a Marksmanship hunter may run with no pet at all. It is
  never counted as covered. The raid page offers it: "Furious Howl: if Ashfall has a wolf that knows it".
- **Blood Pact** needs the warlock to keep the Imp out, which costs them their usual demon, and to leave it near the
  tanks, because its 30 yards are measured from the Imp. The planner still seats a warlock with the tanks when that
  is the best use of them, and marks the effect "(if)": "If Quill has the Imp out near the tanks, it is for Oxhide
  and Orrin."

## How the groups are built

Two decisions, in this order.

**1. Raid-wide effects: who runs what.** Each raid-wide effect is worth the sum, over the players of this boss's
line-up who gain from it, of the numbers below. The planner covers the set of effects with the highest total value,
given that a player runs one effect per slot. With one shaman and a raid of warriors and rogues the Air totem is
Windfury; with hunters and no melee it is Grace of Air; with two shamans both are covered. A provider who gains from
the effect is asked first (a melee shaman drops the melee totems), then one whose talent is known, then one who
gives up the least for their own party. An effect nobody in the line-up gains from is left out. What cannot be
covered is listed with the reason: "No Grace of Air Totem: no shaman free for an Air totem".

Three things are not counted as covered. Of effects that do not add to each other, only the most valuable is:
Flametongue Totem is left out where Windfury Totem is covered, and the second crit aura is listed as "the same as
Leader of the Pack, counted once". Furious Howl is only offered, as said above.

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
counted for the members who gain from it. Two of the same count once, except Vampiric Embrace, which every Shadow
priest runs on their own. A player who can run several effects of one slot runs the one that makes the party worth
the most, so a paladin with the tanks runs Devotion Aura and a paladin with casters runs Concentration Aura, and of
two shamans in a party one runs Mana Spring and the other something else. A slot already used for the raid is not
used again for the party.

| Effect | Worth, per player who gains |
| --- | --- |
| Mana Spring Totem | healers 4, casters 2, other mana users 1 |
| Mana Tide Totem | healers 3, casters 1.5, other mana users 0.5 |
| Healing Stream Totem | tanks 0.5, melee 0.5 |
| Dark Inspiration | priest and druid healers 4, shaman healers 2, healers 0.5, casters 0.1 |
| Vampiric Embrace | tanks 1.5, melee 1 |
| Devotion Aura | tanks 5, melee 0.5 |
| Retribution Aura | tanks 1 |
| Concentration Aura | healers 2, casters 1.5 |
| Blood Pact | tanks 4 |

A player who is in several of these groups counts once, with the highest number. For Dark Inspiration the healers
are graded by how much of their mana comes from Spirit while they cast: priests and druids in full, shamans half,
paladins little, and mages and warlocks next to nothing.

Three smaller things shape a party:

- **Reach.** Tanks and melee stand at the boss; ranged players and healers stand back, 20 to 35 yards away. A member
  in the other camp than the provider counts for less when the effect reaches 30 yards or less: nine tenths for a
  totem (Mana Spring, Mana Tide, Healing Stream), which can be dropped between the camps, and six tenths for an
  effect centred on its caster or on a pet (Devotion, Retribution and Concentration Aura, Vampiric Embrace, Blood
  Pact). Dark Inspiration reaches 100 yards and counts in full for everyone.
- **Standing together.** Every pair of party members who stand in the same camp adds 0.02, plus 0.01 for each healer
  in the line-up with a heal around a target (Prayer of Healing, Wild Growth, Light's Vigil), up to three of them.
  It is a tie-breaker: moving one player changes at most four pairs, 0.2 in all, less than any effect above is worth
  to one player it is meant for. It keeps tanks with melee and casters with casters when nothing else decides. It
  is this small because it rests on those heals landing on the target's party only, which is not settled.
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
