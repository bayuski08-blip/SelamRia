CREATE TABLE `question_options` (
	`id` text PRIMARY KEY NOT NULL,
	`question_id` text NOT NULL,
	`label` text NOT NULL,
	`animal_kind` text NOT NULL,
	`image_url` text,
	`size_scale` text,
	`syllable` text,
	`sort_order` integer NOT NULL,
	`is_correct` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `question_progress` (
	`id` text PRIMARY KEY NOT NULL,
	`parent_id` text,
	`session_key` text NOT NULL,
	`chapter_id` text NOT NULL,
	`question_id` text NOT NULL,
	`completed_at` integer NOT NULL,
	FOREIGN KEY (`parent_id`) REFERENCES `parents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `question_progress_session_question_idx` ON `question_progress` (`session_key`,`question_id`);--> statement-breakpoint
CREATE TABLE `questions` (
	`id` text PRIMARY KEY NOT NULL,
	`chapter_id` text NOT NULL,
	`sort_order` integer NOT NULL,
	`type` text NOT NULL,
	`helped_animal` text NOT NULL,
	`helped_animal_name` text NOT NULL,
	`short_prompt` text NOT NULL,
	`voice_prompt` text NOT NULL,
	`prompt_audio_url` text,
	`praise_feedback` text NOT NULL,
	`gentle_retry_feedback` text NOT NULL,
	`target_count` integer,
	`target_syllables_json` text,
	`target_order_ids_json` text,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `questions_chapter_sort_idx` ON `questions` (`chapter_id`,`sort_order`);