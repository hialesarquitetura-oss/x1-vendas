"use client";

import Link from "next/link";

// ─── Dados de exemplo ────────────────────────────────────────────────────────

const vendedores = [
  {
    nome: "Rian", inicial: "R",
    valor: 1800, meta_valor: 2000,
    leads: 22, meta_leads: 30,
    vendas: 5, ligacoes: 9, min_ligacoes: 61, chats: 13, conversao: 23,
  },
  {
    nome: "Caio", inicial: "C",
    valor: 1200, meta_valor: 2000,
    leads: 18, meta_leads: 30,
    vendas: 4, ligacoes: 7, min_ligacoes: 52, chats: 11, conversao: 22,
  },
  {
    nome: "Maike", inicial: "M",
    valor: 1150, meta_valor: 2000,
    leads: 22, meta_leads: 30,
    vendas: 2, ligacoes: 5, min_ligacoes: 40, chats: 17, conversao: 9,
  },
];

const chipsDoTime = [
  {
    vendedor: "Rian", inicial: "R",
    aparelhos: [
      [
        { numero: "(88) 91000-0001", status: "ativo",    obs: "" },
        { numero: "(88) 91000-0002", status: "ativo",    obs: "" },
      ],
      [
        { numero: "(88) 91000-0003", status: "reserva",  obs: "" },
        { numero: "(88) 91000-0004", status: "reserva",  obs: "" },
      ],
    ],
  },
  {
    vendedor: "Caio", inicial: "C",
    aparelhos: [
      [
        { numero: "(88) 90000-0001", status: "ativo",    obs: "" },
        { numero: "(88) 90000-0002", status: "ativo",    obs: "" },
      ],
      [
        { numero: "(88) 90000-0003", status: "reserva",  obs: "" },
        { numero: "(88) 90000-0004", status: "reserva",  obs: "" },
      ],
    ],
  },
  {
    vendedor: "Maike", inicial: "M",
    aparelhos: [
      [
        { numero: "(88) 92000-0001", status: "ativo",     obs: "" },
        { numero: "(88) 92000-0002", status: "aquecendo", obs: "Aquecendo desde seg" },
      ],
      [
        { numero: "(88) 92000-0003", status: "reserva",   obs: "" },
        { numero: "(88) 92000-0004", status: "banido",    obs: "Banido em 10/06" },
      ],
    ],
  },
];

const metasPadrao = { hora_inicio: "08:00", hora_fim: "18:00" };

// ─── Helpers ──────────────────────────────────────────────────────────────────

function corMeta(pct) {
  if (pct >= 80) return { barra: "bg-green-500",  texto: "text-green-400"  };
  if (pct >= 50) return { barra: "bg-purple-600", texto: "text-purple-400" };
  return           { barra: "bg-orange-500", texto: "text-orange-400" };
}

function fmt(n) {
  return n.toLocaleString("pt-BR");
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

function CampoInput({ label, type = "text", defaultValue, placeholder }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">
        {label}
      </label>
      <input
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all [color-scheme:dark]"
      />
    </div>
  );
}

function BotaoSalvar({ label }) {
  return (
    <button className="w-full bg-purple-600/10 border border-purple-500/25 text-purple-400 hover:bg-purple-600/20 font-semibold py-2.5 rounded-xl transition-colors text-sm active:scale-[0.98]">
      {label}
    </button>
  );
}

function AvatarInicial({ inicial, size = "md" }) {
  const sz = size === "sm"
    ? "w-8 h-8 text-sm"
    : "w-10 h-10 text-base";
  return (
    <div className={`${sz} rounded-full bg-zinc-700 flex items-center justify-center font-bold text-white flex-shrink-0`}>
      {inicial}
    </div>
  );
}

// ─── Cartão por vendedor (seção Vendedores) ───────────────────────────────────

