import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { id } from "../columns";
import { communities } from "./communities.schema";
import {
  raidStatus,
  answerKind,
  attendanceResult,
  requestStatus,
} from "../enums";
import { users, characters } from "./identity.schema";
import { priorityPresets } from "./loot.schema";
import { type IEntryQuests } from "../../../lib/raid-entry/raid-entry.types";

// ---- game data --------------------------------------------------------------------------------
export const raids = pgTable("raids", {
  key: text("key").primaryKey(),
  name: text("name").notNull(),
  size: integer("size").notNull(),
  sourceSlug: text("source_slug").notNull(),
  guide: text("guide"),
  note: text("note"),
  requiresLevel: integer("requires_level"),
  requires: jsonb("requires").$type<string[]>().notNull().default([]),
  // the quest chain a player must finish to enter; null when the raid has none
  entryQuests: jsonb("entry_quests").$type<IEntryQuests>(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
});

/*
 * How far a character is in the quest chain a raid asks for, as last read from the game. No row means it was never
 * read: that is "unknown", not "nothing done".
 */
export const characterRaidEntry = pgTable(
  "character_raid_entry",
  {
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    raidKey: text("raid_key")
      .notNull()
      .references(() => raids.key, { onDelete: "cascade" }),
    finished: boolean("finished").notNull(),
    questsDone: integer("quests_done").notNull(),
    questsTotal: integer("quests_total").notNull(),
    syncedAt: timestamp("synced_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.characterId, table.raidKey] })]
);

export const bosses = pgTable(
  "bosses",
  {
    id: serial("id").primaryKey(),
    raidKey: text("raid_key")
      .notNull()
      .references(() => raids.key, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    name: text("name").notNull(),
    aliases: jsonb("aliases").$type<string[]>().notNull().default([]),
    guide: text("guide"),
    note: text("note"),
    // bosses that can be killed in any order share a path label
    path: text("path"),
    requires: jsonb("requires").$type<string[]>().notNull().default([]),
    // line-up needed on this boss
    needTanks: integer("need_tanks").notNull(),
    needHealers: integer("need_healers").notNull(),
    needDamage: integer("need_damage").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("bosses_position").on(table.raidKey, table.position)]
);

export const scheduledRaids = pgTable(
  "scheduled_raids",
  {
    id: id(),
    communityId: uuid("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    raidKey: text("raid_key")
      .notNull()
      .references(() => raids.key),
    startsAt: timestamp("starts_at", {
      mode: "date",
      withTimezone: true,
    }).notNull(),
    lengthHours: integer("length_hours").notNull(),
    /*
     * false when the leader did not say how long it runs: length_hours is then only the time players are asked
     * to keep free, and no end time is shown
     */
    lengthKnown: boolean("length_known").notNull().default(true),
    status: raidStatus("status").notNull().default("proposed"),
    // the status a cancelled raid had before the cancel, so a restore can put it back
    statusBeforeCancel: raidStatus("status_before_cancel"),
    leaderUserId: uuid("leader_user_id")
      .notNull()
      .references(() => users.id),
    // candidate start times the leader chose from, for the "best of N" reason
    options: integer("options").notNull().default(1),
    presetSlug: text("preset_slug").references(() => priorityPresets.slug),
    // the priorities used, copied at the time so old raids do not change with presets
    priorities: jsonb("priorities").$type<{
      weights: Record<string, number>;
      minimums: {
        gearMin: number | null;
        noShowsAllowed: number | null;
        longestWaitSpots: number;
      };
    }>(),
    reserveLimit: integer("reserve_limit").notNull().default(2),
    // how many of a player's reserves may go on one item: 1 is one each, 2 allows a double reserve
    reservePerItem: integer("reserve_per_item").notNull().default(1),
    // null: lock when the raid starts; "locked" or "open": leader override
    reservesLock: text("reserves_lock"),
    confirmedAt: timestamp("confirmed_at", {
      mode: "date",
      withTimezone: true,
    }),
    /*
     * when the line-up was settled: before it the plan is provisional and rebuilds with every answer, after it
     * places are kept and only change through an offer a player takes or a leader's edit
     * when the start was last moved: a button on a message from before that is out of date
     */
    movedAt: timestamp("moved_at", { mode: "date", withTimezone: true }),
    settledAt: timestamp("settled_at", { mode: "date", withTimezone: true }),
    /*
     * Unused: nothing reads or writes these two. A raid is never cancelled for being short, so there is no
     * deadline and no choice to store. The columns stay in the table so that no migration is needed.
     */
    shortDeadline: timestamp("short_deadline", {
      mode: "date",
      withTimezone: true,
    }),
    shortChoice: text("short_choice"),
    /*
     * Warcraft Logs report for this raid: a code a leader pasted, or one found by time window
     * when the bot posted this raid in its community's Discord channel; null until it has (bot/channels)
     */
    channelPostedAt: timestamp("channel_posted_at", {
      mode: "date",
      withTimezone: true,
    }),
    logReportCode: text("log_report_code"),
    logSyncedAt: timestamp("log_synced_at", {
      mode: "date",
      withTimezone: true,
    }),
    logError: text("log_error"),
    // the earlier night this raid carries on from: the same raid in the same reset week; null for a raid of its own
    continuesRaidId: uuid("continues_raid_id").references(
      (): AnyPgColumn => scheduledRaids.id,
      { onDelete: "set null" }
    ),
    // the positions of the bosses killed on an earlier night: nobody is planned on them and their loot is gone
    bossesDown: jsonb("bosses_down").$type<number[]>().notNull().default([]),
    // until then only the players of the night before are asked; null: everyone is asked at once
    firstAskUntil: timestamp("first_ask_until", {
      mode: "date",
      withTimezone: true,
    }),
    // set on Team B: the raid with too many sign-ups it was split from, which is Team A; null for every other raid
    splitFromId: uuid("split_from_id").references(
      (): AnyPgColumn => scheduledRaids.id,
      { onDelete: "set null" }
    ),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("raids_start").on(table.startsAt),
    // a raid has one second team; a cancelled one makes room for another
    uniqueIndex("raids_one_second_team")
      .on(table.splitFromId)
      .where(sql`${table.status} <> 'cancelled'`),
    // a night is carried on once; a cancelled second night makes room for another
    uniqueIndex("raids_one_next_night")
      .on(table.continuesRaidId)
      .where(sql`${table.status} <> 'cancelled'`),
  ]
);

// A player's explicit answer per raid, for one of their characters.
export const raidAnswers = pgTable(
  "raid_answers",
  {
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    answer: answerKind("answer").notNull(),
    lateCancel: boolean("late_cancel").notNull().default(false),
    // a yes that is not sure yet: counted as a yes everywhere, and shown as tentative
    tentative: boolean("tentative").notNull().default(false),
    // a leader of a raid with two teams left this yes out of both: the player waits on standby and is not planned
    setAside: boolean("set_aside").notNull().default(false),
    answeredAt: timestamp("answered_at", { mode: "date", withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.raidId, table.userId] })]
);

export const raidRoster = pgTable(
  "raid_roster",
  {
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    benched: boolean("benched").notNull().default(false),
    // leader pin for this raid only: "in" or "out"
    pinned: text("pinned"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.raidId, table.characterId] })]
);

/*
 * A player a leader took out of one raid. While the row is there the player is not in the raid and cannot sign
 * themself back up; a leader adding them back deletes it. `kept` holds the soft reserves and holds they had, in the
 * shape a cancelled raid keeps them, so that adding them back restores them.
 */
export const raidRemovals = pgTable(
  "raid_removals",
  {
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    // the leader's own words to the player; null when none were given
    reason: text("reason"),
    removedByUserId: uuid("removed_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    kept: jsonb("kept")
      .$type<{
        reserves: {
          characterId: string;
          itemId: number;
          at: string;
          times?: number;
        }[];
        holds: {
          itemId: number;
          characterId: string;
          reason: string | null;
          setByUserId: string;
          at: string;
        }[];
      }>()
      .notNull()
      .default({ reserves: [], holds: [] }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.raidId, table.userId] })]
);

/*
 * A player whose sign-up a raid's gear bar turned away: who, with which character, and the score and the bar at
 * that moment. A leader who lets the player in anyway marks the row (let_in_at, let_in_by_user_id); from then on
 * the bar does not apply to that player in that raid. One row per player per raid; a later try updates it.
 */
export const raidGearTurnaways = pgTable(
  "raid_gear_turnaways",
  {
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    // the character's gear score when they tried; null when no gear was on record
    score: integer("score"),
    barScore: integer("bar_score").notNull(),
    // the yes that was turned away was a tentative one: kept, so letting the player in signs them up as tentative
    tentative: boolean("tentative").notNull().default(false),
    letInAt: timestamp("let_in_at", { mode: "date", withTimezone: true }),
    letInByUserId: uuid("let_in_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.raidId, table.userId] })]
);

// The per-boss plan. role "out" means sitting out that boss.
export const planEntries = pgTable(
  "plan_entries",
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
    role: text("role").notNull(),
    partyNumber: integer("party_number"),
    protected: boolean("protected").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.raidId, table.bossId, table.characterId] }),
  ]
);

