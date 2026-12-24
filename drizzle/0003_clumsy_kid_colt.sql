CREATE TABLE `jurnal_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`chapter_id` text NOT NULL,
	`sticker_title` text NOT NULL,
	`sticker_note` text NOT NULL,
	`sticker_voice` text NOT NULL,
	`animal_kind` text NOT NULL,
	`animal_name` text NOT NULL,
	`animal_memory` text NOT NULL,
	`animal_voice` text NOT NULL,
	`animal_audio_url` text,
	`duma_praise_title` text NOT NULL,
	`duma_praise_text` text NOT NULL,
	`duma_praise_voice` text NOT NULL,
	`praise_audio_url` text,
	`accent_color` text NOT NULL,
	`soft_bg` text NOT NULL,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `jurnal_entries_chapter_id_unique` ON `jurnal_entries` (`chapter_id`);