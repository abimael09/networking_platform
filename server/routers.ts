import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { randomBytes } from "crypto";
import {
  createIntencaoAdesao,
  getIntencoes,
  getIntencaoById,
  updateIntencaoStatus,
  createConviteCadastro,
  getConviteByToken,
  markConviteAsUsed,
  createIndicacao,
  getIndicacoesByMembro,
  getIndicacaoById,
  updateIndicacaoStatus,
  getTotalMembrosAtivos,
  getTotalIndicacoesDoMes,
  getTotalObrigadosDoMes,
} from "./db";

/**
 * Gera um token único para o convite de cadastro
 */
function generateToken(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Simula o envio de e-mail (console.log)
 */
function simulateEmailSend(email: string, subject: string, body: string): void {
  console.log(`\n[EMAIL SIMULADO]`);
  console.log(`Para: ${email}`);
  console.log(`Assunto: ${subject}`);
  console.log(`Corpo:\n${body}\n`);
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  /**
   * Fluxo de Admissão de Membros
   */
  admissao: router({
    /**
     * POST /api/trpc/admissao.submitIntencao
     * Submete uma intenção de adesão (formulário público)
     */
    submitIntencao: publicProcedure
      .input(
        z.object({
          nome: z.string().min(1, "Nome é obrigatório"),
          email: z.string().email("E-mail inválido"),
          empresa: z.string().min(1, "Empresa é obrigatória"),
          intencao: z.string().min(1, "Intenção é obrigatória"),
        })
      )
      .mutation(async ({ input }) => {
        try {
          await createIntencaoAdesao(input);
          return { success: true, message: "Intenção submetida com sucesso!" };
        } catch (error) {
          console.error("Erro ao submeter intenção:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Erro ao submeter intenção",
          });
        }
      }),

    /**
     * GET /api/trpc/admissao.listIntencoes
     * Lista todas as intenções (apenas admin)
     */
    listIntencoes: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Apenas administradores podem acessar esta funcionalidade",
        });
      }

      try {
        const intencoes = await getIntencoes();
        return intencoes;
      } catch (error) {
        console.error("Erro ao listar intenções:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao listar intenções",
        });
      }
    }),

    /**
     * POST /api/trpc/admissao.aprovarIntencao
     * Aprova uma intenção e gera um convite de cadastro (apenas admin)
     */
    aprovarIntencao: protectedProcedure
      .input(z.object({ intencaoId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Apenas administradores podem acessar esta funcionalidade",
          });
        }

        try {
          const intencao = await getIntencaoById(input.intencaoId);
          if (!intencao) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Intenção não encontrada",
            });
          }

          // Atualiza status para aprovado
          await updateIntencaoStatus(input.intencaoId, "aprovado");

          // Gera token único
          const token = generateToken();
          const dataExpiracao = new Date();
          dataExpiracao.setDate(dataExpiracao.getDate() + 7); // Válido por 7 dias

          // Cria convite de cadastro
          await createConviteCadastro({
            token_unico: token,
            email: intencao.email,
            intencao_id: input.intencaoId,
            data_expiracao: dataExpiracao,
          });

          // Simula envio de e-mail
          const linkCadastro = `${process.env.VITE_FRONTEND_URL || "http://localhost:5173"}/cadastro/${token}`;
          simulateEmailSend(
            intencao.email,
            "Bem-vindo! Complete seu cadastro",
            `Olá ${intencao.nome},\n\nSua intenção de adesão foi aprovada!\n\nClique no link abaixo para completar seu cadastro:\n${linkCadastro}\n\nO link expira em 7 dias.`
          );

          return {
            success: true,
            message: "Intenção aprovada e convite enviado",
            convite_token: token,
          };
        } catch (error) {
          console.error("Erro ao aprovar intenção:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Erro ao aprovar intenção",
          });
        }
      }),

    /**
     * POST /api/trpc/admissao.rejeitarIntencao
     * Rejeita uma intenção (apenas admin)
     */
    rejeitarIntencao: protectedProcedure
      .input(z.object({ intencaoId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Apenas administradores podem acessar esta funcionalidade",
          });
        }

        try {
          const intencao = await getIntencaoById(input.intencaoId);
          if (!intencao) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Intenção não encontrada",
            });
          }

          await updateIntencaoStatus(input.intencaoId, "rejeitado");

          // Simula envio de e-mail de rejeição
          simulateEmailSend(
            intencao.email,
            "Sua intenção de adesão",
            `Olá ${intencao.nome},\n\nInfelizmente, sua intenção de adesão não foi aprovada neste momento.\n\nObrigado pelo interesse!`
          );

          return {
            success: true,
            message: "Intenção rejeitada",
          };
        } catch (error) {
          console.error("Erro ao rejeitar intenção:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Erro ao rejeitar intenção",
          });
        }
      }),

    /**
     * POST /api/trpc/admissao.completarCadastro
     * Completa o cadastro do novo membro usando o token do convite
     */
    completarCadastro: publicProcedure
      .input(
        z.object({
          token: z.string(),
          nome: z.string().min(1, "Nome é obrigatório"),
          email: z.string().email("E-mail inválido"),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const convite = await getConviteByToken(input.token);
          if (!convite) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Convite não encontrado ou inválido",
            });
          }

          if (convite.utilizado) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "Este convite já foi utilizado",
            });
          }

          if (new Date() > convite.data_expiracao) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "Este convite expirou",
            });
          }

          // Cria novo usuário
          // Nota: Em um cenário real, seria necessário integrar com o sistema de autenticação
          // Por enquanto, apenas marcamos o convite como utilizado
          await markConviteAsUsed(input.token);

          // Simula envio de e-mail de boas-vindas
          simulateEmailSend(
            input.email,
            "Bem-vindo à plataforma!",
            `Olá ${input.nome},\n\nSeu cadastro foi completado com sucesso!\n\nBem-vindo à nossa comunidade de networking!`
          );

          return {
            success: true,
            message: "Cadastro completado com sucesso!",
          };
        } catch (error) {
          console.error("Erro ao completar cadastro:", error);
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Erro ao completar cadastro",
          });
        }
      }),

    /**
     * GET /api/trpc/admissao.validarToken
     * Valida um token de convite
     */
    validarToken: publicProcedure
      .input(z.object({ token: z.string() }))
      .query(async ({ input }) => {
        try {
          const convite = await getConviteByToken(input.token);
          if (!convite) {
            return { valido: false, motivo: "Convite não encontrado" };
          }

          if (convite.utilizado) {
            return { valido: false, motivo: "Convite já foi utilizado" };
          }

          if (new Date() > convite.data_expiracao) {
            return { valido: false, motivo: "Convite expirou" };
          }

          return { valido: true, email: convite.email };
        } catch (error) {
          console.error("Erro ao validar token:", error);
          return { valido: false, motivo: "Erro ao validar token" };
        }
      }),
  }),

  /**
   * Sistema de Indicações
   */
  indicacoes: router({
    /**
     * POST /api/trpc/indicacoes.criar
     * Cria uma nova indicação de negócio
     */
    criar: protectedProcedure
      .input(
        z.object({
          membro_indicado: z.string().min(1, "Nome do membro é obrigatório"),
          empresa_indicada: z.string().min(1, "Empresa é obrigatória"),
          contato_indicado: z.string().email("E-mail inválido"),
          oportunidade: z.string().min(1, "Descrição da oportunidade é obrigatória"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        try {
          const result = await createIndicacao({
            membro_id: ctx.user!.id,
            ...input,
          });
          return { success: true, message: "Indicação criada com sucesso!" };
        } catch (error) {
          console.error("Erro ao criar indicação:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Erro ao criar indicação",
          });
        }
      }),

    /**
     * GET /api/trpc/indicacoes.minhas
     * Lista as indicações do membro logado
     */
    minhas: protectedProcedure.query(async ({ ctx }) => {
      try {
        const indicacoes = await getIndicacoesByMembro(ctx.user!.id);
        return indicacoes;
      } catch (error) {
        console.error("Erro ao listar indicações:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao listar indicações",
        });
      }
    }),

    /**
     * PATCH /api/trpc/indicacoes.atualizarStatus
     * Atualiza o status de uma indicação
     */
    atualizarStatus: protectedProcedure
      .input(
        z.object({
          indicacaoId: z.number(),
          status: z.enum(["nova", "em_contato", "fechada", "recusada"]),
        })
      )
      .mutation(async ({ input, ctx }) => {
        try {
          const indicacao = await getIndicacaoById(input.indicacaoId);
          if (!indicacao) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Indicação não encontrada",
            });
          }

          if (indicacao.membro_id !== ctx.user!.id) {
            throw new TRPCError({
              code: "FORBIDDEN",
              message: "Você não tem permissão para atualizar esta indicação",
            });
          }

          await updateIndicacaoStatus(input.indicacaoId, input.status);
          return { success: true, message: "Status atualizado com sucesso!" };
        } catch (error) {
          console.error("Erro ao atualizar status:", error);
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Erro ao atualizar status",
          });
        }
      }),
  }),

  /**
   * Dashboard e Métricas
   */
  dashboard: router({
    /**
     * GET /api/trpc/dashboard.metricas
     * Retorna métricas do dashboard (apenas admin)
     */
    metricas: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Apenas administradores podem acessar esta funcionalidade",
        });
      }

      try {
        const totalMembros = await getTotalMembrosAtivos();
        const totalIndicacoes = await getTotalIndicacoesDoMes();
        const totalObrigados = await getTotalObrigadosDoMes();

        return {
          totalMembros,
          totalIndicacoes,
          totalObrigados,
        };
      } catch (error) {
        console.error("Erro ao buscar métricas:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao buscar métricas",
        });
      }
    }),
  }),
});

export type AppRouter = typeof appRouter;
