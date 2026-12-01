CREATE TABLE "sprint_task_tests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"task_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"name" varchar(80) NOT NULL,
	"input" text NOT NULL,
	"expected_output" text NOT NULL,
	"is_public" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sprint_task_tests_task_id_position_unique" UNIQUE("task_id","position")
);
--> statement-breakpoint
ALTER TABLE "sprint_tasks" ADD COLUMN "language" "challenge_language" DEFAULT 'python' NOT NULL;--> statement-breakpoint
ALTER TABLE "sprint_tasks" ADD COLUMN "kind" "challenge_kind" DEFAULT 'function' NOT NULL;--> statement-breakpoint
ALTER TABLE "sprint_tasks" ADD COLUMN "entry_point" varchar(80);--> statement-breakpoint
ALTER TABLE "sprint_task_tests" ADD CONSTRAINT "sprint_task_tests_task_id_sprint_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."sprint_tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "sprint_task_tests_task_id_idx" ON "sprint_task_tests" USING btree ("task_id");