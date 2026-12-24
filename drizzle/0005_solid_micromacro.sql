CREATE TABLE `access_codes` (
	`id` text PRIMARY KEY NOT NULL,
	`parent_id` text NOT NULL,
	`order_id` text,
	`code_hash` text NOT NULL,
	`code_hint` text,
	`created_at` integer NOT NULL,
	`revoked_at` integer,
	FOREIGN KEY (`parent_id`) REFERENCES `parents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `access_codes_code_hash_unique` ON `access_codes` (`code_hash`);--> statement-breakpoint
CREATE TABLE `access_grants` (
	`id` text PRIMARY KEY NOT NULL,
	`parent_id` text NOT NULL,
	`order_id` text NOT NULL,
	`starts_at` integer NOT NULL,
	`ends_at` integer NOT NULL,
	`status` text DEFAULT 'aktif' NOT NULL,
	FOREIGN KEY (`parent_id`) REFERENCES `parents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `access_grants_order_id_unique` ON `access_grants` (`order_id`);--> statement-breakpoint
CREATE TABLE `consents` (
	`id` text PRIMARY KEY NOT NULL,
	`parent_id` text NOT NULL,
	`type` text NOT NULL,
	`version` text NOT NULL,
	`given_at` integer NOT NULL,
	FOREIGN KEY (`parent_id`) REFERENCES `parents`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `email_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`parent_id` text NOT NULL,
	`recipient_email` text NOT NULL,
	`kind` text NOT NULL,
	`subject` text NOT NULL,
	`preview_text` text NOT NULL,
	`delivery_status` text DEFAULT 'terkirim' NOT NULL,
	`sent_at` integer NOT NULL,
	FOREIGN KEY (`parent_id`) REFERENCES `parents`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`parent_id` text NOT NULL,
	`plan_id` text NOT NULL,
	`session_key` text,
	`midtrans_order_id` text NOT NULL,
	`midtrans_transaction_id` text,
	`snap_token` text,
	`redirect_url` text,
	`payment_channel` text,
	`status` text DEFAULT 'menunggu' NOT NULL,
	`raw_midtrans_status` text,
	`amount_idr` integer NOT NULL,
	`payment_deadline_at` integer,
	`paid_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`parent_id`) REFERENCES `parents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`plan_id`) REFERENCES `plans`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orders_midtrans_order_id_unique` ON `orders` (`midtrans_order_id`);--> statement-breakpoint
CREATE TABLE `plans` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`duration_days` integer NOT NULL,
	`duration_label` text NOT NULL,
	`price_idr` integer NOT NULL,
	`price_label` text NOT NULL,
	`coverage_label` text NOT NULL,
	`badge_text` text,
	`highlights_json` text NOT NULL,
	`is_free_trial` integer DEFAULT false NOT NULL,
	`sort_order` integer NOT NULL
);
