ALTER TABLE "users" ADD COLUMN "monthly_income_minor" bigint;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "monthly_income_currency" text;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_income_currency_valid" CHECK ("users"."monthly_income_currency" IN ('ALL', 'EUR', 'USD'));--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_income_non_negative" CHECK ("users"."monthly_income_minor" >= 0);--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_income_pair" CHECK (("users"."monthly_income_minor" IS NULL) = ("users"."monthly_income_currency" IS NULL));