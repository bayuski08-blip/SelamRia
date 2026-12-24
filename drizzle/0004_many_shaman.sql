CREATE TABLE `parent_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`parent_id` text,
	`session_key` text NOT NULL,
	`reduced_motion` integer DEFAULT false NOT NULL,
	`sound_enabled` integer DEFAULT true NOT NULL,
	`selected_level_id` text DEFAULT 'paud',
	`selected_avatar_id` text DEFAULT 'dugong-duma',
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`parent_id`) REFERENCES `parents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`selected_level_id`) REFERENCES `levels`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `parent_settings_session_idx` ON `parent_settings` (`session_key`);