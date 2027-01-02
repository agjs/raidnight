import { afterEach, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { connect, db, migrateDatabase, sql } from "../../helpers/db";
import { must } from "../../helpers/must";

/*
 * The migrations, run for real on databases of their own in the test cluster: from nothing, and from the schema
 * of the release before with players' hours in it, as production is when a release brings a migration.
 */
const MIGRATIONS = new URL("../../../migrations/", import.meta.url);

const BREAKPOINT = "--> statement-breakpoint";

type Scratch = ReturnType<typeof connect> & { url: string };

interface IJournalEntry {
  tag: string;
  when: number;
}

const scratches: { name: string; scratch: Scratch }[] = [];

function readMigration(name: string): string {
  return readFileSync(fileURLToPath(new URL(name, MIGRATIONS)), "utf8");
}

function journalEntries(): IJournalEntry[] {
  const journal: unknown = JSON.parse(readMigration("meta/_journal.json"));

  const entries: unknown[] =
    typeof journal === "object" &&
    journal !== null &&
    "entries" in journal &&
    Array.isArray(journal.entries)
      ? journal.entries
      : [];

  return entries.flatMap((entry) =>
    typeof entry === "object" &&
    entry !== null &&
    "tag" in entry &&
    "when" in entry &&
    typeof entry.tag === "string" &&
    typeof entry.when === "number"
      ? [{ tag: entry.tag, when: entry.when }]
      : []
  );
}

/** An empty database beside the test one, dropped when the file is done. */
async function scratchDatabase(label: string): Promise<Scratch> {
  const name = `raidplanner_migrate_${label}_${process.pid}`;
  const url = new URL(must(process.env.DATABASE_URL, "DATABASE_URL"));

  await db().execute(sql.raw(`DROP DATABASE IF EXISTS "${name}"`));
  await db().execute(sql.raw(`CREATE DATABASE "${name}"`));
  url.pathname = `/${name}`;
  const scratch = { ...connect(url.href), url: url.href };

  scratches.push({ name, scratch });

  return scratch;
}

/** A count, or any single number, from a query that returns one row with one column named `n`. */
async function numberOf(scratch: Scratch, query: string): Promise<number> {
  const rows = await scratch.db.execute<{ n: string }>(sql.raw(query));

  return Number(must(rows[0], "a row").n);
}

/**
 * The database as an earlier release left it: the first `count` migrations applied, and recorded the way the
 * migrator records them, so the migrator sees the ones after as still to run.
 */
async function atSchemaAfter(scratch: Scratch, count: number): Promise<void> {
  const applied = journalEntries().slice(0, count);

  await scratch.db.execute(sql.raw(`CREATE SCHEMA "drizzle"`));
  await scratch.db.execute(
    sql.raw(
      `CREATE TABLE "drizzle"."__drizzle_migrations" (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint)`
    )
  );

  for (const entry of applied) {
    // one transaction per migration, as the migrator runs them: 0001 takes a table lock
    await scratch.db.transaction(async (tx) => {
      for (const statement of readMigration(`${entry.tag}.sql`).split(
        BREAKPOINT
      )) {
        await tx.execute(sql.raw(statement));
      }
    });
    await scratch.db.execute(
      sql`INSERT INTO "drizzle"."__drizzle_migrations" (hash, created_at) VALUES (${entry.tag}, ${entry.when})`
    );
  }
}

/** The database as the release before 0001 left it: only 0000_init applied. */
async function atInitSchema(scratch: Scratch): Promise<void> {
  expect(must(journalEntries()[0], "the first migration").tag).toBe(
    "0000_init"
  );
  await atSchemaAfter(scratch, 1);
}

/*
 * One community with a confirmed raid, as production has them: a leader, two players with a character each, both
 * signed up, one with a soft reserve.
 */
async function fillRaid(scratch: Scratch): Promise<void> {
  await scratch.db.execute(
    sql.raw(`
      INSERT INTO users (discord_id, display_name)
      SELECT 'raid-' || n, 'Raider ' || n FROM generate_series(1, 3) AS n
    `)
  );
  await scratch.db.execute(
    sql.raw(`
      INSERT INTO communities (slug, name, created_by_user_id, invite_code)
      SELECT 'guild', 'Guild', id, 'code' FROM users WHERE discord_id = 'raid-1'
    `)
  );
  await scratch.db.execute(
    sql.raw(
      `INSERT INTO raids (key, name, size, source_slug) VALUES ('deeps', 'The Deeps', 20, 'deeps')`
    )
  );
  await scratch.db.execute(
    sql.raw(`
      INSERT INTO characters (user_id, first_name, surname, region, faction, class, main_role, spec)
      SELECT id, display_name, 'Stone', 'eu', 'alliance', 'Priest', 'ranged', 'shadow'
      FROM users WHERE discord_id LIKE 'raid-%'
    `)
  );
  await scratch.db.execute(
    sql.raw(`
      INSERT INTO scheduled_raids (community_id, raid_key, starts_at, length_hours, leader_user_id, status)
      SELECT c.id, 'deeps', now() + interval '3 days', 3, c.created_by_user_id, 'confirmed' FROM communities c
    `)
  );
  await scratch.db.execute(
    sql.raw(`
      INSERT INTO raid_answers (raid_id, user_id, character_id, answer)
      SELECT r.id, ch.user_id, ch.id, 'in' FROM scheduled_raids r, characters ch
    `)
  );
}

// One boss with one item a player soft-reserved, written the way a server before 0005 writes them.
async function fillLoot(scratch: Scratch): Promise<void> {
  await scratch.db.execute(
    sql.raw(
      `INSERT INTO bosses (raid_key, position, name, need_tanks, need_healers, need_damage) VALUES ('deeps', 1, 'The Deep One', 2, 4, 14)`
    )
  );
  await scratch.db.execute(
    sql.raw(
      `INSERT INTO items (id, name, quality, slot, classes, stats) VALUES (1, 'Deep Helm', 'epic', 'head', '["priest"]', '{}')`
    )
  );
  await scratch.db.execute(
    sql.raw(
      `INSERT INTO boss_drops (boss_id, item_id) SELECT id, 1 FROM bosses`
    )
  );
  await scratch.db.execute(
    sql.raw(`
      INSERT INTO soft_reserves (raid_id, character_id, item_id)
      SELECT r.id, ch.id, 1 FROM scheduled_raids r, characters ch LIMIT 1
    `)
  );
}

/*
 * Forty players with the evenings real players keep, in UTC as the old table held them: runs of whole hours,
 * some past midnight into the next weekday, one player free around the clock on a day, and the corners
 * (Monday 00:00, Sunday 23:00). Every third player lives half an hour off UTC.
 */
async function fillOldHours(scratch: Scratch): Promise<void> {
  await scratch.db.execute(
    sql.raw(`
      INSERT INTO users (discord_id, display_name, time_zone)
      SELECT 'old-' || n, 'Player ' || n, CASE WHEN n % 3 = 0 THEN 'Asia/Kolkata' ELSE 'Europe/Copenhagen' END
      FROM generate_series(1, 40) AS n
    `)
  );
  await scratch.db.execute(
    sql.raw(`
      INSERT INTO usual_slots (user_id, weekday, hour, created_at, updated_at)
      SELECT u.id, (d.weekday + (h.hour / 24)) % 7, h.hour % 24,
        timestamptz '2026-11-01 10:00:00+00' + (n.n || ' minutes')::interval,
        timestamptz '2026-12-01 10:00:00+00' + (n.n || ' minutes')::interval
      FROM generate_series(1, 39) AS n(n)
      JOIN users u ON u.discord_id = 'old-' || n.n
      JOIN generate_series(0, 6) AS d(weekday) ON (n.n + d.weekday) % 3 <> 0
      JOIN generate_series(0, 26) AS h(hour) ON h.hour >= 18 + n.n % 4 AND h.hour < 21 + n.n % 6
    `)
  );
  await scratch.db.execute(
    sql.raw(`
      INSERT INTO usual_slots (user_id, weekday, hour)
      SELECT u.id, s.weekday, s.hour
      FROM users u
      JOIN (
        SELECT 2 AS weekday, generate_series(0, 23) AS hour
        UNION ALL SELECT 0, 0
        UNION ALL SELECT 6, 23
      ) AS s ON true
      WHERE u.discord_id = 'old-40'
    `)
  );
}

/** Whether the database turns a statement down. */
async function isRefused(
  scratch: Scratch,
  query: ReturnType<typeof sql.raw>
): Promise<boolean> {
  try {
    await scratch.db.execute(query);

    return false;
  } catch {
    return true;
  }
}

/** Hour rows whose four quarters are not all there. */
const MISSING_QUARTERS = `
  SELECT count(*) AS n
  FROM usual_slots s
  CROSS JOIN generate_series(0, 3) AS part(quarter)
  WHERE NOT EXISTS (
    SELECT 1 FROM usual_quarters q
    WHERE q.user_id = s.user_id AND q.weekday = s.weekday AND q.quarter = s.hour * 4 + part.quarter
  )`;

/** Quarter rows that no hour row accounts for. */
const EXTRA_QUARTERS = `
  SELECT count(*) AS n
  FROM usual_quarters q
  WHERE NOT EXISTS (
    SELECT 1 FROM usual_slots s
    WHERE s.user_id = q.user_id AND s.weekday = q.weekday AND s.hour = q.quarter / 4
  )`;

async function quartersOf(scratch: Scratch, discordId: string) {
  const rows = await scratch.db.execute<{ weekday: number; quarter: number }>(
    sql`
      SELECT q.weekday, q.quarter FROM usual_quarters q
      JOIN users u ON u.id = q.user_id
      WHERE u.discord_id = ${discordId}
      ORDER BY q.weekday, q.quarter
    `
  );

  return rows.map((row) => `${row.weekday}-${row.quarter}`);
}

/** After each test, not once at the end: dropping them all takes longer than one hook may. */
afterEach(async () => {
  for (const { name, scratch } of scratches.splice(0)) {
    await scratch.client.end();
    await db().execute(sql.raw(`DROP DATABASE IF EXISTS "${name}"`));
  }
});

describe("the whole chain from an empty database", () => {
  test("every migration applies, and the times table keeps to a week of quarters", async () => {
    const scratch = await scratchDatabase("empty");

    await migrateDatabase(scratch.url);
    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM "drizzle"."__drizzle_migrations"`
      )
    ).toBe(journalEntries().length);
    expect(
      await numberOf(scratch, "SELECT count(*) AS n FROM usual_quarters")
    ).toBe(0);
    await scratch.db.execute(
      sql.raw(
        `INSERT INTO users (discord_id, display_name) VALUES ('new-1', 'New')`
      )
    );
    expect(
      await isRefused(
        scratch,
        sql`INSERT INTO usual_quarters (user_id, weekday, quarter) SELECT id, 6, 95 FROM users`
      )
    ).toBe(false);

    // a weekday and a quarter outside the week
    for (const [weekday, quarter] of [
      [0, 96],
      [7, 0],
      [0, -1],
    ] as const) {
      expect(
        await isRefused(
          scratch,
          sql`INSERT INTO usual_quarters (user_id, weekday, quarter) SELECT id, ${weekday}::smallint, ${quarter}::smallint FROM users`
        )
      ).toBe(true);
    }

    // running again finds nothing to do
    await migrateDatabase(scratch.url);
    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM "drizzle"."__drizzle_migrations"`
      )
    ).toBe(journalEntries().length);
  });
});

