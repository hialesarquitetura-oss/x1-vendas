import { createClient } from "@supabase/supabase-js";

// Cliente administrativo — SOMENTE para uso em Server Actions e Route Handlers (servidor).
// A service_role key ignora as regras de segurança (RLS) do banco.
// NUNCA importe este arquivo em componentes com "use client".
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
