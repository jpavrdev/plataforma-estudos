ALTER TABLE "sprints" ADD COLUMN "area" varchar(20) DEFAULT 'backend' NOT NULL;--> statement-breakpoint
ALTER TABLE "sprints" ADD COLUMN "language" "challenge_language" DEFAULT 'python' NOT NULL;