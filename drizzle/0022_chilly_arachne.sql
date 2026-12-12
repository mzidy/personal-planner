CREATE TABLE `game_plan_steps` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`step_id` text NOT NULL,
	`done_at` text,
	`note` text DEFAULT '' NOT NULL,
	`added_at` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `game_plan_steps_user_step` ON `game_plan_steps` (`user_id`,`step_id`);