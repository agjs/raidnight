CREATE TABLE "craft_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"community_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"crafter_id" uuid NOT NULL,
	"batch_id" uuid NOT NULL,
	"customer" text NOT NULL,
	"crafter" text NOT NULL,
	"profession" text NOT NULL,
	"recipe" text NOT NULL,
	"quantity" smallint NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "craft_orders_quantity" CHECK ("craft_orders"."quantity" between 1 and 999),
	CONSTRAINT "craft_orders_players" CHECK ("craft_orders"."crafter_id" <> "craft_orders"."customer_id"),
	CONSTRAINT "craft_orders_status" CHECK ("craft_orders"."status" in ('pending','accepted','declined','completed'))
);
--> statement-breakpoint
ALTER TABLE "craft_orders" ADD CONSTRAINT "craft_orders_community_id_communities_id_fk" FOREIGN KEY ("community_id") REFERENCES "public"."communities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "craft_orders" ADD CONSTRAINT "craft_orders_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "craft_orders" ADD CONSTRAINT "craft_orders_crafter_id_users_id_fk" FOREIGN KEY ("crafter_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "craft_orders_cart_recipe" ON "craft_orders" USING btree ("community_id","customer_id","batch_id","profession","recipe");--> statement-breakpoint
CREATE INDEX "craft_orders_crafter" ON "craft_orders" USING btree ("community_id","crafter_id");