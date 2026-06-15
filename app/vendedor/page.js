import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import PainelVendedor from "./PainelVendedor";

export default async function VendedorPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const { data: vendedor } = await supabase
    .from("vendedores")
    .select("id, nome, perfil")
    .eq("email", user.email)
    .single();

  if (!vendedor) redirect("/");
  if (vendedor.perfil === "gestor") redirect("/gestor");

  const inicial = vendedor.nome.charAt(0).toUpperCase();

  return (
    <PainelVendedor
      idVendedor={vendedor.id}
      nome={vendedor.nome}
      inicial={inicial}
    />
  );
}
