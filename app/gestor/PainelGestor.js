"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";



// Normaliza "08:00:00" → "08:00" para o input type="time"
function normHora(h) { return h ? String(h).substring(0, 5) : ""; }

// ─── Helpers ──────────────────────────────────────────────────────────────────

function corMeta(pct) {
  if (pct >= 80) return { barra: "bg-green-500",  texto: "text-green-400"  };
  if (pct >= 50) return { barra: "bg-purple-600", texto: "text-purple-400" };
  return           { barra: "bg-orange-500", texto: "text-orange-400" };
}

function fmt(n) { return n.toLocaleString("pt-BR"); }

// ─── Componentes base ─────────────────────────────────────────────────────────

function SecaoTitulo({ children }) {
  return <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">{children}</p>;
}

function Card({ children, className = "" }) {
  return <div className={`bg-zinc-900 border border-zinc-800 rounded-2xl p-5 ${className}`}>{children}</div>;
}


function AvatarInicial({ inicial, size = "md" }) {
  const sz = size === "sm" ? "w-8 h-8 text-sm" : "w-10 h-10 text-base";
  return (
    <div className={`${sz} rounded-full bg-zinc-700 flex items-center justify-center font-bold text-white flex-shrink-0`}>
      {inicial}
    </div>
  );
}

// ─── Card de metas por vendedor (gerencia seu próprio state) ─────────────────

function CardMeta({ vendedor, metaInicial }) {
  const [form, setForm] = useState({
    meta_valor_dia: metaInicial?.meta_valor_dia ?? 2000,
    meta_leads_dia: metaInicial?.meta_leads_dia ?? 30,
    hora_inicio:    normHora(metaInicial?.hora_inicio) || "08:00",
    hora_fim:       normHora(metaInicial?.hora_fim)    || "18:00",
  });
  const [salvando, setSalvando] = useState(false);
  const [salvo,    setSalvo]    = useState(false);
  const [erro,     setErro]     = useState("");

  function set(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  async function handleSalvar() {
    setSalvando(true);
    setSalvo(false);
    setErro("");

    const supabase = createClient();
    const { error } = await supabase.from("metas").upsert(
      {
        id_meta:        `meta_${vendedor.id_vendedor}`,
        id_vendedor:    vendedor.id_vendedor,
        meta_valor_dia: Number(form.meta_valor_dia) || 2000,
        meta_leads_dia: Number(form.meta_leads_dia) || 30,
        hora_inicio:    form.hora_inicio || "08:00",
        hora_fim:       form.hora_fim    || "18:00",
      },
      { onConflict: "id_meta" }
    );

    if (error) {
      console.error("[META]", vendedor.nome, error.code, error.message);
      setErro(`Erro ${error.code}: ${error.message}`);
    } else {
      setSalvo(true);
      setTimeout(() => setSalvo(false), 3000);
    }
    setSalvando(false);
  }

  const inicial = vendedor.nome.charAt(0).toUpperCase();
  const inputClass =
    "bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all [color-scheme:dark]";
  const labelClass = "text-xs font-semibold text-zinc-500 uppercase tracking-wide";

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <AvatarInicial inicial={inicial} size="sm" />
        <p className="text-white font-semibold text-sm">{vendedor.nome}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Meta R$/dia</label>
          <input type="number" value={form.meta_valor_dia}
            onChange={(e) => set("meta_valor_dia", e.target.value)}
            className={inputClass} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Leads/dia</label>
          <input type="number" value={form.meta_leads_dia}
            onChange={(e) => set("meta_leads_dia", e.target.value)}
            className={inputClass} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Hora início</label>
          <input type="time" value={form.hora_inicio}
            onChange={(e) => set("hora_inicio", e.target.value)}
            className={inputClass} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Hora fim</label>
          <input type="time" value={form.hora_fim}
            onChange={(e) => set("hora_fim", e.target.value)}
            className={inputClass} />
        </div>
      </div>

      {erro && (
        <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-3 py-2.5">
          <p className="text-red-400 text-xs">{erro}</p>
        </div>
      )}

      <button
        onClick={handleSalvar}
        disabled={salvando}
        className="w-full bg-purple-600/10 border border-purple-500/25 text-purple-400 hover:bg-purple-600/20 disabled:opacity-50 disabled:cursor-not-allowed font-semibold py-2.5 rounded-xl transition-colors text-sm active:scale-[0.98]"
      >
        {salvando ? "Salvando…" : salvo ? "✓ Salvo!" : "Salvar metas"}
      </button>
    </Card>
  );
}

// ─── Linha de um chip (numero + status + observacao) ─────────────────────────

