ALTER TABLE "sprint_tasks" ADD COLUMN "guide" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "sprint_tasks" ADD COLUMN "hints" jsonb DEFAULT '[]'::jsonb NOT NULL;