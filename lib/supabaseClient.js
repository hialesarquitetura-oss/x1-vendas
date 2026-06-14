import { createClient } from "@supabase/supabase-js";

// Cliente público — seguro para usar em componentes do browser.
// Lê variáveis NEXT_PUBLIC_ que o Next.js expõe automaticamente para o lado cliente.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);
