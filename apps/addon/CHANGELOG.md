# Changelog

All notable changes to the Raid Night addon are documented in this file. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the addon follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). The release workflow publishes a version's section as its
release notes, so write it for players.

## [0.4.1] - 2027-01-02

### Fixed

- The thin lines between the rows of a panel are all there and equally thick. With the game in a window, some were
  missing and others twice as thick.
- The dark panels have their right border again. At some window sizes it was cut off.

## [0.4.0] - 2027-01-01

### Added

- Boss strategies. The Raid tab has a second page, **Boss Guides**: for every boss of The Barrow Deeps, Hyjal Summit
  and Onyxia's Lair, what tanks, healers, melee, ranged and everyone do, in a few short lines. Your own role comes first
  when the plan knows it. Everyone with the addon can read it, with or without a plan.
- **What this fight is about** stands above that for every boss: how the fight goes and what it turns on, in a few
  sentences, and where most raids fail at it.
- The page opens on the raid's next boss and moves on with the raid. A list with every boss, and **Previous** and
  **Next**, open any other one.
- The abilities in a strategy are links: hold the mouse on one and the game's tooltip says what it does, with the
  ability's icon. Where the game says little, a line of our own is under it.
- **Share to chat**, for the leader and the assistants: one click sends the strategy to the group's chat in five lines,
  one for everyone and one for each role, so players without the addon read it too. Share it before the pull: the
  game can keep addons out of chat during a boss fight, and the addon then says so.

## [0.3.0] - 2026-12-31

### Added

- Test mode: `/rn test` gives you a pretend raid and walks you through a raid night on it, alone and outside a group.
  It is built from your loaded plan, or from a small sample raid when you have none. A strip under the tabs says in
  one sentence what you are looking at and what to press: players join, you sort the groups, a boss dies, its loot
  drops, you hand it out, the report. The button to press has a brass line around it.
- **Try it with a pretend raid** on the empty Raid tab starts the same tour.
- **Explore freely** leaves the tour for a Test tab, where each step of a night is a button with a sentence that says
  what it simulates. Two of them show the rare cases: a hand-over the game does not carry out, as with full bags, and
  the same loot dropping from another corpse. `/rn auto` typed in test mode lasts only for the test.
- Nothing of a test reaches the game: no chat line, no invite, no group move, no loot. What the raid would have
  read is shown in your own chat, marked `[Test]`. Your plan and your night's record are left as they were, and the
  site refuses the report of a test.
- Deaths. The report now says how often each player died in every boss fight, wipes included, so the site's Record
  tab can show real deaths. A player who is brought back and dies again counts twice; a hunter feigning death and
  pets do not count. The addon takes the deaths from the game's damage meter, or from the game's death events when
  the meter does not list them. `/rn check` has a new row, **Deaths in boss fights**, that says which of the two
  your client offers. When it offers neither, or hides a death during a fight, the report has no deaths for that
  fight and the site shows none: no number is better than a wrong one.
- The Report tab shows **Deaths** as a sixth count once a fight has counted them.
- An **Invites** tab for the leader and the assistants: who of the next boss's players is not here yet, the
  tanks first, then the healers. **Invite** beside a name invites that player, and **Invite all** the lot. **Skip**
  leaves a player out of **Invite all** and of the count; they are then listed under **Skipped** with **Invite
  again**. The list is kept through a reload and starts empty when you load the plan of another raid. Nothing is
  skipped by itself. A long list is paged with the mouse wheel.
- A **Leader** tab for the leader and the assistants: the plan in use with **Paste a newer plan** and **Send**, the
  loot desk's switches, who swaps before the next boss with **Tell the raid**, and the way into test mode.
- **Raid warning when a roll starts**, a new switch that is on: the line that says who may roll goes out as a raid
  warning when you lead the raid or assist, and in raid chat otherwise.
- A button on the minimap, for everyone: the emblem. Click it to open or close the window, right-click to go straight
  to Loot, drag it to move it along the rim. `/rn` works as ever.
- Without lead, the Raid tab is about you: your reserves with the boss that drops each (the game's tooltip under the
  mouse), what is held for you, the bosses you sit out, and the groups as they are in the raid right now.
- Two reserves on one item. A plan from the site can name a player twice for the same item. That player is shown
  once with **x2** after the name, on the Loot tab, in the item's tooltip and in raid chat, and may roll twice: the
  better roll counts. The roll's announcement then ends with "/roll now, once for each reserve." A tie is rolled off
  with one roll each. An older addon reads the same plan and gives that player one roll. Plans that name every
  player once work as before.
- Off-spec rolls. For an item anyone may roll on, a plain `/roll` is a main-spec roll and `/roll 99` an off-spec
  roll. Any main-spec roll beats any off-spec roll, and within each the higher number wins. Before, a `/roll 99`
  was not counted at all. The roll's announcement says "/roll for main spec, /roll 99 for off spec.", and the Loot
  tab and the winner's line in raid chat add **(off spec)** to such a roll. A tie is rolled off by the number alone.
  For a reserved item both ways of rolling count the same.
- The roll on the Loot tab. The item's card shows how many seconds are left over a thin bar, and every roller in a
  row: position, class, name, a bar and the number, with **Leading** on the one in front. Rolls anyone may join are
  in two lists, **Main spec** and **Off spec**; a roll for a reserved item lists who rolled and who is **Still to
  roll**, and a player with two reserves has **x2** and "1 of 2 rolls". A red line says which rolls were **Not
  counted** and why: a second roll, a roll by someone who did not reserve the item, a roll with other numbers.
  **Cancel** calls a roll off. After the roll the card says who won, with what, and who came after; a tie offers
  **Roll off**. When the item cannot be handed over, the reason stands under it and **Give to** is switched off.
