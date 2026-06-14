import Link from "next/link";

const perfis = [
  {
    nome: "Hiales",
    inicial: "H",
    papel: "Gestor",
    rota: "/gestor",
    destaque: true,
  },
  {
    nome: "Rian",
    inicial: "R",
    papel: "Vendedor",
    rota: "/vendedor",
    destaque: false,
  },
  {
    nome: "Caio",
    inicial: "C",
    papel: "Vendedor",
    rota: "/vendedor",
    destaque: false,
  },
  {
    nome: "Maike",
    inicial: "M",
    papel: "Vendedor",
    rota: "/vendedor",
    destaque: false,
  },
];

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center px-6 py-16">
      {/* Cabeçalho */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-purple-600 mb-6 shadow-lg shadow-purple-900/50">
          <span className="text-white font-bold text-xl">X1</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Performance de Vendas — X1
        </h1>
        <p className="text-zinc-400 text-sm mt-2">Selecione seu acesso</p>
      </div>

      {/* Grade de perfis */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-xl">
        {perfis.map((perfil) => (
          <Link
            key={perfil.nome}
            href={perfil.rota}
            className="group flex flex-col items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 transition-all duration-200 hover:border-purple-500 hover:bg-zinc-800 hover:shadow-lg hover:shadow-purple-900/20 active:scale-95"
          >
            {/* Avatar com inicial */}
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white transition-colors duration-200 ${
                perfil.destaque
                  ? "bg-purple-600 shadow-md shadow-purple-900/60"
                  : "bg-zinc-700 group-hover:bg-purple-600"
              }`}
            >
              {perfil.inicial}
            </div>

            {/* Nome e papel */}
            <div className="text-center">
              <p className="text-white font-semibold text-base leading-tight">
                {perfil.nome}
              </p>
              <p
                className={`text-xs mt-1 font-medium ${
                  perfil.destaque ? "text-purple-400" : "text-zinc-500"
                }`}
              >
                {perfil.papel}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Rodapé discreto */}
      <p className="text-zinc-700 text-xs mt-16">
        Sistema interno — acesso restrito
      </p>
    </div>
  );
}
