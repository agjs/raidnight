ALTER TABLE "soft_reserves" ADD COLUMN "times" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "scheduled_raids" ADD COLUMN "reserve_per_item" integer DEFAULT 1 NOT NULL;