import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import PainelGestor from "./PainelGestor";

export default async function GestorPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const { data: gestor } = await supabase
    .from("vendedores")
    .select("nome, perfil")
    .eq("email", user.email)
    .single();

  if (!gestor) redirect("/");
  if (gestor.perfil === "vendedor") redirect("/vendedor");

  return <PainelGestor nome={gestor.nome} />;
}
