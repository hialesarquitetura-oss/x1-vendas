"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

const STATUS = {
  ok:        { label: "Ativo",     classes: "bg-green-500/10 text-green-400 border border-green-500/25" },
  aquecendo: { label: "Aquecendo", classes: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/25" },
  reserva:   { label: "Reserva",   classes: "bg-zinc-700/60 text-zinc-400 border border-zinc-600/40" },
  banido:    { label: "Banido",    classes: "bg-red-500/10 text-red-400 border border-red-500/25" },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function hoje() {
  return new Date().toISOString().split("T")[0]; // "YYYY-MM-DD"
}

function horaAgora() {
  return new Date().toTimeString().split(" ")[0]; // "HH:MM:SS"
}

function formatarValor(n) {
  return Number(n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 0 });
}

// ─── Componentes base ─────────────────────────────────────────────────────────

function SecaoTitulo({ children }) {
  return (
    <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
      {children}
    </p>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={`bg-zinc-900 border border-zinc-800 rounded-2xl p-5 ${className}`}>
      {children}
    </div>
  );
}

function CartaoMeta({ titulo, valorAtual, valorTotal, formatAtual, formatTotal, textoFalta }) {
  const pct = Math.min(Math.round((valorAtual / valorTotal) * 100), 100);
  return (
    <Card className="flex flex-col gap-3">
      <p className="text-xs text-zinc-500 font-medium">{titulo}</p>
      <div className="flex items-end justify-between gap-2">
        <span className="text-2xl font-bold text-white leading-none">{formatAtual}</span>
        <span className="text-sm text-zinc-500 pb-0.5">{formatTotal}</span>
      </div>
      <div className="w-full bg-zinc-800 rounded-full h-1.5">
        <div
          className="bg-purple-600 h-1.5 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex items-center justify-between">
        <p className="text-xs text-zinc-500">{textoFalta}</p>
        <p className="text-xs font-semibold text-purple-400">{pct}%</p>
      </div>
    </Card>
  );
}

// ─── Painel principal ─────────────────────────────────────────────────────────

export default function PainelVendedor({ idVendedor, nome, inicial, metaValor = 2000, metaLeads = 30, chips = [] }) {
  // ── Form
  const [canal, setCanal] = useState("ligacao");
  const [duracaoMin, setDuracaoMin] = useState("");
  const [virouVenda, setVirouVenda] = useState(false);
  const [valorVenda, setValorVenda] = useState("");

  // ── Estado de dados — atendimentos
  const [atendimentos, setAtendimentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erroSalvar, setErroSalvar] = useState("");
  const [deletando, setDeletando] = useState(null);

  // ── Estado de dados — jornada
  const [jornada, setJornada] = useState(undefined); // undefined = ainda carregando
  const [jornadaAcao, setJornadaAcao] = useState(false);
  const [jornadaErro, setJornadaErro] = useState("");

  const router = useRouter();

  // ── Busca jornada de hoje no banco
  const buscarJornada = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("jornadas")
      .select("id_jornada, hora_inicio, hora_fim")
      .eq("id_vendedor", idVendedor)
      .eq("data", hoje())
      .maybeSingle(); // retorna null se não existir, sem lançar erro

    if (error) {
      setJornadaErro("Erro ao carregar jornada.");
    } else {
      setJornada(data); // null = não existe jornada hoje; objeto = existe
    }
  }, [idVendedor]);

  // ── Busca atendimentos do dia no banco
  const buscarAtendimentos = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("atendimentos")
      .select("*")
      .eq("id_vendedor", idVendedor)
      .eq("data", hoje())
      .order("hora", { ascending: false });

    if (!error) setAtendimentos(data || []);
    setCarregando(false);
  }, [idVendedor]);

  useEffect(() => {
    buscarJornada();
    buscarAtendimentos();
  }, [buscarJornada, buscarAtendimentos]);

  // ── Indicadores calculados dos dados reais
  const totalLeads      = atendimentos.length;
  const totalVendas     = atendimentos.filter((a) => a.virou_venda).length;
  const totalValor      = atendimentos.filter((a) => a.virou_venda).reduce((s, a) => s + Number(a.valor_venda || 0), 0);
  const totalLigacoes   = atendimentos.filter((a) => a.canal === "ligacao").length;
  const minLigacoes     = atendimentos.filter((a) => a.canal === "ligacao").reduce((s, a) => s + (a.duracao_min || 0), 0);
  const totalChats      = atendimentos.filter((a) => a.canal === "chat").length;
  const conversao       = totalLeads > 0 ? Math.round((totalVendas / totalLeads) * 100) : 0;

  // metaValor e metaLeads vêm do banco via props (ver vendedor/page.js)

  // ── Iniciar expediente
  async function handleIniciar() {
    setJornadaAcao(true);
    setJornadaErro("");
    const supabase = createClient();
    const dataHoje = hoje();
    // id_jornada é texto sem default — gerado aqui como "id_vendedor_data"
    const idJornada = `${idVendedor}_${dataHoje}`;
    const { data, error } = await supabase
      .from("jornadas")
      .insert({
        id_jornada:  idJornada,
        id_vendedor: idVendedor,
        data:        dataHoje,
        hora_inicio: horaAgora(),
      })
      .select("id_jornada, hora_inicio, hora_fim")
      .single();

    if (error) {
      console.error("[JORNADA] erro ao iniciar:", error.code, error.message);
      setJornadaErro(`Não foi possível iniciar o expediente. (${error.code}: ${error.message})`);
    } else {
      setJornada(data);
    }
    setJornadaAcao(false);
  }

  // ── Encerrar expediente
  async function handleEncerrar() {
    if (!jornada?.id_jornada) return;
    setJornadaAcao(true);
    setJornadaErro("");
    const supabase = createClient();
    const { data, error } = await supabase
      .from("jornadas")
      .update({ hora_fim: horaAgora() })
      .eq("id_jornada", jornada.id_jornada)
      .select("id_jornada, hora_inicio, hora_fim")
      .single();

    if (error) {
      console.error("[JORNADA] erro ao encerrar:", error.code, error.message);
      setJornadaErro(`Não foi possível encerrar o expediente. (${error.code}: ${error.message})`);
    } else {
      setJornada(data);
    }
    setJornadaAcao(false);
  }

  // ── Calcula diferença entre hora_inicio e hora_fim (formato "HH:MM:SS")
  function calcularTempo(inicio, fim) {
    if (!inicio || !fim) return null;
    const [hiH, hiM] = inicio.split(":").map(Number);
    const [hfH, hfM] = fim.split(":").map(Number);
    const totalMin = hfH * 60 + hfM - (hiH * 60 + hiM);
    if (totalMin < 0) return null;
    const horas = Math.floor(totalMin / 60);
    const min = totalMin % 60;
    if (horas === 0) return `${min}min`;
    if (min === 0) return `${horas}h`;
    return `${horas}h ${min}min`;
  }

  // ── Salvar atendimento
  async function handleSalvar(e) {
    e.preventDefault();
    setErroSalvar("");
    setSalvando(true);

    const supabase = createClient();
    const { error } = await supabase.from("atendimentos").insert({
      id_vendedor:  idVendedor,
      data:         hoje(),
      hora:         horaAgora(),
      canal:        canal,
      duracao_min:  canal === "ligacao" && duracaoMin ? parseInt(duracaoMin) : null,
      virou_venda:  virouVenda,
      valor_venda:  virouVenda && valorVenda ? parseFloat(valorVenda) : null,
    });

    if (error) {
      setErroSalvar("Não foi possível salvar. Tente novamente.");
      setSalvando(false);
      return;
    }

    // Limpar formulário
    setCanal("ligacao");
    setDuracaoMin("");
    setVirouVenda(false);
    setValorVenda("");
    setSalvando(false);

    await buscarAtendimentos();
  }

  // ── Remover atendimento
  async function handleDeletar(id) {
    setDeletando(id);
    const supabase = createClient();
    const { error } = await supabase
      .from("atendimentos")
      .delete()
      .eq("id_atendimento", id);

    if (!error) {
      setAtendimentos((prev) => prev.filter((a) => a.id_atendimento !== id));
    }
    setDeletando(null);
  }

  // ── Logout
  async function handleSair() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const aparelho1 = chips.filter((c) => Number(c.aparelho) === 1);
  const aparelho2 = chips.filter((c) => Number(c.aparelho) === 2);

  return (
    <div className="min-h-screen bg-zinc-950 pb-12">

      {/* Cabeçalho fixo */}
      <header className="bg-zinc-900/95 backdrop-blur border-b border-zinc-800 px-4 py-3.5 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-zinc-700 flex items-center justify-center text-sm font-bold text-white">
            {inicial}
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-none">{nome}</p>
            <p className="text-zinc-500 text-xs mt-0.5">Vendedor</p>
          </div>
        </div>
        <button
          onClick={handleSair}
          className="text-xs text-red-400 hover:text-red-300 font-medium transition-colors px-3 py-1.5 bg-red-500/10 rounded-lg border border-red-500/20 hover:bg-red-500/15"
        >
          Sair
        </button>
      </header>

      <div className="max-w-2xl mx-auto px-4 pt-6 flex flex-col gap-7">

        {/* ── Metas do dia ── */}
        <section>
          <SecaoTitulo>Metas do dia</SecaoTitulo>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CartaoMeta
              titulo="Meta de venda"
              valorAtual={totalValor}
              valorTotal={metaValor}
              formatAtual={`R$ ${formatarValor(totalValor)}`}
              formatTotal={`de R$ ${formatarValor(metaValor)}`}
              textoFalta={
                totalValor >= metaValor
                  ? "Meta batida!"
                  : `Falta R$ ${formatarValor(metaValor - totalValor)}`
              }
            />
            <CartaoMeta
              titulo="Leads atendidos"
              valorAtual={totalLeads}
              valorTotal={metaLeads}
              formatAtual={`${totalLeads}`}
              formatTotal={`de ${metaLeads} leads`}
              textoFalta={
                totalLeads >= metaLeads
                  ? "Meta batida!"
                  : `Faltam ${metaLeads - totalLeads} leads`
              }
            />
          </div>
        </section>

        {/* ── Indicadores do dia ── */}
        <section>
          <SecaoTitulo>Indicadores do dia</SecaoTitulo>
          <div className="grid grid-cols-3 gap-3">
            <Card className="flex flex-col gap-1.5 p-4">
              <p className="text-xs text-zinc-500">Vendas</p>
              <p className="text-2xl font-bold text-white leading-none">{totalVendas}</p>
              <p className="text-xs text-purple-400 font-semibold">{conversao}% conv.</p>
            </Card>
            <Card className="flex flex-col gap-1.5 p-4">
              <p className="text-xs text-zinc-500">Ligações</p>
              <p className="text-2xl font-bold text-white leading-none">{totalLigacoes}</p>
              <p className="text-xs text-zinc-500">
                {minLigacoes > 0 ? `${minLigacoes} min` : "0 min"}
              </p>
            </Card>
            <Card className="flex flex-col gap-1.5 p-4">
              <p className="text-xs text-zinc-500">Chats</p>
              <p className="text-2xl font-bold text-white leading-none">{totalChats}</p>
              <p className="text-xs text-zinc-500">atendimentos</p>
            </Card>
          </div>
        </section>

        {/* ── Jornada de hoje ── */}
        <section>
          <SecaoTitulo>Jornada de hoje</SecaoTitulo>
          <Card>
            {/* Carregando */}
            {jornada === undefined ? (
              <p className="text-zinc-500 text-sm">Carregando…</p>

            ) : jornadaErro ? (
              <p className="text-red-400 text-sm">{jornadaErro}</p>

            ) : jornada === null ? (
              /* Estado 1: expediente não iniciado */
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-zinc-500 mb-1">Expediente</p>
                  <p className="text-sm text-zinc-400">Não iniciado hoje</p>
                </div>
                <button
                  onClick={handleIniciar}
                  disabled={jornadaAcao}
                  className="flex-shrink-0 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors active:scale-95"
                >
                  {jornadaAcao ? "Iniciando…" : "Iniciar expediente"}
                </button>
              </div>

            ) : !jornada.hora_fim ? (
              /* Estado 2: em andamento (inicio gravado, sem fim) */
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-zinc-500 mb-1.5">Em andamento</p>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <p className="text-white font-semibold text-sm">
                      Início: {String(jornada.hora_inicio).substring(0, 5)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleEncerrar}
                  disabled={jornadaAcao}
                  className="flex-shrink-0 bg-red-500/10 border border-red-500/25 text-red-400 text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors active:scale-95"
                >
                  {jornadaAcao ? "Encerrando…" : "Encerrar expediente"}
                </button>
              </div>

            ) : (
              /* Estado 3: expediente encerrado */
              <div className="flex flex-col gap-3">
                <p className="text-xs text-zinc-500">Expediente encerrado</p>
                <div className="flex items-center gap-5">
                  <div>
                    <p className="text-xs text-zinc-500 mb-0.5">Início</p>
                    <p className="text-white font-semibold text-sm">
                      {String(jornada.hora_inicio).substring(0, 5)}
                    </p>
                  </div>
                  <div className="h-8 w-px bg-zinc-700" />
                  <div>
                    <p className="text-xs text-zinc-500 mb-0.5">Fim</p>
                    <p className="text-white font-semibold text-sm">
                      {String(jornada.hora_fim).substring(0, 5)}
                    </p>
                  </div>
                  <div className="h-8 w-px bg-zinc-700" />
                  <div>
                    <p className="text-xs text-zinc-500 mb-0.5">Total</p>
                    <p className="text-purple-400 font-bold text-sm">
                      {calcularTempo(jornada.hora_inicio, jornada.hora_fim) ?? "—"}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </section>

        {/* ── Meus números ── */}
        <section>
          <SecaoTitulo>Meus números</SecaoTitulo>
          {chips.length === 0 ? (
            <Card>
              <p className="text-zinc-500 text-sm text-center py-2">
                Nenhum número cadastrado ainda. Contate o gestor.
              </p>
            </Card>
          ) : (
            <Card className="flex flex-col gap-5">
              {[aparelho1, aparelho2].map((grupo, idx) => (
                <div key={idx}>
                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="w-5 h-5 rounded-md bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">
                      {idx + 1}
                    </div>
                    <p className="text-xs text-zinc-500 font-medium">
                      Aparelho {idx + 1} — {idx === 0 ? "Ativos" : "Contingência"}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    {grupo.map((chip) => {
                      const st = STATUS[chip.status] ?? STATUS.reserva;
                      return (
                        <div
                          key={chip.id_chip}
                          className="flex items-center justify-between gap-3 bg-zinc-800/50 rounded-xl px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="text-sm text-zinc-200 font-mono tracking-wide">
                              {chip.numero || "Não configurado"}
                            </p>
                            {chip.observacao ? (
                              <p className="text-xs text-zinc-500 mt-0.5">{chip.observacao}</p>
                            ) : null}
                          </div>
                          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full flex-shrink-0 ${st.classes}`}>
                            {st.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </Card>
          )}
        </section>

        {/* ── Registrar atendimento ── */}
        <section>
          <SecaoTitulo>Registrar atendimento</SecaoTitulo>
          <Card className="flex flex-col gap-4">
            <form onSubmit={handleSalvar} className="flex flex-col gap-4">

              {/* Toggle canal */}
              <div className="flex gap-2 bg-zinc-800 p-1 rounded-xl">
                {["ligacao", "chat"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCanal(c)}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                      canal === c
                        ? "bg-purple-600 text-white shadow-md shadow-purple-900/50"
                        : "text-zinc-400 hover:text-zinc-300"
                    }`}
                  >
                    {c === "ligacao" ? "Ligação" : "Chat"}
                  </button>
                ))}
              </div>

              {/* Duração — só para ligação */}
              {canal === "ligacao" && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">
                    Duração (minutos)
                  </label>
                  <input
                    type="number"
                    value={duracaoMin}
                    onChange={(e) => setDuracaoMin(e.target.value)}
                    placeholder="Ex: 8"
                    min="1"
                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all"
                  />
                </div>
              )}

              {/* Checkbox virou venda */}
              <button
                type="button"
                onClick={() => setVirouVenda((v) => !v)}
                className="flex items-center gap-3 text-left"
              >
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  virouVenda ? "bg-purple-600 border-purple-600" : "bg-zinc-800 border-zinc-600"
                }`}>
                  {virouVenda && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className={`text-sm font-medium transition-colors ${virouVenda ? "text-white" : "text-zinc-400"}`}>
                  Virou venda
                </span>
              </button>

              {/* Valor — só se virou venda */}
              {virouVenda && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">
                    Valor da venda (R$)
                  </label>
                  <input
                    type="number"
                    value={valorVenda}
                    onChange={(e) => setValorVenda(e.target.value)}
                    placeholder="Ex: 180"
                    min="0"
                    step="0.01"
                    className="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all"
                  />
                </div>
              )}

              {/* Erro de salvar */}
              {erroSalvar && (
                <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3">
                  <p className="text-red-400 text-sm">{erroSalvar}</p>
                </div>
              )}

              {/* Botão salvar */}
              <button
                type="submit"
                disabled={salvando}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed active:bg-purple-700 active:scale-[0.98] text-white font-bold py-3.5 rounded-xl transition-all text-sm shadow-lg shadow-purple-900/40"
              >
                {salvando ? "Salvando…" : "Adicionar atendimento"}
              </button>
            </form>
          </Card>
        </section>

        {/* ── Atendimentos de hoje ── */}
        <section>
          <SecaoTitulo>Atendimentos de hoje</SecaoTitulo>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">

            {carregando ? (
              <div className="px-5 py-8 text-center">
                <p className="text-zinc-500 text-sm">Carregando…</p>
              </div>
            ) : atendimentos.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="text-zinc-500 text-sm">Nenhum atendimento registrado hoje.</p>
                <p className="text-zinc-700 text-xs mt-1">Use o formulário acima para adicionar.</p>
              </div>
            ) : (
              atendimentos.map((a, i) => (
                <div
                  key={a.id_atendimento}
                  className={`px-5 py-4 flex items-center justify-between gap-4 ${
                    i < atendimentos.length - 1 ? "border-b border-zinc-800/80" : ""
                  }`}
                >
                  {/* Tipo + hora */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      a.canal === "ligacao" ? "bg-blue-500/15 text-blue-400" : "bg-teal-500/15 text-teal-400"
                    }`}>
                      {a.canal === "ligacao" ? "TEL" : "CHT"}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-white font-medium leading-none truncate">
                        {a.canal === "ligacao" ? "Ligação" : "Chat"}
                        {a.duracao_min ? ` · ${a.duracao_min} min` : ""}
                      </p>
                      <p className="text-xs text-zinc-500 mt-1">
                        {String(a.hora).substring(0, 5)}
                      </p>
                    </div>
                  </div>

                  {/* Valor + botão remover */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {a.virou_venda ? (
                      <div className="text-right">
                        <p className="text-sm font-bold text-green-400">
                          R$ {formatarValor(a.valor_venda)}
                        </p>
                        <p className="text-xs text-green-600 mt-0.5">Venda</p>
                      </div>
                    ) : (
                      <span className="text-xs text-zinc-600">Sem venda</span>
                    )}

                    <button
                      onClick={() => handleDeletar(a.id_atendimento)}
                      disabled={deletando === a.id_atendimento}
                      className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-red-500/15 flex items-center justify-center text-zinc-500 hover:text-red-400 disabled:opacity-40 transition-colors flex-shrink-0"
                      title="Remover"
                    >
                      {deletando === a.id_atendimento ? (
                        <span className="text-xs">…</span>
                      ) : (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

      </div>
    </div>
  );
}
