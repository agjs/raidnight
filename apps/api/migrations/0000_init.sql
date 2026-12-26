CREATE TYPE "public"."answer_kind" AS ENUM('in', 'out');--> statement-breakpoint
CREATE TYPE "public"."app_role" AS ENUM('admin', 'leader', 'helper', 'member');--> statement-breakpoint
CREATE TYPE "public"."attendance_result" AS ENUM('attended', 'late', 'cancelled_in_time', 'no_show');--> statement-breakpoint
CREATE TYPE "public"."job_status" AS ENUM('queued', 'running', 'done', 'failed');--> statement-breakpoint
CREATE TYPE "public"."offer_status" AS ENUM('open', 'accepted', 'passed', 'expired');--> statement-breakpoint
CREATE TYPE "public"."raid_status" AS ENUM('proposed', 'confirmed', 'done', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."request_status" AS ENUM('open', 'approved', 'declined');--> statement-breakpoint
CREATE TYPE "public"."role_kind" AS ENUM('tank', 'healer', 'melee', 'ranged');--> statement-breakpoint
CREATE TABLE "availability_overrides" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"available" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "communities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"created_by_user_id" uuid NOT NULL,
	"invite_code" text NOT NULL,
	"invite_expires_at" timestamp with time zone,
	"about" text,
	"crest" text,
	"discord_url" text,
	"game_invite" text,
	"listed" boolean DEFAULT false NOT NULL,
	"public_approved_at" timestamp with time zone,
	"public_declined_at" timestamp with time zone,
	"closed_at" timestamp with time zone,
	"rules" jsonb,
	"rules_updated_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "communities_slug_unique" UNIQUE("slug"),
	CONSTRAINT "communities_invite_code_unique" UNIQUE("invite_code")
);
--> statement-breakpoint
CREATE TABLE "join_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"community_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"message" text,
	"status" text DEFAULT 'open' NOT NULL,
	"decided_by_user_id" uuid,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "memberships" (
	"community_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" "app_role" DEFAULT 'member' NOT NULL,
	"character_id" uuid,
	"core_pin" text,
	"default_preset_slug" text,
	"removed_at" timestamp with time zone,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "memberships_community_id_user_id_pk" PRIMARY KEY("community_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "usual_slots" (
	"user_id" uuid NOT NULL,
	"weekday" smallint NOT NULL,
	"hour" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usual_slots_user_id_weekday_hour_pk" PRIMARY KEY("user_id","weekday","hour")
);
--> statement-breakpoint
CREATE TABLE "bis_entries" (
	"id" serial PRIMARY KEY NOT NULL,
	"class" text NOT NULL,
	"spec" text NOT NULL,
	"slot" text NOT NULL,
	"rank" integer NOT NULL,
	"item_id" integer,
	"name" text NOT NULL,
	"from_source" text,
	"in_loot" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "character_equipment" (
	"character_id" uuid NOT NULL,
	"slot" text NOT NULL,
	"blizzard_item_id" integer NOT NULL,
	"name" text NOT NULL,
	"item_level" integer,
	"item_id" integer,
	"matched" boolean NOT NULL,
	"quality" text,
	"enchant" text,
	"icon" text,
	"stats" jsonb,
	"item_type" text,
	"tooltip" jsonb,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "character_equipment_character_id_slot_pk" PRIMARY KEY("character_id","slot")
);
--> statement-breakpoint
CREATE TABLE "character_items" (
	"character_id" uuid NOT NULL,
	"slot" text NOT NULL,
	"item_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "character_items_character_id_slot_pk" PRIMARY KEY("character_id","slot")
);
--> statement-breakpoint
CREATE TABLE "character_professions" (
	"character_id" uuid NOT NULL,
	"name" text NOT NULL,
	"skill" integer,
	"max_skill" integer,
	"source" text DEFAULT 'player' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "character_professions_character_id_name_pk" PRIMARY KEY("character_id","name")
);
--> statement-breakpoint
CREATE TABLE "character_recipes" (
	"character_id" uuid NOT NULL,
	"recipe_id" integer NOT NULL,
	"profession" text NOT NULL,
	"name" text NOT NULL,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "character_recipes_character_id_recipe_id_pk" PRIMARY KEY("character_id","recipe_id")
);
--> statement-breakpoint
CREATE TABLE "character_sync" (
	"character_id" uuid NOT NULL,
	"source" text NOT NULL,
	"synced_at" timestamp with time zone,
	"last_error" text,
	"last_error_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "character_sync_character_id_source_pk" PRIMARY KEY("character_id","source")
);
--> statement-breakpoint
CREATE TABLE "characters" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"first_name" text NOT NULL,
	"surname" text NOT NULL,
	"region" text NOT NULL,
	"faction" text NOT NULL,
	"class" text NOT NULL,
	"main_role" "role_kind" NOT NULL,
	"second_role" "role_kind",
	"switch_ok" boolean DEFAULT false NOT NULL,
	"spec" text NOT NULL,
	"second_spec" text,
	"gear_score" integer,
	"verified_at" timestamp with time zone,
	"avatar_url" text,
	"talents" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"discord_id" text NOT NULL,
	"display_name" text NOT NULL,
	"time_zone" text DEFAULT 'UTC' NOT NULL,
	"platform_owner" boolean DEFAULT false NOT NULL,
	"real_name" text,
	"about" text,
	"cover" text,
	"battlenet_id" text,
	"messages_off" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_discord_id_unique" UNIQUE("discord_id"),
	CONSTRAINT "users_battlenet_id_unique" UNIQUE("battlenet_id")
);
--> statement-breakpoint
CREATE TABLE "addon_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"raid_id" uuid NOT NULL,
	"by_user_id" uuid,
	"addon_version" text NOT NULL,
	"report" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "boss_results" (
	"raid_id" uuid NOT NULL,
	"boss_id" integer NOT NULL,
	"character_id" uuid NOT NULL,
	"pulls" integer NOT NULL,
	"kills" integer NOT NULL,
	"deaths" integer NOT NULL,
	"damage" bigint NOT NULL,
	"healing" bigint NOT NULL,
	"damage_taken" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "boss_results_raid_id_boss_id_character_id_pk" PRIMARY KEY("raid_id","boss_id","character_id")
);
--> statement-breakpoint
CREATE TABLE "log_results" (
	"raid_id" uuid NOT NULL,
	"boss_id" integer NOT NULL,
	"character_id" uuid NOT NULL,
	"report_code" text NOT NULL,
	"kill" boolean NOT NULL,
	"rank_percent" integer,
	"dps" integer,
	"fetched_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "log_results_raid_id_boss_id_character_id_pk" PRIMARY KEY("raid_id","boss_id","character_id")
);
--> statement-breakpoint
CREATE TABLE "loot_awards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"raid_id" uuid NOT NULL,
	"item_id" integer NOT NULL,
	"item_name" text NOT NULL,
	"character_id" uuid,
	"player_name" text NOT NULL,
	"boss_id" integer,
	"how" text NOT NULL,
	"rolls" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"awarded_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "boss_drops" (
	"boss_id" integer NOT NULL,
	"item_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "boss_drops_boss_id_item_id_pk" PRIMARY KEY("boss_id","item_id")
);
--> statement-breakpoint
CREATE TABLE "item_holds" (
	"raid_id" uuid NOT NULL,
	"item_id" integer NOT NULL,
	"character_id" uuid NOT NULL,
	"reason" text,
	"set_by_user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "item_holds_raid_id_item_id_pk" PRIMARY KEY("raid_id","item_id")
);
--> statement-breakpoint
CREATE TABLE "item_sale_votes" (
	"sale_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"yes" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "item_sale_votes_sale_id_user_id_pk" PRIMARY KEY("sale_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "item_sales" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"raid_id" uuid NOT NULL,
	"item_id" integer NOT NULL,
	"price_gold" integer NOT NULL,
	"note" text,
	"status" text DEFAULT 'voting' NOT NULL,
	"proposed_by_user_id" uuid NOT NULL,
	"buyer_character_id" uuid,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "items" (
	"id" integer PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"quality" text NOT NULL,
	"slot" text NOT NULL,
	"type" text,
	"ilvl" integer,
	"classes" jsonb NOT NULL,
	"only_classes" jsonb,
	"bind" text,
	"set_name" text,
	"level" integer,
	"unique_equipped" text,
	"link" text,
	"icon" text,
	"stats" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "priority_presets" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"about" text,
	"owner_user_id" uuid,
	"community_id" uuid,
	"weights" jsonb NOT NULL,
	"minimums" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "soft_reserves" (
	"raid_id" uuid NOT NULL,
	"character_id" uuid NOT NULL,
	"item_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "soft_reserves_raid_id_character_id_item_id_pk" PRIMARY KEY("raid_id","character_id","item_id")
);
--> statement-breakpoint
CREATE TABLE "stat_weights" (
	"class" text NOT NULL,
	"spec" text NOT NULL,
	"label" text NOT NULL,
	"weights" jsonb NOT NULL,
	"weights_leveling" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "stat_weights_class_spec_pk" PRIMARY KEY("class","spec")
);
--> statement-breakpoint
CREATE TABLE "decisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"raid_id" uuid,
	"kind" text NOT NULL,
	"subject_character_id" uuid,
	"record" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "plan_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"raid_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"reason" text NOT NULL,
	"by_user_id" uuid,
	"record" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "raid_presence" (
	"raid_id" uuid NOT NULL,
	"character_id" uuid NOT NULL,
	"first_seen" timestamp with time zone NOT NULL,
	"last_seen" timestamp with time zone NOT NULL,
	"checks" integer NOT NULL,
	"flasks" integer NOT NULL,
	"food" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "raid_presence_raid_id_character_id_pk" PRIMARY KEY("raid_id","character_id")
);
--> statement-breakpoint
CREATE TABLE "spot_offers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"raid_id" uuid NOT NULL,
	"character_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"role" text NOT NULL,
	"status" "offer_status" DEFAULT 'open' NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"decided_at" timestamp with time zone,
	"discord_channel_id" text,
	"discord_message_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"community_id" uuid,
	"action" text NOT NULL,
	"resource" text,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"payload" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" "job_status" DEFAULT 'queued' NOT NULL,
	"run_at" timestamp with time zone DEFAULT now() NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"max_attempts" integer DEFAULT 3 NOT NULL,
	"last_error" text,
	"locked_at" timestamp with time zone,
	"finished_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "outbox" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"text" text NOT NULL,
	"raid_id" uuid,
	"payload" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_error" text,
	"failed_at" timestamp with time zone,
	"discord_channel_id" text,
	"discord_message_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "raid_cards" (
	"raid_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"channel_id" text NOT NULL,
	"message_id" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "raid_cards_raid_id_user_id_pk" PRIMARY KEY("raid_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"community_id" uuid NOT NULL,
	"key" text NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "settings_community_id_key_pk" PRIMARY KEY("community_id","key")
);
--> statement-breakpoint
CREATE TABLE "attendance_records" (
	"raid_id" uuid NOT NULL,
	"character_id" uuid NOT NULL,
	"result" "attendance_result" NOT NULL,
	"marked_by_user_id" uuid,
	"marked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "attendance_records_raid_id_character_id_pk" PRIMARY KEY("raid_id","character_id")
);
--> statement-breakpoint
CREATE TABLE "boss_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"raid_id" uuid NOT NULL,
	"boss_id" integer NOT NULL,
	"character_id" uuid NOT NULL,
	"replaces_character_id" uuid,
	"status" "request_status" DEFAULT 'open' NOT NULL,
	"decided_by_user_id" uuid,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bosses" (
	"id" serial PRIMARY KEY NOT NULL,
	"raid_key" text NOT NULL,
	"position" integer NOT NULL,
	"name" text NOT NULL,
	"aliases" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"guide" text,
	"note" text,
	"path" text,
	"requires" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"need_tanks" integer NOT NULL,
	"need_healers" integer NOT NULL,
	"need_damage" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lineup_pins" (
	"raid_id" uuid NOT NULL,
	"boss_id" integer NOT NULL,
	"character_id" uuid NOT NULL,
	"role" text NOT NULL,
	"party_number" integer,
	"actor_user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lineup_pins_raid_id_boss_id_character_id_pk" PRIMARY KEY("raid_id","boss_id","character_id")
);
--> statement-breakpoint
CREATE TABLE "plan_entries" (
	"raid_id" uuid NOT NULL,
	"boss_id" integer NOT NULL,
	"character_id" uuid NOT NULL,
	"role" text NOT NULL,
	"party_number" integer,
	"protected" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "plan_entries_raid_id_boss_id_character_id_pk" PRIMARY KEY("raid_id","boss_id","character_id")
);
--> statement-breakpoint
CREATE TABLE "raid_answers" (
	"raid_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"character_id" uuid NOT NULL,
	"answer" "answer_kind" NOT NULL,
	"late_cancel" boolean DEFAULT false NOT NULL,
	"answered_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "raid_answers_raid_id_user_id_pk" PRIMARY KEY("raid_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "raid_roster" (
	"raid_id" uuid NOT NULL,
	"character_id" uuid NOT NULL,
	"benched" boolean DEFAULT false NOT NULL,
	"pinned" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "raid_roster_raid_id_character_id_pk" PRIMARY KEY("raid_id","character_id")
);
--> statement-breakpoint
CREATE TABLE "raids" (
	"key" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"size" integer NOT NULL,
	"source_slug" text NOT NULL,
	"guide" text,
	"note" text,
	"requires_level" integer,
	"requires" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scheduled_raids" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"community_id" uuid NOT NULL,
	"raid_key" text NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"length_hours" integer NOT NULL,
	"length_known" boolean DEFAULT true NOT NULL,
	"status" "raid_status" DEFAULT 'proposed' NOT NULL,
	"status_before_cancel" "raid_status",
	"leader_user_id" uuid NOT NULL,
	"options" integer DEFAULT 1 NOT NULL,
	"preset_slug" text,
	"priorities" jsonb,
	"reserve_limit" integer DEFAULT 2 NOT NULL,
	"reserves_lock" text,
	"confirmed_at" timestamp with time zone,
	"moved_at" timestamp with time zone,
	"settled_at" timestamp with time zone,
	"short_deadline" timestamp with time zone,
	"short_choice" text,
	"log_report_code" text,
	"log_synced_at" timestamp with time zone,
	"log_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "availability_overrides" ADD CONSTRAINT "availability_overrides_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "communities" ADD CONSTRAINT "communities_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "join_requests" ADD CONSTRAINT "join_requests_community_id_communities_id_fk" FOREIGN KEY ("community_id") REFERENCES "public"."communities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "join_requests" ADD CONSTRAINT "join_requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "join_requests" ADD CONSTRAINT "join_requests_decided_by_user_id_users_id_fk" FOREIGN KEY ("decided_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_community_id_communities_id_fk" FOREIGN KEY ("community_id") REFERENCES "public"."communities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usual_slots" ADD CONSTRAINT "usual_slots_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_equipment" ADD CONSTRAINT "character_equipment_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_items" ADD CONSTRAINT "character_items_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_items" ADD CONSTRAINT "character_items_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_professions" ADD CONSTRAINT "character_professions_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_recipes" ADD CONSTRAINT "character_recipes_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_sync" ADD CONSTRAINT "character_sync_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "characters" ADD CONSTRAINT "characters_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "addon_reports" ADD CONSTRAINT "addon_reports_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "addon_reports" ADD CONSTRAINT "addon_reports_by_user_id_users_id_fk" FOREIGN KEY ("by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boss_results" ADD CONSTRAINT "boss_results_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boss_results" ADD CONSTRAINT "boss_results_boss_id_bosses_id_fk" FOREIGN KEY ("boss_id") REFERENCES "public"."bosses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boss_results" ADD CONSTRAINT "boss_results_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "log_results" ADD CONSTRAINT "log_results_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "log_results" ADD CONSTRAINT "log_results_boss_id_bosses_id_fk" FOREIGN KEY ("boss_id") REFERENCES "public"."bosses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "log_results" ADD CONSTRAINT "log_results_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "loot_awards" ADD CONSTRAINT "loot_awards_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "loot_awards" ADD CONSTRAINT "loot_awards_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "loot_awards" ADD CONSTRAINT "loot_awards_boss_id_bosses_id_fk" FOREIGN KEY ("boss_id") REFERENCES "public"."bosses"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boss_drops" ADD CONSTRAINT "boss_drops_boss_id_bosses_id_fk" FOREIGN KEY ("boss_id") REFERENCES "public"."bosses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boss_drops" ADD CONSTRAINT "boss_drops_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_holds" ADD CONSTRAINT "item_holds_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_holds" ADD CONSTRAINT "item_holds_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_holds" ADD CONSTRAINT "item_holds_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_holds" ADD CONSTRAINT "item_holds_set_by_user_id_users_id_fk" FOREIGN KEY ("set_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_sale_votes" ADD CONSTRAINT "item_sale_votes_sale_id_item_sales_id_fk" FOREIGN KEY ("sale_id") REFERENCES "public"."item_sales"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_sale_votes" ADD CONSTRAINT "item_sale_votes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_sales" ADD CONSTRAINT "item_sales_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_sales" ADD CONSTRAINT "item_sales_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_sales" ADD CONSTRAINT "item_sales_proposed_by_user_id_users_id_fk" FOREIGN KEY ("proposed_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_sales" ADD CONSTRAINT "item_sales_buyer_character_id_characters_id_fk" FOREIGN KEY ("buyer_character_id") REFERENCES "public"."characters"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "priority_presets" ADD CONSTRAINT "priority_presets_owner_user_id_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "priority_presets" ADD CONSTRAINT "priority_presets_community_id_communities_id_fk" FOREIGN KEY ("community_id") REFERENCES "public"."communities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "soft_reserves" ADD CONSTRAINT "soft_reserves_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "soft_reserves" ADD CONSTRAINT "soft_reserves_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "soft_reserves" ADD CONSTRAINT "soft_reserves_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "decisions" ADD CONSTRAINT "decisions_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "decisions" ADD CONSTRAINT "decisions_subject_character_id_characters_id_fk" FOREIGN KEY ("subject_character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plan_versions" ADD CONSTRAINT "plan_versions_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plan_versions" ADD CONSTRAINT "plan_versions_by_user_id_users_id_fk" FOREIGN KEY ("by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_presence" ADD CONSTRAINT "raid_presence_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_presence" ADD CONSTRAINT "raid_presence_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "spot_offers" ADD CONSTRAINT "spot_offers_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "spot_offers" ADD CONSTRAINT "spot_offers_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_community_id_communities_id_fk" FOREIGN KEY ("community_id") REFERENCES "public"."communities"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "outbox" ADD CONSTRAINT "outbox_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "outbox" ADD CONSTRAINT "outbox_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_cards" ADD CONSTRAINT "raid_cards_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_cards" ADD CONSTRAINT "raid_cards_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settings" ADD CONSTRAINT "settings_community_id_communities_id_fk" FOREIGN KEY ("community_id") REFERENCES "public"."communities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_marked_by_user_id_users_id_fk" FOREIGN KEY ("marked_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boss_requests" ADD CONSTRAINT "boss_requests_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boss_requests" ADD CONSTRAINT "boss_requests_boss_id_bosses_id_fk" FOREIGN KEY ("boss_id") REFERENCES "public"."bosses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boss_requests" ADD CONSTRAINT "boss_requests_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boss_requests" ADD CONSTRAINT "boss_requests_replaces_character_id_characters_id_fk" FOREIGN KEY ("replaces_character_id") REFERENCES "public"."characters"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boss_requests" ADD CONSTRAINT "boss_requests_decided_by_user_id_users_id_fk" FOREIGN KEY ("decided_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bosses" ADD CONSTRAINT "bosses_raid_key_raids_key_fk" FOREIGN KEY ("raid_key") REFERENCES "public"."raids"("key") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lineup_pins" ADD CONSTRAINT "lineup_pins_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lineup_pins" ADD CONSTRAINT "lineup_pins_boss_id_bosses_id_fk" FOREIGN KEY ("boss_id") REFERENCES "public"."bosses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lineup_pins" ADD CONSTRAINT "lineup_pins_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lineup_pins" ADD CONSTRAINT "lineup_pins_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plan_entries" ADD CONSTRAINT "plan_entries_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plan_entries" ADD CONSTRAINT "plan_entries_boss_id_bosses_id_fk" FOREIGN KEY ("boss_id") REFERENCES "public"."bosses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plan_entries" ADD CONSTRAINT "plan_entries_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_answers" ADD CONSTRAINT "raid_answers_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_answers" ADD CONSTRAINT "raid_answers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_answers" ADD CONSTRAINT "raid_answers_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_roster" ADD CONSTRAINT "raid_roster_raid_id_scheduled_raids_id_fk" FOREIGN KEY ("raid_id") REFERENCES "public"."scheduled_raids"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raid_roster" ADD CONSTRAINT "raid_roster_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_raids" ADD CONSTRAINT "scheduled_raids_community_id_communities_id_fk" FOREIGN KEY ("community_id") REFERENCES "public"."communities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_raids" ADD CONSTRAINT "scheduled_raids_raid_key_raids_key_fk" FOREIGN KEY ("raid_key") REFERENCES "public"."raids"("key") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_raids" ADD CONSTRAINT "scheduled_raids_leader_user_id_users_id_fk" FOREIGN KEY ("leader_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduled_raids" ADD CONSTRAINT "scheduled_raids_preset_slug_priority_presets_slug_fk" FOREIGN KEY ("preset_slug") REFERENCES "public"."priority_presets"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "overrides_user_start" ON "availability_overrides" USING btree ("user_id","starts_at");--> statement-breakpoint
CREATE INDEX "join_requests_community" ON "join_requests" USING btree ("community_id","status");--> statement-breakpoint
CREATE INDEX "join_requests_user" ON "join_requests" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "memberships_user" ON "memberships" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "bis_spec" ON "bis_entries" USING btree ("class","spec");--> statement-breakpoint
CREATE INDEX "character_recipes_name" ON "character_recipes" USING btree (lower("name"));--> statement-breakpoint
CREATE UNIQUE INDEX "characters_name_per_region" ON "characters" USING btree ("region",lower("first_name"),lower("surname"));--> statement-breakpoint
CREATE INDEX "characters_user" ON "characters" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "addon_reports_raid" ON "addon_reports" USING btree ("raid_id");--> statement-breakpoint
CREATE INDEX "boss_results_character" ON "boss_results" USING btree ("character_id");--> statement-breakpoint
CREATE INDEX "log_results_character" ON "log_results" USING btree ("character_id");--> statement-breakpoint
CREATE INDEX "loot_awards_raid" ON "loot_awards" USING btree ("raid_id");--> statement-breakpoint
CREATE INDEX "loot_awards_character" ON "loot_awards" USING btree ("character_id");--> statement-breakpoint
CREATE INDEX "item_holds_character" ON "item_holds" USING btree ("character_id");--> statement-breakpoint
CREATE UNIQUE INDEX "item_sales_one_per_item" ON "item_sales" USING btree ("raid_id","item_id");--> statement-breakpoint
CREATE INDEX "decisions_raid" ON "decisions" USING btree ("raid_id");--> statement-breakpoint
CREATE INDEX "decisions_subject" ON "decisions" USING btree ("subject_character_id");--> statement-breakpoint
CREATE UNIQUE INDEX "plan_versions_raid_version" ON "plan_versions" USING btree ("raid_id","version");--> statement-breakpoint
CREATE INDEX "raid_presence_character" ON "raid_presence" USING btree ("character_id");--> statement-breakpoint
CREATE INDEX "offers_raid_character" ON "spot_offers" USING btree ("raid_id","character_id");--> statement-breakpoint
CREATE INDEX "audit_log_community" ON "audit_log" USING btree ("community_id","created_at");--> statement-breakpoint
CREATE INDEX "audit_log_user" ON "audit_log" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "jobs_due" ON "jobs" USING btree ("status","run_at");--> statement-breakpoint
CREATE UNIQUE INDEX "bosses_position" ON "bosses" USING btree ("raid_key","position");--> statement-breakpoint
CREATE INDEX "raids_start" ON "scheduled_raids" USING btree ("starts_at");