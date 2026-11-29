CREATE TABLE "budgets" (
	"id" uuid PRIMARY KEY NOT NULL,
	"household_id" uuid NOT NULL,
	"category_id" uuid NOT NULL,
	"currency" text NOT NULL,
	"amount_minor" bigint NOT NULL,
	"valid_from" date NOT NULL,
	"server_seq" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "budgets_currency_valid" CHECK ("budgets"."currency" IN ('ALL', 'EUR', 'USD')),
	CONSTRAINT "budgets_amount_non_negative" CHECK ("budgets"."amount_minor" >= 0),
	CONSTRAINT "budgets_first_of_month" CHECK (extract(day FROM "budgets"."valid_from") = 1)
);
--> statement-breakpoint
ALTER TABLE "budgets" ADD CONSTRAINT "budgets_category_id_household_id_categories_id_household_id_fk" FOREIGN KEY ("category_id","household_id") REFERENCES "public"."categories"("id","household_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "budgets_unique_per_month" ON "budgets" USING btree ("household_id","category_id","currency","valid_from") WHERE "budgets"."deleted_at" IS NULL;--> statement-breakpoint
CREATE INDEX "budgets_sync_idx" ON "budgets" USING btree ("household_id","server_seq");