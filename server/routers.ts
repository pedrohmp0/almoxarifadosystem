import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

const getSupabase = () => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase credentials not configured");
  }
  return createClient(supabaseUrl, supabaseKey);
};

async function verificarEInserirNaListaCompras(supabase: any, produtoId: string) {
  const { data: produto, error: prodError } = await supabase
    .from("produtos")
    .select("id, estoque_atual, estoque_minimo, nome, unidade, locado")
    .eq("id", produtoId)
    .single();

  if (prodError || !produto) return;
  if (produto.locado) return;

  const limite = produto.estoque_minimo * 1.1;
  if (produto.estoque_atual > limite) return;

  const { data: existente } = await supabase
    .from("lista_compras")
    .select("id")
    .eq("produto_id", produtoId)
    .eq("status", "pendente")
    .maybeSingle();

  if (!existente) {
    const quantidade_sugerida = Math.max(0, (produto.estoque_minimo * 2) - produto.estoque_atual);
    const hoje = new Date().toISOString().split('T')[0];
    await supabase.from("lista_compras").insert({
      produto_id: produtoId,
      quantidade_sugerida,
      status: "pendente",
      data_criacao: hoje,
    });
  }
}

// Função para capitalizar primeira letra
const capitalizeFirstLetter = (str: string) => {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

// Schemas de validação
const produtoSchema = z.object({
  nome: z.string().min(1),
  codigo: z.string().min(1),
  categoria: z.string().min(1),
  estoque_atual: z.number().int().min(0),
  estoque_minimo: z.number().int().min(0),
  unidade: z.string().default("unidade"),
  localizacao: z.string().nullable().optional(),
  locado: z.boolean().default(false),
});

const produtoUpdateSchema = produtoSchema.partial().extend({
  id: z.string().uuid(),
});

const movimentacaoSchema = z.object({
  produto_id: z.string().uuid(),
  tipo: z.enum(["entrada", "saida", "ajuste"]),
  quantidade: z.number().int().positive(),
  data: z.string(),
  hora: z.string(),
  responsavel: z.string().min(1),
  funcionario: z.string().optional(),
  motivo: z.string().optional(),
  observacoes: z.string().optional(),
});

const listaCompraSchema = z.object({
  produto_id: z.string().uuid(),
  quantidade_sugerida: z.number().int().positive(),
  status: z.enum(["pendente", "solicitado", "recebido"]).default("pendente"),
  data_criacao: z.string(),
});

const categoriaSchema = z.object({
  nome: z.string().min(1),
  descricao: z.string().optional(),
});

export const appRouter = router({
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  supabaseHealth: publicProcedure.query(async () => {
    try {
      const supabase = getSupabase();
      const { error } = await supabase
        .from("produtos")
        .select("id", { count: "exact", head: true });
      if (error) throw error;
      return { connected: true };
    } catch (err: any) {
      console.error("[Supabase Health]", err);
      return { connected: false, error: err?.message || "Unknown error" };
    }
  }),

  produtos: router({
    list: publicProcedure.query(async () => {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from("produtos")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data;
    }),

    create: publicProcedure
      .input(produtoSchema)
      .mutation(async ({ input }) => {
        const supabase = getSupabase();
        const dataToInsert = {
          ...input,
          nome: input.nome.toUpperCase(),
          codigo: input.codigo.toUpperCase(),
          localizacao: input.localizacao ? input.localizacao.toUpperCase() : null,
          categoria: capitalizeFirstLetter(input.categoria), // <-- normaliza categoria
        };

        let status: "ok" | "baixo" | "critico" = "ok";
        if (input.estoque_atual <= input.estoque_minimo) {
          status = "critico";
        } else if (input.estoque_atual <= input.estoque_minimo * 1.1) {
          status = "baixo";
        }

        const { data, error } = await supabase
          .from("produtos")
          .insert([{ ...dataToInsert, status }])
          .select();
        if (error) throw new Error(error.message);

        if (data?.[0]) {
          await verificarEInserirNaListaCompras(supabase, data[0].id);
        }

        return data?.[0];
      }),

    update: publicProcedure
      .input(produtoUpdateSchema)
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        const supabase = getSupabase();

        const updatesToApply: any = {};
        if (updates.nome !== undefined) updatesToApply.nome = updates.nome.toUpperCase();
        if (updates.codigo !== undefined) updatesToApply.codigo = updates.codigo.toUpperCase();
        if (updates.localizacao !== undefined) updatesToApply.localizacao = updates.localizacao ? updates.localizacao.toUpperCase() : null;
        if (updates.categoria !== undefined) updatesToApply.categoria = capitalizeFirstLetter(updates.categoria);
        if (updates.unidade !== undefined) updatesToApply.unidade = updates.unidade;
        if (updates.estoque_atual !== undefined) updatesToApply.estoque_atual = updates.estoque_atual;
        if (updates.estoque_minimo !== undefined) updatesToApply.estoque_minimo = updates.estoque_minimo;
        if (updates.locado !== undefined) updatesToApply.locado = updates.locado;

        if (updates.estoque_atual !== undefined || updates.estoque_minimo !== undefined) {
          const { data: current } = await supabase
            .from("produtos")
            .select("estoque_atual, estoque_minimo")
            .eq("id", id)
            .single();
          if (current) {
            const estoque_atual = updates.estoque_atual ?? current.estoque_atual;
            const estoque_minimo = updates.estoque_minimo ?? current.estoque_minimo;
            let status: "ok" | "baixo" | "critico" = "ok";
            if (estoque_atual <= estoque_minimo) {
              status = "critico";
            } else if (estoque_atual <= estoque_minimo * 1.1) {
              status = "baixo";
            }
            updatesToApply.status = status;
          }
        }

        const { data, error } = await supabase
          .from("produtos")
          .update(updatesToApply)
          .eq("id", id)
          .select();
        if (error) throw new Error(error.message);

        if (data?.[0]) {
          await verificarEInserirNaListaCompras(supabase, id);
        }

        return data?.[0];
      }),

    delete: publicProcedure
      .input(z.object({ id: z.string().uuid() }))
      .mutation(async ({ input }) => {
        const supabase = getSupabase();
        const { error } = await supabase.from("produtos").delete().eq("id", input.id);
        if (error) throw new Error(error.message);
        return { success: true };
      }),
  }),

  movimentacoes: router({
    list: publicProcedure.query(async () => {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from("movimentacoes")
        .select(`
          *,
          produtos (
            nome,
            codigo,
            unidade,
            locado
          )
        `)
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data;
    }),

    create: publicProcedure
      .input(movimentacaoSchema)
      .mutation(async ({ input }) => {
        const supabase = getSupabase();
        const dataToInsert = {
          ...input,
          responsavel: input.responsavel.toUpperCase(),
          funcionario: input.funcionario ? input.funcionario.toUpperCase() : null,
          motivo: input.motivo ? input.motivo.toUpperCase() : null,
          observacoes: input.observacoes ? input.observacoes.toUpperCase() : null,
        };

        const { data: mov, error: movError } = await supabase
          .from("movimentacoes")
          .insert([dataToInsert])
          .select();
        if (movError) throw new Error(movError.message);

        const { data: produto } = await supabase
          .from("produtos")
          .select("estoque_atual, estoque_minimo")
          .eq("id", input.produto_id)
          .single();

        if (produto) {
          let novoEstoque = produto.estoque_atual;
          if (input.tipo === "entrada") {
            novoEstoque += input.quantidade;
          } else if (input.tipo === "saida") {
            novoEstoque -= input.quantidade;
          }
          novoEstoque = Math.max(0, novoEstoque);

          let status: "ok" | "baixo" | "critico" = "ok";
          if (novoEstoque <= produto.estoque_minimo) {
            status = "critico";
          } else if (novoEstoque <= produto.estoque_minimo * 1.1) {
            status = "baixo";
          }

          await supabase
            .from("produtos")
            .update({ estoque_atual: novoEstoque, status })
            .eq("id", input.produto_id);

          await verificarEInserirNaListaCompras(supabase, input.produto_id);
        }

        return mov?.[0];
      }),
  }),

  listaCompras: router({
    list: publicProcedure.query(async () => {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from("lista_compras")
        .select(`
          *,
          produtos (
            nome,
            categoria,
            unidade,
            estoque_atual,
            estoque_minimo,
            locado
          )
        `)
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data;
    }),

    update: publicProcedure
      .input(z.object({ id: z.string().uuid(), status: z.enum(["pendente", "solicitado", "recebido"]) }))
      .mutation(async ({ input }) => {
        const supabase = getSupabase();
        const { data, error } = await supabase
          .from("lista_compras")
          .update({ status: input.status, updated_at: new Date().toISOString() })
          .eq("id", input.id)
          .select();
        if (error) throw new Error(error.message);
        return data?.[0];
      }),

    delete: publicProcedure
      .input(z.object({ id: z.string().uuid() }))
      .mutation(async ({ input }) => {
        const supabase = getSupabase();
        const { error } = await supabase.from("lista_compras").delete().eq("id", input.id);
        if (error) throw new Error(error.message);
        return { success: true };
      }),
  }),

  categorias: router({
    list: publicProcedure.query(async () => {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from("categorias")
        .select("*")
        .order("nome");
      if (error) throw new Error(error.message);
      return data;
    }),

    create: publicProcedure
      .input(categoriaSchema)
      .mutation(async ({ input }) => {
        const supabase = getSupabase();
        const nomeCapitalizado = capitalizeFirstLetter(input.nome);
        // Verificar se já existe (case-insensitive)
        const { data: existente } = await supabase
          .from("categorias")
          .select("id")
          .ilike("nome", nomeCapitalizado)
          .maybeSingle();
        if (existente) {
          throw new Error("Categoria já existe");
        }
        const { data, error } = await supabase
          .from("categorias")
          .insert([{ ...input, nome: nomeCapitalizado }])
          .select();
        if (error) throw new Error(error.message);
        return data?.[0];
      }),

    update: publicProcedure
      .input(z.object({ id: z.string().uuid(), nome: z.string().optional(), descricao: z.string().optional() }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        const supabase = getSupabase();
        const updatesToApply: any = {};
        if (updates.nome !== undefined) {
          const nomeCapitalizado = capitalizeFirstLetter(updates.nome);
          // Verificar se já existe outra categoria com esse nome (excluindo a própria)
          const { data: existente } = await supabase
            .from("categorias")
            .select("id")
            .ilike("nome", nomeCapitalizado)
            .neq("id", id)
            .maybeSingle();
          if (existente) {
            throw new Error("Categoria já existe");
          }
          updatesToApply.nome = nomeCapitalizado;
        }
        if (updates.descricao !== undefined) updatesToApply.descricao = updates.descricao;

        const { data, error } = await supabase
          .from("categorias")
          .update(updatesToApply)
          .eq("id", id)
          .select();
        if (error) throw new Error(error.message);
        return data?.[0];
      }),

    delete: publicProcedure
      .input(z.object({ id: z.string().uuid() }))
      .mutation(async ({ input }) => {
        const supabase = getSupabase();
        // Verificar se há produtos usando esta categoria
        const { data: produtos } = await supabase
          .from("produtos")
          .select("id")
          .eq("categoria", (await supabase.from("categorias").select("nome").eq("id", input.id).single()).data?.nome)
          .limit(1);
        if (produtos && produtos.length > 0) {
          throw new Error("Não é possível excluir categoria com produtos vinculados");
        }
        const { error } = await supabase.from("categorias").delete().eq("id", input.id);
        if (error) throw new Error(error.message);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;