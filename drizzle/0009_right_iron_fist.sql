ALTER TABLE `parents` ADD `username` text;--> statement-breakpoint
CREATE UNIQUE INDEX `parents_username_unique` ON `parents` (`username`);