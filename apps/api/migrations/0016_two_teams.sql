ALTER TABLE "raid_answers" ADD COLUMN "set_aside" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "scheduled_raids" ADD COLUMN "split_from_id" uuid;--> statement-breakpoint
ALTER TABLE "scheduled_raids" ADD CONSTRAINT "scheduled_raids_split_from_id_scheduled_raids_id_fk" FOREIGN KEY ("split_from_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "raids_one_second_team" ON "scheduled_raids" USING btree ("split_from_id") WHERE "scheduled_raids"."status" <> 'cancelled';