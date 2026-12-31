import {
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
import { communities } from "./communities.schema";
import { jobStatus } from "../enums";
import { users } from "./identity.schema";
import { scheduledRaids } from "./raids.schema";

/*
 * Messages the Discord bot will send. Written by jobs and services; the bot reads unsent rows.
 * kind picks the builder; payload and raid_id hold what the builder needs; text is the fallback.
 */
export const outbox = pgTable("outbox", {
  id: id(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  text: text("text").notNull(),
  raidId: uuid("raid_id").references(() => scheduledRaids.id, {
    onDelete: "cascade",
  }),
  payload: jsonb("payload")
    .$type<Record<string, unknown>>()
    .notNull()
    .default({}),
  attempts: integer("attempts").notNull().default(0),
  nextAttemptAt: timestamp("next_attempt_at", {
    mode: "date",
    withTimezone: true,
  })
    .notNull()
    .defaultNow(),
  lastError: text("last_error"),
  // Discord's JSON error code for a refused send (50007: cannot message this user), so reasons can be told apart
  discordErrorCode: integer("discord_error_code"),
  failedAt: timestamp("failed_at", { mode: "date", withTimezone: true }),
  discordChannelId: text("discord_channel_id"),
  discordMessageId: text("discord_message_id"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
  sentAt: timestamp("sent_at", { mode: "date", withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
});

/*
 * The one message in a player's DMs that says where they stand for a raid. A new one replaces it; a small change
 * edits it in place.
 */
export const raidCards = pgTable(
  "raid_cards",
  {
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    channelId: text("channel_id").notNull(),
    messageId: text("message_id").notNull(),
    updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.raidId, table.userId] })]
);

// A community's own rules, by key. A key with no row uses the default in domain/settings.ts.
export const settings = pgTable(
  "settings",
  {
    communityId: uuid("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    value: jsonb("value").$type<unknown>().notNull(),
    updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.communityId, table.key] })]
);

export const jobs = pgTable(
  "jobs",
  {
    id: id(),
    kind: text("kind").notNull(),
    payload: jsonb("payload")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    status: jobStatus("status").notNull().default("queued"),
    runAt: timestamp("run_at", { mode: "date", withTimezone: true })
      .notNull()
      .defaultNow(),
    attempts: integer("attempts").notNull().default(0),
    maxAttempts: integer("max_attempts").notNull().default(3),
    lastError: text("last_error"),
    lockedAt: timestamp("locked_at", { mode: "date", withTimezone: true }),
    finishedAt: timestamp("finished_at", { mode: "date", withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("jobs_due").on(table.status, table.runAt)]
);

/*
 * Append-only record of who changed what. Written after a mutation succeeds, fire-and-forget: a failed write is
 * logged and never fails the request. Metadata holds ids and counts, never personal data. The user and community
 * are kept as null when they are removed, so the trail outlives them.
 */
export const auditLog = pgTable(
  "audit_log",
  {
    id: id(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    communityId: uuid("community_id").references(() => communities.id, {
      onDelete: "set null",
    }),
    action: text("action").notNull(),
    resource: text("resource"),
    metadata: jsonb("metadata")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("audit_log_community").on(table.communityId, table.createdAt),
    index("audit_log_user").on(table.userId, table.createdAt),
  ]
);
