CREATE TABLE `chapter_readiness_checks` (
	`id` text PRIMARY KEY NOT NULL,
	`chapter_id` text NOT NULL,
	`has_intip` integer DEFAULT false NOT NULL,
	`has_utak_atik` integer DEFAULT false NOT NULL,
	`active_question_count` integer DEFAULT 0 NOT NULL,
	`backup_question_count` integer DEFAULT 0 NOT NULL,
	`has_illustration` integer DEFAULT false NOT NULL,
	`has_audio` integer DEFAULT false NOT NULL,
	`has_jurnal` integer DEFAULT false NOT NULL,
	`is_ready` integer DEFAULT false NOT NULL,
	`checked_at` integer NOT NULL,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `chapter_readiness_checks_chapter_id_unique` ON `chapter_readiness_checks` (`chapter_id`);--> statement-breakpoint
CREATE TABLE `question_servings` (
	`id` text PRIMARY KEY NOT NULL,
	`session_key` text NOT NULL,
	`chapter_id` text NOT NULL,
	`question_id` text NOT NULL,
	`served_at` integer NOT NULL,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `utak_atik_items` (
	`id` text PRIMARY KEY NOT NULL,
	`set_id` text NOT NULL,
	`label` text NOT NULL,
	`kind` text NOT NULL,
	`color_tag` text NOT NULL,
	`group_label` text,
	`size_scale` text DEFAULT '1' NOT NULL,
	`pitch_offset` integer DEFAULT 1 NOT NULL,
	`voice_reaction` text NOT NULL,
	`initial_zone_id` text DEFAULT 'tray' NOT NULL,
	`sort_order` integer NOT NULL,
	FOREIGN KEY (`set_id`) REFERENCES `utak_atik_sets`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `utak_atik_sets` (
	`id` text PRIMARY KEY NOT NULL,
	`chapter_id` text NOT NULL,
	`intro_narration` text NOT NULL,
	`short_prompt` text NOT NULL,
	`zones_json` text NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `utak_atik_sets_chapter_id_unique` ON `utak_atik_sets` (`chapter_id`);--> statement-breakpoint
ALTER TABLE `chapters` ADD `theme_key` text;--> statement-breakpoint
ALTER TABLE `chapters` ADD `character_name` text;--> statement-breakpoint
ALTER TABLE `intip_lessons` ADD `setting_key` text;--> statement-breakpoint
ALTER TABLE `media_assets` ADD `role` text;--> statement-breakpoint
ALTER TABLE `media_assets` ADD `is_original` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `questions` ADD `topic` text;--> statement-breakpoint
ALTER TABLE `questions` ADD `difficulty` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `questions` ADD `is_active` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `questions` ADD `is_backup` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `questions` ADD `variant_group` text;