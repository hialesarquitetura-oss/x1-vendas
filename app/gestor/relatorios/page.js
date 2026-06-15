import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import PainelRelatorios from "./PainelRelatorios";

export default async function RelatoriosPage() {
  const cookieStore = await cookies();
  const todosCookies = cookieStore.getAll();
  const cookiesAuth = todosCookies.filter((c) => c.name.includes("sb-"));
  console.log("[RELATORIOS] cookies:", todosCookies.length, "total,", cookiesAuth.length, "do Supabase");

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  console.log("[RELATORIOS] getUser:", user?.email ?? "NENHUM", userError ? `| erro: ${userError.message}` : "");

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-yellow-600/20 mb-6">
            <span className="text-yellow-400 text-2xl">!</span>
          </div>
          <h1 className="text-white text-xl font-bold mb-3">Sessão não encontrada</h1>
          <a href="/" className="inline-block bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all">
            Voltar ao login
          </a>
        </div>
      </div>
    );
  }

  const { data: gestor } = await supabase
    .from("vendedores")
    .select("nome, perfil")
    .ilike("email", user.email)
    .single();

  if (!gestor) redirect("/");
  if (gestor.perfil === "vendedor") redirect("/vendedor");

  // Busca TODOS os atendimentos (sem filtro de data — o cliente filtra por período)
  const { data: atendimentos } = await supabase
    .from("atendimentos")
    .select("id_vendedor, data, virou_venda, valor_venda, canal, duracao_min")
    .order("data", { ascending: false });

  // Busca os vendedores para montar o ranking
  const { data: vendedoresList } = await supabase
    .from("vendedores")
    .select("id_vendedor, nome")
    .eq("perfil", "vendedor")
    .order("nome");

  return (
    <PainelRelatorios
      nomeGestor={gestor.nome}
      atendimentos={atendimentos ?? []}
      vendedoresList={vendedoresList ?? []}
    />
  );
}