describe("0001: the hours players already have become quarters", () => {
  test("every hour row becomes its four quarters, and nothing else changes", async () => {
    const scratch = await scratchDatabase("hours");

    await atInitSchema(scratch);
    await fillOldHours(scratch);
    const hoursBefore = await numberOf(
      scratch,
      "SELECT count(*) AS n FROM usual_slots"
    );
    const playersBefore = await numberOf(
      scratch,
      "SELECT count(DISTINCT user_id) AS n FROM usual_slots"
    );

    expect(hoursBefore).toBeGreaterThan(400);
    expect(playersBefore).toBe(40);

    await migrateDatabase(scratch.url);

    expect(
      await numberOf(scratch, "SELECT count(*) AS n FROM usual_quarters")
    ).toBe(hoursBefore * 4);
    expect(await numberOf(scratch, MISSING_QUARTERS)).toBe(0);
    expect(await numberOf(scratch, EXTRA_QUARTERS)).toBe(0);
    expect(
      await numberOf(
        scratch,
        "SELECT count(DISTINCT user_id) AS n FROM usual_quarters"
      )
    ).toBe(playersBefore);
    // the old rows are still there, for a server of the release before
    expect(
      await numberOf(scratch, "SELECT count(*) AS n FROM usual_slots")
    ).toBe(hoursBefore);
    // when each time was first set and last changed comes along
    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM usual_quarters q JOIN usual_slots s
           ON s.user_id = q.user_id AND s.weekday = q.weekday AND s.hour = q.quarter / 4
         WHERE q.created_at <> s.created_at OR q.updated_at <> s.updated_at`
      )
    ).toBe(0);
    // the corners of the week: Monday 00:00 and Sunday 23:00, and a whole Wednesday
    const corners = await quartersOf(scratch, "old-40");

    expect(corners.slice(0, 4)).toEqual(["0-0", "0-1", "0-2", "0-3"]);
    expect(corners.slice(-4)).toEqual(["6-92", "6-93", "6-94", "6-95"]);
    expect(corners.filter((key) => key.startsWith("2-")).length).toBe(96);

    // a second start finds nothing to do and copies nothing twice
    await migrateDatabase(scratch.url);
    expect(
      await numberOf(scratch, "SELECT count(*) AS n FROM usual_quarters")
    ).toBe(hoursBefore * 4);
  });

  test("what a server of the release before writes afterwards reaches the quarters too", async () => {
    const scratch = await scratchDatabase("overlap");

    await atInitSchema(scratch);
    await fillOldHours(scratch);
    await migrateDatabase(scratch.url);

    // the old server saves a player's week the way it always did: clear, then write the hours
    await scratch.db.transaction(async (tx) => {
      await tx.execute(
        sql.raw(
          `DELETE FROM usual_slots WHERE user_id = (SELECT id FROM users WHERE discord_id = 'old-7')`
        )
      );
      await tx.execute(
        sql.raw(
          `INSERT INTO usual_slots (user_id, weekday, hour)
           SELECT id, 4, h FROM users, generate_series(20, 22) AS h WHERE discord_id = 'old-7'`
        )
      );
    });
    expect(await quartersOf(scratch, "old-7")).toEqual(
      Array.from({ length: 12 }, (_, index) => `4-${80 + index}`)
    );
    expect(await numberOf(scratch, MISSING_QUARTERS)).toBe(0);
    expect(await numberOf(scratch, EXTRA_QUARTERS)).toBe(0);

    // a new server then saves 22:30 to 23:15 for that player: the old server's later save replaces it whole
    await scratch.db.execute(
      sql.raw(
        `DELETE FROM usual_quarters WHERE user_id = (SELECT id FROM users WHERE discord_id = 'old-7')`
      )
    );
    await scratch.db.execute(
      sql.raw(
        `INSERT INTO usual_quarters (user_id, weekday, quarter)
         SELECT id, 4, q FROM users, generate_series(90, 92) AS q WHERE discord_id = 'old-7'`
      )
    );
    await scratch.db.transaction(async (tx) => {
      await tx.execute(
        sql.raw(
          `DELETE FROM usual_slots WHERE user_id = (SELECT id FROM users WHERE discord_id = 'old-7')`
        )
      );
      await tx.execute(
        sql.raw(
          `INSERT INTO usual_slots (user_id, weekday, hour)
           SELECT id, 1, 19 FROM users WHERE discord_id = 'old-7'`
        )
      );
    });
    expect(await quartersOf(scratch, "old-7")).toEqual([
      "1-76",
      "1-77",
      "1-78",
      "1-79",
    ]);

    // the old server clears a player's week
    await scratch.db.execute(
      sql.raw(
        `DELETE FROM usual_slots WHERE user_id = (SELECT id FROM users WHERE discord_id = 'old-8')`
      )
    );
    expect(await quartersOf(scratch, "old-8")).toEqual([]);

    // a player who leaves takes both with them
    await scratch.db.execute(
      sql.raw(`DELETE FROM users WHERE discord_id = 'old-9'`)
    );
    expect(await quartersOf(scratch, "old-9")).toEqual([]);
    expect(await numberOf(scratch, MISSING_QUARTERS)).toBe(0);
    expect(await numberOf(scratch, EXTRA_QUARTERS)).toBe(0);
  });

  test("a migration that stops half-way leaves the database as it was, and the next start finishes it", async () => {
    const scratch = await scratchDatabase("stopped");

    await atInitSchema(scratch);
    await fillOldHours(scratch);
    const hoursBefore = await numberOf(
      scratch,
      "SELECT count(*) AS n FROM usual_slots"
    );

    // something in the way of a late statement: the table before it is already created when it fails
    await scratch.db.execute(
      sql.raw(
        `CREATE FUNCTION usual_slots_mirror() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RETURN NULL; END $$`
      )
    );
    await expect(migrateDatabase(scratch.url)).rejects.toThrow();
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM information_schema.tables WHERE table_name = 'usual_quarters'"
      )
    ).toBe(0);
    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM "drizzle"."__drizzle_migrations"`
      )
    ).toBe(1);
    expect(
      await numberOf(scratch, "SELECT count(*) AS n FROM usual_slots")
    ).toBe(hoursBefore);

    await scratch.db.execute(sql.raw("DROP FUNCTION usual_slots_mirror()"));
    await migrateDatabase(scratch.url);
    expect(
      await numberOf(scratch, "SELECT count(*) AS n FROM usual_quarters")
    ).toBe(hoursBefore * 4);
  });
});

