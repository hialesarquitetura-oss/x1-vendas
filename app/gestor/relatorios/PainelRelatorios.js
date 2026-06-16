"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// ─── Helpers de período ───────────────────────────────────────────────────────

// Converte Date para "YYYY-MM-DD" usando hora local (evita problema de timezone do toISOString)
function toStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dia}`;
}

function semanaAtual() {
  const hoje = new Date();
  const diaSemana = hoje.getDay(); // 0=Dom, 1=Seg...6=Sáb
  const diasAteSegunda = diaSemana === 0 ? 6 : diaSemana - 1;
  const segunda = new Date(hoje);
  segunda.setDate(hoje.getDate() - diasAteSegunda);
  const domingo = new Date(segunda);
  domingo.setDate(segunda.getDate() + 6);
  return { inicio: toStr(segunda), fim: toStr(domingo) };
}

function mesAtual() {
  const hoje = new Date();
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const fim = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
  return { inicio: toStr(inicio), fim: toStr(fim) };
}

function filtrarPeriodo(atendimentos, periodo) {
  if (periodo === "tudo") return atendimentos;
  const { inicio, fim } = periodo === "semana" ? semanaAtual() : mesAtual();
  return atendimentos.filter((a) => a.data >= inicio && a.data <= fim);
}

// Gera array com todas as datas ("YYYY-MM-DD") entre inicio e fim, inclusive
function gerarIntervaloDeDias(inicio, fim) {
  const dias = [];
  // Usa meio-dia para evitar problemas com horário de verão
  const d = new Date(inicio + "T12:00:00");
  const fimDate = new Date(fim + "T12:00:00");
  while (d <= fimDate) {
    dias.push(toStr(d));
    d.setDate(d.getDate() + 1);
  }
  return dias;
}

// Retorna os dias que o gráfico deve exibir para o período atual
function gerarDiasDoPeriodo(periodo, atendimentos) {
  if (periodo === "tudo") {
    if (atendimentos.length === 0) return [];
    const datasOrdenadas = atendimentos.map((a) => a.data).sort();
    return gerarIntervaloDeDias(datasOrdenadas[0], toStr(new Date()));
  }
  const { inicio, fim } = periodo === "semana" ? semanaAtual() : mesAtual();
  return gerarIntervaloDeDias(inicio, fim);
}

// Formata a data para o label do eixo X conforme o período
function formatarDataCurta(dataStr, periodo) {
  const d = new Date(dataStr + "T12:00:00");
  if (periodo === "semana") {
    return ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"][d.getDay()];
  }
  if (periodo === "mes") {
    return String(d.getDate());
  }
  // "tudo": dd/mm
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function fmt(n) { return Number(n).toLocaleString("pt-BR"); }

// ─── Gráfico de barras ────────────────────────────────────────────────────────

const ALTURA_GRAFICO = 140; // px — altura da área das barras

function GraficoBarras({ atendimentos, periodo }) {
  const dias = gerarDiasDoPeriodo(periodo, atendimentos);

  // Para cada dia do período, calcula o total vendido
  const dados = dias.map((data) => {
    const valor = atendimentos
      .filter((a) => a.data === data && a.virou_venda)
      .reduce((s, a) => s + Number(a.valor_venda || 0), 0);
    return { data, valor };
  });

  const temVendas = dados.some((d) => d.valor > 0);

  if (!temVendas) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl px-5 py-8 text-center">
        <p className="text-zinc-500 text-sm">Sem vendas no período.</p>
      </div>
    );
  }

  const maxValor = dados.reduce((max, d) => Math.max(max, d.valor), 1);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
      {/* Scroll horizontal para períodos com muitos dias (mes = 30 dias, tudo = N dias) */}
      <div className="overflow-x-auto -mx-5 px-5">
        <div className="flex gap-1 min-w-max pb-1">
          {dados.map(({ data, valor }) => {
            const altBarra = valor > 0
              ? Math.max(Math.round((valor / maxValor) * ALTURA_GRAFICO), 6)
              : 3;
            const label = formatarDataCurta(data, periodo);

            return (
              <div
                key={data}
                className="flex flex-col items-center gap-1.5 group cursor-default"
                style={{ width: 36 }}
              >
                {/* Área da barra — altura fixa, barra cresce de baixo para cima */}
                <div
                  className="w-full flex items-end justify-center relative"
                  style={{ height: ALTURA_GRAFICO }}
                >
                  {/* Tooltip — aparece acima da barra ao passar o mouse */}
                  {valor > 0 && (
                    <div
                      className="absolute left-1/2 -translate-x-1/2 bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1 text-xs text-white whitespace-nowrap z-10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg"
                      style={{ bottom: altBarra + 8 }}
                    >
                      R$ {fmt(valor)}
                    </div>
                  )}
                  {/* Barra */}
                  <div
                    className={`w-6 rounded-t-md transition-all duration-500 ${
                      valor > 0
                        ? "bg-purple-600 group-hover:bg-purple-500"
                        : "bg-zinc-800/40"
                    }`}
                    style={{ height: altBarra }}
                  />
                </div>
                {/* Label do dia */}
                <p className="text-[10px] text-zinc-500 leading-none text-center select-none">
                  {label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Componentes base ─────────────────────────────────────────────────────────

function SecaoTitulo({ children }) {
  return <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">{children}</p>;
}

function Card({ children, className = "" }) {
  return <div className={`bg-zinc-900 border border-zinc-800 rounded-2xl p-5 ${className}`}>{children}</div>;
}

// ─── Painel principal ─────────────────────────────────────────────────────────

export default function PainelRelatorios({ nomeGestor, atendimentos, vendedoresList }) {
  const [periodo, setPeriodo] = useState("semana");
  const router = useRouter();

  const atsFiltrados = filtrarPeriodo(atendimentos, periodo);

  // ── Totais do período
  const totalVendido  = atsFiltrados.filter((a) => a.virou_venda).reduce((s, a) => s + Number(a.valor_venda || 0), 0);
  const totalLeads    = atsFiltrados.length;
  const totalVendas   = atsFiltrados.filter((a) => a.virou_venda).length;
  const conversao     = totalLeads > 0 ? Math.round((totalVendas / totalLeads) * 100) : 0;
  const totalLigacoes = atsFiltrados.filter((a) => a.canal === "ligacao").length;
  const totalMinLig   = atsFiltrados.filter((a) => a.canal === "ligacao").reduce((s, a) => s + Number(a.duracao_min || 0), 0);
  const totalChats    = atsFiltrados.filter((a) => a.canal === "chat").length;

  // ── Ranking do período (maior valor vendido primeiro)
  const ranking = vendedoresList
    .map((v) => {
      const ats    = atsFiltrados.filter((a) => a.id_vendedor === v.id_vendedor);
      const leads  = ats.length;
      const vendas = ats.filter((a) => a.virou_venda).length;
      const valor  = ats.filter((a) => a.virou_venda).reduce((s, a) => s + Number(a.valor_venda || 0), 0);
      const conv   = leads > 0 ? Math.round((vendas / leads) * 100) : 0;
      return { nome: v.nome, inicial: v.nome.charAt(0).toUpperCase(), valor, vendas, leads, conversao: conv };
    })
    .sort((a, b) => b.valor - a.valor);

  const semDados = atsFiltrados.length === 0;
  const rankingVazio = ranking.every((v) => v.leads === 0);

  const periodos = [
    { key: "semana", label: "Esta semana" },
    { key: "mes",    label: "Este mês"    },
    { key: "tudo",   label: "Tudo"        },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 pb-12">

      {/* Cabeçalho */}
      <header className="bg-zinc-900/95 backdrop-blur border-b border-zinc-800 px-4 py-3.5 flex items-center gap-3 sticky top-0 z-10">
        <button
          onClick={() => router.push("/gestor")}
          className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center transition-colors flex-shrink-0"
          aria-label="Voltar"
        >
          <svg className="w-4 h-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <p className="text-white font-semibold text-sm leading-none">Relatórios</p>
          <p className="text-zinc-500 text-xs mt-0.5">Gestor — {nomeGestor}</p>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 pt-6 flex flex-col gap-7">

        {/* Seletor de período */}
        <div className="flex gap-1.5 bg-zinc-900 border border-zinc-800 p-1.5 rounded-2xl">
          {periodos.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setPeriodo(key)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                periodo === key
                  ? "bg-purple-600 text-white shadow-md shadow-purple-900/50"
                  : "text-zinc-400 hover:text-zinc-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Totais */}
        <section>
          <SecaoTitulo>Totais do período</SecaoTitulo>
          {semDados ? (
            <Card>
              <p className="text-zinc-500 text-sm text-center py-4">Sem dados neste período.</p>
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
              {/* Cartão principal — valor total */}
              <Card className="flex flex-col gap-1.5">
                <p className="text-xs text-zinc-500">Total vendido</p>
                <p className="text-3xl font-bold text-white leading-none">R$ {fmt(totalVendido)}</p>
                <p className="text-xs text-zinc-500 mt-1">
                  {totalVendas} venda{totalVendas !== 1 ? "s" : ""} · {conversao}% de conversão
                </p>
              </Card>

              {/* Grade de métricas secundárias */}
              <div className="grid grid-cols-3 gap-3">
                <Card className="p-4 flex flex-col gap-1">
                  <p className="text-xs text-zinc-500">Leads</p>
                  <p className="text-2xl font-bold text-white leading-none">{totalLeads}</p>
                  <p className="text-xs text-zinc-600">atendidos</p>
                </Card>
                <Card className="p-4 flex flex-col gap-1">
                  <p className="text-xs text-zinc-500">Vendas</p>
                  <p className="text-2xl font-bold text-white leading-none">{totalVendas}</p>
                  <p className="text-xs text-purple-400 font-medium">{conversao}% conv.</p>
                </Card>
                <Card className="p-4 flex flex-col gap-1">
                  <p className="text-xs text-zinc-500">Chats</p>
                  <p className="text-2xl font-bold text-white leading-none">{totalChats}</p>
                  <p className="text-xs text-zinc-600">atendimentos</p>
                </Card>
                <Card className="p-4 flex flex-col gap-1 col-span-3">
                  <p className="text-xs text-zinc-500">Ligações</p>
                  <div className="flex items-end gap-3">
                    <p className="text-2xl font-bold text-white leading-none">{totalLigacoes}</p>
                    <p className="text-sm text-zinc-500 pb-0.5">{totalMinLig} min no total</p>
                  </div>
                </Card>
              </div>
            </div>
          )}
        </section>

        {/* Evolução diária */}
        <section>
          <SecaoTitulo>Valor vendido por dia</SecaoTitulo>
          <GraficoBarras atendimentos={atsFiltrados} periodo={periodo} />
        </section>

        {/* Ranking */}
        <section>
          <SecaoTitulo>Ranking no período</SecaoTitulo>
          {rankingVazio ? (
            <Card>
              <p className="text-zinc-500 text-sm text-center py-4">Sem dados neste período.</p>
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
              {ranking.map((v, idx) => {
                const isLider = idx === 0 && v.valor > 0;
                return (
                  <div
                    key={v.nome}
                    className={`bg-zinc-900 rounded-2xl p-4 flex items-center gap-4 border transition-all ${
                      isLider
                        ? "border-purple-500/50 shadow-lg shadow-purple-900/20"
                        : "border-zinc-800"
                    }`}
                  >
                    {/* Posição */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                      isLider ? "bg-purple-600 text-white" : "bg-zinc-800 text-zinc-400"
                    }`}>
                      {idx + 1}
                    </div>

                    {/* Avatar */}
                    <div className="w-9 h-9 rounded-full bg-zinc-700 flex items-center justify-center font-bold text-white text-sm flex-shrink-0">
                      {v.inicial}
                    </div>

                    {/* Dados */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-white font-semibold text-sm">{v.nome}</p>
                        {isLider && (
                          <span className="text-xs bg-purple-600/20 text-purple-400 border border-purple-500/30 px-2 py-0.5 rounded-full font-semibold">
                            Líder
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {v.leads} lead{v.leads !== 1 ? "s" : ""} · {v.vendas} venda{v.vendas !== 1 ? "s" : ""} · {v.conversao}% conv.
                      </p>
                    </div>

                    {/* Valor */}
                    <p className={`text-base font-bold flex-shrink-0 ${isLider ? "text-purple-400" : "text-white"}`}>
                      R$ {fmt(v.valor)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
