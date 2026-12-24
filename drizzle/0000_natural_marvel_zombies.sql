CREATE TABLE `chapter_part_progress` (
	`id` text PRIMARY KEY NOT NULL,
	`parent_id` text,
	`session_key` text NOT NULL,
	`chapter_id` text NOT NULL,
	`part_kind` text NOT NULL,
	`completed_at` integer NOT NULL,
	FOREIGN KEY (`parent_id`) REFERENCES `parents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `chapter_part_progress_session_chapter_kind_idx` ON `chapter_part_progress` (`session_key`,`chapter_id`,`part_kind`);--> statement-breakpoint
CREATE TABLE `chapter_parts` (
	`id` text PRIMARY KEY NOT NULL,
	`chapter_id` text NOT NULL,
	`kind` text NOT NULL,
	`title` text NOT NULL,
	`object_name` text NOT NULL,
	`subtitle` text NOT NULL,
	`audio_url` text,
	`voice_text` text NOT NULL,
	`sort_order` integer NOT NULL,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `chapter_parts_chapter_kind_idx` ON `chapter_parts` (`chapter_id`,`kind`);--> statement-breakpoint
CREATE TABLE `chapters` (
	`id` text PRIMARY KEY NOT NULL,
	`level_id` text NOT NULL,
	`title` text NOT NULL,
	`animal_name` text NOT NULL,
	`animal_kind` text NOT NULL,
	`habitat_note` text NOT NULL,
	`voice_text` text NOT NULL,
	`sticker_label` text NOT NULL,
	`is_free_trial` integer DEFAULT false NOT NULL,
	`sort_order` integer NOT NULL,
	FOREIGN KEY (`level_id`) REFERENCES `levels`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `child_progress` (
	`id` text PRIMARY KEY NOT NULL,
	`parent_id` text,
	`session_key` text NOT NULL,
	`level_id` text NOT NULL,
	`chapter_id` text NOT NULL,
	`completed_at` integer NOT NULL,
	`sticker` text NOT NULL,
	FOREIGN KEY (`parent_id`) REFERENCES `parents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`level_id`) REFERENCES `levels`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `child_progress_session_chapter_idx` ON `child_progress` (`session_key`,`chapter_id`);--> statement-breakpoint
CREATE TABLE `levels` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`age_group` text NOT NULL,
	`age_range` text NOT NULL,
	`place_title` text NOT NULL,
	`place_summary` text NOT NULL,
	`depth_label` text NOT NULL,
	`scene_theme` text NOT NULL,
	`voice_text` text NOT NULL,
	`sort_order` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `parents` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `parents_email_unique` ON `parents` (`email`);