function ChipRow({ chave, valores, onChange }) {
  const inputClass =
    "bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500 transition-all";
  return (
    <div className="bg-zinc-800/50 rounded-xl p-3 flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={valores.numero}
          onChange={(e) => onChange(chave, "numero", e.target.value)}
          placeholder="(xx) xxxxx-xxxx"
          className={`flex-1 min-w-0 font-mono ${inputClass}`}
        />
        <select
          value={valores.status}
          onChange={(e) => onChange(chave, "status", e.target.value)}
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-2 text-sm text-white focus:outline-none focus:border-purple-500 transition-all cursor-pointer [color-scheme:dark]"
        >
          <option value="ok">Ativo</option>
          <option value="aquecendo">Aquecendo</option>
          <option value="reserva">Reserva</option>
          <option value="banido">Banido</option>
        </select>
      </div>
      <input
        type="text"
        value={valores.observacao}
        onChange={(e) => onChange(chave, "observacao", e.target.value)}
        placeholder="Observação (opcional)"
        className={`w-full ${inputClass} placeholder:text-zinc-600`}
      />
    </div>
  );
}

// ─── Card de chips por vendedor (gerencia seu próprio state) ──────────────────

function CardChips({ vendedor, chipsList }) {
  const id = vendedor.id_vendedor;
  const getChip = (sfx) => chipsList.find((c) => c.id_chip === `${id}_${sfx}`);

  const [form, setForm] = useState({
    a1: { numero: getChip("a1")?.numero ?? "",    status: getChip("a1")?.status ?? "ok",     observacao: getChip("a1")?.observacao ?? "" },
    a2: { numero: getChip("a2")?.numero ?? "",    status: getChip("a2")?.status ?? "ok",     observacao: getChip("a2")?.observacao ?? "" },
    c1: { numero: getChip("c1")?.numero ?? "",    status: getChip("c1")?.status ?? "reserva", observacao: getChip("c1")?.observacao ?? "" },
    c2: { numero: getChip("c2")?.numero ?? "",    status: getChip("c2")?.status ?? "reserva", observacao: getChip("c2")?.observacao ?? "" },
  });
  const [salvando, setSalvando] = useState(false);
  const [salvo,    setSalvo]    = useState(false);
  const [erro,     setErro]     = useState("");

  function set(chave, campo, valor) {
    setForm((prev) => ({ ...prev, [chave]: { ...prev[chave], [campo]: valor } }));
  }

  async function handleSalvar() {
    setSalvando(true);
    setSalvo(false);
    setErro("");

    const supabase = createClient();
    const { error } = await supabase.from("chips").upsert(
      [
        { id_chip: `${id}_a1`, id_vendedor: id, aparelho: 1, tipo: "ativo",        numero: form.a1.numero, status: form.a1.status, observacao: form.a1.observacao || null },
        { id_chip: `${id}_a2`, id_vendedor: id, aparelho: 1, tipo: "ativo",        numero: form.a2.numero, status: form.a2.status, observacao: form.a2.observacao || null },
        { id_chip: `${id}_c1`, id_vendedor: id, aparelho: 2, tipo: "contingencia", numero: form.c1.numero, status: form.c1.status, observacao: form.c1.observacao || null },
        { id_chip: `${id}_c2`, id_vendedor: id, aparelho: 2, tipo: "contingencia", numero: form.c2.numero, status: form.c2.status, observacao: form.c2.observacao || null },
      ],
      { onConflict: "id_chip" }
    );

    if (error) {
      console.error("[CHIPS]", vendedor.nome, error.code, error.message);
      setErro(`Erro ${error.code}: ${error.message}`);
    } else {
      setSalvo(true);
      setTimeout(() => setSalvo(false), 3000);
    }
    setSalvando(false);
  }

  const inicial = vendedor.nome.charAt(0).toUpperCase();

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <AvatarInicial inicial={inicial} size="sm" />
        <p className="text-white font-semibold text-sm">{vendedor.nome}</p>
      </div>

      {/* Aparelho 1 — Ativos */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-5 h-5 rounded-md bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">1</div>
          <p className="text-xs text-zinc-500 font-medium">Aparelho 1 — Ativos</p>
        </div>
        <div className="flex flex-col gap-3">
          <ChipRow chave="a1" valores={form.a1} onChange={set} />
          <ChipRow chave="a2" valores={form.a2} onChange={set} />
        </div>
      </div>

      {/* Aparelho 2 — Contingência */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-5 h-5 rounded-md bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">2</div>
          <p className="text-xs text-zinc-500 font-medium">Aparelho 2 — Contingência</p>
        </div>
        <div className="flex flex-col gap-3">
          <ChipRow chave="c1" valores={form.c1} onChange={set} />
          <ChipRow chave="c2" valores={form.c2} onChange={set} />
        </div>
      </div>

      {erro && (
        <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-3 py-2.5">
          <p className="text-red-400 text-xs">{erro}</p>
        </div>
      )}

      <button
        onClick={handleSalvar}
        disabled={salvando}
        className="w-full bg-purple-600/10 border border-purple-500/25 text-purple-400 hover:bg-purple-600/20 disabled:opacity-50 disabled:cursor-not-allowed font-semibold py-2.5 rounded-xl transition-colors text-sm active:scale-[0.98]"
      >
        {salvando ? "Salvando…" : salvo ? "✓ Salvo!" : "Salvar chips"}
      </button>
    </Card>
  );
}

// ─── Cartão de resumo por vendedor ────────────────────────────────────────────

function CartaoVendedor({ v }) {
  const pct = Math.min(Math.round((v.valor / v.meta_valor) * 100), 100);
  const { barra, texto } = corMeta(pct);
  return (
    <Card>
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
      <div className="w-full bg-zinc-800 rounded-full h-1.5 mb-4">
        <div className={`${barra} h-1.5 rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <div><p className="text-xs text-zinc-500 mb-0.5">Vendido hoje</p><p className="text-sm font-semibold text-white">R$ {fmt(v.valor)}<span className="text-xs font-normal text-zinc-500 ml-1">/ R$ {fmt(v.meta_valor)}</span></p></div>
        <div><p className="text-xs text-zinc-500 mb-0.5">Leads</p><p className="text-sm font-semibold text-white">{v.leads}<span className="text-xs font-normal text-zinc-500 ml-1">/ {v.meta_leads}</span></p></div>
        <div><p className="text-xs text-zinc-500 mb-0.5">Vendas</p><p className="text-sm font-semibold text-white">{v.vendas}</p></div>
        <div><p className="text-xs text-zinc-500 mb-0.5">Conversão</p><p className="text-sm font-semibold text-white">{v.conversao}%</p></div>
        <div><p className="text-xs text-zinc-500 mb-0.5">Ligações</p><p className="text-sm font-semibold text-white">{v.ligacoes}<span className="text-xs font-normal text-zinc-500 ml-1">({v.min_ligacoes} min)</span></p></div>
        <div><p className="text-xs text-zinc-500 mb-0.5">Chats</p><p className="text-sm font-semibold text-white">{v.chats}</p></div>
      </div>
    </Card>
  );
}

// ─── Painel principal ─────────────────────────────────────────────────────────

export default function PainelGestor({ nome, vendedoresList = [], metasList = [], chipsList = [], atendimentosHoje = [] }) {
  const router = useRouter();

  async function handleSair() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  // Calcula stats individuais de cada vendedor a partir dos atendimentos reais de hoje
  const vendedoresData = vendedoresList.map((v) => {
    const meta       = metasList.find((m) => m.id_vendedor === v.id_vendedor);
    const metaValor  = meta?.meta_valor_dia ?? 2000;
    const metaLeads  = meta?.meta_leads_dia ?? 30;
    const ats        = atendimentosHoje.filter((a) => a.id_vendedor === v.id_vendedor);
    const leads      = ats.length;
    const vendas     = ats.filter((a) => a.virou_venda).length;
    const valor      = ats.filter((a) => a.virou_venda).reduce((s, a) => s + Number(a.valor_venda || 0), 0);
    const ligacoes   = ats.filter((a) => a.canal === "ligacao").length;
    const minLig     = ats.filter((a) => a.canal === "ligacao").reduce((s, a) => s + Number(a.duracao_min || 0), 0);
    const chats      = ats.filter((a) => a.canal === "chat").length;
    const conversao  = leads > 0 ? Math.round((vendas / leads) * 100) : 0;
    return { nome: v.nome, inicial: v.nome.charAt(0).toUpperCase(), valor, meta_valor: metaValor, leads, meta_leads: metaLeads, vendas, ligacoes, min_ligacoes: minLig, chats, conversao };
  });

  // Resumo consolidado do time
  const resumoVendido   = vendedoresData.reduce((s, v) => s + v.valor,  0);
  const resumoLeads     = vendedoresData.reduce((s, v) => s + v.leads,  0);
  const resumoVendas    = vendedoresData.reduce((s, v) => s + v.vendas, 0);
  const resumoConversao = resumoLeads > 0 ? Math.round((resumoVendas / resumoLeads) * 100) : 0;
  const resumoMetaTotal = vendedoresList.reduce((s, v) => {
    const m = metasList.find((m) => m.id_vendedor === v.id_vendedor);
    return s + (m?.meta_valor_dia ?? 2000);
  }, 0);
  const resumoPct = resumoMetaTotal > 0 ? Math.min(Math.round((resumoVendido / resumoMetaTotal) * 100), 100) : 0;

  return (
    <div className="min-h-screen bg-zinc-950 pb-12">

      {/* Cabeçalho fixo */}
      <header className="bg-zinc-900/95 backdrop-blur border-b border-zinc-800 px-4 py-3.5 flex items-center justify-between sticky top-0 z-10">
        <div>
          <p className="text-white font-semibold text-sm leading-none">Visão do time</p>
          <p className="text-zinc-500 text-xs mt-0.5">Gestor — {nome}</p>
        </div>
        <button
          onClick={handleSair}
          className="text-xs text-red-400 hover:text-red-300 font-medium transition-colors px-3 py-1.5 bg-red-500/10 rounded-lg border border-red-500/20 hover:bg-red-500/15"
        >
          Sair
        </button>
      </header>

      <div className="max-w-2xl mx-auto px-4 pt-6 flex flex-col gap-7">

        {/* Resumo do time hoje */}
        <section>
          <SecaoTitulo>Resumo do time hoje</SecaoTitulo>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="col-span-2 sm:col-span-1 p-4 flex flex-col gap-1.5">
              <p className="text-xs text-zinc-500">Vendido hoje</p>
              <p className="text-2xl font-bold text-white leading-none">R$ {fmt(resumoVendido)}</p>
              <p className="text-xs text-zinc-500">meta R$ {fmt(resumoMetaTotal)}</p>
              <div className="w-full bg-zinc-800 rounded-full h-1 mt-1">
                <div className="bg-purple-600 h-1 rounded-full" style={{ width: `${resumoPct}%` }} />
              </div>
            </Card>
            <Card className="p-4 flex flex-col gap-1.5"><p className="text-xs text-zinc-500">Leads</p><p className="text-2xl font-bold text-white leading-none">{resumoLeads}</p><p className="text-xs text-zinc-500">atendidos</p></Card>
            <Card className="p-4 flex flex-col gap-1.5"><p className="text-xs text-zinc-500">Vendas</p><p className="text-2xl font-bold text-white leading-none">{resumoVendas}</p><p className="text-xs text-purple-400 font-medium">no dia</p></Card>
            <Card className="p-4 flex flex-col gap-1.5"><p className="text-xs text-zinc-500">Conversão</p><p className="text-2xl font-bold text-white leading-none">{resumoConversao}%</p><p className="text-xs text-zinc-500">do time</p></Card>
          </div>
        </section>

        {/* Vendedores */}
        <section>
          <SecaoTitulo>Vendedores</SecaoTitulo>
          <div className="flex flex-col gap-4">
            {vendedoresData.map((v) => <CartaoVendedor key={v.nome} v={v} />)}
          </div>
        </section>

        {/* Definir metas */}
        <section>
          <SecaoTitulo>Definir metas por vendedor</SecaoTitulo>
          {vendedoresList.length === 0 ? (
            <Card>
              <p className="text-zinc-500 text-sm text-center py-2">
                Nenhum vendedor encontrado na tabela.
              </p>
            </Card>
          ) : (
            <div className="flex flex-col gap-4">
              {vendedoresList.map((v) => {
                const metaAtual = metasList.find((m) => m.id_vendedor === v.id_vendedor);
                return (
                  <CardMeta key={v.id_vendedor} vendedor={v} metaInicial={metaAtual} />
                );
              })}
            </div>
          )}
        </section>

        {/* Gestão de chips */}
        <section>
          <SecaoTitulo>Gestão de chips e aparelhos</SecaoTitulo>
          {vendedoresList.length === 0 ? (
            <Card>
              <p className="text-zinc-500 text-sm text-center py-2">Nenhum vendedor encontrado na tabela.</p>
            </Card>
          ) : (
            <div className="flex flex-col gap-4">
              {vendedoresList.map((v) => (
                <CardChips key={v.id_vendedor} vendedor={v} chipsList={chipsList} />
              ))}
            </div>
          )}
        </section>

        {/* Relatórios */}
        <section>
          <SecaoTitulo>Relatórios</SecaoTitulo>
          <Card>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-white font-semibold text-sm">Histórico do time</p>
                <p className="text-xs text-zinc-500 mt-1">Relatórios semanais e mensais com gráficos</p>
              </div>
              <button
                onClick={() => router.push("/gestor/relatorios")}
                className="flex-shrink-0 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 active:scale-[0.98] text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-purple-900/40"
              >
                Ver relatórios
              </button>
            </div>
          </Card>
        </section>

      </div>
    </div>
  );
}