- Everyone sees the roll. The leader's addon tells the raid's addons what dropped, which item is rolled for and how
  the roll ended, so a player without lead has the same Loot tab, live, without the leader's buttons. Their card has
  **Roll** and **Roll off spec**, which do the same as typing `/roll` and `/roll 99`, and **Roll** with how many
  rolls are left on an item they reserved. Their own row is marked **You**. A leader with an older version of the
  addon sends none of this, and an older addon is not sent it.
- **Blue and green** on the Loot tab, for the master looter: the uncommon and rare items of the open loot that
  nobody reserved. **Give to...** opens the list of raid members, **Give to me** keeps one, **Give all to me** keeps
  them all. Items given this way are in the night's record as given.
- **Blue and green items** on the Leader tab says what happens to them: **Ask me** lists them (this is how it
  starts), **To me** gives them to you as soon as you open the loot as master looter, **Roll** has them rolled for
  like any other item, from the next loot you open.

### Changed

- The window is new: dark metal with brass lines, the emblem on its corner, and boxed tabs with pictures. It is
  wider and only as high as what it shows.
  - A leader or an assistant has five tabs: Raid, Invites, Loot, Report and Leader. Everyone else has three: Raid,
    Loot and Report. A tab's plaque counts who is missing and what waits to be handed out.
  - Every tab starts with one slim line: what it is about, and how many of the next boss's players are here.
  - The leader's Raid tab shows the planned groups and nothing else, two side by side, with each player's role and
    class colour. A player in the wrong group has "from" and that group's number on a plaque.
  - Buttons have two looks: gold for the one thing to press, steel for the rest.
  - The Loot tab shows one item as a card: the one being rolled for, or else the first that needs your click.
    Everything else is a plain line, under **Up next** while it is undecided and under **Waiting** once it has a
    winner, each with its one button. An item that was handed out moves to **Handed out tonight**, with who got it
    and how. An item's icon is shown only when the game has one.
  - The Report tab shows the night as five counts above **Copy the report**.
  - The box you paste a plan into shows when it has the keyboard, and says in one line what to do.
  - The window is written in Manrope, the font of the site.
- Shorter button names: **Invite**, **End the roll**, **Give to** a player, **Copy the report**.
- The line under the window's title names the plan and its next boss.
- A wipe and the kill right after it on the same boss each get their own damage and healing numbers. Before, a wipe
  could be given the numbers of the kill.

## [0.2.0] - 2026-12-28

### Added

- Hand out this loot: when you are the master looter and pasted the raid's plan yourself, the Loot tab offers one
  click for the loot that is open. Its items are rolled for one after the other and each goes to its winner. Only the
  players who reserved an item count for it, and a held item goes to its player without a roll. It stops when the loot
  is settled or the loot window closes.
- `/rn auto` hands out every loot you open with no click at all, and turns that off again. It is off at first.

### Changed

- A roll for a reserved item ends as soon as every player who reserved it has rolled, and a reroll as soon as every tied
  player has. Otherwise it still closes after 20 seconds.
- A plan you pasted yourself is never replaced by a plan another player's addon sends. Paste a newer one yourself.
- Loot is handed out by itself only by a plan you pasted yourself. With a plan that was sent over the raid, you roll and
  give by click as before.
- When the same item drops from another boss, it is always rolled for again. A roll's result gives its item once by
  itself, and only on the corpse it was rolled for. After a reload, the winner gets the item by your click.
- A held item goes out by itself once for a corpse. A second copy waits for your click.
- An item the game does not hand over in time is not tried again by itself. The addon says so once.
- Always on, an item the plan says nothing about is rolled for by itself only on the loot of a boss of your plan.
- When anyone may roll, only the raid's members count. A roll by a player standing nearby is ignored.
- An item is not given when its winner is not one player of the raid, or the name fits two of them.

## [0.1.0] - 2026-12-26

The first version.

### Added

- Paste your raid's plan from raidnight.party with `/rn plan`. A cut or damaged text is refused.
- The leader's addon sends the plan to the other raid members' addons, so nobody else pastes anything. A plan is
  accepted only from the raid's leader or an assistant.
- The Raid tab shows the next boss, who is missing, who is here but sits it out, and who swaps before it. The leader
  can invite the missing players and tell the raid about the swaps with one click.
- Sort the groups, or `/rn sort`: puts the raid into the groups the site planned for the next boss, out of combat,
  for the leader or an assistant.
- Reserves and held items show in item tooltips.
- The Loot tab lists a boss's epic items, and any item in the plan, with who reserved each. The leader runs a roll
  from it: only the players who reserved the item count, a player's first roll counts, the roll closes after 20
  seconds, and ties are rolled again. A master looter hands the item over with one click.
- The night is recorded by itself: who was there, every boss fight and who was dead at its end, ready checks with
  flask and food, the game's own damage and healing totals, and who got which item.
- `/rn report` gives one text to paste on the raid's page, which fills in attendance and loot.
- `/rn quiet` stops or starts saying rolls and winners in raid chat, `/rn finish` closes the night's record,
  `/rn clear` forgets the plan, and `/rn check` lists what the game client lets the addon do.
