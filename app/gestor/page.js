import Link from "next/link";

export default function GestorPage() {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center px-6">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-purple-600 mb-6 shadow-lg shadow-purple-900/50">
          <span className="text-white font-bold text-xl">G</span>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Painel do Gestor</h1>
        <p className="text-zinc-400 text-sm mb-8">
          Tela em construção — vem na próxima fase!
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
        >
          ← Voltar ao login
        </Link>
      </div>
    </div>
  );
}