/*
 * A leader's placement for one character on one boss: survives re-planning until a leader clears it.
 * role is a role or "out"; party is the in-game group the leader chose, or null for the planner's choice.
 */
export const lineupPins = pgTable(
  "lineup_pins",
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
    role: text("role").notNull(),
    partyNumber: integer("party_number"),
    actorUserId: uuid("actor_user_id")
      .notNull()
      .references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.raidId, table.bossId, table.characterId] }),
  ]
);

export const bossRequests = pgTable("boss_requests", {
  id: id(),
  raidId: uuid("raid_id")
    .notNull()
    .references(() => scheduledRaids.id, { onDelete: "cascade" }),
  bossId: integer("boss_id")
    .notNull()
    .references(() => bosses.id, { onDelete: "cascade" }),
  characterId: uuid("character_id")
    .notNull()
    .references(() => characters.id, { onDelete: "cascade" }),
  replacesCharacterId: uuid("replaces_character_id").references(
    () => characters.id,
    { onDelete: "set null" }
  ),
  status: requestStatus("status").notNull().default("open"),
  decidedByUserId: uuid("decided_by_user_id").references(() => users.id),
  decidedAt: timestamp("decided_at", { mode: "date", withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
});

export const attendanceRecords = pgTable(
  "attendance_records",
  {
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    result: attendanceResult("result").notNull(),
    markedByUserId: uuid("marked_by_user_id").references(() => users.id),
    markedAt: timestamp("marked_at", { mode: "date", withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.raidId, table.characterId] })]
);