describe("0002: a leader can take a player out of a raid", () => {
  test("the new table arrives empty and every row a raid already has stays as it was", async () => {
    const scratch = await scratchDatabase("removals");

    await atSchemaAfter(scratch, 2);
    await fillRaid(scratch);
    await migrateDatabase(scratch.url);

    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM "drizzle"."__drizzle_migrations"`
      )
    ).toBe(journalEntries().length);
    expect(
      await numberOf(scratch, "SELECT count(*) AS n FROM raid_removals")
    ).toBe(0);
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM raid_answers WHERE answer = 'in'"
      )
    ).toBe(3);
    expect(
      await numberOf(scratch, "SELECT count(*) AS n FROM scheduled_raids")
    ).toBe(1);
  });

  test("a removal keeps its reason and what the player had, once per player and raid, and goes with the raid", async () => {
    const scratch = await scratchDatabase("removed");

    await atSchemaAfter(scratch, 2);
    await fillRaid(scratch);
    await migrateDatabase(scratch.url);

    const remove = sql.raw(`
      INSERT INTO raid_removals (raid_id, user_id, character_id, reason, removed_by_user_id)
      SELECT r.id, ch.user_id, ch.id, 'Too many healers tonight', r.leader_user_id
      FROM scheduled_raids r, characters ch
      JOIN users u ON u.id = ch.user_id
      WHERE u.discord_id = 'raid-2'
    `);

    expect(await isRefused(scratch, remove)).toBe(false);
    // nothing kept is an empty list of each, not a missing value
    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM raid_removals
         WHERE kept = '{"reserves":[],"holds":[]}'::jsonb AND reason = 'Too many healers tonight'`
      )
    ).toBe(1);
    // the same player cannot be removed from the same raid twice
    expect(await isRefused(scratch, remove)).toBe(true);

    // a server of the release before still reads and writes the answers as it always did
    await scratch.db.execute(
      sql.raw(
        `UPDATE raid_answers SET answer = 'out' WHERE user_id = (SELECT id FROM users WHERE discord_id = 'raid-3')`
      )
    );
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM raid_answers WHERE answer = 'out'"
      )
    ).toBe(1);

    // the leader who removed them leaves: the removal stays, without a name
    await scratch.db.execute(
      sql.raw(
        `UPDATE communities SET created_by_user_id = (SELECT id FROM users WHERE discord_id = 'raid-3')`
      )
    );
    await scratch.db.execute(
      sql.raw(
        `UPDATE scheduled_raids SET leader_user_id = (SELECT id FROM users WHERE discord_id = 'raid-3')`
      )
    );
    await scratch.db.execute(
      sql.raw(`DELETE FROM users WHERE discord_id = 'raid-1'`)
    );
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM raid_removals WHERE removed_by_user_id IS NULL"
      )
    ).toBe(1);

    // the raid goes: its removals go with it
    await scratch.db.execute(sql.raw("DELETE FROM scheduled_raids"));
    expect(
      await numberOf(scratch, "SELECT count(*) AS n FROM raid_removals")
    ).toBe(0);
  });
});

