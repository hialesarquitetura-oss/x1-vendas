"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  // Verifica sessão em segundo plano — não bloqueia a tela de login
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return; // Sem sessão: mostra o formulário normalmente
      // Sessão encontrada: descobre o perfil e navega sem mostrar tela de carregamento
      const { data: vendedor } = await supabase
        .from("vendedores")
        .select("perfil")
        .ilike("email", session.user.email)
        .single();
      if (vendedor?.perfil === "gestor") window.location.href = "/gestor";
      else if (vendedor?.perfil === "vendedor") window.location.href = "/vendedor";
      // Se não encontrado: permanece no formulário de login
    });
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    const supabase = createClient();

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password: senha,
    });

    if (authError) {
      setErro("E-mail ou senha incorretos. Tente novamente.");
      setCarregando(false);
      return;
    }

    // Busca perfil com comparação de email sem diferenciação de maiúsculas
    const { data: vendedor, error: dbError } = await supabase
      .from("vendedores")
      .select("perfil")
      .ilike("email", authData.user.email)
      .single();

    if (dbError || !vendedor) {
      setErro("Usuário autenticado, mas não cadastrado no sistema. Contate o gestor.");
      setCarregando(false);
      return;
    }

    // Navega direto para o painel correto — sem página intermediária
    if (vendedor.perfil === "gestor") {
      window.location.href = "/gestor";
    } else {
      window.location.href = "/vendedor";
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center px-6 py-16">
      {/* Logo e título */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-purple-600 mb-6 shadow-lg shadow-purple-900/50">
          <span className="text-white font-bold text-xl">X1</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Performance de Vendas — X1
        </h1>
        <p className="text-zinc-400 text-sm mt-2">Entre com sua conta</p>
      </div>

      {/* Formulário */}
      <form onSubmit={handleLogin} className="w-full max-w-sm flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">
            E-mail
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            required
            autoComplete="email"
            className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">
            Senha
          </label>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="••••••••"
            required
            autoComplete="current-password"
            className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all"
          />
        </div>

        {erro && (
          <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3">
            <p className="text-red-400 text-sm">{erro}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={carregando}
          className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed active:bg-purple-700 active:scale-[0.98] text-white font-bold py-3.5 rounded-xl transition-all text-sm shadow-lg shadow-purple-900/40 mt-1"
        >
          {carregando ? "Entrando…" : "Entrar"}
        </button>
      </form>

      <p className="text-zinc-700 text-xs mt-14">Sistema interno — acesso restrito</p>
    </div>
  );
}