function CartaoVendedor({ v }) {
  const pct = Math.min(Math.round((v.valor / v.meta_valor) * 100), 100);
  const { barra, texto } = corMeta(pct);

  return (
    <Card>
      {/* Topo: avatar + nome + % da meta */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <AvatarInicial inicial={v.inicial} />
          <div>
            <p className="text-white font-semibold text-sm leading-none">{v.nome}</p>
            <p className="text-xs text-zinc-500 mt-0.5">Vendedor</p>
          </div>
        </div>
        <span className={`text-2xl font-bold leading-none ${texto}`}>{pct}%</span>
      </div>

      {/* Barra de progresso da meta */}
      <div className="w-full bg-zinc-800 rounded-full h-1.5 mb-4">
        <div
          className={`${barra} h-1.5 rounded-full transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Grid de indicadores 2×3 */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <div>
          <p className="text-xs text-zinc-500 mb-0.5">Vendido hoje</p>
          <p className="text-sm font-semibold text-white">
            R$ {fmt(v.valor)}
            <span className="text-xs font-normal text-zinc-500 ml-1">/ R$ {fmt(v.meta_valor)}</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500 mb-0.5">Leads</p>
          <p className="text-sm font-semibold text-white">
            {v.leads}
            <span className="text-xs font-normal text-zinc-500 ml-1">/ {v.meta_leads}</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500 mb-0.5">Vendas</p>
          <p className="text-sm font-semibold text-white">{v.vendas}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500 mb-0.5">Conversão</p>
          <p className="text-sm font-semibold text-white">{v.conversao}%</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500 mb-0.5">Ligações</p>
          <p className="text-sm font-semibold text-white">
            {v.ligacoes}
            <span className="text-xs font-normal text-zinc-500 ml-1">({v.min_ligacoes} min)</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500 mb-0.5">Chats</p>
          <p className="text-sm font-semibold text-white">{v.chats}</p>
        </div>
      </div>
    </Card>
  );
}

// ─── Página principal ─────────────────────────────────────────────────────────

export default function GestorPage() {
  return (
    <div className="min-h-screen bg-zinc-950 pb-12">

      {/* ── Cabeçalho fixo ── */}
      <header className="bg-zinc-900/95 backdrop-blur border-b border-zinc-800 px-4 py-3.5 flex items-center justify-between sticky top-0 z-10">
        <div>
          <p className="text-white font-semibold text-sm leading-none">Visão do time</p>
          <p className="text-zinc-500 text-xs mt-0.5">Gestor — Hiales</p>
        </div>
        <Link
          href="/"
          className="text-xs text-purple-400 hover:text-purple-300 font-medium transition-colors px-3 py-1.5 bg-purple-500/10 rounded-lg border border-purple-500/20 hover:bg-purple-500/15"
        >
          Trocar acesso
        </Link>
      </header>

      <div className="max-w-2xl mx-auto px-4 pt-6 flex flex-col gap-7">

        {/* ── Resumo do time hoje ── */}
        <section>
          <SecaoTitulo>Resumo do time hoje</SecaoTitulo>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

            {/* Vendido — destaque maior */}
            <Card className="col-span-2 sm:col-span-1 p-4 flex flex-col gap-1.5">
              <p className="text-xs text-zinc-500">Vendido hoje</p>
              <p className="text-2xl font-bold text-white leading-none">R$ 4.150</p>
              <p className="text-xs text-zinc-500">meta R$ 6.000</p>
              <div className="w-full bg-zinc-800 rounded-full h-1 mt-1">
                <div className="bg-purple-600 h-1 rounded-full" style={{ width: "69%" }} />
              </div>
            </Card>

            <Card className="p-4 flex flex-col gap-1.5">
              <p className="text-xs text-zinc-500">Leads</p>
              <p className="text-2xl font-bold text-white leading-none">62</p>
              <p className="text-xs text-zinc-500">atendidos</p>
            </Card>

            <Card className="p-4 flex flex-col gap-1.5">
              <p className="text-xs text-zinc-500">Vendas</p>
              <p className="text-2xl font-bold text-white leading-none">11</p>
              <p className="text-xs text-purple-400 font-medium">no dia</p>
            </Card>

            <Card className="p-4 flex flex-col gap-1.5">
              <p className="text-xs text-zinc-500">Conversão</p>
              <p className="text-2xl font-bold text-white leading-none">18%</p>
              <p className="text-xs text-zinc-500">do time</p>
            </Card>

          </div>
        </section>

        {/* ── Vendedores ── */}
        <section>
          <SecaoTitulo>Vendedores</SecaoTitulo>
          <div className="flex flex-col gap-4">
            {vendedores.map((v) => (
              <CartaoVendedor key={v.nome} v={v} />
            ))}
          </div>
        </section>

        {/* ── Definir metas ── */}
        <section>
          <SecaoTitulo>Definir metas por vendedor</SecaoTitulo>
          <div className="flex flex-col gap-4">
            {vendedores.map((v) => (
              <Card key={v.nome} className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <AvatarInicial inicial={v.inicial} size="sm" />
                  <p className="text-white font-semibold text-sm">{v.nome}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <CampoInput
                    label="Meta R$/dia"
                    type="number"
                    defaultValue={v.meta_valor}
                  />
                  <CampoInput
                    label="Leads/dia"
                    type="number"
                    defaultValue={v.meta_leads}
                  />
                  <CampoInput
                    label="Hora início"
                    type="time"
                    defaultValue={metasPadrao.hora_inicio}
                  />
                  <CampoInput
                    label="Hora fim"
                    type="time"
                    defaultValue={metasPadrao.hora_fim}
                  />
                </div>
                <BotaoSalvar label="Salvar metas" />
              </Card>
            ))}
          </div>
        </section>

        {/* ── Gestão de chips ── */}
        <section>
          <SecaoTitulo>Gestão de chips e aparelhos</SecaoTitulo>
          <div className="flex flex-col gap-4">
            {chipsDoTime.map((cv) => (
              <Card key={cv.vendedor} className="flex flex-col gap-5">

                {/* Header do vendedor */}
                <div className="flex items-center gap-3">
                  <AvatarInicial inicial={cv.inicial} size="sm" />
                  <p className="text-white font-semibold text-sm">{cv.vendedor}</p>
                </div>

                {/* Aparelhos */}
                {cv.aparelhos.map((chips, apIdx) => (
                  <div key={apIdx}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-5 h-5 rounded-md bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">
                        {apIdx + 1}
                      </div>
                      <p className="text-xs text-zinc-500 font-medium">
                        Aparelho {apIdx + 1} —{" "}
                        {apIdx === 0 ? "Ativos" : "Contingência"}
                      </p>
                    </div>

                    <div className="flex flex-col gap-3">
                      {chips.map((chip, chipIdx) => (
                        <div
                          key={chipIdx}
                          className="bg-zinc-800/50 rounded-xl p-3 flex flex-col gap-2"
                        >
                          {/* Linha 1: número + status */}
                          <div className="flex gap-2">
                            <input
                              type="text"
                              defaultValue={chip.numero}
                              className="flex-1 min-w-0 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm font-mono focus:outline-none focus:border-purple-500 transition-all"
                            />
                            <select
                              defaultValue={chip.status}
                              className="bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-2 text-sm text-white focus:outline-none focus:border-purple-500 transition-all cursor-pointer"
                            >
                              <option value="ativo">Ativo</option>
                              <option value="aquecendo">Aquecendo</option>
                              <option value="reserva">Reserva</option>
                              <option value="banido">Banido</option>
                            </select>
                          </div>
                          {/* Linha 2: observação */}
                          <input
                            type="text"
                            defaultValue={chip.obs}
                            placeholder="Observação (opcional)"
                            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 transition-all"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <BotaoSalvar label="Salvar chips" />
              </Card>
            ))}
          </div>
        </section>

        {/* ── Relatórios ── */}
        <section>
          <SecaoTitulo>Relatórios</SecaoTitulo>
          <Card>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-white font-semibold text-sm">Histórico do time</p>
                <p className="text-xs text-zinc-500 mt-1">
                  Relatórios semanais e mensais com gráficos
                </p>
              </div>
              <button className="flex-shrink-0 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 active:scale-[0.98] text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-purple-900/40">
                Ver relatórios
              </button>
            </div>
          </Card>
        </section>

      </div>
    </div>
  );
}
