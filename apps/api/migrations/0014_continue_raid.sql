ALTER TABLE "scheduled_raids" ADD COLUMN "continues_raid_id" uuid;--> statement-breakpoint
ALTER TABLE "scheduled_raids" ADD COLUMN "bosses_down" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "scheduled_raids" ADD COLUMN "first_ask_until" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "scheduled_raids" ADD CONSTRAINT "scheduled_raids_continues_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("continues_raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "raids_one_next_night" ON "scheduled_raids" USING btree ("continues_raid_id") WHERE "scheduled_raids"."status" <> 'cancelled';