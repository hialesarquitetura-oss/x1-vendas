import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import PainelVendedor from "./PainelVendedor";

export default async function VendedorPage() {
  // Log de diagnóstico: quais cookies chegaram ao servidor
  const cookieStore = await cookies();
  const todosCookies = cookieStore.getAll();
  const cookiesAuth = todosCookies.filter((c) => c.name.includes("sb-"));
  console.log("[VENDEDOR] cookies recebidos:", todosCookies.length, "total,", cookiesAuth.length, "do Supabase:", cookiesAuth.map((c) => c.name));

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  console.log("[VENDEDOR] getUser:", user?.email ?? "NENHUM", userError ? `| erro: ${userError.message}` : "");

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

  const { data: vendedor, error: vendedorError } = await supabase
    .from("vendedores")
    .select("id_vendedor, nome, perfil")
    .ilike("email", user.email)
    .single();

  console.log("[VENDEDOR] query vendedores:", { vendedor: vendedor?.nome, perfil: vendedor?.perfil, vendedorError: vendedorError?.code });

  if (!vendedor) redirect("/");
  if (vendedor.perfil === "gestor") redirect("/gestor");

  const inicial = vendedor.nome.charAt(0).toUpperCase();

  // Busca meta do vendedor logado (null se ainda não cadastrada)
  const { data: meta } = await supabase
    .from("metas")
    .select("meta_valor_dia, meta_leads_dia")
    .eq("id_vendedor", vendedor.id_vendedor)
    .maybeSingle();

  // Busca chips do vendedor logado
  const { data: chips } = await supabase
    .from("chips")
    .select("id_chip, aparelho, tipo, numero, status, observacao")
    .eq("id_vendedor", vendedor.id_vendedor)
    .order("aparelho");

  return (
    <PainelVendedor
      idVendedor={vendedor.id_vendedor}
      nome={vendedor.nome}
      inicial={inicial}
      metaValor={meta?.meta_valor_dia ?? 2000}
      metaLeads={meta?.meta_leads_dia ?? 30}
      chips={chips ?? []}
    />
  );
}