/** Worn gear and a stored score, as a release before 0003 wrote them. */
async function fillOldGear(scratch: Scratch): Promise<void> {
  await scratch.db.execute(
    sql.raw(`UPDATE characters SET gear_score = 845, verified_at = now()`)
  );
  await scratch.db.execute(
    sql.raw(`
      INSERT INTO character_equipment (character_id, slot, blizzard_item_id, name, matched, quality)
      SELECT id, 'head', 280986, 'Grovekeeper Headdress', false, 'Epic' FROM characters
    `)
  );
  await scratch.db.execute(
    sql.raw(`
      UPDATE scheduled_raids
      SET priorities = '{"weights":{"gear":2},"minimums":{"gearMin":780,"noShowsAllowed":1,"longestWaitSpots":2}}'::jsonb
    `)
  );
}

describe("0003: a raid can ask for a minimum of gear", () => {
  test("the scores, the worn gear and the raids a release before wrote stay as they were", async () => {
    const scratch = await scratchDatabase("gear");

    await atSchemaAfter(scratch, 3);
    await fillRaid(scratch);
    await fillOldGear(scratch);
    await migrateDatabase(scratch.url);

    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM "drizzle"."__drizzle_migrations"`
      )
    ).toBe(journalEntries().length);
    // the score stands until the new server works it out again; the new numbers start empty
    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM characters
         WHERE gear_score = 845 AND gear_item_level IS NULL AND gear_unknown_items = 0`
      )
    ).toBe(3);
    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM character_equipment
         WHERE quality = 'Epic' AND blizzard_item_id = 280986 AND inventory_type IS NULL`
      )
    ).toBe(3);
    // the bar is the minimum a raid already had: no column, nothing copied
    expect(
      await numberOf(
        scratch,
        `SELECT (priorities->'minimums'->>'gearMin')::int AS n FROM scheduled_raids`
      )
    ).toBe(780);
    expect(
      await numberOf(scratch, "SELECT count(*) AS n FROM raid_gear_turnaways")
    ).toBe(0);
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM raid_answers WHERE answer = 'in'"
      )
    ).toBe(3);
  });

  test("a server of the release before keeps writing characters, gear and answers the way it did", async () => {
    const scratch = await scratchDatabase("gearold");

    await atSchemaAfter(scratch, 3);
    await fillRaid(scratch);
    await migrateDatabase(scratch.url);

    // its statements name none of the new columns
    await scratch.db.execute(
      sql.raw(`
        INSERT INTO users (discord_id, display_name) VALUES ('raid-9', 'Raider 9')
      `)
    );
    await scratch.db.execute(
      sql.raw(`
        INSERT INTO characters (user_id, first_name, surname, region, faction, class, main_role, spec, gear_score)
        SELECT id, 'Late', 'Comer', 'eu', 'alliance', 'Druid', 'tank', 'bear', NULL
        FROM users WHERE discord_id = 'raid-9'
      `)
    );
    await scratch.db.execute(
      sql.raw(`
        INSERT INTO character_equipment (character_id, slot, blizzard_item_id, name, item_level, matched, quality)
        SELECT id, 'head', 280986, 'Grovekeeper Headdress', NULL, false, 'Epic'
        FROM characters WHERE first_name = 'Late'
      `)
    );
    await scratch.db.execute(
      sql.raw(
        `UPDATE characters SET gear_score = NULL WHERE first_name = 'Late'`
      )
    );
    expect(
      await numberOf(
        scratch,
        `SELECT gear_unknown_items AS n FROM characters WHERE first_name = 'Late'`
      )
    ).toBe(0);
    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM character_equipment WHERE inventory_type IS NULL`
      )
    ).toBe(1);
  });

  test("a turned-away sign-up is kept once per player and raid, can be marked let in, and goes with the raid", async () => {
    const scratch = await scratchDatabase("turnaway");

    await atSchemaAfter(scratch, 3);
    await fillRaid(scratch);
    await migrateDatabase(scratch.url);

    const turnAway = sql.raw(`
      INSERT INTO raid_gear_turnaways (raid_id, user_id, character_id, score, bar_score)
      SELECT r.id, ch.user_id, ch.id, 745, 780
      FROM scheduled_raids r, characters ch
      JOIN users u ON u.id = ch.user_id
      WHERE u.discord_id = 'raid-2'
    `);

    expect(await isRefused(scratch, turnAway)).toBe(false);
    expect(await isRefused(scratch, turnAway)).toBe(true);
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM raid_gear_turnaways WHERE let_in_at IS NULL AND let_in_by_user_id IS NULL"
      )
    ).toBe(1);

    await scratch.db.execute(
      sql.raw(`
        UPDATE raid_gear_turnaways
        SET let_in_at = now(), let_in_by_user_id = (SELECT id FROM users WHERE discord_id = 'raid-3')
      `)
    );
    // the leader who let them in leaves: the mark stays, without a name
    await scratch.db.execute(
      sql.raw(`DELETE FROM users WHERE discord_id = 'raid-3'`)
    );
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM raid_gear_turnaways WHERE let_in_at IS NOT NULL AND let_in_by_user_id IS NULL"
      )
    ).toBe(1);

    // the raid goes: its turn-aways go with it
    await scratch.db.execute(sql.raw("DELETE FROM scheduled_raids"));
    expect(
      await numberOf(scratch, "SELECT count(*) AS n FROM raid_gear_turnaways")
    ).toBe(0);
  });
});

