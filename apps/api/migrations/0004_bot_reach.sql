-- The bot can only message a player it shares a Discord server with, so sign-in adds the player to the product's
-- own server (DISCORD_HOME_GUILD_ID), and a refused message keeps Discord's reason.
--   users.home_server_joined_at: when Discord last confirmed the player is in that server.
--   users.home_server_error: why the last try to add them failed; empty when it worked or was never tried.
--   users.home_server_tried_at: when the site last sent the player to Discord by itself to be added.
--   outbox.discord_error_code: Discord's JSON error code for a refused send (50007: cannot message this user).
--
-- One step, nothing to remove later: four new columns, all empty. A server of the release before never reads them
-- and its inserts and updates leave them empty, so it keeps working while the new one starts beside it. For those
-- few minutes a sign-in through the old server adds nobody to the server, and a send it fails has no code; the
-- player is added at their next visit, and a failure without a code is read from its text as before.
ALTER TABLE "users" ADD COLUMN "home_server_joined_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "home_server_error" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "home_server_tried_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "outbox" ADD COLUMN "discord_error_code" integer;
