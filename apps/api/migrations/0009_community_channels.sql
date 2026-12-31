ALTER TABLE "communities" ADD COLUMN "discord_role_id" text;--> statement-breakpoint
ALTER TABLE "communities" ADD COLUMN "discord_channel_id" text;--> statement-breakpoint
ALTER TABLE "memberships" ADD COLUMN "channel_granted_at" timestamp with time zone;