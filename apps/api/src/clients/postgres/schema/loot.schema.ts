import {
  boolean,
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
import { communities } from "./communities.schema";
import { users, characters } from "./identity.schema";
import { bosses, raids, scheduledRaids } from "./raids.schema";

export const items = pgTable("items", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  quality: text("quality").notNull(),
  slot: text("slot").notNull(),
  type: text("type"),
  ilvl: integer("ilvl"),
  classes: jsonb("classes").$type<string[]>().notNull(),
  onlyClasses: jsonb("only_classes").$type<string[]>(),
  bind: text("bind"),
  setName: text("set_name"),
  level: integer("level"),
  uniqueEquipped: text("unique_equipped"),
  link: text("link"),
  icon: text("icon"),
  // "alliance" or "horde" when only one side can loot the item (each side has its own Head of Onyxia)
  faction: text("faction"),
  // flat stat map, e.g. { strength: 24, armor: 529, weapon_dps: 51.5 }
  stats: jsonb("stats").$type<Record<string, number | string>>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
});

export const bossDrops = pgTable(
  "boss_drops",
  {
    bossId: integer("boss_id")
      .notNull()
      .references(() => bosses.id, { onDelete: "cascade" }),
    itemId: integer("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.bossId, table.itemId] })]
);

/*
 * What drops in a raid without belonging to one boss's own list. Two kinds of row:
 *  - from the loot data: a group every boss shares or the trash ("Any boss", "Trash"), named in `section`;
 *  - seen in a raid: an item a raid's report recorded that the loot data lacks, with the boss it came from.
 * The game data load rewrites the first kind and leaves the second alone until the loot data has the item.
 */
export const raidExtraDrops = pgTable(
  "raid_extra_drops",
  {
    raidKey: text("raid_key")
      .notNull()
      .references(() => raids.key, { onDelete: "cascade" }),
    itemId: integer("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    // the heading the item is listed under; empty for an item seen at a boss
    section: text("section").notNull().default(""),
    // the order of the sections after the bosses
    position: integer("position").notNull().default(0),
    bossId: integer("boss_id").references(() => bosses.id, {
      onDelete: "set null",
    }),
    seen: boolean("seen").notNull().default(false),
    // how many times raids' reports recorded it, for a seen item
    timesSeen: integer("times_seen").notNull().default(0),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true, mode: "date" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.raidKey, table.itemId] })]
);

export const statWeights = pgTable(
  "stat_weights",
  {
    class: text("class").notNull(),
    spec: text("spec").notNull(),
    label: text("label").notNull(),
    weights: jsonb("weights").$type<Record<string, number>>().notNull(),
    weightsLeveling: jsonb("weights_leveling")
      .$type<Record<string, number>>()
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.class, table.spec] })]
);

// ---- raids, plans and answers -------------------------------------------------------------------

// Priority presets: built-in ones have ownerUserId null. weights is keyed by factor name.
export const priorityPresets = pgTable("priority_presets", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  about: text("about"),
  ownerUserId: uuid("owner_user_id").references(() => users.id, {
    onDelete: "cascade",
  }),
  // a leader's own preset belongs to the community it was made in; built-in ones have none
  communityId: uuid("community_id").references(() => communities.id, {
    onDelete: "cascade",
  }),
  weights: jsonb("weights").$type<Record<string, number>>().notNull(),
  minimums: jsonb("minimums")
    .$type<{
      gearMin: number | null;
      noShowsAllowed: number | null;
      longestWaitSpots: number;
    }>()
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
});

export const softReserves = pgTable(
  "soft_reserves",
  {
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    itemId: integer("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    // how many of the player's reserves are on this item: 2 is a double reserve
    times: integer("times").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.raidId, table.characterId, table.itemId] }),
  ]
);

/*
 * A held item: one loot item of a raid reserved for one player by a leader. One hold per item per raid.
 * Held items cannot be soft-reserved; the holder does not need a reserve on them.
 */
export const itemHolds = pgTable(
  "item_holds",
  {
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    itemId: integer("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    reason: text("reason"),
    setByUserId: uuid("set_by_user_id")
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
    primaryKey({ columns: [table.raidId, table.itemId] }),
    index("item_holds_character").on(table.characterId),
  ]
);

/*
 * An item the raid sells instead of handing out. A leader proposes a price, the raid's players vote, and
 * a majority puts it up for sale. An item for sale cannot be soft-reserved. The buyer takes a raid spot.
 */
export const itemSales = pgTable(
  "item_sales",
  {
    id: id(),
    raidId: uuid("raid_id")
      .notNull()
      .references(() => scheduledRaids.id, { onDelete: "cascade" }),
    itemId: integer("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    priceGold: integer("price_gold").notNull(),
    note: text("note"),
    status: text("status").notNull().default("voting"), // voting, for_sale, rejected, sold
    proposedByUserId: uuid("proposed_by_user_id")
      .notNull()
      .references(() => users.id),
    buyerCharacterId: uuid("buyer_character_id").references(
      () => characters.id,
      { onDelete: "set null" }
    ),
    decidedAt: timestamp("decided_at", { mode: "date", withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("item_sales_one_per_item").on(table.raidId, table.itemId),
  ]
);

export const itemSaleVotes = pgTable(
  "item_sale_votes",
  {
    saleId: uuid("sale_id")
      .notNull()
      .references(() => itemSales.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    yes: boolean("yes").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.saleId, table.userId] })]
);
