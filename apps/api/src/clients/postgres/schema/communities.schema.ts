import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  jsonb,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { id } from "../columns";
import { appRole } from "../enums";
import { users, characters } from "./identity.schema";
import { ROLE } from "../../../lib/membership/membership-roles.constants";
import { type IWanted } from "../../../lib/recruiting/recruiting.types";
import { type IRichTextDoc } from "../../../lib/rich-text/rich-text.types";
import { type Group } from "../../../lib/roles/roles.types";

/*
 * A community: one raiding group with its own members, raids, settings and invite link. A person and their
 * characters exist once for the whole of Raid Night; what they are in a community is a membership.
 */
export const communities = pgTable("communities", {
  id: id(),
  // the address: /c/<slug>
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  createdByUserId: uuid("created_by_user_id")
    .notNull()
    .references(() => users.id),
  // the one invite link; replacing the code stops the old link working
  inviteCode: text("invite_code").notNull().unique(),
  inviteExpiresAt: timestamp("invite_expires_at", {
    mode: "date",
    withTimezone: true,
  }),
  // the community's own page: what it is about, and its Discord server
  about: text("about"),
  /*
   * the same description with its formatting; `about` always holds its plain text. When the two differ, `about` was
   * written by a server that does not know the formatting, and it is the one that counts.
   */
  aboutDoc: jsonb("about_doc").$type<IRichTextDoc>(),
  // the classes and roles its page says it looks for (lib/recruiting)
  recruiting: jsonb("recruiting").$type<IWanted[]>().notNull().default([]),
  // the leader who put their own character on the page as the one to whisper in the game; null for nobody
  contactUserId: uuid("contact_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  // the emblem beside its name, one of domain/crests; null until an admin chooses
  crest: text("crest"),
  discordUrl: text("discord_url"),
  /*
   * the community's own private channel in the product's Discord server, and the Discord role that lets its
   * members see it; both null until the bot has made them (bot/channels)
   */
  discordRoleId: text("discord_role_id"),
  discordChannelId: text("discord_channel_id"),
  // the invite to the community made inside the game: a link, or the code the game shows. Members only.
  gameInvite: text("game_invite"),
  /*
   * Private by default: people join with the invite link. `listed` is the admin asking to be public: shown in the
   * list of communities with a page anyone can read. It only takes effect once the platform's owner has approved
   * what the page says; changing the page afterwards sends it for review again.
   */
  listed: boolean("listed").notNull().default(false),
  publicApprovedAt: timestamp("public_approved_at", {
    mode: "date",
    withTimezone: true,
  }),
  publicDeclinedAt: timestamp("public_declined_at", {
    mode: "date",
    withTimezone: true,
  }),
  closedAt: timestamp("closed_at", { mode: "date", withTimezone: true }),
  // the community's own rules, as the editor's document (lib/rich-text); null until an admin writes them
  rules: jsonb("rules").$type<IRichTextDoc>(),
  rulesUpdatedAt: timestamp("rules_updated_at", {
    mode: "date",
    withTimezone: true,
  }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
});

export const memberships = pgTable(
  "memberships",
  {
    communityId: uuid("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: appRole("role").notNull().default(ROLE.member),
    // the character this person plays in this community; null until they have made or chosen one
    characterId: uuid("character_id").references(() => characters.id, {
      onDelete: "set null",
    }),
    // leader pin: "in" makes them core here, "out" hides them from this community's rosters
    corePin: text("core_pin"),
    // slug of the leader's own default priority preset here; null means Balanced
    defaultPresetSlug: text("default_preset_slug"),
    // when the bot gave them the community's Discord role, so they see its channel; null while they do not have it
    channelGrantedAt: timestamp("channel_granted_at", {
      mode: "date",
      withTimezone: true,
    }),
    // set when an admin removes the member or the member leaves; they need the invite link to come back
    removedAt: timestamp("removed_at", { mode: "date", withTimezone: true }),
    joinedAt: timestamp("joined_at", { mode: "date", withTimezone: true })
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
    primaryKey({ columns: [table.communityId, table.userId] }),
    index("memberships_user").on(table.userId),
  ]
);

// A person asks to join a listed community. An admin of that community accepts or declines.
export const joinRequests = pgTable(
  "join_requests",
  {
    id: id(),
    communityId: uuid("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    message: text("message"),
    // the same message with its formatting; null on a request that came as plain text
    messageDoc: jsonb("message_doc").$type<IRichTextDoc>(),
    // what the person says they can play, and the evenings that usually suit them (0 = Monday ... 6 = Sunday)
    groups: jsonb("groups").$type<Group[]>().notNull().default([]),
    weekdays: jsonb("weekdays").$type<number[]>().notNull().default([]),
    // the character they apply with; null when they picked none or deleted it since
    characterId: uuid("character_id").references(() => characters.id, {
      onDelete: "set null",
    }),
    status: text("status").notNull().default("open"), // open, accepted, declined
    decidedByUserId: uuid("decided_by_user_id").references(() => users.id),
    decidedAt: timestamp("decided_at", { mode: "date", withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("join_requests_community").on(table.communityId, table.status),
    index("join_requests_user").on(table.userId),
  ]
);

/*
 * Usual weekly availability, stored in UTC, one row per free quarter of an hour: weekday 0 = Monday ... 6 = Sunday,
 * quarter 0-95 (quarter 90 is 22:30 to 22:45). Quarters, not hours, so a player can be free from 22:30 and so a
 * time zone half or three quarters of an hour off UTC keeps the times it was given.
 */
export const usualQuarters = pgTable(
  "usual_quarters",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    weekday: smallint("weekday").notNull(),
    quarter: smallint("quarter").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.weekday, table.quarter] }),
    check(
      "usual_quarters_weekday_range",
      sql`${table.weekday} between 0 and 6`
    ),
    check(
      "usual_quarters_quarter_range",
      sql`${table.quarter} between 0 and 95`
    ),
  ]
);

// A change for one week: available (add time) or not (remove time). Instants in UTC.
export const availabilityOverrides = pgTable(
  "availability_overrides",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    startsAt: timestamp("starts_at", {
      mode: "date",
      withTimezone: true,
    }).notNull(),
    endsAt: timestamp("ends_at", {
      mode: "date",
      withTimezone: true,
    }).notNull(),
    available: boolean("available").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("overrides_user_start").on(table.userId, table.startsAt)]
);

// One row per recipe. The two accounts keep their orders when they switch characters.
export const craftOrders = pgTable(
  "craft_orders",
  {
    id: id(),
    communityId: uuid("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    crafterId: uuid("crafter_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    batchId: uuid("batch_id").notNull(),
    customer: text("customer").notNull(),
    crafter: text("crafter").notNull(),
    profession: text("profession").notNull(),
    recipe: text("recipe").notNull(),
    quantity: smallint("quantity").notNull(),
    status: text("status", {
      enum: ["pending", "accepted", "declined", "completed"],
    })
      .notNull()
      .default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("craft_orders_cart_recipe").on(
      table.communityId,
      table.customerId,
      table.batchId,
      table.profession,
      table.recipe
    ),
    index("craft_orders_crafter").on(table.communityId, table.crafterId),
    check("craft_orders_quantity", sql`${table.quantity} between 1 and 999`),
    check(
      "craft_orders_players",
      sql`${table.crafterId} <> ${table.customerId}`
    ),
    check(
      "craft_orders_status",
      sql`${table.status} in ('pending','accepted','declined','completed')`
    ),
  ]
);
