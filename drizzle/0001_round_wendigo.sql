CREATE TABLE `agradecimentos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`membro_id` int NOT NULL,
	`negocio_id` int NOT NULL,
	`mensagem` text NOT NULL,
	`data_criacao` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `agradecimentos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `convites_cadastro` (
	`id` int AUTO_INCREMENT NOT NULL,
	`token_unico` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`intencao_id` int NOT NULL,
	`data_expiracao` timestamp NOT NULL,
	`utilizado` boolean NOT NULL DEFAULT false,
	`data_criacao` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `convites_cadastro_id` PRIMARY KEY(`id`),
	CONSTRAINT `convites_cadastro_token_unico_unique` UNIQUE(`token_unico`)
);
--> statement-breakpoint
CREATE TABLE `indicacoes_negocio` (
	`id` int AUTO_INCREMENT NOT NULL,
	`membro_id` int NOT NULL,
	`membro_indicado` varchar(255) NOT NULL,
	`empresa_indicada` varchar(255) NOT NULL,
	`contato_indicado` varchar(320) NOT NULL,
	`oportunidade` text NOT NULL,
	`status` enum('nova','em_contato','fechada','recusada') NOT NULL DEFAULT 'nova',
	`data_criacao` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `indicacoes_negocio_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `intencoes_adesao` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`empresa` varchar(255) NOT NULL,
	`intencao` text NOT NULL,
	`status` enum('pendente','aprovado','rejeitado') NOT NULL DEFAULT 'pendente',
	`data_criacao` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `intencoes_adesao_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mensalidades` (
	`id` int AUTO_INCREMENT NOT NULL,
	`membro_id` int NOT NULL,
	`mes_referencia` varchar(7) NOT NULL,
	`valor` int NOT NULL,
	`status` enum('pago','pendente') NOT NULL DEFAULT 'pendente',
	`data_vencimento` timestamp NOT NULL,
	`data_criacao` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `mensalidades_id` PRIMARY KEY(`id`)
);
