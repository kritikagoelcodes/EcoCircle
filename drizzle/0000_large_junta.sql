CREATE TABLE `carts` (
	`user` text NOT NULL,
	`product` text NOT NULL,
	`quantity` integer NOT NULL,
	PRIMARY KEY(`user`, `product`)
);
--> statement-breakpoint
CREATE TABLE `challenges` (
	`user` text NOT NULL,
	`challenge` text NOT NULL,
	`status` text NOT NULL,
	PRIMARY KEY(`user`, `challenge`)
);
--> statement-breakpoint
CREATE TABLE `items` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`owner` text NOT NULL,
	`ref` text,
	`data` text NOT NULL,
	`createdAt` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `likes` (
	`post` text NOT NULL,
	`user` text NOT NULL,
	PRIMARY KEY(`post`, `user`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`role` text NOT NULL,
	`suspended` integer DEFAULT 0 NOT NULL,
	`data` text DEFAULT '{}' NOT NULL,
	`createdAt` text NOT NULL
);