describe("0004: the bot's reach is written down", () => {
  test("players and messages a release before wrote stay as they were, with the new columns empty", async () => {
    const scratch = await scratchDatabase("reach");

    await atSchemaAfter(scratch, 4);
    await fillRaid(scratch);
    await scratch.db.execute(
      sql.raw(`
        INSERT INTO outbox (user_id, kind, text, raid_id, failed_at, last_error)
        SELECT u.id, 'raid-proposed', 'Can you come?', r.id, now(), 'POST /channels/1/messages failed with 403'
        FROM users u, scheduled_raids r
      `)
    );
    await migrateDatabase(scratch.url);

    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM "drizzle"."__drizzle_migrations"`
      )
    ).toBe(journalEntries().length);
    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM users
         WHERE home_server_joined_at IS NULL AND home_server_error IS NULL AND home_server_tried_at IS NULL`
      )
    ).toBe(3);
    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM outbox
         WHERE discord_error_code IS NULL AND failed_at IS NOT NULL AND last_error LIKE '%failed with 403'`
      )
    ).toBe(3);
  });

  test("a server of the release before keeps signing players in and failing sends the way it did", async () => {
    const scratch = await scratchDatabase("reachold");

    await atSchemaAfter(scratch, 4);
    await fillRaid(scratch);
    await migrateDatabase(scratch.url);

    // its statements name none of the new columns
    await scratch.db.execute(
      sql.raw(
        `INSERT INTO users (discord_id, display_name) VALUES ('raid-9', 'Raider 9')`
      )
    );
    await scratch.db.execute(
      sql.raw(`
        INSERT INTO outbox (user_id, kind, text)
        SELECT id, 'note', 'Hello' FROM users WHERE discord_id = 'raid-9'
      `)
    );
    await scratch.db.execute(
      sql.raw(
        `UPDATE outbox SET failed_at = now(), last_error = 'POST /channels/1/messages failed with 403'`
      )
    );
    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM users u JOIN outbox o ON o.user_id = u.id
         WHERE u.home_server_joined_at IS NULL AND o.discord_error_code IS NULL`
      )
    ).toBe(1);
  });
});

