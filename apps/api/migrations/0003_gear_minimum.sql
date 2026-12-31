-- A raid can ask for a minimum of gear, and the gear score now has an item level for almost every item.
--   characters.gear_item_level, characters.gear_unknown_items: the average item level beside the gear score, and
--     how many worn items had no known level (each is counted as the average of the others).
--   character_equipment.inventory_type: how a worn item is worn, in Battle.net's word.
--   raid_gear_turnaways: a player whose sign-up a raid's gear bar turned away, and a leader's "let them in anyway".
-- The bar itself needs no column: it is priorities.minimums.gearMin, which a raid already has.
--
-- One step, nothing to remove later: one new table and three new columns, each empty or with a default. A server
-- of the release before never reads them and its inserts leave them at their defaults, so it keeps working while
-- the new one starts beside it. For those few minutes it takes a yes the bar would turn away, and it clears a gear
-- score the new server has just worked out when it reads a character's gear itself; the new server works every
-- score out again when it starts and after each read of a character's gear.
-- See docs/development/migrations.md.
CREATE TABLE "raid_gear_turnaways" (
	"raid_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"character_id" uuid NOT NULL,
	"score" integer,
	"bar_score" integer NOT NULL,
	"let_in_at" timestamp with time zone,
	"let_in_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "raid_gear_turnaways_raid_id_user_id_pk" PRIMARY KEY("raid_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "character_equipment" ADD COLUMN "inventory_type" text;--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "gear_item_level" real;--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "gear_unknown_items" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "raid_gear_turnaways" ADD CONSTRAINT "raid_gear_turnaways_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_gear_turnaways" ADD CONSTRAINT "raid_gear_turnaways_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_gear_turnaways" ADD CONSTRAINT "raid_gear_turnaways_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_gear_turnaways" ADD CONSTRAINT "raid_gear_turnaways_let_in_by_user_id_users_id_fk" FOREIGN KEY ("let_in_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;