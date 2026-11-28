CREATE TABLE IF NOT EXISTS `image_table` (
	`id` text PRIMARY KEY NOT NULL,
	`url` text NOT NULL,
	`pattern` text NOT NULL,
	`festive_mode` integer NOT NULL,
	`createdAt` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
