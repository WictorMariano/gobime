CREATE TABLE `gobime_commands` (
	`owner_id` text NOT NULL,
	`command_id` text NOT NULL,
	`revision` integer NOT NULL,
	`created_at` text NOT NULL,
	PRIMARY KEY(`owner_id`, `command_id`)
);
--> statement-breakpoint
CREATE TABLE `gobime_workspaces` (
	`owner_id` text PRIMARY KEY NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`state` text NOT NULL,
	`updated_at` text NOT NULL
);
