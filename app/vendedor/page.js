"use client";

import Link from "next/link";
import { useState } from "react";

// ─── Dados de exemplo ────────────────────────────────────────────────────────

const chips = [
  { aparelho: 1, numero: "(88) 90000-0001", status: "ativo" },
  { aparelho: 1, numero: "(88) 90000-0002", status: "ativo" },
  { aparelho: 2, numero: "(88) 90000-0003", status: "reserva" },
  { aparelho: 2, numero: "(88) 90000-0004", status: "reserva" },
];

const atendimentos = [
  { tipo: "ligacao", duracao: 8, hora: "14:32", venda: true, valor: 180 },
  { tipo: "chat", duracao: null, hora: "13:15", venda: false, valor: null },
  { tipo: "ligacao", duracao: 12, hora: "10:47", venda: true, valor: 250 },
];

const STATUS = {
  ativo:     { label: "Ativo",      classes: "bg-green-500/10 text-green-400 border border-green-500/25" },
  aquecendo: { label: "Aquecendo",  classes: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/25" },
  reserva:   { label: "Reserva",    classes: "bg-zinc-700/60 text-zinc-400 border border-zinc-600/40" },
  banido:    { label: "Banido",     classes: "bg-red-500/10 text-red-400 border border-red-500/25" },
};

// ─── Componentes auxiliares ──────────────────────────────────────────────────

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

// ─── Página principal ────────────────────────────────────────────────────────

export default function VendedorPage() {
  const [canal, setCanal] = useState("ligacao");
  const [virouVenda, setVirouVenda] = useState(false);

  const aparelho1 = chips.filter((c) => c.aparelho === 1);
  const aparelho2 = chips.filter((c) => c.aparelho === 2);

  return (
    <div className="min-h-screen bg-zinc-950 pb-12">

      {/* ── Cabeçalho fixo ── */}
      <header className="bg-zinc-900/95 backdrop-blur border-b border-zinc-800 px-4 py-3.5 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-zinc-700 flex items-center justify-center text-sm font-bold text-white">
            C
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-none">Caio</p>
            <p className="text-zinc-500 text-xs mt-0.5">Vendedor</p>
          </div>
        </div>
        <Link
          href="/"
          className="text-xs text-purple-400 hover:text-purple-300 font-medium transition-colors px-3 py-1.5 bg-purple-500/10 rounded-lg border border-purple-500/20 hover:bg-purple-500/15"
        >
          Trocar acesso
        </Link>
      </header>

      <div className="max-w-2xl mx-auto px-4 pt-6 flex flex-col gap-7">

        {/* ── Metas do dia ── */}
        <section>
          <SecaoTitulo>Metas do dia</SecaoTitulo>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CartaoMeta
              titulo="Meta de venda"
              valorAtual={1200}
              valorTotal={2000}
              formatAtual="R$ 1.200"
              formatTotal="de R$ 2.000"
              textoFalta="Falta R$ 800"
            />
            <CartaoMeta
              titulo="Leads atendidos"
              valorAtual={18}
              valorTotal={30}
              formatAtual="18"
              formatTotal="de 30 leads"
              textoFalta="Faltam 12 leads"
            />
          </div>
        </section>

        {/* ── Indicadores do dia ── */}
        <section>
          <SecaoTitulo>Indicadores do dia</SecaoTitulo>
          <div className="grid grid-cols-3 gap-3">
            <Card className="flex flex-col gap-1.5 p-4">
              <p className="text-xs text-zinc-500">Vendas</p>
              <p className="text-2xl font-bold text-white leading-none">4</p>
              <p className="text-xs text-purple-400 font-semibold">33% conv.</p>
            </Card>
            <Card className="flex flex-col gap-1.5 p-4">
              <p className="text-xs text-zinc-500">Ligações</p>
              <p className="text-2xl font-bold text-white leading-none">7</p>
              <p className="text-xs text-zinc-500">52 min total</p>
            </Card>
            <Card className="flex flex-col gap-1.5 p-4">
              <p className="text-xs text-zinc-500">Chats</p>
              <p className="text-2xl font-bold text-white leading-none">5</p>
              <p className="text-xs text-zinc-500">atendimentos</p>
            </Card>
          </div>
        </section>

        {/* ── Jornada ── */}
        <section>
          <SecaoTitulo>Jornada</SecaoTitulo>
          <Card>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-zinc-500 mb-1">Jornada de hoje</p>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <p className="text-white font-semibold text-sm">Início: 08:05</p>
                </div>
              </div>
              <button className="flex-shrink-0 bg-red-500/10 border border-red-500/25 text-red-400 text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-red-500/20 transition-colors active:scale-95">
                Encerrar expediente
              </button>
            </div>
          </Card>
        </section>

        {/* ── Meus números ── */}
        <section>
          <SecaoTitulo>Meus números</SecaoTitulo>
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
                  {grupo.map((chip) => (
                    <div
                      key={chip.numero}
                      className="flex items-center justify-between bg-zinc-800/50 rounded-xl px-3.5 py-2.5"
                    >
                      <span className="text-sm text-zinc-200 font-mono tracking-wide">
                        {chip.numero}
                      </span>
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${STATUS[chip.status].classes}`}>
                        {STATUS[chip.status].label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </Card>
        </section>

        {/* ── Registrar atendimento ── */}
        <section>
          <SecaoTitulo>Registrar atendimento</SecaoTitulo>
          <Card className="flex flex-col gap-4">

            {/* Toggle canal */}
            <div className="flex gap-2 bg-zinc-800 p-1 rounded-xl">
              <button
                onClick={() => setCanal("ligacao")}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                  canal === "ligacao"
                    ? "bg-purple-600 text-white shadow-md shadow-purple-900/50"
                    : "text-zinc-400 hover:text-zinc-300"
                }`}
              >
                Ligação
              </button>
              <button
                onClick={() => setCanal("chat")}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                  canal === "chat"
                    ? "bg-purple-600 text-white shadow-md shadow-purple-900/50"
                    : "text-zinc-400 hover:text-zinc-300"
                }`}
              >
                Chat
              </button>
            </div>

            {/* Duração — só aparece para ligação */}
            {canal === "ligacao" && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">
                  Duração (minutos)
                </label>
                <input
                  type="number"
                  placeholder="Ex: 8"
                  min="1"
                  className="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all"
                />
              </div>
            )}

            {/* Virou venda — checkbox customizado */}
            <button
              type="button"
              onClick={() => setVirouVenda((v) => !v)}
              className="flex items-center gap-3 w-full text-left"
            >
              <div
                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  virouVenda
                    ? "bg-purple-600 border-purple-600"
                    : "bg-zinc-800 border-zinc-600"
                }`}
              >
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

            {/* Valor — só aparece se virou venda */}
            {virouVenda && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">
                  Valor da venda (R$)
                </label>
                <input
                  type="number"
                  placeholder="Ex: 180"
                  min="0"
                  className="bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all"
                />
              </div>
            )}

            {/* Botão principal */}
            <button className="w-full bg-purple-600 hover:bg-purple-500 active:bg-purple-700 active:scale-[0.98] text-white font-bold py-3.5 rounded-xl transition-all text-sm shadow-lg shadow-purple-900/40">
              Adicionar atendimento
            </button>
          </Card>
        </section>

        {/* ── Atendimentos de hoje ── */}
        <section>
          <SecaoTitulo>Atendimentos de hoje</SecaoTitulo>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
            {atendimentos.map((a, i) => (
              <div
                key={i}
                className={`px-5 py-4 flex items-center justify-between gap-4 ${
                  i < atendimentos.length - 1 ? "border-b border-zinc-800/80" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      a.tipo === "ligacao"
                        ? "bg-blue-500/15 text-blue-400"
                        : "bg-teal-500/15 text-teal-400"
                    }`}
                  >
                    {a.tipo === "ligacao" ? "TEL" : "CHT"}
                  </div>
                  <div>
                    <p className="text-sm text-white font-medium leading-none">
                      {a.tipo === "ligacao" ? "Ligação" : "Chat"}
                      {a.duracao ? ` · ${a.duracao} min` : ""}
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">{a.hora}</p>
                  </div>
                </div>
                {a.venda ? (
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-green-400">R$ {a.valor}</p>
                    <p className="text-xs text-green-600 mt-0.5">Venda</p>
                  </div>
                ) : (
                  <span className="text-xs text-zinc-600 flex-shrink-0">Sem venda</span>
                )}
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
