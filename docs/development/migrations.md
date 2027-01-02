# Database migrations

Production holds real players' data. Every change to the schema is a new migration that keeps that data. `0000_init.sql`
is never edited again, and nothing is fixed by reseeding.

## Where they are and how they run

- `apps/api/migrations/` holds one SQL file per migration, with `meta/_journal.json` (the order) and one snapshot per
  migration (what Drizzle thinks the schema is after it).
- `bun run --cwd apps/api db:migrate` applies what is not applied yet to the database in `DATABASE_URL`.
- In a container the server migrates before it starts: `apps/api/src/clients/postgres/prepare.ts` takes a database
  lock, applies the migrations, loads the game data, then the server starts. Two containers starting together wait for
  each other. There is no separate migration job.
- All migrations that are still to run are applied in one transaction. A start that stops half-way leaves the database
  as it was, and the next start runs them again from the top.

## Writing one

1. Change the schema in `apps/api/src/clients/postgres/schema/`.
2. In `apps/api`, `bunx drizzle-kit generate --name what_it_does` writes the SQL, the snapshot and the journal entry.
   When a table or column goes and another comes, it asks whether that is a rename; it needs a real terminal for that.
3. Read the SQL. Drizzle writes the change of shape only. Add by hand what moves the data: `INSERT ... SELECT`,
   `UPDATE`, a default for rows that exist. Keep `--> statement-breakpoint` between statements.
4. Add a test to `apps/api/tests/clients/postgres/migrate.test.ts`. It builds a database at the schema before, fills
   it with rows like production's, runs the migration and checks the rows after. It also runs the whole chain on an
   empty database.
5. Run `bun run --cwd apps/api validate`.

## The old server is still running

A release starts the new server beside the old one (`infra/k8s/base/deployment.yaml`: one more, none fewer). The new
one migrates first, then loads the game data, and only then takes over. For that time, up to a few minutes, the old
server reads and writes a database that already has the new schema. So a migration must leave everything the old
server uses in place:

- **Add, do not change.** A new table or a new column with a default is safe. Dropping or renaming a table or a column
  the old server reads makes its requests fail until it is gone.
- **Move in two releases.** The first release adds the new shape, copies the data and keeps the old shape working. The
  release after it removes the old shape. Say in the first migration's header what the second one must remove.
- **Carry the old server's writes across.** While both shapes exist, a trigger on the old table copies what the old
  server writes into the new one.

## Open second steps

| Added in              | Still to remove, in a later release                                                                                                    | How                                                                                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `0001_usual_quarters` | The table `usual_slots`, its triggers `usual_slots_mirror_insert` and `usual_slots_mirror_delete`, the function `usual_slots_mirror()` | In `apps/api`: `bunx drizzle-kit generate --custom --name drop_usual_slots`, then `DROP TABLE "usual_slots";` and `DROP FUNCTION "usual_slots_mirror"();` |

`usual_slots` is not in the Drizzle schema any more, so `db:generate` will not drop it on its own.

## 0005: a raid's loot holds every drop

One new table and one new column; nothing is changed or copied, and there is no second step.

- `raid_extra_drops`: what drops in a raid outside a boss's own list. A row is either from the loot data (a group
  named in `section`: `Trash`, `Any boss`) or an item a raid's report recorded that the loot data lacks (`seen`, with
  the boss it came from, how many times and when last). The game data load rewrites the first kind and keeps the
  second until the loot data lists the item for that raid.
- `items.faction`: `alliance` or `horde` for an item only one side can loot. Empty for every row that exists.
- The old server never reads either, so it keeps working beside the new one.
- For the minutes both run, the old server lists the new items of a boss as well (quest items, bags and recipes are
  ordinary rows of `items` and `boss_drops`, loaded by the new server), shows both sides' Head of Onyxia, and does
  not list the trash.

## 0004: the bot's reach is written down

Four new columns, all empty; nothing is changed or copied, and there is no second step.

- `users.home_server_joined_at`: when Discord last confirmed the player is in the home Discord server.
  `users.home_server_error`: why the last try to add them failed. `users.home_server_tried_at`: when the site last
  sent them to Discord by itself. All empty until the player next signs in through the new server.
- `outbox.discord_error_code`: Discord's JSON error code for a refused send. Empty on rows that failed before; those
  are read from their text (`... failed with 403`), as they were.
- The old server never reads the new columns, and its inserts and updates leave them empty, so it keeps working
  beside the new one.
- For the minutes both run, a sign-in through the old server adds nobody to the home server (the player is sent to
  Discord at their next visit), and a send the old server fails has no code.

## 0003: a raid can ask for a minimum of gear

One new table and three new columns; nothing is changed or copied, and there is no second step.

- `raid_gear_turnaways`: a player whose sign-up a raid's gear bar turned away (who, the score and the bar at that
  moment), and a leader's "let them in anyway" on the same row.
- `characters.gear_item_level` and `characters.gear_unknown_items`: the average item level beside the gear score, and
  how many worn items had no known level. Empty and 0 until the new server works the scores out, which it does when it
  starts.
- `character_equipment.inventory_type`: how a worn item is worn, in Battle.net's word. Empty on rows read before; the
  item table answers for those.
- The bar itself needs no column: it is `priorities.minimums.gearMin`, which a raid already has.
- The old server never reads the new table or columns, and its inserts leave them at their defaults, so it keeps
  working beside the new one.
- For the minutes both run, the old server takes a yes the bar would turn away, and when it reads a character's gear
  itself it clears the score the new server has just stored. The new server stores it again after each read of that
  character's gear and every time it starts.

## 0002: a leader can take a player out of a raid

One new table, `raid_removals`: one row per player a leader removed from a raid, with the reason, who removed them, and
the soft reserves and holds the player had there (so that adding them back restores them). Nothing is changed or
copied, and there is no second step.

