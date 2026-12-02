import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseEnv } from "./env";

// Supabase-klient för serverkomponenter, server actions och route handlers.
// Returnerar null tills projektet är kopplat till Supabase (se README).
export async function createClient() {
  const env = supabaseEnv();
  if (!env) return null;
  const cookieStore = await cookies();
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Anropat från en serverkomponent, där cookies inte kan sättas. Proxy förnyar sessionen.
        }
      },
    },
  });
}
