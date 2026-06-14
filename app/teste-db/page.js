import { supabase } from "@/lib/supabaseClient";

export default async function TesteDbPage() {
  const { data, error } = await supabase.from("vendedores").select("*");

  return (
    <div style={{ fontFamily: "monospace", padding: "2rem", background: "#09090b", minHeight: "100vh", color: "#fff" }}>
      <h1 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>
        Teste de conexão — Supabase
      </h1>
      <p style={{ color: "#71717a", marginBottom: "2rem", fontSize: "0.85rem" }}>
        Tabela: <strong style={{ color: "#a78bfa" }}>vendedores</strong>
      </p>

      {error ? (
        <div>
          <p style={{ color: "#f87171", marginBottom: "0.75rem", fontWeight: "bold" }}>
            ERRO ao conectar:
          </p>
          <pre style={{ background: "#1c1c1e", padding: "1rem", borderRadius: "8px", color: "#f87171", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {JSON.stringify(error, null, 2)}
          </pre>
          <p style={{ color: "#71717a", marginTop: "1rem", fontSize: "0.8rem" }}>
            Dica: se o erro diz &quot;does not exist&quot;, a tabela ainda não foi criada no Supabase.
            Se diz &quot;Invalid API key&quot;, verifique o .env.local.
          </p>
        </div>
      ) : (
        <div>
          <p style={{ color: "#4ade80", marginBottom: "0.75rem", fontWeight: "bold" }}>
            CONEXÃO OK — {data.length} registro(s) encontrado(s)
          </p>
          {data.length === 0 ? (
            <p style={{ color: "#71717a" }}>
              A tabela existe, mas está vazia. Conexão funcionando!
            </p>
          ) : (
            <pre style={{ background: "#1c1c1e", padding: "1rem", borderRadius: "8px", color: "#a3e635", whiteSpace: "pre-wrap" }}>
              {JSON.stringify(data, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
