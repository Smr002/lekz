CREATE TABLE "exchange_rates" (
	"id" uuid PRIMARY KEY NOT NULL,
	"household_id" uuid NOT NULL,
	"currency" text NOT NULL,
	"rate_date" date NOT NULL,
	"rate_micro" bigint NOT NULL,
	"server_seq" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "exchange_rates_currency_valid" CHECK ("exchange_rates"."currency" IN ('ALL', 'EUR', 'USD')),
	CONSTRAINT "exchange_rates_not_pivot" CHECK ("exchange_rates"."currency" <> 'ALL'),
	CONSTRAINT "exchange_rates_positive" CHECK ("exchange_rates"."rate_micro" > 0)
);
--> statement-breakpoint
ALTER TABLE "exchange_rates" ADD CONSTRAINT "exchange_rates_household_id_households_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."households"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "exchange_rates_unique_per_day" ON "exchange_rates" USING btree ("household_id","currency","rate_date") WHERE "exchange_rates"."deleted_at" IS NULL;--> statement-breakpoint
CREATE INDEX "exchange_rates_sync_idx" ON "exchange_rates" USING btree ("household_id","server_seq");