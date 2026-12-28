import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { characters } from "./identity.schema";
import { items } from "./loot.schema";

/*
 * Best-in-slot list per class and spec and slot, from data/seed/bis.json. item_id has no foreign
 * key: a listed item may not be in our loot table, and it is kept anyway.
 */
export const bisEntries = pgTable(
  "bis_entries",
  {
    id: serial("id").primaryKey(),
    class: text("class").notNull(),
    spec: text("spec").notNull(),
    slot: text("slot").notNull(),
    rank: integer("rank").notNull(),
    itemId: integer("item_id"),
    name: text("name").notNull(),
    from: text("from_source"),
    inLoot: boolean("in_loot").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("bis_spec").on(table.class, table.spec)]
);

/*
 * Equipped items per character, one per slot. Filled once a source for worn gear exists; until then a
 * character's stored gear_score stands.
 */
export const characterItems = pgTable(
  "character_items",
  {
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    slot: text("slot").notNull(),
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
  (table) => [primaryKey({ columns: [table.characterId, table.slot] })]
);

/*
 * A character's professions. source "player" rows are what the player chose; a Blizzard profile sync
 * replaces them all with source "blizzard" rows, which carry the skill level.
 */
export const characterProfessions = pgTable(
  "character_professions",
  {
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    skill: integer("skill"),
    maxSkill: integer("max_skill"),
    source: text("source").notNull().default("player"),
    updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.characterId, table.name] })]
);

// What a character can craft, from the game: one row per known recipe. Replaced whole at each refresh.
export const characterRecipes = pgTable(
  "character_recipes",
  {
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    recipeId: integer("recipe_id").notNull(),
    profession: text("profession").notNull(),
    name: text("name").notNull(),
    syncedAt: timestamp("synced_at", { mode: "date", withTimezone: true })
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
    primaryKey({ columns: [table.characterId, table.recipeId] }),
    index("character_recipes_name").on(sql`lower(${table.name})`),
  ]
);

// ---- integrations: Blizzard profile and Warcraft Logs (see README "Integrations") -------------------

/*
 * Equipped items as the Blizzard profile API reports them, one row per slot. unmatched rows (item_id null)
 * are kept so a leader can see what the source returned; only matched rows reach character_items.
 */
export const characterEquipment = pgTable(
  "character_equipment",
  {
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    slot: text("slot").notNull(), // Blizzard slot type, lower case: head, finger_1, main_hand ...
    blizzardItemId: integer("blizzard_item_id").notNull(),
    name: text("name").notNull(),
    itemLevel: integer("item_level"),
    itemId: integer("item_id"), // our items.id when the id is in our table; no foreign key on purpose
    matched: boolean("matched").notNull(),
    // as the game shows it: "Epic", the enchant line if any, and the address of the item's icon
    quality: text("quality"),
    // how the item is worn, in Battle.net's word: "TWOHWEAPON", "CLOAK" ... null on rows read before it was kept
    inventoryType: text("inventory_type"),
    enchant: text("enchant"),
    icon: text("icon"),
    // the item's numbers in our stat names, and its kind ("Leather", "Mace"): what loot suggestions compare with
    stats: jsonb("stats").$type<Record<string, number>>(),
    itemType: text("item_type"),
    // the lines of the item's tooltip, in Blizzard's words
    tooltip:
      jsonb("tooltip").$type<
        (
          | { kind: "gold" | "plain" | "green" | "dim"; text: string }
          | { kind: "split"; left: string; right: string }
        )[]
      >(),
    syncedAt: timestamp("synced_at", { mode: "date", withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.characterId, table.slot] })]
);

// When a character was last synced from an outside source, and the last error if it failed.
export const characterSync = pgTable(
  "character_sync",
  {
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    source: text("source").notNull(), // "blizzard-equipment"
    syncedAt: timestamp("synced_at", { mode: "date", withTimezone: true }),
    lastError: text("last_error"),
    lastErrorAt: timestamp("last_error_at", {
      mode: "date",
      withTimezone: true,
    }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.characterId, table.source] })]
);
