# Changelog

All notable changes to the Raid Night addon are documented in this file. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the addon follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). The release workflow publishes a version's section as its
release notes, so write it for players.

## [Unreleased]

### Changed

- A roll for a reserved item ends as soon as every player who reserved it has rolled, and a reroll as soon as every tied
  player has. Otherwise it still closes after 20 seconds.

## [0.2.0] - 2026-12-28

### Added

- Loot goes out by itself when the raid's leader or an assistant is the master looter. Open a boss's loot and keep it
  open: the items are rolled for one after the other, and each goes to its winner without a click. Only the players who
  reserved an item count for it, and a held item goes to its player without a roll.
- `/rn auto` turns the automatic rolls and hand-overs off and on. They are on after the update.

### Changed

- When the same item drops from another boss, it is always rolled for again.
- An item is not given when its winner's name fits two players in the raid.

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
