-- A raid's loot holds every drop, not only the gear: quest items, bags, mounts, recipes, and what the trash drops.
--   items.faction: "alliance" or "horde" for an item only one side can loot; empty for everything else.
--   raid_extra_drops: what drops in a raid outside a boss's own list. A row is either from the loot data (a group
--     named in `section`, such as "Trash" or "Any boss") or an item a raid's report recorded that the loot data
--     lacks (`seen`, with the boss it came from and how many times it was recorded).
--
-- One step, nothing to remove later: one new table and one new column, both empty until the new server loads the
-- game data. A server of the release before never reads either, so it keeps working while the new one starts
-- beside it. For those few minutes it lists the new items of a boss too (they are ordinary rows of `items` and
-- `boss_drops`), shows both sides' Head of Onyxia, and does not list the trash.
CREATE TABLE "raid_extra_drops" (
	"raid_key" text NOT NULL,
	"item_id" integer NOT NULL,
	"section" text DEFAULT '' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"boss_id" integer,
	"seen" boolean DEFAULT false NOT NULL,
	"times_seen" integer DEFAULT 0 NOT NULL,
	"last_seen_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "raid_extra_drops_raid_key_item_id_pk" PRIMARY KEY("raid_key","item_id")
);
--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "faction" text;--> statement-breakpoint
ALTER TABLE "raid_extra_drops" ADD CONSTRAINT "raid_extra_drops_raid_key_raids_key_fk" FOREIGN KEY ("raid_key") REFERENCES "public"."raids"("key") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_extra_drops" ADD CONSTRAINT "raid_extra_drops_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_extra_drops" ADD CONSTRAINT "raid_extra_drops_boss_id_bosses_id_fk" FOREIGN KEY ("boss_id") REFERENCES "public"."bosses"("id") ON DELETE set null ON UPDATE no action;