describe("0005: a raid's loot holds every drop", () => {
  test("items, drops and reserves a release before wrote stay as they were, with nothing in the new table", async () => {
    const scratch = await scratchDatabase("loot");

    await atSchemaAfter(scratch, 5);
    await fillRaid(scratch);
    await fillLoot(scratch);
    await migrateDatabase(scratch.url);

    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM "drizzle"."__drizzle_migrations"`
      )
    ).toBe(journalEntries().length);
    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM items i
         JOIN boss_drops d ON d.item_id = i.id
         JOIN soft_reserves s ON s.item_id = i.id
         WHERE i.name = 'Deep Helm' AND i.slot = 'head' AND i.faction IS NULL`
      )
    ).toBe(1);
    expect(
      await numberOf(scratch, `SELECT count(*) AS n FROM raid_extra_drops`)
    ).toBe(0);
  });

  test("a server of the release before keeps loading its loot the way it did", async () => {
    const scratch = await scratchDatabase("lootold");

    await atSchemaAfter(scratch, 5);
    await fillRaid(scratch);
    await migrateDatabase(scratch.url);
    // its statements name neither the new column nor the new table
    await fillLoot(scratch);

    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM items WHERE faction IS NULL`
      )
    ).toBe(1);
  });

  test("the new table takes a trash drop and an item seen at a boss", async () => {
    const scratch = await scratchDatabase("lootnew");

    await atSchemaAfter(scratch, 5);
    await fillRaid(scratch);
    await fillLoot(scratch);
    await migrateDatabase(scratch.url);
    await scratch.db.execute(
      sql.raw(`
        INSERT INTO items (id, name, quality, slot, classes, stats, faction)
        VALUES (2, 'Deep Plans', 'epic', 'recipe', '[]', '{}', NULL), (3, 'Deep Head', 'epic', 'quest', '[]', '{}', 'horde')
      `)
    );
    await scratch.db.execute(
      sql.raw(`
        INSERT INTO raid_extra_drops (raid_key, item_id, section) VALUES ('deeps', 2, 'Trash')
      `)
    );
    await scratch.db.execute(
      sql.raw(`
        INSERT INTO raid_extra_drops (raid_key, item_id, boss_id, seen, times_seen, last_seen_at)
        SELECT 'deeps', 3, id, true, 2, now() FROM bosses
      `)
    );

    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM raid_extra_drops e JOIN items i ON i.id = e.item_id
         WHERE (e.section = 'Trash' AND NOT e.seen) OR (e.seen AND e.boss_id IS NOT NULL AND i.faction = 'horde')`
      )
    ).toBe(2);
  });
});