- The old server never reads or writes the table, so it keeps working beside the new one.
- For the minutes both run, the old server does not know a player was removed and would take their yes again. The new
  server refuses it from then on.

## 0001: usual times by the quarter of an hour

Usual raid times were one row per hour (`usual_slots`: user, weekday, hour, in UTC). They are now one row per quarter
of an hour (`usual_quarters`: user, weekday, quarter 0 to 95, in UTC), so a player can be free from 22:30, and a time
zone half or three quarters of an hour off UTC keeps the times it was given.

- Every hour row becomes its four quarters: hour 20 is quarters 80, 81, 82 and 83. The time each row was set comes
  along.
- `usual_slots` stays, unchanged. The old server keeps reading and writing it; the two triggers rebuild a player's
  quarters from their hour rows whenever the old server changes them. The new server never touches `usual_slots`.
- For the time both servers run, the old one does not see times saved through the new one. Nothing is lost: the new
  table is the one that counts from then on.

## 0006: a yes can be tentative

One new column, `raid_answers.tentative`, false for every row that exists. The old server never reads it and its
writes leave it false, so there is no second step.

## 0007: a turned-away yes remembers it was tentative

One new column, `raid_gear_turnaways.tentative`, false for every row that exists and for the old server's writes.
No second step.

## 0008: everyone reads server time

No new column. `users.time_zone` is rewritten for every player to the clock of the realms their character is on
(Europe's for a player with no character). Times are stored as instants, so nothing moves; only the clock they are
read on changes. The old server, while it still runs, writes the browser's zone again for a player who signs in
during the rollout; that player reads their own zone until they next save a character. No second step.

## 0009: a community's channel in Discord

Three new columns; nothing is changed or copied, and there is no second step.

- `communities.discord_role_id` and `communities.discord_channel_id`: the community's private channel in the product's
  own Discord server and the role that sees it. Empty for every community that exists; the bot fills them on its first
  run after the release.
- `memberships.channel_granted_at`: when the bot gave the member that role. Empty for every member that exists.
- The old server never reads any of them, so it keeps working beside the new one.

## 0010: a raid is posted in its community's channel

One new column; nothing is changed or copied, and there is no second step.

- `scheduled_raids.channel_posted_at`: when the bot posted the raid in its community's Discord channel. Empty for every
  raid that exists, so the first run after the release posts each raid that is still to come, once.
- The old server never reads it, so it keeps working beside the new one.

## 0011: other characters in Crafting

`users.share_alt_crafts` defaults to false for existing and new accounts. The previous server ignores it and
continues to show only the character chosen for the community. No second step.

## 0012: what a raid needs to enter

One new table and one new column; nothing is changed or copied, and there is no second step.

- `raids.entry_quests`: the quest chain a raid asks for, per faction. Empty until the new server loads the game data,
  which it does when it starts.
- `character_raid_entry`: how far a character is in a raid's chain, as last read from Battle.net. No row means it was
  never read, not that nothing is done.
- The old server never reads or writes either, so it keeps working beside the new one.

## 0013: a double reserve

Two new columns, each with a default; nothing is changed or copied, and there is no second step.

- `scheduled_raids.reserve_per_item`: how many of a player's soft reserves may go on one item. 1 for every existing
  raid, which is the rule they had.
- `soft_reserves.times`: how many reserves a player has on the item. 1 for every existing reserve.
- The old server names neither column, so its inserts take the defaults. While it runs beside the new one it reads a
  double reserve as a single one; that ends when the old server stops.

## 0014: the community page and applications

New columns only, each empty or with a default; nothing is changed or copied, and there is no second step.

- `communities.about_doc`: the description with its formatting. `about` goes on holding its plain text, and a
  description written by the old server shows as plain paragraphs: where the two differ, `about` counts.
- `communities.recruiting`: the classes and roles the community looks for. An empty list for every existing one.
- `communities.contact_user_id`: the leader who shows their character as the one to whisper. Nobody at first.
- `join_requests.message_doc`, `groups`, `weekdays`, `character_id`: what a person says when they apply. `message`
  goes on holding the plain text, so the old server lists new requests, and its own inserts take the defaults.

## 0015: a raid continued on another night

Three new columns and one index; nothing is changed or copied, and there is no second step.

- `scheduled_raids.continues_raid_id`: the night this raid continues. Empty for every raid that exists.
- `scheduled_raids.bosses_down`: the positions of the bosses killed on an earlier night. An empty list for every raid
  that exists.
- `scheduled_raids.first_ask_until`: until when only the players of the night before are asked. Empty when everyone is
  asked at once, which is how every raid that exists was announced.
- `raids_one_next_night` keeps a raid from being continued twice, unless the other night was cancelled.
- The old server reads none of them. While it runs beside the new one it plans every boss of a raid that was continued
  meanwhile, and its page shows no boss as down. The next answer after it stops plans the raid again.

## 0016: a raid split in two teams

Two new columns and one index; nothing is changed or copied, and there is no second step.

- `scheduled_raids.split_from_id`: the raid a second team was split from, which is Team A. Empty for every raid that
  exists.
- `raid_answers.set_aside`: a yes the leaders left out of both teams for now. False for every answer that exists.
- `raids_one_second_team` keeps a raid from being split twice, unless the other second team was cancelled.
- The old server reads neither. While it runs beside the new one it shows Team B as an ordinary raid of the same name
  and plans the players who were set aside. The next change after it stops plans the team again.

## 0017: crafting orders

The new `craft_orders` table starts empty. A cart can contain one row per recipe and the batch ID lets
the server recognise a retry. The previous server ignores the table and can deliver queued notifications
as plain messages. No second step.
