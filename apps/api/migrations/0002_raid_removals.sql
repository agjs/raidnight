-- A leader can take one player out of one raid (raid_removals): who, by whom, the reason given, and the soft
-- reserves and holds the player had there, kept so that adding them back restores them.
--
-- One step, nothing to remove later: a new table only. A server of the release before never reads or writes it, so
-- it keeps working while the new one starts beside it. For those few minutes it does not know a player was removed
-- and would take their yes again; the new server refuses it from then on.
-- See docs/development/migrations.md.
CREATE TABLE "raid_removals" (
	"raid_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"character_id" uuid NOT NULL,
	"reason" text,
	"removed_by_user_id" uuid,
	"kept" jsonb DEFAULT '{"reserves":[],"holds":[]}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "raid_removals_raid_id_user_id_pk" PRIMARY KEY("raid_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "raid_removals" ADD CONSTRAINT "raid_removals_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_removals" ADD CONSTRAINT "raid_removals_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_removals" ADD CONSTRAINT "raid_removals_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_removals" ADD CONSTRAINT "raid_removals_removed_by_user_id_users_id_fk" FOREIGN KEY ("removed_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;