import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { id } from "../columns";
import { roleKind } from "../enums";

// ---- people -----------------------------------------------------------------------------------
export const users = pgTable("users", {
  id: id(),
  discordId: text("discord_id").notNull().unique(),
  displayName: text("display_name").notNull(),
  timeZone: text("time_zone").notNull().default("UTC"),
  // the people who run Raid Night itself (ADMIN_DISCORD_IDS): they can see and close any community
  platformOwner: boolean("platform_owner").notNull().default(false),
  // optional, written by the player: what to call them, and a line or two about themselves
  realName: text("real_name"),
  about: text("about"),
  // the picture at the top of their profile, one of domain/covers; null until they choose
  cover: text("cover"),
  // their Battle.net account, once they have signed in with Blizzard to prove their characters are theirs
  battlenetId: text("battlenet_id").unique(),
  // the player asked the bot to stop writing to them: nothing is sent, and leaders see that they cannot be reached
  messagesOff: boolean("messages_off").notNull().default(false),
  shareAltCrafts: boolean("share_alt_crafts").notNull().default(false),
  /*
   * the product's own Discord server (DISCORD_HOME_GUILD_ID), which a bot must share with a player to message them:
   * when Discord last confirmed the player is in it, why the last try to add them failed (lib/reach), and when the
   * site last sent them to Discord by itself to be added
   */
  homeServerJoinedAt: timestamp("home_server_joined_at", {
    mode: "date",
    withTimezone: true,
  }),
  homeServerError: text("home_server_error"),
  homeServerTriedAt: timestamp("home_server_tried_at", {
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

export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", {
    mode: "date",
    withTimezone: true,
  }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
});

export const characters = pgTable(
  "characters",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    firstName: text("first_name").notNull(),
    surname: text("surname").notNull(),
    region: text("region").notNull(),
    faction: text("faction").notNull(),
    class: text("class").notNull(),
    mainRole: roleKind("main_role").notNull(),
    secondRole: roleKind("second_role"),
    // the player says whether a dual-spec character may switch roles between bosses
    switchOk: boolean("switch_ok").notNull().default(false),
    spec: text("spec").notNull(),
    // optional second spec of the same class; its role is derived from it
    secondSpec: text("second_spec"),
    // the gear score the game's addons show, worked out from the worn items (lib/gear); null until they are read
    gearScore: integer("gear_score"),
    // the average item level of the worn items, to one decimal, and how many of them had no known level
    gearItemLevel: real("gear_item_level"),
    gearUnknownItems: integer("gear_unknown_items").notNull().default(0),
    // when Blizzard last confirmed this character is on its owner's Battle.net account; null: typed in, not proven
    verifiedAt: timestamp("verified_at", { mode: "date", withTimezone: true }),
    /*
     * from the game, refreshed with the gear: the character's small picture, and how its talent points are spent
     * in each of its two specs, e.g. [{ active: true, trees: [{ name: "Feral Combat", points: 41 }] }]
     */
    avatarUrl: text("avatar_url"),
    talents:
      jsonb("talents").$type<
        { active: boolean; trees: { name: string; points: number }[] }[]
      >(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("characters_name_per_region").on(
      table.region,
      sql`lower(${table.firstName})`,
      sql`lower(${table.surname})`
    ),
    index("characters_user").on(table.userId),
  ]
);
