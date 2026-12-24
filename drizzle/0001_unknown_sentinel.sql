CREATE TABLE `intip_lessons` (
	`id` text PRIMARY KEY NOT NULL,
	`chapter_id` text NOT NULL,
	`sort_order` integer NOT NULL,
	`title` text NOT NULL,
	`short_line` text NOT NULL,
	`narration` text NOT NULL,
	`audio_url` text,
	`badge` text NOT NULL,
	`animal_kind` text NOT NULL,
	`accent_color` text NOT NULL,
	`backdrop_gradient` text NOT NULL,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `intip_lessons_chapter_sort_idx` ON `intip_lessons` (`chapter_id`,`sort_order`);