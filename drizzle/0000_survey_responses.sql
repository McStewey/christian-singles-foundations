CREATE TABLE `survey_responses` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `response_id` text NOT NULL,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `age_range` text NOT NULL,
  `relationship_status` text NOT NULL,
  `parent_status` text NOT NULL,
  `attendance` text NOT NULL,
  `answers_json` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `survey_responses_response_id_unique` ON `survey_responses` (`response_id`);
