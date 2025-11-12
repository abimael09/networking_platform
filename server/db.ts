import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users,
  intencoes_adesao,
  convites_cadastro,
  indicacoes_negocio,
  agradecimentos,
  mensalidades,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Queries para Fluxo de Admissão de Membros
 */
export async function createIntencaoAdesao(data: {
  nome: string;
  email: string;
  empresa: string;
  intencao: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(intencoes_adesao).values(data);
  return result;
}

export async function getIntencoes() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(intencoes_adesao).orderBy(intencoes_adesao.data_criacao);
}

export async function getIntencaoById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(intencoes_adesao).where(eq(intencoes_adesao.id, id)).limit(1);
  return result[0];
}

export async function updateIntencaoStatus(id: number, status: 'pendente' | 'aprovado' | 'rejeitado') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(intencoes_adesao).set({ status }).where(eq(intencoes_adesao.id, id));
}

export async function createConviteCadastro(data: {
  token_unico: string;
  email: string;
  intencao_id: number;
  data_expiracao: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(convites_cadastro).values(data);
}

export async function getConviteByToken(token: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(convites_cadastro).where(eq(convites_cadastro.token_unico, token)).limit(1);
  return result[0];
}

export async function markConviteAsUsed(token: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(convites_cadastro).set({ utilizado: true }).where(eq(convites_cadastro.token_unico, token));
}

/**
 * Queries para Sistema de Indicações
 */
export async function createIndicacao(data: {
  membro_id: number;
  membro_indicado: string;
  empresa_indicada: string;
  contato_indicado: string;
  oportunidade: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(indicacoes_negocio).values(data);
}

export async function getIndicacoesByMembro(membro_id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(indicacoes_negocio).where(eq(indicacoes_negocio.membro_id, membro_id)).orderBy(indicacoes_negocio.data_criacao);
}

export async function getIndicacaoById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(indicacoes_negocio).where(eq(indicacoes_negocio.id, id)).limit(1);
  return result[0];
}

export async function updateIndicacaoStatus(id: number, status: 'nova' | 'em_contato' | 'fechada' | 'recusada') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(indicacoes_negocio).set({ status }).where(eq(indicacoes_negocio.id, id));
}

/**
 * Queries para Dashboard e Métricas
 */
export async function getTotalMembrosAtivos() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select({ count: sql`COUNT(*)` }).from(users).where(eq(users.role, 'user'));
  return result[0]?.count || 0;
}

export async function getTotalIndicacoesDoMes() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const hoje = new Date();
  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  
  const result = await db.select({ count: sql`COUNT(*)` }).from(indicacoes_negocio).where(
    sql`${indicacoes_negocio.data_criacao} >= ${inicioMes}`
  );
  return result[0]?.count || 0;
}

export async function getTotalObrigadosDoMes() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const hoje = new Date();
  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  
  const result = await db.select({ count: sql`COUNT(*)` }).from(indicacoes_negocio).where(
    sql`${indicacoes_negocio.status} = 'fechada' AND ${indicacoes_negocio.data_criacao} >= ${inicioMes}`
  );
  return result[0]?.count || 0;
}
