CREATE TABLE `email_jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`parent_id` text NOT NULL,
	`order_id` text,
	`kind` text NOT NULL,
	`to_email` text NOT NULL,
	`subject` text NOT NULL,
	`html_body` text NOT NULL,
	`text_body` text NOT NULL,
	`status` text DEFAULT 'antre' NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`provider_message_id` text,
	`scheduled_at` integer NOT NULL,
	`sent_at` integer,
	`error` text,
	FOREIGN KEY (`parent_id`) REFERENCES `parents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `legal_documents` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`version` text NOT NULL,
	`body_markdown` text NOT NULL,
	`effective_at` integer NOT NULL,
	`status` text DEFAULT 'berlaku' NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `legal_documents_slug_unique` ON `legal_documents` (`slug`);--> statement-breakpoint
CREATE TABLE `media_assets` (
	`id` text PRIMARY KEY NOT NULL,
	`chapter_id` text NOT NULL,
	`jenis` text NOT NULL,
	`bagian` text NOT NULL,
	`kunci` text NOT NULL,
	`url` text NOT NULL,
	`durasi_ms` integer,
	`ukuran_bytes` integer,
	`checksum` text NOT NULL,
	`status` text DEFAULT 'final' NOT NULL,
	`versi` integer DEFAULT 1 NOT NULL,
	`uploaded_by_admin_id` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`uploaded_by_admin_id`) REFERENCES `admin_users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `payment_events` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`source` text DEFAULT 'webhook' NOT NULL,
	`transaction_status` text NOT NULL,
	`gross_amount` integer NOT NULL,
	`signature_valid` integer DEFAULT false NOT NULL,
	`raw_payload` text NOT NULL,
	`received_at` integer NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `access_grants` ADD `last_reminder_tag` text;--> statement-breakpoint
ALTER TABLE `admin_sessions` ADD `last_active_at` integer;--> statement-breakpoint
ALTER TABLE `admin_sessions` ADD `user_agent` text;--> statement-breakpoint
ALTER TABLE `admin_users` ADD `username` text;--> statement-breakpoint
ALTER TABLE `admin_users` ADD `failed_login_attempts` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `admin_users` ADD `locked_until` integer;--> statement-breakpoint
ALTER TABLE `admin_users` ADD `last_login_at` integer;--> statement-breakpoint
CREATE UNIQUE INDEX `admin_users_username_unique` ON `admin_users` (`username`);--> statement-breakpoint
ALTER TABLE `chapters` ADD `status_terbit` text DEFAULT 'terbit' NOT NULL;--> statement-breakpoint
ALTER TABLE `chapters` ADD `versi_naskah` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `chapters` ADD `terbit_pada` integer;--> statement-breakpoint
ALTER TABLE `consents` ADD `legal_document_id` text REFERENCES legal_documents(id);--> statement-breakpoint
ALTER TABLE `email_logs` ADD `email_job_id` text REFERENCES email_jobs(id);--> statement-breakpoint
ALTER TABLE `orders` ADD `payment_mode` text DEFAULT 'produksi' NOT NULL;