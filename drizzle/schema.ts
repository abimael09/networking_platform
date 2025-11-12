import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Tabela para armazenar intenções de adesão ao grupo de networking.
 * Fluxo: Usuário preenche formulário público → Admin aprova/rejeita → Se aprovado, gera convite
 */
export const intencoes_adesao = mysqlTable("intencoes_adesao", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  empresa: varchar("empresa", { length: 255 }).notNull(),
  intencao: text("intencao").notNull(),
  status: mysqlEnum("status", ["pendente", "aprovado", "rejeitado"]).default("pendente").notNull(),
  data_criacao: timestamp("data_criacao").defaultNow().notNull(),
});

export type IntencaoAdesao = typeof intencoes_adesao.$inferSelect;
export type InsertIntencaoAdesao = typeof intencoes_adesao.$inferInsert;

/**
 * Tabela para armazenar convites de cadastro completo.
 * Gerada quando uma intenção é aprovada, contém um token único para validação.
 */
export const convites_cadastro = mysqlTable("convites_cadastro", {
  id: int("id").autoincrement().primaryKey(),
  token_unico: varchar("token_unico", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 320 }).notNull(),
  intencao_id: int("intencao_id").notNull(),
  data_expiracao: timestamp("data_expiracao").notNull(),
  utilizado: boolean("utilizado").default(false).notNull(),
  data_criacao: timestamp("data_criacao").defaultNow().notNull(),
});

export type ConviteCadastro = typeof convites_cadastro.$inferSelect;
export type InsertConviteCadastro = typeof convites_cadastro.$inferInsert;

/**
 * Tabela para armazenar indicações de negócios entre membros.
 * Membro logado pode criar indicações para outros membros.
 */
export const indicacoes_negocio = mysqlTable("indicacoes_negocio", {
  id: int("id").autoincrement().primaryKey(),
  membro_id: int("membro_id").notNull(),
  membro_indicado: varchar("membro_indicado", { length: 255 }).notNull(),
  empresa_indicada: varchar("empresa_indicada", { length: 255 }).notNull(),
  contato_indicado: varchar("contato_indicado", { length: 320 }).notNull(),
  oportunidade: text("oportunidade").notNull(),
  status: mysqlEnum("status", ["nova", "em_contato", "fechada", "recusada"]).default("nova").notNull(),
  data_criacao: timestamp("data_criacao").defaultNow().notNull(),
});

export type IndicacaoNegocio = typeof indicacoes_negocio.$inferSelect;
export type InsertIndicacaoNegocio = typeof indicacoes_negocio.$inferInsert;

/**
 * Tabela para armazenar agradecimentos públicos por negócios fechados.
 */
export const agradecimentos = mysqlTable("agradecimentos", {
  id: int("id").autoincrement().primaryKey(),
  membro_id: int("membro_id").notNull(),
  negocio_id: int("negocio_id").notNull(),
  mensagem: text("mensagem").notNull(),
  data_criacao: timestamp("data_criacao").defaultNow().notNull(),
});

export type Agradecimento = typeof agradecimentos.$inferSelect;
export type InsertAgradecimento = typeof agradecimentos.$inferInsert;

/**
 * Tabela para controle de mensalidades.
 */
export const mensalidades = mysqlTable("mensalidades", {
  id: int("id").autoincrement().primaryKey(),
  membro_id: int("membro_id").notNull(),
  mes_referencia: varchar("mes_referencia", { length: 7 }).notNull(), // YYYY-MM
  valor: int("valor").notNull(), // Armazenar em centavos
  status: mysqlEnum("status", ["pago", "pendente"]).default("pendente").notNull(),
  data_vencimento: timestamp("data_vencimento").notNull(),
  data_criacao: timestamp("data_criacao").defaultNow().notNull(),
});

export type Mensalidade = typeof mensalidades.$inferSelect;
export type InsertMensalidade = typeof mensalidades.$inferInsert;

// Relações
export const usersRelations = relations(users, ({ many }) => ({
  indicacoes: many(indicacoes_negocio),
  agradecimentos: many(agradecimentos),
  mensalidades: many(mensalidades),
}));

export const indicacoesRelations = relations(indicacoes_negocio, ({ one, many }) => ({
  membro: one(users, {
    fields: [indicacoes_negocio.membro_id],
    references: [users.id],
  }),
  agradecimentos: many(agradecimentos),
}));

export const agradecimentosRelations = relations(agradecimentos, ({ one }) => ({
  membro: one(users, {
    fields: [agradecimentos.membro_id],
    references: [users.id],
  }),
  negocio: one(indicacoes_negocio, {
    fields: [agradecimentos.negocio_id],
    references: [indicacoes_negocio.id],
  }),
}));

export const mensalidadesRelations = relations(mensalidades, ({ one }) => ({
  membro: one(users, {
    fields: [mensalidades.membro_id],
    references: [users.id],
  }),
}));