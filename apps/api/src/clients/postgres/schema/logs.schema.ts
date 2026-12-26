import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { id } from "../columns";
import { users, characters } from "./identity.schema";
import { bosses, scheduledRaids } from "./raids.schema";

// Per-boss results for one character in one raid, from a Warcraft Logs report. rank_percent is 0 to 100.
export const logResults = pgTable(
  "log_results",
  {
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    bossId: integer("boss_id")
      .notNull()
      .references(() => bosses.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    reportCode: text("report_code").notNull(),
    kill: boolean("kill").notNull(),
    rankPercent: integer("rank_percent"),
    dps: integer("dps"),
    fetchedAt: timestamp("fetched_at", { mode: "date", withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.raidId, table.bossId, table.characterId] }),
    index("log_results_character").on(table.characterId),
  ]
);

// ---- the in-game addon ------------------------------------------------------------------------

/*
 * What the Raid Night addon recorded about a raid night, as a leader pasted it. Kept whole: the three tables
 * below are worked out from it and replaced each time a report for the raid is saved.
 */
export const addonReports = pgTable(
  "addon_reports",
  {
    id: id(),
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    byUserId: uuid("by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    addonVersion: text("addon_version").notNull(),
    report: jsonb("report").$type<Record<string, unknown>>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("addon_reports_raid").on(table.raidId)]
);

/*
 * Who got which item. item_id is the game's id and may be an item our loot lists do not have, so it is not a
 * reference; character_id is empty when the player is not on the raid's roster.
 */
export const lootAwards = pgTable(
  "loot_awards",
  {
    id: id(),
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    itemId: integer("item_id").notNull(),
    itemName: text("item_name").notNull(),
    characterId: uuid("character_id").references(() => characters.id, {
      onDelete: "set null",
    }),
    playerName: text("player_name").notNull(),
    bossId: integer("boss_id").references(() => bosses.id, {
      onDelete: "set null",
    }),
    how: text("how").notNull(), // reserve, roll, held, given, looted
    rolls: jsonb("rolls")
      .$type<{ name: string; roll: number }[]>()
      .notNull()
      .default([]),
    awardedAt: timestamp("awarded_at", {
      mode: "date",
      withTimezone: true,
    }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("loot_awards_raid").on(table.raidId),
    index("loot_awards_character").on(table.characterId),
  ]
);

// One character's fights on one boss in one raid, added up over every pull.
export const bossResults = pgTable(
  "boss_results",
  {
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    bossId: integer("boss_id")
      .notNull()
      .references(() => bosses.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    pulls: integer("pulls").notNull(),
    kills: integer("kills").notNull(),
    deaths: integer("deaths").notNull(),
    damage: bigint("damage", { mode: "number" }).notNull(),
    healing: bigint("healing", { mode: "number" }).notNull(),
    damageTaken: bigint("damage_taken", { mode: "number" }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.raidId, table.bossId, table.characterId] }),
    index("boss_results_character").on(table.characterId),
  ]
);