describe("0006: a yes can be tentative", () => {
  test("every answer a release before wrote is a sure one, and an old server's answers still go in", async () => {
    const scratch = await scratchDatabase("tentative");

    await atSchemaAfter(scratch, 6);
    await fillRaid(scratch);
    // for 0008 below: one player's character is on the American realms
    await scratch.db.execute(
      sql.raw(
        `UPDATE characters SET region = 'US' WHERE user_id = (SELECT id FROM users WHERE discord_id = 'raid-1')`
      )
    );
    await migrateDatabase(scratch.url);

    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM raid_answers WHERE tentative"
      )
    ).toBe(0);
    // an old server's update names no tentative column
    await scratch.db.execute(
      sql.raw(`UPDATE raid_answers SET answer = 'out', answered_at = now()`)
    );
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM raid_answers WHERE answer = 'out' AND NOT tentative"
      )
    ).toBeGreaterThan(0);

    // 0007, on the same database: a turned-away try written without the new column is not a tentative one
    await scratch.db.execute(
      sql.raw(`
        INSERT INTO raid_gear_turnaways (raid_id, user_id, character_id, bar_score)
        SELECT raid_id, user_id, character_id, 780 FROM raid_answers LIMIT 1
      `)
    );
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM raid_gear_turnaways WHERE NOT tentative"
      )
    ).toBe(1);

    // 0017: no orders are invented for existing communities.
    expect(
      await numberOf(scratch, "SELECT count(*) AS n FROM craft_orders")
    ).toBe(0);

    // 0011: existing players have not opted in to sharing other characters' recipes.
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM users WHERE share_alt_crafts IS NOT FALSE"
      )
    ).toBe(0);

    // 0008, on the same database: every player's clock is the clock of their character's realms
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM users WHERE time_zone = 'America/Los_Angeles'"
      )
    ).toBe(1);
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM users WHERE time_zone NOT IN ('America/Los_Angeles', 'Europe/Paris')"
      )
    ).toBe(0);

    // 0009, on the same database: no community has a Discord channel yet and no member has been let into one
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM communities WHERE discord_role_id IS NOT NULL OR discord_channel_id IS NOT NULL"
      )
    ).toBe(0);
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM memberships WHERE channel_granted_at IS NOT NULL"
      )
    ).toBe(0);
    // 0010, on the same database: no raid has been posted in a channel yet
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM scheduled_raids WHERE channel_posted_at IS NOT NULL"
      )
    ).toBe(0);
    // an old server's insert names none of the new columns
    expect(
      await isRefused(scratch, sql`UPDATE memberships SET removed_at = now()`)
    ).toBe(false);
  });
});

describe("0012: raid entry quests", () => {
  test("raids and characters stay as they were, nobody has progress, and the old server can still write raids", async () => {
    const scratch = await scratchDatabase("entry");

    await atSchemaAfter(scratch, 12);
    await scratch.db.execute(
      sql.raw(
        `INSERT INTO raids (key, name, size, source_slug, requires) VALUES ('old', 'Old raid', 40, 'old', '["Key"]')`
      )
    );
    await migrateDatabase(scratch.url);
    expect(
      await numberOf(
        scratch,
        `SELECT count(*) AS n FROM raids WHERE key = 'old' AND requires = '["Key"]' AND entry_quests IS NULL`
      )
    ).toBe(1);
    expect(
      await numberOf(scratch, "SELECT count(*) AS n FROM character_raid_entry")
    ).toBe(0);
    expect(
      await isRefused(
        scratch,
        sql.raw(
          `INSERT INTO raids (key, name, size, source_slug) VALUES ('late', 'Late raid', 10, 'late')`
        )
      )
    ).toBe(false);
  });
});

describe("0014: the community page", () => {
  test("communities and requests stay as they were, and the old server can still write both", async () => {
    const scratch = await scratchDatabase("apply");

    await atSchemaAfter(scratch, 14);
    await scratch.db.execute(
      sql.raw(
        "INSERT INTO users (discord_id, display_name) VALUES ('1', 'Old member')"
      )
    );
    await scratch.db.execute(
      sql.raw(
        "INSERT INTO communities (slug, name, invite_code, about, created_by_user_id) SELECT 'old', 'Old', 'code', 'We raid.', id FROM users"
      )
    );
    await migrateDatabase(scratch.url);
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM communities WHERE about = 'We raid.' AND about_doc IS NULL AND recruiting = '[]' AND contact_user_id IS NULL"
      )
    ).toBe(1);
    expect(
      await isRefused(
        scratch,
        sql.raw(
          "INSERT INTO join_requests (community_id, user_id, message) SELECT c.id, u.id, 'Hi' FROM communities c, users u"
        )
      )
    ).toBe(false);
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM join_requests WHERE groups = '[]' AND weekdays = '[]' AND character_id IS NULL AND message_doc IS NULL"
      )
    ).toBe(1);
  });
});

