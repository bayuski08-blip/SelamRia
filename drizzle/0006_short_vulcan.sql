CREATE TABLE `activity_sheets` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`category` text NOT NULL,
	`level_id` text NOT NULL,
	`level_label` text NOT NULL,
	`animal_kind` text NOT NULL,
	`summary` text NOT NULL,
	`parent_tip` text NOT NULL,
	`prompts_json` text NOT NULL,
	`download_url` text NOT NULL,
	`print_url` text NOT NULL,
	`sort_order` integer NOT NULL,
	FOREIGN KEY (`level_id`) REFERENCES `levels`(`id`) ON UPDATE no action ON DELETE cascade
);
