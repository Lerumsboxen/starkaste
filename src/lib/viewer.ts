import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export type Viewer =
  | { state: "not-configured" }
  | { state: "anonymous" }
  | { state: "signed-in"; email: string; isMember: boolean };

// Vem tittar? Medlemskap avgörs av boxens medlemslista (tabellen members, se supabase/migrations).
export async function getViewer(): Promise<Viewer> {
  // Inloggningen gäller just det här besöket. connection() säger till Next.js att inte
  // försöka förbereda sidan i förväg (Supabase läser klockan när den kontrollerar sessionen).
  await connection();
  const supabase = await createClient();
  if (!supabase) return { state: "not-configured" };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { state: "anonymous" };
  const { data: isMember, error } = await supabase.rpc("is_member");
  if (error) console.error("Kunde inte läsa medlemskap:", error.code, error.message);
  return { state: "signed-in", email: user.email ?? "", isMember: isMember === true };
}
