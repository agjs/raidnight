CREATE TABLE "character_raid_entry" (
	"character_id" uuid NOT NULL,
	"raid_key" text NOT NULL,
	"finished" boolean NOT NULL,
	"quests_done" integer NOT NULL,
	"quests_total" integer NOT NULL,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "character_raid_entry_character_id_raid_key_pk" PRIMARY KEY("character_id","raid_key")
);
--> statement-breakpoint
ALTER TABLE "raids" ADD COLUMN "entry_quests" jsonb;--> statement-breakpoint
ALTER TABLE "character_raid_entry" ADD CONSTRAINT "character_raid_entry_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_raid_entry" ADD CONSTRAINT "character_raid_entry_raid_key_raids_key_fk" FOREIGN KEY ("raid_key") REFERENCES "public"."raids"("key") ON DELETE cascade ON UPDATE no action;