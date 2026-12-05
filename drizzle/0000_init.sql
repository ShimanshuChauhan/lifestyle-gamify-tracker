CREATE TABLE "commitment_breaks" (
	"owner_id" uuid NOT NULL,
	"commitment_id" uuid NOT NULL,
	"day" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "commitment_breaks_commitment_id_day_pk" PRIMARY KEY("commitment_id","day")
);
--> statement-breakpoint
CREATE TABLE "commitment_versions" (
	"owner_id" uuid NOT NULL,
	"commitment_id" uuid NOT NULL,
	"effective_from" date NOT NULL,
	"name" text NOT NULL,
	"weekdays" jsonb NOT NULL,
	"archived" boolean DEFAULT false NOT NULL,
	CONSTRAINT "commitment_versions_commitment_id_effective_from_pk" PRIMARY KEY("commitment_id","effective_from")
);
--> statement-breakpoint
CREATE TABLE "completions" (
	"owner_id" uuid NOT NULL,
	"habit_id" uuid NOT NULL,
	"day" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "completions_habit_id_day_pk" PRIMARY KEY("habit_id","day")
);
--> statement-breakpoint
CREATE TABLE "habit_versions" (
	"owner_id" uuid NOT NULL,
	"habit_id" uuid NOT NULL,
	"effective_from" date NOT NULL,
	"name" text NOT NULL,
	"target_kind" text NOT NULL,
	"target_times" integer,
	"difficulty" text NOT NULL,
	"stat" text NOT NULL,
	"archived" boolean DEFAULT false NOT NULL,
	CONSTRAINT "habit_versions_habit_id_effective_from_pk" PRIMARY KEY("habit_id","effective_from")
);
--> statement-breakpoint
CREATE TABLE "login_tokens" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "owners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"timezone" text NOT NULL,
	"reminder_enabled" boolean DEFAULT true NOT NULL,
	"reminder_time" text DEFAULT '21:00' NOT NULL,
	"reminder_last_sent_day" date,
	"habit_order" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "owners_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "purchases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"reward_id" uuid NOT NULL,
	"price" integer NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "push_subscriptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"endpoint" text NOT NULL,
	"p256dh" text NOT NULL,
	"auth" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "push_subscriptions_endpoint_unique" UNIQUE("endpoint")
);
--> statement-breakpoint
CREATE TABLE "rest_periods" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"start" date NOT NULL,
	"end" date NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reward_versions" (
	"owner_id" uuid NOT NULL,
	"reward_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"name" text NOT NULL,
	"price" integer NOT NULL,
	"archived" boolean DEFAULT false NOT NULL,
	CONSTRAINT "reward_versions_reward_id_version_pk" PRIMARY KEY("reward_id","version")
);
--> statement-breakpoint
ALTER TABLE "commitment_breaks" ADD CONSTRAINT "commitment_breaks_owner_id_owners_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "commitment_versions" ADD CONSTRAINT "commitment_versions_owner_id_owners_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "completions" ADD CONSTRAINT "completions_owner_id_owners_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habit_versions" ADD CONSTRAINT "habit_versions_owner_id_owners_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_owner_id_owners_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "push_subscriptions" ADD CONSTRAINT "push_subscriptions_owner_id_owners_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rest_periods" ADD CONSTRAINT "rest_periods_owner_id_owners_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reward_versions" ADD CONSTRAINT "reward_versions_owner_id_owners_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owners"("id") ON DELETE cascade ON UPDATE no action;