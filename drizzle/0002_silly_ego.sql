CREATE TABLE `gobime_maps_jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`input` text NOT NULL,
	`status` text DEFAULT 'queued' NOT NULL,
	`results` text DEFAULT '[]' NOT NULL,
	`result_count` integer DEFAULT 0 NOT NULL,
	`search_path` text DEFAULT '' NOT NULL,
	`pages` integer DEFAULT 0 NOT NULL,
	`error` text DEFAULT '' NOT NULL,
	`lease_token` text DEFAULT '' NOT NULL,
	`lease_until` integer DEFAULT 0 NOT NULL,
	`next_poll_at` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_maps_jobs_owner_created` ON `gobime_maps_jobs` (`owner_id`,`created_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_maps_jobs_one_active` ON `gobime_maps_jobs` (`owner_id`) WHERE "gobime_maps_jobs"."status" IN ('queued', 'running', 'starting');