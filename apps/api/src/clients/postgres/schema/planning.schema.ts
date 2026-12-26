import {
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { id } from "../columns";
import { users, characters } from "./identity.schema";
import { scheduledRaids } from "./raids.schema";
import { offerStatus } from "../enums";

/*
 * Every automated decision: what was decided, the candidates, the rule, the outcome.
 * The line-up as it stood each time it changed after settling, with the reason and the evidence behind it.
 */
export const planVersions = pgTable(
  "plan_versions",
  {
    id: id(),
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    reason: text("reason").notNull(),
    byUserId: uuid("by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    record: jsonb("record").$type<Record<string, unknown>>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("plan_versions_raid_version").on(table.raidId, table.version),
  ]
);

export const decisions = pgTable(
  "decisions",
  {
    id: id(),
    raidId: uuid("raid_id").references(() => scheduledRaids.id, {
      onDelete: "cascade",
    }),
    kind: text("kind").notNull(),
    subjectCharacterId: uuid("subject_character_id").references(
      () => characters.id,
      { onDelete: "cascade" }
    ),
    record: jsonb("record").$type<Record<string, unknown>>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("decisions_raid").on(table.raidId),
    index("decisions_subject").on(table.subjectCharacterId),
  ]
);

// A spot offered to a player for a raid: a planned spot, or a replacement after someone drops.
export const spotOffers = pgTable(
  "spot_offers",
  {
    id: id(),
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(), // "spot" or "replacement"
    role: text("role").notNull(),
    status: offerStatus("status").notNull().default("open"),
    expiresAt: timestamp("expires_at", {
      mode: "date",
      withTimezone: true,
    }).notNull(),
    decidedAt: timestamp("decided_at", { mode: "date", withTimezone: true }),
    discordChannelId: text("discord_channel_id"),
    discordMessageId: text("discord_message_id"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("offers_raid_character").on(table.raidId, table.characterId),
  ]
);

/*
 * When a roster character was in the raid group, benched players included, and what they brought to the
 * ready checks.
 */
export const raidPresence = pgTable(
  "raid_presence",
  {
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    firstSeen: timestamp("first_seen", {
      mode: "date",
      withTimezone: true,
    }).notNull(),
    lastSeen: timestamp("last_seen", {
      mode: "date",
      withTimezone: true,
    }).notNull(),
    checks: integer("checks").notNull(),
    flasks: integer("flasks").notNull(),
    food: integer("food").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.raidId, table.characterId] }),
    index("raid_presence_character").on(table.characterId),
  ]
);
