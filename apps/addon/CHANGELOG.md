# Changelog

All notable changes to the Raid Night addon are documented in this file. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the addon follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). The release workflow publishes a version's section as its
release notes, so write it for players.

## [0.3.0] - 2026-12-28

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
- **Skip** on the Raid tab. As leader or assistant you now see the count of the missing with **Invite**, and every
  missing player on a line of their own with **Skip** beside the name. A skipped player is left out of **Invite** and of the count of who is missing, and is
  listed as **Skipped** with **Invite again** to take that back. The list is kept through a reload and starts empty
  when you load the plan of another raid. Nothing is skipped by itself: a player who leaves the group stays on the
  list of the missing until you press **Skip**.
- Two reserves on one item. A plan from the site can name a player twice for the same item. That player is shown
  once with **x2** after the name, on the Loot tab, in the item's tooltip and in raid chat, and may roll twice: the
  better roll counts. An older addon reads the same plan and gives that player one roll. The roll's announcement then ends with "/roll now, once for each reserve." A tie is rolled off
  with one roll each. Plans that name every player once work as before.
- Off-spec rolls. For an item anyone may roll on, a plain `/roll` is a main-spec roll and `/roll 99` an off-spec
  roll. Any main-spec roll beats any off-spec roll, and within each the higher number wins. Before, a `/roll 99`
  was not counted at all. The roll's announcement says "/roll for main spec, /roll 99 for off spec.", and the Loot
  tab and the winner's line in raid chat add **(off spec)** to such a roll. A tie is rolled off by the number alone.
  For a reserved item both ways of rolling count the same.

### Changed

- The window is new. It is wider and only as high as what it shows.
  - Buttons are as wide as their label and react to the mouse. Handing out loot is brass, ending the night is red.
  - The Raid tab shows the next boss with how many of its players are here, and names only who is missing, sitting
    out or not in the plan. Names have their class colours.
  - The planned groups are drawn as boxes. A player in the wrong group has the number of that group beside the name.
  - The Loot tab shows each item as one row: icon, name with the game's tooltip, who reserved it, how the roll
    stands, and its buttons. An item that was handed out leaves the list.
  - The Report tab shows the night as five counts above **Copy the report**.
  - The box you paste a plan into shows when it has the keyboard, and says in one line what to do.
- Shorter button names: **Invite**, **End the roll**, **Give to** a player, **Copy the report**.
- The line beside the window's title names the plan and its next boss.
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
