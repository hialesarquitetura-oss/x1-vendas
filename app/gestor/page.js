import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import PainelGestor from "./PainelGestor";

export default async function GestorPage() {
  // Log de diagnóstico: quais cookies chegaram ao servidor
  const cookieStore = await cookies();
  const todosCookies = cookieStore.getAll();
  const cookiesAuth = todosCookies.filter((c) => c.name.includes("sb-"));
  console.log("[GESTOR] cookies recebidos:", todosCookies.length, "total,", cookiesAuth.length, "do Supabase:", cookiesAuth.map((c) => c.name));

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  console.log("[GESTOR] getUser:", user?.email ?? "NENHUM", userError ? `| erro: ${userError.message}` : "");

  if (!user) {
    // Sem sessão válida — mostra erro em vez de redirecionar (evita loop)
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-yellow-600/20 mb-6">
            <span className="text-yellow-400 text-2xl">!</span>
          </div>
          <h1 className="text-white text-xl font-bold mb-3">Sessão não encontrada</h1>
          <p className="text-zinc-400 text-sm mb-8">
            O servidor não conseguiu verificar sua sessão. Cookies recebidos:{" "}
            <strong className="text-white">{todosCookies.length}</strong> total,{" "}
            <strong className="text-white">{cookiesAuth.length}</strong> do Supabase.
          </p>
          <a
            href="/"
            className="inline-block bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all"
          >
            Voltar ao login
          </a>
        </div>
      </div>
    );
  }

  const { data: gestor, error: gestorError } = await supabase
    .from("vendedores")
    .select("nome, perfil")
    .ilike("email", user.email)
    .single();

  console.log("[GESTOR] query vendedores:", { gestor: gestor?.nome, gestorError: gestorError?.code });

  if (!gestor) redirect("/");
  if (gestor.perfil === "vendedor") redirect("/vendedor");

  // Busca lista de vendedores (perfil vendedor) para o painel de metas
  const { data: vendedoresList } = await supabase
    .from("vendedores")
    .select("id_vendedor, nome")
    .eq("perfil", "vendedor");

  // Busca metas cadastradas (pode ser vazio se ainda não cadastrou nenhuma)
  const { data: metasList } = await supabase
    .from("metas")
    .select("id_meta, id_vendedor, meta_valor_dia, meta_leads_dia, hora_inicio, hora_fim");

  // Busca todos os chips do time
  const { data: chipsList } = await supabase
    .from("chips")
    .select("id_chip, id_vendedor, aparelho, tipo, numero, status, observacao");

  // Busca atendimentos de HOJE de todos os vendedores (para o resumo e cartões)
  const hoje = new Date().toISOString().split("T")[0];
  const { data: atendimentosHoje } = await supabase
    .from("atendimentos")
    .select("id_vendedor, virou_venda, valor_venda, canal, duracao_min")
    .eq("data", hoje);

  return (
    <PainelGestor
      nome={gestor.nome}
      vendedoresList={vendedoresList ?? []}
      metasList={metasList ?? []}
      chipsList={chipsList ?? []}
      atendimentosHoje={atendimentosHoje ?? []}
    />
  );
}