describe("0013: a double reserve", () => {
  test("every raid still allows one reserve an item, every reserve counts once, and the old server can still reserve", async () => {
    const scratch = await scratchDatabase("double");

    await atSchemaAfter(scratch, 13);
    await migrateDatabase(scratch.url);
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM scheduled_raids WHERE reserve_per_item <> 1"
      )
    ).toBe(0);
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM soft_reserves WHERE times <> 1"
      )
    ).toBe(0);
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM information_schema.columns WHERE table_name = 'soft_reserves' AND column_name = 'times' AND column_default = '1' AND is_nullable = 'NO'"
      )
    ).toBe(1);
  });
});

describe("0015: a raid continued on another night", () => {
  test("every raid is a raid of its own with no boss down, and the old server can still plan raids", async () => {
    const scratch = await scratchDatabase("nights");

    await atSchemaAfter(scratch, 15);
    await scratch.db.execute(
      sql.raw(`
        INSERT INTO users (id, discord_id, display_name)
          VALUES ('00000000-0000-0000-0000-000000000001', '1', 'Ann');
        INSERT INTO communities (id, slug, name, invite_code, created_by_user_id)
          VALUES ('00000000-0000-0000-0000-000000000002', 'ours', 'Ours', 'code', '00000000-0000-0000-0000-000000000001');
        INSERT INTO raids (key, name, size, source_slug) VALUES ('old', 'Old raid', 40, 'old');
      `)
    );
    const idOf = (id: number) => `00000000-0000-0000-0000-00000000001${id}`;
    const plan = (id: number) =>
      sql`INSERT INTO scheduled_raids (id, community_id, raid_key, starts_at, length_hours, status, leader_user_id)
          VALUES (${idOf(id)}::uuid, '00000000-0000-0000-0000-000000000002', 'old', now(), 3, 'confirmed', '00000000-0000-0000-0000-000000000001')`;
    const planNext = (id: number) =>
      sql`INSERT INTO scheduled_raids (id, community_id, raid_key, starts_at, length_hours, status, leader_user_id, continues_raid_id)
          VALUES (${idOf(id)}::uuid, '00000000-0000-0000-0000-000000000002', 'old', now(), 3, 'confirmed', '00000000-0000-0000-0000-000000000001', ${idOf(0)}::uuid)`;

    await scratch.db.execute(plan(0));
    await migrateDatabase(scratch.url);
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM scheduled_raids WHERE continues_raid_id IS NULL AND first_ask_until IS NULL AND bosses_down = '[]'"
      )
    ).toBe(1);
    expect(await isRefused(scratch, plan(1))).toBe(false);

    // a night is carried on once; a cancelled second night makes room for another
    expect(await isRefused(scratch, planNext(2))).toBe(false);
    expect(await isRefused(scratch, planNext(3))).toBe(true);
    await scratch.db.execute(
      sql.raw(
        "UPDATE scheduled_raids SET status = 'cancelled' WHERE continues_raid_id IS NOT NULL"
      )
    );
    expect(await isRefused(scratch, planNext(3))).toBe(false);
  });
});

describe("0016: a raid split in two teams", () => {
  test("every raid is one team with nobody set aside, and the old server can still plan raids and take answers", async () => {
    const scratch = await scratchDatabase("teams");

    await atSchemaAfter(scratch, 16);
    await scratch.db.execute(
      sql.raw(`
        INSERT INTO users (id, discord_id, display_name)
          VALUES ('00000000-0000-0000-0000-000000000001', '1', 'Ann');
        INSERT INTO communities (id, slug, name, invite_code, created_by_user_id)
          VALUES ('00000000-0000-0000-0000-000000000002', 'ours', 'Ours', 'code', '00000000-0000-0000-0000-000000000001');
        INSERT INTO raids (key, name, size, source_slug) VALUES ('old', 'Old raid', 40, 'old');
      `)
    );
    const idOf = (id: number) => `00000000-0000-0000-0000-00000000001${id}`;
    const plan = (id: number) =>
      sql`INSERT INTO scheduled_raids (id, community_id, raid_key, starts_at, length_hours, status, leader_user_id)
          VALUES (${idOf(id)}::uuid, '00000000-0000-0000-0000-000000000002', 'old', now(), 3, 'confirmed', '00000000-0000-0000-0000-000000000001')`;
    const split = (id: number) =>
      sql`INSERT INTO scheduled_raids (id, community_id, raid_key, starts_at, length_hours, status, leader_user_id, split_from_id)
          VALUES (${idOf(id)}::uuid, '00000000-0000-0000-0000-000000000002', 'old', now(), 3, 'confirmed', '00000000-0000-0000-0000-000000000001', ${idOf(0)}::uuid)`;

    await scratch.db.execute(plan(0));
    await migrateDatabase(scratch.url);
    expect(
      await numberOf(
        scratch,
        "SELECT count(*) AS n FROM scheduled_raids WHERE split_from_id IS NULL"
      )
    ).toBe(1);
    expect(await isRefused(scratch, plan(1))).toBe(false);

    // a raid has one Team B; a cancelled one makes room for another
    expect(await isRefused(scratch, split(2))).toBe(false);
    expect(await isRefused(scratch, split(3))).toBe(true);
    await scratch.db.execute(
      sql.raw(
        "UPDATE scheduled_raids SET status = 'cancelled' WHERE split_from_id IS NOT NULL"
      )
    );
    expect(await isRefused(scratch, split(3))).toBe(false);
  });
});
