# Changelog

All notable changes to the Raid Night addon are documented in this file. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the addon follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). The release workflow publishes a version's section as its
release notes, so write it for players.

## [0.3.0] - 2026-12-28

### Added

- Test mode: `/rn test` gives you a pretend raid to try everything on, alone and outside a group. It is built from
  your loaded plan, or from a small sample raid when you have none. A Test tab lets the missing players join, a
  ready check finish, the next boss die, its loot drop and the players roll. Sort the groups, the rolls, handing out
  loot, the invites and the report all work on it as on a raid night.
- Nothing of a test reaches the game: no chat line, no invite, no group move, no loot. What the raid would have
  read is shown in your own chat, marked `[Test]`. Your plan and your night's record are left as they were, and the
  site refuses the report of a test.
- Handing out loot can be tried in test mode too: **Hand out this loot** and `/rn auto` work on the pretend raid. Two
  more steps on the Test tab show the rare cases: a hand-over the game does not carry out, as with full bags, and
  the same loot dropping from another corpse. `/rn auto` typed in test mode lasts only for the test.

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
