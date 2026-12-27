-- Usual raid times move from one row per hour (usual_slots) to one row per quarter of an hour (usual_quarters).
--
-- Step one of two (expand). The old table stays, so a server of the release before keeps working while the new
-- one starts beside it: it still reads and writes usual_slots, and the triggers below copy what it writes into
-- usual_quarters. Step two (a later release) drops usual_slots, the two triggers and the function.
-- See docs/development/migrations.md.
CREATE TABLE "usual_quarters" (
	"user_id" uuid NOT NULL,
	"weekday" smallint NOT NULL,
	"quarter" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usual_quarters_user_id_weekday_quarter_pk" PRIMARY KEY("user_id","weekday","quarter"),
	CONSTRAINT "usual_quarters_weekday_range" CHECK ("usual_quarters"."weekday" between 0 and 6),
	CONSTRAINT "usual_quarters_quarter_range" CHECK ("usual_quarters"."quarter" between 0 and 95)
);
--> statement-breakpoint
ALTER TABLE "usual_quarters" ADD CONSTRAINT "usual_quarters_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- No write to usual_slots can land between the copy below and the triggers: writers wait until this commits.
LOCK TABLE "usual_slots" IN SHARE ROW EXCLUSIVE MODE;--> statement-breakpoint
-- After an old server changes a player's hours, that player's quarters are rebuilt from all their hour rows.
CREATE FUNCTION "usual_slots_mirror"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	DELETE FROM "usual_quarters" WHERE "user_id" IN (SELECT "user_id" FROM "changed");
	INSERT INTO "usual_quarters" ("user_id", "weekday", "quarter", "created_at", "updated_at")
	SELECT "slot"."user_id", "slot"."weekday", "slot"."hour" * 4 + "part"."quarter", "slot"."created_at", "slot"."updated_at"
	FROM "usual_slots" AS "slot"
	CROSS JOIN generate_series(0, 3) AS "part"("quarter")
	WHERE "slot"."user_id" IN (SELECT "user_id" FROM "changed")
		AND "slot"."weekday" BETWEEN 0 AND 6
		AND "slot"."hour" BETWEEN 0 AND 23
	ON CONFLICT DO NOTHING;
	RETURN NULL;
END
$$;--> statement-breakpoint
CREATE TRIGGER "usual_slots_mirror_insert" AFTER INSERT ON "usual_slots" REFERENCING NEW TABLE AS "changed" FOR EACH STATEMENT EXECUTE FUNCTION "usual_slots_mirror"();--> statement-breakpoint
CREATE TRIGGER "usual_slots_mirror_delete" AFTER DELETE ON "usual_slots" REFERENCING OLD TABLE AS "changed" FOR EACH STATEMENT EXECUTE FUNCTION "usual_slots_mirror"();--> statement-breakpoint
-- Every hour a player had becomes its four quarters: hour 20 is quarters 80, 81, 82 and 83. Nothing is left out;
-- a row outside 0-6 or 0-23 (the server never wrote one) could not be a time and stays behind in usual_slots.
INSERT INTO "usual_quarters" ("user_id", "weekday", "quarter", "created_at", "updated_at")
SELECT "slot"."user_id", "slot"."weekday", "slot"."hour" * 4 + "part"."quarter", "slot"."created_at", "slot"."updated_at"
FROM "usual_slots" AS "slot"
CROSS JOIN generate_series(0, 3) AS "part"("quarter")
WHERE "slot"."weekday" BETWEEN 0 AND 6
	AND "slot"."hour" BETWEEN 0 AND 23;
